// order storage. Postgres (Neon / Netlify DB) when DATABASE_URL is set,
// otherwise a JSON file in .data/ so the order flow works in local dev without a database.
import { randomBytes, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { ReturnId } from "@/data/settings";
import type { OrderItem, PriceLine } from "@/lib/pricing";
import type { CustomerDetails, Locale } from "@/lib/order-input";

export type OrderStatus = "pending" | "cancelled" | "paid" | "arrived" | "submitted" | "issued" | "sent" | "delivered";

export type OrderEvent = {
  status: OrderStatus;
  at: string;
  /** "message": a note to the customer that does not change the status */
  kind?: "message";
  /** shown to the customer on the tracking page and in the email */
  note?: string;
  /** return tracking number, on the "sent" step */
  tracking?: string;
  /** admin email that made the change */
  by?: string;
};

export type Order = {
  id: string;
  /** AP-1001, set when the payment succeeds */
  number: string | null;
  status: OrderStatus;
  locale: Locale;
  items: OrderItem[];
  returnId: ReturnId;
  details: CustomerDetails;
  /** price snapshot at checkout, in pounds, as computed by lib/pricing */
  lines: PriceLine[];
  totalPence: number;
  stripeSessionId: string | null;
  paymentIntentId: string | null;
  /** secret for the tracking link, so order numbers cannot be guessed */
  trackToken: string;
  createdAt: string;
  paidAt: string | null;
  emailsSentAt: string | null;
  events: OrderEvent[];
};

export type NewOrder = Pick<Order, "locale" | "items" | "returnId" | "details" | "lines" | "totalPence">;

/** first order number, so the first customer does not see AP-0001 */
const FIRST_NUMBER = 1001;

const formatNumber = (n: number) => `AP-${String(n).padStart(4, "0")}`;

interface OrderStore {
  create(o: NewOrder): Promise<Order>;
  setSession(id: string, sessionId: string): Promise<void>;
  /** pending -> paid, assigns the order number. idempotent: returns the order either way */
  markPaid(id: string, paymentIntentId: string | null): Promise<Order | null>;
  /** pending -> cancelled when the Stripe session expires unpaid */
  cancel(id: string): Promise<void>;
  /** true for exactly one caller: the one that should send the emails */
  claimEmails(id: string): Promise<boolean>;
  /** undo a claim when sending failed, so a retry sends again */
  releaseEmails(id: string): Promise<void>;
  byId(id: string): Promise<Order | null>;
  byNumber(number: string): Promise<Order | null>;
  /** paid orders and later, newest first */
  list(): Promise<Order[]>;
  /** moves the order from `from` to event.status. null when the order is no longer at `from` (someone else moved it) */
  advance(id: string, from: OrderStatus, event: OrderEvent): Promise<Order | null>;
  /** adds a message event without changing the status */
  addMessage(id: string, event: OrderEvent): Promise<Order | null>;
  /** removes the last status change made in the admin (never the payment). null when there is nothing to undo */
  undo(id: string, from: OrderStatus): Promise<Order | null>;
}

/** status before the last undoable step, or null */
export function undoTarget(order: Pick<Order, "status" | "events">): { index: number; previous: OrderStatus } | null {
  if (order.status === "paid") return null;
  const steps = order.events.map((e, index) => ({ e, index })).filter(({ e }) => !e.kind);
  const last = steps.at(-1);
  const before = steps.at(-2);
  if (!last || !before || last.e.status !== order.status) return null;
  return { index: last.index, previous: before.e.status };
}

// ---- postgres ----

type Row = Record<string, unknown>;

function fromRow(r: Row): Order {
  const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);
  return {
    id: r.id as string,
    number: (r.number as string) ?? null,
    status: r.status as OrderStatus,
    locale: r.locale as Locale,
    items: r.items as OrderItem[],
    returnId: r.return_id as ReturnId,
    details: r.details as CustomerDetails,
    lines: r.lines as PriceLine[],
    totalPence: Number(r.total_pence),
    stripeSessionId: (r.stripe_session_id as string) ?? null,
    paymentIntentId: (r.payment_intent_id as string) ?? null,
    trackToken: r.track_token as string,
    createdAt: iso(r.created_at)!,
    paidAt: iso(r.paid_at),
    emailsSentAt: iso(r.emails_sent_at),
    events: (r.events as OrderEvent[]) ?? [],
  };
}

function postgresStore(sql: NeonQueryFunction<false, false>): OrderStore {
  const one = async (rows: Row[]) => (rows[0] ? fromRow(rows[0]) : null);
  return {
    async create(o) {
      const rows = await sql`
        insert into orders (id, status, locale, items, return_id, details, lines, total_pence, track_token, events)
        values (${randomUUID()}, 'pending', ${o.locale}, ${JSON.stringify(o.items)}::jsonb, ${o.returnId},
                ${JSON.stringify(o.details)}::jsonb, ${JSON.stringify(o.lines)}::jsonb, ${o.totalPence},
                ${newToken()}, '[]'::jsonb)
        returning *`;
      return fromRow(rows[0]);
    },
    async setSession(id, sessionId) {
      await sql`update orders set stripe_session_id = ${sessionId} where id = ${id}`;
    },
    async markPaid(id, paymentIntentId) {
      const updated = await sql`
        update orders set
          status = 'paid',
          number = 'AP-' || lpad(nextval('order_number_seq')::text, 4, '0'),
          paid_at = now(),
          payment_intent_id = ${paymentIntentId},
          events = events || jsonb_build_array(jsonb_build_object('status', 'paid', 'at', now()))
        where id = ${id} and status in ('pending', 'cancelled')
        returning *`;
      return (await one(updated)) ?? this.byId(id);
    },
    async cancel(id) {
      await sql`update orders set status = 'cancelled' where id = ${id} and status = 'pending'`;
    },
    async claimEmails(id) {
      const rows = await sql`update orders set emails_sent_at = now() where id = ${id} and emails_sent_at is null returning id`;
      return rows.length === 1;
    },
    async releaseEmails(id) {
      await sql`update orders set emails_sent_at = null where id = ${id}`;
    },
    async byId(id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
      return one(await sql`select * from orders where id = ${id}`);
    },
    async byNumber(number) {
      return one(await sql`select * from orders where number = ${number}`);
    },
    async list() {
      const rows = await sql`select * from orders where number is not null order by paid_at desc limit 1000`;
      return rows.map(fromRow);
    },
    async advance(id, from, event) {
      return one(await sql`
        update orders set status = ${event.status}, events = events || jsonb_build_array(${JSON.stringify(event)}::jsonb)
        where id = ${id} and status = ${from}
        returning *`);
    },
    async addMessage(id, event) {
      return one(await sql`
        update orders set events = events || jsonb_build_array(${JSON.stringify(event)}::jsonb)
        where id = ${id} and number is not null
        returning *`);
    },
    async undo(id, from) {
      const order = await this.byId(id);
      const target = order && order.status === from ? undoTarget(order) : null;
      if (!order || !target) return null;
      const events = order.events.filter((_, i) => i !== target.index);
      return one(await sql`
        update orders set status = ${target.previous}, events = ${JSON.stringify(events)}::jsonb
        where id = ${id} and status = ${from} and jsonb_array_length(events) = ${order.events.length}
        returning *`);
    },
  };
}

// ---- json file (local dev only) ----

function fileStore(file: string): OrderStore {
  let queue: Promise<unknown> = Promise.resolve();
  // one change at a time, so two requests cannot both claim or both number an order
  function locked<T>(fn: (orders: Order[]) => T | Promise<T>): Promise<T> {
    const run = queue.then(async () => {
      let orders: Order[] = [];
      try {
        orders = JSON.parse(await fs.readFile(file, "utf8")) as Order[];
      } catch {}
      const result = await fn(orders);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, JSON.stringify(orders, null, 2));
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }
  const now = () => new Date().toISOString();
  return {
    create: (o) =>
      locked((orders) => {
        const order: Order = {
          ...o,
          id: randomUUID(),
          number: null,
          status: "pending",
          stripeSessionId: null,
          paymentIntentId: null,
          trackToken: newToken(),
          createdAt: now(),
          paidAt: null,
          emailsSentAt: null,
          events: [],
        };
        orders.push(order);
        return order;
      }),
    setSession: (id, sessionId) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (o) o.stripeSessionId = sessionId;
      }),
    markPaid: (id, paymentIntentId) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (!o) return null;
        if (o.status === "pending" || o.status === "cancelled") {
          const numbered = orders.filter((x) => x.number).length;
          o.status = "paid";
          o.number = formatNumber(FIRST_NUMBER + numbered);
          o.paidAt = now();
          o.paymentIntentId = paymentIntentId;
          o.events.push({ status: "paid", at: o.paidAt });
        }
        return o;
      }),
    cancel: (id) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (o?.status === "pending") o.status = "cancelled";
      }),
    claimEmails: (id) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (!o || o.emailsSentAt) return false;
        o.emailsSentAt = now();
        return true;
      }),
    releaseEmails: (id) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (o) o.emailsSentAt = null;
      }),
    byId: (id) => locked((orders) => orders.find((x) => x.id === id) ?? null),
    byNumber: (number) => locked((orders) => orders.find((x) => x.number === number) ?? null),
    list: () =>
      locked((orders) => orders.filter((o) => o.number).sort((a, b) => (b.paidAt ?? "").localeCompare(a.paidAt ?? ""))),
    advance: (id, from, event) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (!o || o.status !== from) return null;
        o.status = event.status;
        o.events.push(event);
        return o;
      }),
    addMessage: (id, event) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        if (!o?.number) return null;
        o.events.push(event);
        return o;
      }),
    undo: (id, from) =>
      locked((orders) => {
        const o = orders.find((x) => x.id === id);
        const target = o && o.status === from ? undoTarget(o) : null;
        if (!o || !target) return null;
        o.events.splice(target.index, 1);
        o.status = target.previous;
        return o;
      }),
  };
}

function newToken() {
  return randomBytes(18).toString("base64url");
}

let store: OrderStore | null = null;

export const databaseUrl = () => process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL || null;

export function orders(): OrderStore {
  if (store) return store;
  const url = databaseUrl();
  if (url) store = postgresStore(neon(url));
  else if (process.env.NODE_ENV !== "production") store = fileStore(path.join(process.cwd(), ".data", "orders.json"));
  else throw new Error("DATABASE_URL is not set");
  return store;
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  contact,
  countries,
  documentGroups,
  documents,
  returns,
  speeds,
  surcharges,
  type ReturnId,
  type SpeedId,
} from "@/data/settings";
import { formatPrice, itemTotal, orderLines, orderTotal, type OrderItem, type TranslationChoice } from "@/lib/pricing";
import { estimateBackBy, formatDay } from "@/lib/dates";
import { whatsappHref } from "@/lib/whatsapp";
import { PriceLines } from "@/components/PriceLines";
import { SlidingOptions } from "./SlidingOptions";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import styles from "./OrderWizard.module.css";
import { Arrow } from "@/components/Arrow";

type Step =
  | "act"
  | "certificare"
  | "tara"
  | "ambasada"
  | "viteza"
  | "traducere"
  | "acte"
  | "retur"
  | "date"
  | "verificare"
  | "gata";

type Draft = Partial<OrderItem>;

type Details = {
  name: string;
  email: string;
  phone: string;
  address: string;
  postcode: string;
  country: string;
  notes: string;
  terms: boolean;
};

type State = {
  items: Draft[];
  cur: number;
  returnId: ReturnId | null;
  details: Details;
  orderId?: string;
};

const STORAGE_KEY = "fa-order";

const emptyDetails: Details = {
  name: "",
  email: "",
  phone: "",
  address: "",
  postcode: "",
  country: "GB",
  notes: "",
  terms: false,
};

const initialState: State = { items: [{ countryCode: "RO", translation: "none" }], cur: 0, returnId: null, details: emptyDetails };

const stageOf: Record<Step, "docs" | "delivery" | "details" | "pay"> = {
  act: "docs",
  certificare: "docs",
  tara: "docs",
  ambasada: "docs",
  viteza: "docs",
  traducere: "docs",
  acte: "docs",
  retur: "delivery",
  date: "details",
  verificare: "pay",
  gata: "pay",
};

const isComplete = (d: Draft): d is OrderItem => Boolean(d.documentSlug && d.countryCode && d.speed && d.translation);

export function OrderWizard() {
  const t = useTranslations("order");
  const tl = useTranslations("lines");
  const tc = useTranslations("calc");
  const w = useTranslations("whatsapp");
  const locale = useLocale() as "ro" | "en";

  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>(initialState);
  const [step, setStep] = useState<Step>("act");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // restore: sessionStorage first (survives a language switch), then query from the calculator
  useEffect(() => {
    let next = initialState;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) next = JSON.parse(saved) as State;
    } catch {}
    const q = new URLSearchParams(window.location.search);
    const act = q.get("act");
    if (act && documents.some((d) => d.slug === act) && !next.items.some((i) => i.documentSlug === act)) {
      const item: Draft = { ...next.items[next.cur], documentSlug: act };
      const speed = q.get("viteza") as SpeedId | null;
      if (speed && speeds.some((s) => s.id === speed)) item.speed = speed;
      const tr = q.get("traducere") as TranslationChoice | null;
      if (tr) item.translation = tr;
      // nr = how many of this document, from the calculator's counter
      const nr = Math.min(10, Math.max(1, Number(q.get("nr")) || 1));
      const items = [...next.items];
      items.splice(next.cur, 1, ...Array.from({ length: nr }, () => ({ ...item })));
      next = { ...next, items };
      const ret = q.get("retur") as ReturnId | null;
      if (ret && returns.some((r) => r.id === ret)) next.returnId = ret;
    } else if (q.get("viteza") && !next.items[next.cur].speed) {
      const items = [...next.items];
      items[next.cur] = { ...items[next.cur], speed: q.get("viteza") as SpeedId };
      next = { ...next, items };
    }
    const pas = q.get("pas") as Step | null;
    setState(next);
    setStep(pas ?? "act");
    setToday(new Date());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  // browser back and forward move between steps
  useEffect(() => {
    const onPop = () => {
      const pas = new URLSearchParams(window.location.search).get("pas") as Step | null;
      setErrors({});
      setStep(pas ?? "act");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // move focus to the question when the step changes
  useEffect(() => {
    if (!ready) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step, ready]);

  useEffect(() => {
    if (Object.keys(errors).length) errorRef.current?.focus();
  }, [errors]);

  const go = useCallback((next: Step) => {
    setErrors({});
    setStep(next);
    window.history.pushState(null, "", `${window.location.pathname}?pas=${next}`);
  }, []);

  const item = state.items[state.cur] ?? {};
  const doc = documents.find((d) => d.slug === item.documentSlug);
  const country = countries.find((c) => c.code === item.countryCode);
  const complete = state.items.filter(isComplete);
  const lines = orderLines(complete, state.returnId);
  const total = orderTotal(complete, state.returnId);
  const previewItems = isComplete(item) ? complete : [...complete, ...(item.documentSlug ? [{ speed: "standard", translation: "none", countryCode: "RO", ...item } as OrderItem] : [])];
  const previewLines = orderLines(previewItems, state.returnId);
  const previewTotal = orderTotal(previewItems, state.returnId);

  const backBy = useMemo(() => {
    if (!today || !complete.length) return null;
    const slowest = Math.max(
      ...complete.map((i) => {
        const s = speeds.find((x) => x.id === i.speed)!;
        const d = documents.find((x) => x.slug === i.documentSlug);
        return s.workingDays + (d?.needsCertification ? 1 : 0);
      }),
    );
    const r = returns.find((x) => x.id === state.returnId);
    return estimateBackBy(today, slowest, r?.workingDays ?? 1);
  }, [today, complete, state.returnId]);

  function setItem(patch: Draft) {
    setState((s) => {
      const items = [...s.items];
      items[s.cur] = { ...items[s.cur], ...patch };
      return { ...s, items };
    });
  }

  function setDetails(patch: Partial<Details>) {
    setState((s) => ({ ...s, details: { ...s.details, ...patch } }));
  }

  // step flow
  function afterDocument() {
    if (!item.documentSlug) return setErrors({ document: t("documentQ") });
    go(doc?.needsCertification ? "certificare" : "tara");
  }
  function afterCountry() {
    if (!item.countryCode) return setErrors({ country: t("countryQ") });
    if (item.countryCode === "other" || (country && !country.hague)) return go("ambasada");
    go("viteza");
  }
  function afterSpeed() {
    if (!item.speed) return setErrors({ speed: t("speedQ") });
    if (doc?.fixedTranslation) return go("traducere");
    setItem({ translation: "none" });
    go("acte");
  }
  function afterTranslation() {
    go("acte");
  }
  function addAnother() {
    setState((s) => ({ ...s, items: [...s.items.filter(isComplete), { countryCode: "RO", translation: "none" }], cur: s.items.filter(isComplete).length }));
    go("act");
  }
  function editItem(index: number) {
    setState((s) => ({ ...s, cur: index }));
    go("act");
  }
  function removeItem(index: number) {
    setState((s) => {
      const items = s.items.filter((_, i) => i !== index);
      return { ...s, items: items.length ? items : initialState.items, cur: 0 };
    });
  }
  function afterBasket() {
    setState((s) => ({ ...s, items: s.items.filter(isComplete), cur: Math.max(0, s.items.filter(isComplete).length - 1) }));
    go("retur");
  }
  function afterReturn() {
    if (!state.returnId) return setErrors({ return: t("returnQ") });
    go("date");
  }
  function afterDetails() {
    const d = state.details;
    const e: Record<string, string> = {};
    if (d.name.trim().length < 3) e.name = t("errors.name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = t("errors.email");
    if (d.phone.replace(/[^\d]/g, "").length < 9) e.phone = t("errors.phone");
    if (state.returnId !== "pickup") {
      if (d.address.trim().length < 5) e.address = t("errors.address");
      if (d.postcode.trim().length < 3) e.postcode = t("errors.postcode");
    }
    if (!d.terms) e.terms = t("errors.terms");
    if (Object.keys(e).length) return setErrors(e);
    go("verificare");
  }
  function pay() {
    // demo: the real build creates a Stripe Checkout session on the server here
    setState((s) => ({ ...s, orderId: "AP-0042" }));
    go("gata");
  }

  function back() {
    const prev: Partial<Record<Step, Step>> = {
      certificare: "act",
      tara: doc?.needsCertification ? "certificare" : "act",
      ambasada: "tara",
      viteza: "tara",
      traducere: "viteza",
      acte: doc?.fixedTranslation ? "traducere" : "viteza",
      retur: "acte",
      date: "retur",
      verificare: "date",
    };
    const p = prev[step];
    if (p) go(p);
  }

  if (!ready) return <div className={styles.loading} aria-hidden="true" />;

  const stage = stageOf[step];
  const stages = ["docs", "delivery", "details", "pay"] as const;
  const docName = (slug?: string) => documents.find((d) => d.slug === slug)?.name[locale] ?? "";
  const countryName = (code?: string) =>
    code === "other" ? t("countryOther") : (countries.find((c) => c.code === code)?.name[locale] ?? "");
  const speedName = (id?: string) => speeds.find((s) => s.id === id)?.name[locale] ?? "";
  const translationName = (tr?: string) =>
    tr === "ro" ? t("translationRo") : tr === "en" ? t("translationEn") : t("translationNone");

  const errorList = Object.entries(errors);
  const errorSummary = errorList.length > 0 && (
    <div className={styles.errorSummary} role="alert" tabIndex={-1} ref={errorRef}>
      <h2>{t("errorsTitle")}</h2>
      <ul>
        {errorList.map(([field, msg]) => (
          <li key={field}>
            <a href={`#f-${field}`}>{msg}</a>
          </li>
        ))}
      </ul>
    </div>
  );

  const heading = (text: string) => (
    <h1 className={styles.question} tabIndex={-1} ref={headingRef}>
      {text}
    </h1>
  );

  const backLink = (
    <button type="button" className={styles.back} onClick={back}>
      <Arrow back /> {t("back")}
    </button>
  );

  const cont = (onClick: () => void) => (
    <div className={styles.actions}>
      <button type="button" className="btn btn-primary" onClick={onClick}>
        {t("continue")}
      </button>
    </div>
  );

  // ---- steps ----
  let content: React.ReactNode = null;

  if (step === "act") {
    const q = query.trim().toLowerCase();
    const filtered = documents.filter((d) => !q || d.name[locale].toLowerCase().includes(q) || d.name.en.toLowerCase().includes(q));
    content = (
      <>
        {errorSummary}
        {heading(t("documentQ"))}
        <p className={styles.hint}>{t("documentHint")}</p>
        <div className={styles.search}>
          <label className="visually-hidden" htmlFor="doc-search">
            {t("documentSearch")}
          </label>
          <input
            id="doc-search"
            className="input"
            type="search"
            placeholder={t("documentSearch")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </div>
        <fieldset className={styles.fieldset} id="f-document">
          <legend className="visually-hidden">{t("documentQ")}</legend>
          {documentGroups.map((g) => {
            const list = filtered.filter((d) => d.group === g.id);
            if (!list.length) return null;
            return (
              <div key={g.id} className={styles.group}>
                <h2 className={styles.groupTitle}>{g.name[locale]}</h2>
                <SlidingOptions>
                  {list.map((d) => (
                    <label key={d.slug} className={styles.option}>
                      <input
                        type="radio"
                        name="document"
                        value={d.slug}
                        checked={item.documentSlug === d.slug}
                        onChange={() => setItem({ documentSlug: d.slug, translation: "none" })}
                      />
                      <span className={styles.optionBody}>
                        <span className={styles.optionTitle}>{d.name[locale]}</span>
                        {d.needsCertification && (
                          <span className={styles.optionMeta}>
                            + {tl("certification").toLowerCase()} · {formatPrice(surcharges.certification, locale)}
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                </SlidingOptions>
              </div>
            );
          })}
          {!filtered.length && <p className={styles.hint}>{t("documentNone")}</p>}
        </fieldset>
        <p className={styles.aside}>
          <a className="text-link" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
            {t("documentMissing")}
          </a>
        </p>
        {cont(afterDocument)}
      </>
    );
  }

  if (step === "certificare" && doc) {
    content = (
      <>
        {backLink}
        {heading(t("certTitle"))}
        <p className={styles.body}>
          {t("certBody", { doc: doc.name[locale].toLowerCase(), price: formatPrice(surcharges.certification, locale) })}
        </p>
        {cont(() => go("tara"))}
      </>
    );
  }

  if (step === "tara") {
    content = (
      <>
        {backLink}
        {errorSummary}
        {heading(t("countryQ"))}
        <p className={styles.hint}>{t("countryHint")}</p>
        <div className="field">
          <label className="label" htmlFor="f-country">
            {t("country")}
          </label>
          <select
            id="f-country"
            className="select"
            value={item.countryCode ?? ""}
            onChange={(e) => setItem({ countryCode: e.target.value })}
          >
            {[...countries]
              .sort((a, b) => (a.code === "RO" ? -1 : b.code === "RO" ? 1 : a.name[locale].localeCompare(b.name[locale], locale)))
              .map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name[locale]}
                </option>
              ))}
            <option value="other">{t("countryOther")}</option>
          </select>
        </div>
        {cont(afterCountry)}
      </>
    );
  }

  if (step === "ambasada") {
    const other = item.countryCode === "other";
    const name = countryName(item.countryCode);
    content = (
      <>
        {backLink}
        {heading(other ? t("otherTitle") : t("embassyTitle", { country: name }))}
        <p className={styles.body}>{other ? t("otherBody") : t("embassyBody")}</p>
        <div className={styles.actions}>
          <a
            className="btn btn-primary"
            href={whatsappHref(`${w("prefill")} ${docName(item.documentSlug)} · ${other ? "" : name}`.trim())}
            target="_blank"
            rel="noopener"
          >
            <WhatsAppIcon size={20} />
            {t("embassyCta")}
          </a>
          <button type="button" className="btn btn-quiet" onClick={() => go("tara")}>
            {t("embassyBack")}
          </button>
        </div>
      </>
    );
  }

  if (step === "viteza") {
    content = (
      <>
        {backLink}
        {errorSummary}
        {heading(t("speedQ"))}
        <p className={styles.hint}>{t("speedHint")}</p>
        <fieldset className={styles.fieldset} id="f-speed">
          <legend className="visually-hidden">{t("speedQ")}</legend>
          <SlidingOptions>
            {speeds.map((s) => (
              <label key={s.id} className={styles.option}>
                <input type="radio" name="speed" value={s.id} checked={item.speed === s.id} onChange={() => setItem({ speed: s.id })} />
                <span className={styles.optionBody}>
                  <span className={styles.optionRow}>
                    <span className={styles.optionTitle}>{s.name[locale]}</span>
                    <span className={styles.optionPrice}>{formatPrice(s.fcdoFee + s.serviceFee, locale)}</span>
                  </span>
                  <span className={styles.optionMeta}>{s.note[locale]}</span>
                </span>
              </label>
            ))}
          </SlidingOptions>
        </fieldset>
        <div className={styles.callout}>
          <strong>{t("sameDayTitle")}</strong> {t("sameDayBody")}{" "}
          <a className="text-link" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
            WhatsApp
          </a>
        </div>
        {cont(afterSpeed)}
      </>
    );
  }

  if (step === "traducere") {
    const options: { id: TranslationChoice; label: string }[] = [
      { id: "none", label: t("translationNone") },
      { id: "ro", label: t("translationRo") },
      { id: "en", label: t("translationEn") },
    ];
    content = (
      <>
        {backLink}
        {heading(t("translationQ"))}
        <p className={styles.hint}>{t("translationHint")}</p>
        <fieldset className={styles.fieldset}>
          <legend className="visually-hidden">{t("translationQ")}</legend>
          <SlidingOptions>
            {options.map((o) => (
              <label key={o.id} className={styles.option}>
                <input
                  type="radio"
                  name="translation"
                  value={o.id}
                  checked={(item.translation ?? "none") === o.id}
                  onChange={() => setItem({ translation: o.id })}
                />
                <span className={styles.optionBody}>
                  <span className={styles.optionRow}>
                    <span className={styles.optionTitle}>{o.label}</span>
                    {o.id !== "none" && <span className={styles.optionPrice}>+ {formatPrice(surcharges.translation, locale)}</span>}
                  </span>
                </span>
              </label>
            ))}
          </SlidingOptions>
        </fieldset>
        {cont(afterTranslation)}
      </>
    );
  }

  if (step === "acte") {
    content = (
      <>
        {backLink}
        {heading(t("basketQ"))}
        <p className={styles.hint}>{t("basketHint")}</p>
        <ul className={styles.basket}>
          {state.items.map((i, idx) =>
            isComplete(i) ? (
              <li key={idx} className={styles.basketItem}>
                <div className={styles.basketMain}>
                  <span className={styles.optionMeta}>{t("documentN", { n: idx + 1 })}</span>
                  <strong>{docName(i.documentSlug)}</strong>
                  <span className={styles.optionMeta}>
                    {countryName(i.countryCode)} · {speedName(i.speed)}
                    {i.translation !== "none" && ` · ${translationName(i.translation)}`}
                  </span>
                </div>
                <div className={styles.basketSide}>
                  <span className={styles.optionPrice}>{formatPrice(itemTotal(i), locale)}</span>
                  <span className={styles.basketLinks}>
                    <button type="button" className={styles.linkBtn} onClick={() => editItem(idx)}>
                      {t("change")}
                      <span className="visually-hidden"> {docName(i.documentSlug)}</span>
                    </button>
                    <button type="button" className={styles.linkBtn} onClick={() => removeItem(idx)}>
                      {t("remove")}
                      <span className="visually-hidden"> {docName(i.documentSlug)}</span>
                    </button>
                  </span>
                </div>
              </li>
            ) : null,
          )}
        </ul>
        {doc && !doc.fixedTranslation && <p className={styles.aside}>{t("translationOther")}</p>}
        <div className={styles.actions}>
          <button type="button" className="btn btn-primary" onClick={afterBasket} disabled={!complete.length}>
            {t("continue")}
          </button>
          <button type="button" className="btn btn-secondary" onClick={addAnother}>
            + {t("addAnother")}
          </button>
        </div>
      </>
    );
  }

  if (step === "retur") {
    content = (
      <>
        {backLink}
        {errorSummary}
        {heading(t("returnQ"))}
        <p className={styles.hint}>{t("returnHint")}</p>
        <fieldset className={styles.fieldset} id="f-return">
          <legend className="visually-hidden">{t("returnQ")}</legend>
          <SlidingOptions>
            {returns.map((r) => (
              <label key={r.id} className={styles.option}>
                <input
                  type="radio"
                  name="return"
                  value={r.id}
                  checked={state.returnId === r.id}
                  onChange={() => setState((s) => ({ ...s, returnId: r.id, details: { ...s.details, country: r.id === "dhl" ? "RO" : "GB" } }))}
                />
                <span className={styles.optionBody}>
                  <span className={styles.optionRow}>
                    <span className={styles.optionTitle}>{r.name[locale]}</span>
                    <span className={styles.optionPrice}>{formatPrice(r.price, locale)}</span>
                  </span>
                  <span className={styles.optionMeta}>{r.note[locale]}</span>
                </span>
              </label>
            ))}
          </SlidingOptions>
        </fieldset>
        {cont(afterReturn)}
      </>
    );
  }

  if (step === "date") {
    const d = state.details;
    const field = (
      key: "name" | "email" | "phone" | "address" | "postcode",
      type: string,
      autoComplete: string,
      hint?: string,
    ) => (
      <div className="field">
        <label className="label" htmlFor={`f-${key}`}>
          {t(key)}
        </label>
        {hint && (
          <p className="hint" id={`h-${key}`}>
            {hint}
          </p>
        )}
        {errors[key] && (
          <p className="error-text" id={`e-${key}`}>
            {errors[key]}
          </p>
        )}
        <input
          id={`f-${key}`}
          className="input"
          type={type}
          autoComplete={autoComplete}
          value={d[key]}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={[hint ? `h-${key}` : "", errors[key] ? `e-${key}` : ""].filter(Boolean).join(" ") || undefined}
          onChange={(e) => setDetails({ [key]: e.target.value })}
        />
      </div>
    );
    content = (
      <>
        {backLink}
        {errorSummary}
        {heading(t("detailsQ"))}
        <p className={styles.hint}>{t("detailsHint")}</p>
        <div className={styles.form}>
          {field("name", "text", "name")}
          {field("email", "email", "email", t("emailHint"))}
          {field("phone", "tel", "tel", t("phoneHint"))}
          {state.returnId !== "pickup" && (
            <>
              {field("address", "text", "street-address", t("addressHint"))}
              <div className={styles.formRow}>
                {field("postcode", "text", "postal-code")}
                <div className="field">
                  <label className="label" htmlFor="f-dcountry">
                    {t("country")}
                  </label>
                  <select id="f-dcountry" className="select" value={d.country} onChange={(e) => setDetails({ country: e.target.value })}>
                    <option value="GB">{locale === "ro" ? "Regatul Unit" : "United Kingdom"}</option>
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name[locale]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
          <div className="field">
            <label className="label" htmlFor="f-notes">
              {t("notes")}
            </label>
            <textarea id="f-notes" className="input" rows={3} value={d.notes} onChange={(e) => setDetails({ notes: e.target.value })} />
          </div>
          <div className="field">
            {errors.terms && (
              <p className="error-text" id="e-terms">
                {errors.terms}
              </p>
            )}
            <label className={styles.checkbox}>
              <input
                id="f-terms"
                type="checkbox"
                checked={d.terms}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? "e-terms" : undefined}
                onChange={(e) => setDetails({ terms: e.target.checked })}
              />
              <span>{t("terms")}</span>
            </label>
          </div>
        </div>
        {cont(afterDetails)}
      </>
    );
  }

  if (step === "verificare") {
    const r = returns.find((x) => x.id === state.returnId);
    const d = state.details;
    content = (
      <>
        {backLink}
        {heading(t("reviewQ"))}
        <h2 className={styles.reviewTitle}>{t("reviewDocs")}</h2>
        {complete.map((i, idx) => (
          <div key={idx} className={styles.reviewCard}>
            <div className={styles.reviewHead}>
              <strong>{docName(i.documentSlug)}</strong>
              <button type="button" className={styles.linkBtn} onClick={() => editItem(idx)}>
                {t("change")}
                <span className="visually-hidden"> {docName(i.documentSlug)}</span>
              </button>
            </div>
            <dl className={styles.reviewList}>
              <div>
                <dt>{t("reviewCountry")}</dt>
                <dd>{countryName(i.countryCode)}</dd>
              </div>
              <div>
                <dt>{t("reviewSpeed")}</dt>
                <dd>{speedName(i.speed)}</dd>
              </div>
              {documents.find((x) => x.slug === i.documentSlug)?.fixedTranslation && (
                <div>
                  <dt>{t("reviewTranslation")}</dt>
                  <dd>{translationName(i.translation)}</dd>
                </div>
              )}
            </dl>
          </div>
        ))}
        <h2 className={styles.reviewTitle}>{t("reviewReturn")}</h2>
        <div className={styles.reviewCard}>
          <div className={styles.reviewHead}>
            <strong>{r?.name[locale]}</strong>
            <button type="button" className={styles.linkBtn} onClick={() => go("retur")}>
              {t("change")}
            </button>
          </div>
        </div>
        <h2 className={styles.reviewTitle}>{t("reviewDetails")}</h2>
        <div className={styles.reviewCard}>
          <div className={styles.reviewHead}>
            <strong>{d.name}</strong>
            <button type="button" className={styles.linkBtn} onClick={() => go("date")}>
              {t("change")}
            </button>
          </div>
          <p className={styles.optionMeta}>
            {d.email} · {d.phone}
            {state.returnId !== "pickup" && (
              <>
                <br />
                {d.address}, {d.postcode}, {countryName(d.country) || (locale === "ro" ? "Regatul Unit" : "United Kingdom")}
              </>
            )}
          </p>
        </div>
        <div className={styles.reviewTotal}>
          <PriceLines lines={lines} total={total} />
          {backBy && (
            <p className={styles.backBy}>
              <span className={styles.dot} aria-hidden="true" />
              <span>
                <strong>{tc(state.returnId === "pickup" ? "collectFrom" : "backBy", { date: formatDay(backBy, locale) })}</strong>{" "}
                <span className="muted">{tc("backByNote")}</span>
              </span>
            </p>
          )}
        </div>
        <div className={styles.actions}>
          <button type="button" className="btn btn-primary btn-block" onClick={pay}>
            <LockIcon />
            {t("pay", { amount: formatPrice(total, locale) })}
          </button>
        </div>
        <p className={styles.aside}>{t("payNote")}</p>
        <p className={styles.demo}>{t("demoNote")}</p>
      </>
    );
  }

  if (step === "gata") {
    const id = state.orderId ?? "AP-0042";
    content = (
      <>
        <div className={styles.doneMark} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {heading(t("doneTitle", { id }))}
        <p className={styles.body}>{t("doneLead", { email: state.details.email || "email" })}</p>

        <h2 className={styles.reviewTitle}>{t("doneSteps")}</h2>
        <ol className={styles.doneSteps}>
          <li>{t("done1")}</li>
          <li>{t("done2")}</li>
          <li>{t("done3")}</li>
        </ol>

        <div className={styles.addressCard}>
          <p className={styles.optionMeta}>{t("doneAddress")}</p>
          <p className={styles.address}>
            {contact.company}
            <br />
            {id}
            <br />
            {contact.address}
          </p>
        </div>

        <div className={styles.actions}>
          <button type="button" className="btn btn-primary" disabled title={t("demoNote")}>
            {t("doneCover")}
          </button>
          <Link href={{ pathname: "/urmareste/[id]", params: { id } }} className="btn btn-secondary">
            {t("doneTrack")}
          </Link>
        </div>
        <p className={styles.aside}>{t("doneTrackBody")}</p>
        <p className={styles.aside}>
          <a className="text-link" href={whatsappHref(`${w("prefill")} ${id}`)} target="_blank" rel="noopener">
            {t("doneHelp", { id })}
          </a>
        </p>
      </>
    );
  }

  const showSummary = step !== "gata" && step !== "verificare";
  const sumLines = step === "act" || step === "certificare" || step === "tara" || step === "viteza" || step === "traducere" ? previewLines : lines;
  const sumTotal = sumLines === previewLines ? previewTotal : total;

  return (
    <div className={styles.layout}>
      {step !== "gata" && (
        <ol className={styles.stages} aria-label={t("title")}>
          {stages.map((s) => (
            <li
              key={s}
              className={s === stage ? styles.stageCurrent : stages.indexOf(s) < stages.indexOf(stage) ? styles.stageDone : ""}
              aria-current={s === stage ? "step" : undefined}
            >
              {t(`stages.${s}`)}
            </li>
          ))}
        </ol>
      )}

      <div className={styles.grid}>
        <div className={styles.main}>{content}</div>

        {showSummary && (
          <aside className={`${styles.summary} ${summaryOpen ? styles.summaryOpen : ""}`} aria-label={t("summary")}>
            <div className={styles.summaryInner}>
              <h2 className={styles.summaryTitle}>{t("summary")}</h2>
              {previewItems.length ? (
                <>
                  <ul className={styles.summaryItems}>
                    {previewItems.map((i, idx) => (
                      <li key={idx}>
                        <span>{docName(i.documentSlug)}</span>
                        <span className={styles.optionMeta}>{formatPrice(itemTotal(i), locale)}</span>
                      </li>
                    ))}
                  </ul>
                  <PriceLines lines={sumLines} total={sumTotal} />
                  {backBy && state.returnId && (
                    <p className={styles.backBy}>
                      <span className={styles.dot} aria-hidden="true" />
                      <span>
                        {tc(state.returnId === "pickup" ? "collectFrom" : "backBy", { date: formatDay(backBy, locale) })}{" "}
                        <span className="muted">{tc("backByNote")}</span>
                      </span>
                    </p>
                  )}
                </>
              ) : (
                <p className={styles.optionMeta}>{t("empty")}</p>
              )}
            </div>
            {/* mobile: sticky total bar */}
            <div className={styles.bar}>
              <span>
                <span className={styles.optionMeta}>{tl("total")}</span>
                <strong>{formatPrice(sumTotal, locale)}</strong>
              </span>
              <button type="button" className={styles.linkBtn} aria-expanded={summaryOpen} onClick={() => setSummaryOpen((o) => !o)}>
                {summaryOpen ? t("hideSummary") : t("showSummary")}
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

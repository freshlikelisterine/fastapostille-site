"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  contact,
  countries,
  dhlZonePrices,
  documentGroups,
  documents,
  returns,
  speeds,
  surcharges,
  translationLanguages,
  type ReturnId,
  type SpeedId,
} from "@/data/settings";
import {
  formatPrice,
  itemTotals,
  orderLines,
  orderTotal,
  returnPrice,
  startingPrice,
  type OrderItem,
  type TranslationChoice,
} from "@/lib/pricing";
import { estimateBackBy, formatDay } from "@/lib/dates";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import { PriceLines } from "@/components/PriceLines";
import { SlidingOptions } from "./SlidingOptions";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import styles from "./OrderWizard.module.css";
import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";

type Step =
  | "document"
  | "certification"
  | "country"
  | "embassy"
  | "speed"
  | "translation"
  | "documents"
  | "return"
  | "details"
  | "review";

type Draft = Partial<OrderItem>;

type Details = {
  name: string;
  email: string;
  phone: string;
  address: string;
  postcode: string;
  country: string;
  notes: string;
  /** optional, YYYY-MM-DD */
  deadline: string;
  terms: boolean;
  authority: boolean;
  startNow: boolean;
};

type State = {
  items: Draft[];
  cur: number;
  returnId: ReturnId | null;
  details: Details;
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
  deadline: "",
  terms: false,
  authority: false,
  startNow: false,
};

const initialState: State = { items: [{ translation: "none" }], cur: 0, returnId: null, details: emptyDetails };

const stageOf: Record<Step, "docs" | "delivery" | "details" | "pay"> = {
  document: "docs",
  certification: "docs",
  country: "docs",
  embassy: "docs",
  speed: "docs",
  translation: "docs",
  documents: "docs",
  return: "delivery",
  details: "details",
  review: "pay",
};

const isStep = (s: string | null): s is Step => s !== null && s in stageOf;

const isComplete = (d: Draft): d is OrderItem => Boolean(d.documentSlug && d.countryCode && d.speed && d.translation);

export function OrderWizard({ testMode = false }: { testMode?: boolean }) {
  const t = useTranslations("order");
  const tl = useTranslations("lines");
  const tc = useTranslations("calc");
  const w = useTranslations("whatsapp");
  const locale = useLocale() as "ro" | "en";

  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>(initialState);
  const [step, setStep] = useState<Step>("document");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<"error" | "unavailable" | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // restore: sessionStorage first (survives a language switch), then query from the calculator
  useEffect(() => {
    let next = initialState;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as State;
        // drafts saved by an older version may miss fields, or use a return option that no longer exists
        next = {
          ...parsed,
          returnId: returns.some((r) => r.id === parsed.returnId) ? parsed.returnId : null,
          details: { ...emptyDetails, ...parsed.details },
        };
      }
    } catch {}
    const q = new URLSearchParams(window.location.search);
    const act = q.get("doc");
    if (act && documents.some((d) => d.slug === act) && !next.items.some((i) => i.documentSlug === act)) {
      const item: Draft = { ...next.items[next.cur], documentSlug: act };
      const speed = q.get("speed") as SpeedId | null;
      if (speed && speeds.some((s) => s.id === speed)) item.speed = speed;
      const tr = q.get("translation") as TranslationChoice | null;
      if (tr) item.translation = tr;
      // copies = how many of this document, from the calculator's counter
      const nr = Math.min(10, Math.max(1, Number(q.get("copies")) || 1));
      const items = [...next.items];
      items.splice(next.cur, 1, ...Array.from({ length: nr }, () => ({ ...item })));
      next = { ...next, items };
      const ret = q.get("return") as ReturnId | null;
      if (ret && returns.some((r) => r.id === ret)) next.returnId = ret;
    } else if (q.get("speed") && !next.items[next.cur].speed) {
      const items = [...next.items];
      items[next.cur] = { ...items[next.cur], speed: q.get("speed") as SpeedId };
      next = { ...next, items };
    }
    const pas = q.get("step");
    setState(next);
    setStep(isStep(pas) ? pas : "document");
    setToday(new Date());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  // browser back and forward move between steps
  useEffect(() => {
    const onPop = () => {
      const pas = new URLSearchParams(window.location.search).get("step");
      setErrors({});
      setStep(isStep(pas) ? pas : "document");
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

  // coming back from Stripe with the browser's back button restores the page as it was: unlock the button
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setPaying(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  useEffect(() => {
    if (Object.keys(errors).length) errorRef.current?.focus();
  }, [errors]);

  const go = useCallback((next: Step) => {
    setErrors({});
    setStep(next);
    window.history.pushState(null, "", `${window.location.pathname}?step=${next}`);
  }, []);

  const item = state.items[state.cur] ?? {};
  const doc = documents.find((d) => d.slug === item.documentSlug);
  const country = countries.find((c) => c.code === item.countryCode);
  const complete = state.items.filter(isComplete);
  const retCountry = state.details.country;
  const lines = orderLines(complete, state.returnId, retCountry);
  const total = orderTotal(complete, state.returnId, retCountry);
  const previewItems = isComplete(item) ? complete : [...complete, ...(item.documentSlug ? [{ speed: "standard", translation: "none", countryCode: "RO", ...item } as OrderItem] : [])];
  const previewLines = orderLines(previewItems, state.returnId, retCountry);
  const previewTotal = orderTotal(previewItems, state.returnId, retCountry);
  const previewTotals = itemTotals(previewItems);
  // price of each item in state.items (incomplete ones get 0)
  const completeTotals = itemTotals(complete);
  const totalsByItem = (() => {
    let k = 0;
    return state.items.map((i) => (isComplete(i) ? completeTotals[k++] : 0));
  })();
  const ret = returns.find((r) => r.id === state.returnId);
  const pickup = ret?.region === "pickup";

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
    if (!item.documentSlug) return setErrors({ document: t("errors.choose") });
    go(doc?.needsCertification ? "certification" : "country");
  }
  function afterCountry() {
    if (!item.countryCode) return setErrors({ country: t("errors.choose") });
    if (item.countryCode === "other" || (country && !country.hague)) return go("embassy");
    go("speed");
  }
  function afterSpeed() {
    if (!item.speed) return setErrors({ speed: t("errors.choose") });
    if (doc?.fixedTranslation) return go("translation");
    setItem({ translation: "none" });
    go("documents");
  }
  function afterTranslation() {
    go("documents");
  }
  function addAnother() {
    setState((s) => {
      const done = s.items.filter(isComplete);
      // most orders go to one country: start the next document with the last one's
      return { ...s, items: [...done, { countryCode: done.at(-1)?.countryCode, translation: "none" }], cur: done.length };
    });
    go("document");
  }
  function editItem(index: number) {
    setState((s) => ({ ...s, cur: index }));
    go("document");
  }
  function removeItem(index: number) {
    setState((s) => {
      const items = s.items.filter((_, i) => i !== index);
      return { ...s, items: items.length ? items : initialState.items, cur: 0 };
    });
  }
  function afterBasket() {
    setState((s) => ({ ...s, items: s.items.filter(isComplete), cur: Math.max(0, s.items.filter(isComplete).length - 1) }));
    go("return");
  }
  function chooseReturn(id: ReturnId) {
    const region = returns.find((r) => r.id === id)?.region;
    setState((s) => {
      const abroadCountry = s.details.country !== "GB" ? s.details.country : "RO";
      return { ...s, returnId: id, details: { ...s.details, country: region === "abroad" ? abroadCountry : "GB" } };
    });
  }
  function afterReturn() {
    if (!state.returnId) return setErrors({ return: t("errors.choose") });
    if (ret?.region === "abroad" && !countries.some((c) => c.code === state.details.country))
      return setErrors({ dcountry: t("errors.country") });
    go("details");
  }
  function afterDetails() {
    const d = state.details;
    const e: Record<string, string> = {};
    if (d.name.trim().length < 3) e.name = t("errors.name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = t("errors.email");
    if (d.phone.replace(/[^\d]/g, "").length < 9) e.phone = t("errors.phone");
    if (!pickup) {
      if (d.address.trim().length < 5) e.address = t("errors.address");
      if (d.postcode.trim().length < 3) e.postcode = t("errors.postcode");
    }
    if (!d.authority) e.authority = t("errors.authority");
    if (!d.startNow) e.startNow = t("errors.startNow");
    if (!d.terms) e.terms = t("errors.terms");
    if (Object.keys(e).length) return setErrors(e);
    go("review");
  }
  async function pay() {
    if (paying) return;
    setPaying(true);
    setPayError(null);
    try {
      // static preview: there is no server, so online payment is off
      if (process.env.NEXT_PUBLIC_BASE_PATH !== undefined) throw new Error("unavailable");
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ locale, items: complete, returnId: state.returnId, details: state.details }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string };
      if (res.status === 503) throw new Error("unavailable");
      if (!res.ok || !data.url) throw new Error("error");
      window.location.assign(data.url);
    } catch (err) {
      setPayError(err instanceof Error && err.message === "unavailable" ? "unavailable" : "error");
      setPaying(false);
    }
  }

  function back() {
    const prev: Partial<Record<Step, Step>> = {
      certification: "document",
      country: doc?.needsCertification ? "certification" : "document",
      embassy: "country",
      speed: "country",
      translation: "speed",
      documents: doc?.fixedTranslation ? "translation" : "speed",
      return: "documents",
      details: "return",
      review: "details",
    };
    const p = prev[step];
    if (p) go(p);
  }

  if (!ready) return <div className={styles.loading} aria-hidden="true" />;

  const stage = stageOf[step];
  const stages = ["docs", "delivery", "details", "pay"] as const;
  const docName = (slug?: string) => documents.find((d) => d.slug === slug)?.name[locale] ?? "";
  const countryName = (code?: string) =>
    code === "other"
      ? t("countryOther")
      : code === "GB"
        ? locale === "ro"
          ? "Regatul Unit"
          : "United Kingdom"
        : (countries.find((c) => c.code === code)?.name[locale] ?? "");
  const speedName = (id?: string) => speeds.find((s) => s.id === id)?.name[locale] ?? "";
  const translationName = (tr?: string) => (!tr || tr === "none" ? t("translationNone") : t(`translationShort.${tr}`));

  // one problem: show its message. several: a count plus short field names, because each
  // field already shows its own message below, and a long list would fill a phone screen
  const errorList = Object.entries(errors);
  const boxKeys = ["authority", "startNow", "terms"];
  const shortLabels = { name: t("name"), email: t("email"), phone: t("phone"), address: t("address"), postcode: t("postcode") } as Record<string, string>;
  const errorChips: { field: string; label: string }[] = [];
  for (const [field, msg] of errorList) {
    if (boxKeys.includes(field)) {
      if (!errorChips.some((c) => c.label === t("errorsBoxes"))) errorChips.push({ field, label: t("errorsBoxes") });
    } else errorChips.push({ field, label: shortLabels[field] ?? msg });
  }
  const errorSummary = errorList.length > 0 && (
    <div className={styles.errorSummary} role="alert" tabIndex={-1} ref={errorRef}>
      {errorList.length === 1 ? (
        <p className={styles.errorSingle}>
          <a href={`#f-${errorList[0][0]}`}>{errorList[0][1]}</a>
        </p>
      ) : (
        <>
          <h2>{t("errorsTitle", { count: errorList.length })}</h2>
          <p className={styles.errorHint}>{t("errorsHint")}</p>
          <ul>
            {errorChips.map((c) => (
              <li key={c.field}>
                <a href={`#f-${c.field}`}>{c.label}</a>
              </li>
            ))}
          </ul>
        </>
      )}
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

  if (step === "document") {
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

  if (step === "certification" && doc) {
    content = (
      <>
        {backLink}
        {heading(t("certTitle"))}
        <p className={styles.body}>
          {t("certBody", { doc: doc.name[locale].toLowerCase(), price: formatPrice(surcharges.certification, locale) })}
        </p>
        {cont(() => go("country"))}
      </>
    );
  }

  if (step === "country") {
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
            <option value="" disabled>
              {t("countryChoose")}
            </option>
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

  if (step === "embassy") {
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
          <button type="button" className="btn btn-quiet" onClick={() => go("country")}>
            {t("embassyBack")}
          </button>
        </div>
      </>
    );
  }

  if (step === "speed") {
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
                    <span className={styles.optionPrice}>{formatPrice(startingPrice(s), locale)}</span>
                  </span>
                  <span className={styles.optionMeta}>{s.note[locale]}</span>
                  {s.orderTotals && s.orderTotals.length > 1 && (
                    <span className={styles.optionMeta}>{t("nextdayMore", { price: formatPrice(s.orderTotals[1], locale) })}</span>
                  )}
                </span>
              </label>
            ))}
          </SlidingOptions>
        </fieldset>
        <div className={styles.callout}>
          <strong>{t("sameDayTitle")}</strong> {t("sameDayBody")}{" "}
          <a className="text-link" href={telHref()}>
            {t("sameDayCta", { phone: contact.phoneDisplay })}
          </a>
        </div>
        {cont(afterSpeed)}
      </>
    );
  }

  if (step === "translation") {
    const options: { id: TranslationChoice; label: string }[] = [
      { id: "none", label: t("translationNone") },
      ...translationLanguages.map((lang) => ({ id: lang, label: t(`translationInto.${lang}`) })),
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

  if (step === "documents") {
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
                  <span className={styles.optionPrice}>{formatPrice(totalsByItem[idx], locale)}</span>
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

  if (step === "return") {
    const regions = [
      { id: "uk", title: t("returnUk") },
      { id: "abroad", title: t("returnAbroad") },
      { id: "pickup", title: t("returnPickup") },
    ] as const;
    const abroadCountries = [...countries].sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
    content = (
      <>
        {backLink}
        {errorSummary}
        {heading(t("returnQ"))}
        <p className={styles.hint}>{t("returnHint")}</p>
        <fieldset className={styles.fieldset} id="f-return">
          <legend className="visually-hidden">{t("returnQ")}</legend>
          {regions.map((g) => (
            <div key={g.id} className={styles.group}>
              <h2 className={styles.groupTitle}>{g.title}</h2>
              <SlidingOptions>
                {returns
                  .filter((r) => r.region === g.id)
                  .map((r) => {
                    const chosen = state.returnId === r.id;
                    const price = r.byZone && !chosen ? t("fromPrice", { price: formatPrice(dhlZonePrices.eu, locale) }) : formatPrice(returnPrice(r.id, retCountry), locale);
                    return (
                      <label key={r.id} className={styles.option}>
                        <input type="radio" name="return" value={r.id} checked={chosen} onChange={() => chooseReturn(r.id)} />
                        <span className={styles.optionBody}>
                          <span className={styles.optionRow}>
                            <span className={styles.optionTitle}>{r.name[locale]}</span>
                            <span className={styles.optionPrice}>{r.price === 0 && !r.byZone ? tc("free") : price}</span>
                          </span>
                          <span className={styles.optionMeta}>{r.note[locale]}</span>
                        </span>
                      </label>
                    );
                  })}
              </SlidingOptions>
            </div>
          ))}
        </fieldset>
        {ret?.region === "abroad" && (
          <div className="field">
            <label className="label" htmlFor="f-dcountry">
              {t("returnCountry")}
            </label>
            {errors.dcountry && (
              <p className="error-text" id="e-dcountry">
                {errors.dcountry}
              </p>
            )}
            <select
              id="f-dcountry"
              className="select"
              value={state.details.country}
              aria-invalid={errors.dcountry ? true : undefined}
              onChange={(e) => setDetails({ country: e.target.value })}
            >
              {abroadCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name[locale]}
                </option>
              ))}
            </select>
          </div>
        )}
        <p className={styles.aside}>{t("returnTracked")}</p>
        {cont(afterReturn)}
      </>
    );
  }

  if (step === "details") {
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
          {!pickup && (
            <>
              {field("address", "text", "street-address", t("addressHint"))}
              <div className={styles.formRow}>
                {field("postcode", "text", "postal-code")}
                <div className="field">
                  <span className="label">{t("country")}</span>
                  <p className={styles.fixedValue}>
                    {countryName(d.country) || (locale === "ro" ? "Regatul Unit" : "United Kingdom")}{" "}
                    <button type="button" className={styles.linkBtn} onClick={() => go("return")}>
                      {t("change")}
                    </button>
                  </p>
                </div>
              </div>
            </>
          )}
          <div className="field">
            <label className="label" htmlFor="f-deadline">
              {t("deadline")}
            </label>
            <p className="hint" id="h-deadline">
              {t("deadlineHint")}
            </p>
            <input
              id="f-deadline"
              className={`input ${styles.dateInput}`}
              type="date"
              min={today ? today.toISOString().slice(0, 10) : undefined}
              value={d.deadline}
              aria-describedby="h-deadline"
              onChange={(e) => setDetails({ deadline: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="f-notes">
              {t("notes")}
            </label>
            <textarea id="f-notes" className="input" rows={3} value={d.notes} onChange={(e) => setDetails({ notes: e.target.value })} />
          </div>
          <fieldset className={styles.declarations}>
            <legend className={styles.declarationsTitle}>{t("declarationsTitle")}</legend>
            {(["authority", "startNow", "terms"] as const).map((key) => (
              <div className="field" key={key}>
                {errors[key] && (
                  <p className="error-text" id={`e-${key}`}>
                    {errors[key]}
                  </p>
                )}
                <label className={styles.checkbox}>
                  <input
                    id={`f-${key}`}
                    type="checkbox"
                    checked={d[key]}
                    aria-invalid={errors[key] ? true : undefined}
                    aria-describedby={errors[key] ? `e-${key}` : undefined}
                    onChange={(e) => setDetails({ [key]: e.target.checked })}
                  />
                  <span>
                    {key === "terms"
                      ? t.rich("terms", {
                          link: (chunks) => (
                            <Link className="text-link" href="/terms" target="_blank">
                              {chunks}
                            </Link>
                          ),
                        })
                      : t(key)}
                  </span>
                </label>
              </div>
            ))}
          </fieldset>
        </div>
        {cont(afterDetails)}
      </>
    );
  }

  if (step === "review") {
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
            <button type="button" className={styles.linkBtn} onClick={() => go("return")}>
              {t("change")}
            </button>
          </div>
          <p className={styles.optionMeta}>
            {r?.region === "pickup" ? tc("free") : `${countryName(d.country)} · ${formatPrice(returnPrice(state.returnId, d.country), locale)}`}
          </p>
        </div>
        <h2 className={styles.reviewTitle}>{t("reviewDetails")}</h2>
        <div className={styles.reviewCard}>
          <div className={styles.reviewHead}>
            <strong>{d.name}</strong>
            <button type="button" className={styles.linkBtn} onClick={() => go("details")}>
              {t("change")}
            </button>
          </div>
          <p className={styles.optionMeta}>
            {d.email} · {d.phone}
            {!pickup && (
              <>
                <br />
                {d.address}, {d.postcode}, {countryName(d.country)}
              </>
            )}
            {d.deadline && (
              <>
                <br />
                {t("reviewDeadline", { date: formatDay(new Date(`${d.deadline}T12:00:00Z`), locale) })}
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
                <strong>{tc(pickup ? "collectFrom" : "backBy", { date: formatDay(backBy, locale) })}</strong>{" "}
                <span className="muted">{tc("backByNote")}</span>
              </span>
            </p>
          )}
        </div>
        {payError && (
          <div className={styles.errorSummary} role="alert">
            <p>
              {t(payError === "unavailable" ? "payUnavailable" : "payError")}{" "}
              <a className="text-link" href={whatsappHref(w("prefill"))} target="_blank" rel="noopener">
                WhatsApp
              </a>
            </p>
          </div>
        )}
        <div className={styles.actions}>
          <button type="button" className="btn btn-primary btn-block" onClick={pay} disabled={paying} aria-busy={paying}>
            <LockIcon />
            {paying ? t("paying") : t("pay", { amount: formatPrice(total, locale) })}
          </button>
        </div>
        <p className={styles.aside}>{t("payNote")}</p>
        {testMode && <p className={styles.demo}>{t("testNote")}</p>}
      </>
    );
  }

  const showSummary = step !== "review";
  const sumLines = step === "document" || step === "certification" || step === "country" || step === "speed" || step === "translation" ? previewLines : lines;
  const sumTotal = sumLines === previewLines ? previewTotal : total;

  return (
    <div className={styles.layout}>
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
                        <span className={styles.optionMeta}>{formatPrice(previewTotals[idx], locale)}</span>
                      </li>
                    ))}
                  </ul>
                  <PriceLines lines={sumLines} total={sumTotal} />
                  {backBy && state.returnId && (
                    <p className={styles.backBy}>
                      <span className={styles.dot} aria-hidden="true" />
                      <span>
                        {tc(pickup ? "collectFrom" : "backBy", { date: formatDay(backBy, locale) })}{" "}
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

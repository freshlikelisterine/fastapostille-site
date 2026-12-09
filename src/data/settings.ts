// site settings, shaped like the future HEY CMS data.
// prices come from the client's price list (Apostille_Business_Documentation_Final, 2026-12-09).
// still to confirm with the client: the next-day price per extra document (their terms say £46,
// their table says about £70), and whether the translation prices are retail or trade prices.

export type L10n = { ro: string; en: string };

export type DocumentGroup = "civil" | "records" | "legal" | "company" | "education" | "personal";

export type DocumentType = {
  slug: string;
  name: L10n;
  group: DocumentGroup;
  /** needs a UK solicitor or notary certification before the FCDO */
  needsCertification: boolean;
  /** fixed-price translation available (civil certificates, divorce, degrees) */
  fixedTranslation: boolean;
};

export const documentGroups: { id: DocumentGroup; name: L10n }[] = [
  { id: "civil", name: { ro: "Stare civilă", en: "Civil status" } },
  { id: "records", name: { ro: "Caziere și verificări", en: "Criminal records and checks" } },
  { id: "legal", name: { ro: "Acte juridice", en: "Legal documents" } },
  { id: "company", name: { ro: "Acte de firmă", en: "Company documents" } },
  { id: "education", name: { ro: "Studii", en: "Education" } },
  { id: "personal", name: { ro: "Alte acte personale", en: "Other personal documents" } },
];

export const documents: DocumentType[] = [
  { slug: "certificat-nastere", name: { ro: "Certificat de naștere", en: "Birth certificate" }, group: "civil", needsCertification: false, fixedTranslation: true },
  { slug: "certificat-casatorie", name: { ro: "Certificat de căsătorie", en: "Marriage certificate" }, group: "civil", needsCertification: false, fixedTranslation: true },
  { slug: "certificat-deces", name: { ro: "Certificat de deces", en: "Death certificate" }, group: "civil", needsCertification: false, fixedTranslation: true },
  { slug: "parteneriat-civil", name: { ro: "Certificat de parteneriat civil", en: "Civil partnership certificate" }, group: "civil", needsCertification: false, fixedTranslation: false },
  { slug: "certificat-adoptie", name: { ro: "Certificat de adopție", en: "Adoption certificate" }, group: "civil", needsCertification: false, fixedTranslation: false },
  { slug: "certificat-celibat", name: { ro: "Certificat de celibat (CNI)", en: "Certificate of No Impediment (CNI)" }, group: "civil", needsCertification: false, fixedTranslation: false },
  { slug: "cazier-acro", name: { ro: "Cazier judiciar ACRO", en: "ACRO police certificate" }, group: "records", needsCertification: false, fixedTranslation: false },
  { slug: "certificat-dbs", name: { ro: "Certificat DBS", en: "DBS certificate" }, group: "records", needsCertification: false, fixedTranslation: false },
  { slug: "hotarare-judecatoreasca", name: { ro: "Hotărâre judecătorească", en: "Court order" }, group: "legal", needsCertification: false, fixedTranslation: false },
  { slug: "decree-absolute", name: { ro: "Decizie de divorț (Decree Absolute / Final Order)", en: "Decree Absolute / Final Order" }, group: "legal", needsCertification: false, fixedTranslation: true },
  { slug: "grant-of-probate", name: { ro: "Certificat de succesiune (Grant of Probate)", en: "Grant of Probate" }, group: "legal", needsCertification: false, fixedTranslation: false },
  { slug: "procura", name: { ro: "Procură", en: "Power of attorney" }, group: "legal", needsCertification: true, fixedTranslation: false },
  { slug: "declaratie", name: { ro: "Declarație pe proprie răspundere", en: "Statutory declaration" }, group: "legal", needsCertification: true, fixedTranslation: false },
  { slug: "companies-house", name: { ro: "Certificat Companies House", en: "Companies House certificate" }, group: "company", needsCertification: false, fixedTranslation: false },
  { slug: "acte-firma", name: { ro: "Statut sau hotărâre AGA", en: "Articles or board resolution" }, group: "company", needsCertification: true, fixedTranslation: false },
  { slug: "acte-hmrc", name: { ro: "Act HMRC", en: "HMRC document" }, group: "company", needsCertification: false, fixedTranslation: false },
  { slug: "diploma", name: { ro: "Diplomă", en: "Degree certificate" }, group: "education", needsCertification: true, fixedTranslation: true },
  { slug: "foaie-matricola", name: { ro: "Foaie matricolă", en: "Academic transcript" }, group: "education", needsCertification: true, fixedTranslation: false },
  { slug: "certificat-medical", name: { ro: "Certificat medical", en: "Medical certificate" }, group: "personal", needsCertification: false, fixedTranslation: false },
  { slug: "copie-pasaport", name: { ro: "Copie după pașaport sau permis", en: "Passport or licence copy" }, group: "personal", needsCertification: true, fixedTranslation: false },
  { slug: "scrisoare-angajator", name: { ro: "Scrisoare de la angajator", en: "Employer letter" }, group: "personal", needsCertification: true, fixedTranslation: false },
  { slug: "extras-cont", name: { ro: "Extras de cont", en: "Bank statement" }, group: "personal", needsCertification: true, fixedTranslation: false },
];

/** DHL Express return price zone, from the client's price list */
export type DhlZone = "eu" | "europe" | "americas" | "special" | "world";

export type Country = { code: string; name: L10n; hague: boolean; dhlZone: DhlZone };

// hague = accepts the apostille. verify against the HCCH status table before launch.
// the same list is used for the return address abroad.
export const countries: Country[] = [
  { code: "RO", name: { ro: "România", en: "Romania" }, hague: true, dhlZone: "eu" },
  { code: "MD", name: { ro: "Republica Moldova", en: "Moldova" }, hague: true, dhlZone: "europe" },
  { code: "IT", name: { ro: "Italia", en: "Italy" }, hague: true, dhlZone: "eu" },
  { code: "ES", name: { ro: "Spania", en: "Spain" }, hague: true, dhlZone: "eu" },
  { code: "FR", name: { ro: "Franța", en: "France" }, hague: true, dhlZone: "eu" },
  { code: "DE", name: { ro: "Germania", en: "Germany" }, hague: true, dhlZone: "eu" },
  { code: "PT", name: { ro: "Portugalia", en: "Portugal" }, hague: true, dhlZone: "eu" },
  { code: "GR", name: { ro: "Grecia", en: "Greece" }, hague: true, dhlZone: "eu" },
  { code: "BG", name: { ro: "Bulgaria", en: "Bulgaria" }, hague: true, dhlZone: "eu" },
  { code: "HU", name: { ro: "Ungaria", en: "Hungary" }, hague: true, dhlZone: "eu" },
  { code: "PL", name: { ro: "Polonia", en: "Poland" }, hague: true, dhlZone: "eu" },
  { code: "NL", name: { ro: "Țările de Jos", en: "Netherlands" }, hague: true, dhlZone: "eu" },
  { code: "BE", name: { ro: "Belgia", en: "Belgium" }, hague: true, dhlZone: "eu" },
  { code: "IE", name: { ro: "Irlanda", en: "Ireland" }, hague: true, dhlZone: "eu" },
  { code: "US", name: { ro: "Statele Unite", en: "United States" }, hague: true, dhlZone: "americas" },
  { code: "CA", name: { ro: "Canada", en: "Canada" }, hague: true, dhlZone: "americas" },
  { code: "AU", name: { ro: "Australia", en: "Australia" }, hague: true, dhlZone: "world" },
  { code: "CN", name: { ro: "China", en: "China" }, hague: true, dhlZone: "world" },
  { code: "TR", name: { ro: "Turcia", en: "Turkey" }, hague: true, dhlZone: "europe" },
  { code: "CH", name: { ro: "Elveția", en: "Switzerland" }, hague: true, dhlZone: "europe" },
  { code: "NO", name: { ro: "Norvegia", en: "Norway" }, hague: true, dhlZone: "europe" },
  { code: "MX", name: { ro: "Mexic", en: "Mexico" }, hague: true, dhlZone: "americas" },
  { code: "UA", name: { ro: "Ucraina", en: "Ukraine" }, hague: true, dhlZone: "special" },
  { code: "IL", name: { ro: "Israel", en: "Israel" }, hague: true, dhlZone: "special" },
  { code: "AE", name: { ro: "Emiratele Arabe Unite", en: "United Arab Emirates" }, hague: false, dhlZone: "world" },
  { code: "QA", name: { ro: "Qatar", en: "Qatar" }, hague: false, dhlZone: "world" },
  { code: "KW", name: { ro: "Kuweit", en: "Kuwait" }, hague: false, dhlZone: "world" },
  { code: "EG", name: { ro: "Egipt", en: "Egypt" }, hague: false, dhlZone: "world" },
  { code: "JO", name: { ro: "Iordania", en: "Jordan" }, hague: false, dhlZone: "world" },
  { code: "TH", name: { ro: "Thailanda", en: "Thailand" }, hague: false, dhlZone: "world" },
  { code: "VN", name: { ro: "Vietnam", en: "Vietnam" }, hague: false, dhlZone: "world" },
];

export type SpeedId = "standard" | "nextday";

export type Speed = {
  id: SpeedId;
  name: L10n;
  /** FCDO fee per document, paid to the FCDO on the customer's behalf */
  fcdoFee: number;
  /** our fee per document, incl. VAT. for next-day this is the first document only */
  serviceFee: number;
  /**
   * next-day only: total price (FCDO fee + service + VAT) for 1, 2, 3... documents
   * at this speed in one order, then `eachAfter` for every document past the table.
   */
  orderTotals?: number[];
  eachAfter?: number;
  /** working days at the office, from arrival to dispatch */
  workingDays: number;
  note: L10n;
  /** a few words for tight spaces like the calculator */
  shortNote: L10n;
};

/** documents must reach us by this time on a working day for next-day service */
export const nextDayCutoff = "10:00";

export const speeds: Speed[] = [
  {
    id: "standard",
    name: { ro: "Normal", en: "Standard" },
    fcdoFee: 45,
    serviceFee: 20,
    workingDays: 5,
    note: { ro: "3–5 zile lucrătoare de la primirea actului", en: "3 to 5 working days from the day it reaches us" },
    shortNote: { ro: "3–5 zile", en: "3 to 5 days" },
  },
  {
    id: "nextday",
    name: { ro: "A doua zi lucrătoare", en: "Next working day" },
    fcdoFee: 40,
    serviceFee: 35,
    // client's table. their terms say £46 per extra document instead: to confirm
    orderTotals: [75, 145, 215, 280, 345, 410, 470, 525, 580, 630],
    eachAfter: 59,
    workingDays: 1,
    note: {
      ro: "Dacă actul ajunge la noi până la 10:00, este gata a doua zi lucrătoare până la 15:00",
      en: "Reaches us by 10am, ready by 3pm the next working day",
    },
    shortNote: { ro: "ajunge la noi până la 10:00", en: "reach us by 10am" },
  },
];

export const surcharges = {
  /** UK solicitor or notary certification, per document */
  certification: 35,
  /** certified translation of a certificate or degree, per document */
  translation: 65,
};

/** languages we translate into at a fixed price */
export const translationLanguages = ["ro", "fr", "es"] as const;

// ids kept from the first version ("royalmail", "dhl", "pickup") so older orders still read correctly
export type ReturnId = "signedfor" | "royalmail" | "dhluk" | "rmintl" | "dhl" | "pickup";

export type ReturnOption = {
  id: ReturnId;
  /** uk: address in the UK. abroad: address outside the UK. pickup: no address */
  region: "uk" | "abroad" | "pickup";
  name: L10n;
  shortName: L10n;
  /** fixed price. DHL abroad uses dhlZonePrices instead */
  price: number;
  byZone?: boolean;
  workingDays: number;
  note: L10n;
};

export const dhlZonePrices: Record<DhlZone, number> = {
  eu: 46,
  europe: 48,
  americas: 50,
  world: 60,
  special: 74.5,
};

export const dhlZoneNames: Record<DhlZone, L10n> = {
  eu: { ro: "Uniunea Europeană", en: "European Union" },
  europe: { ro: "Restul Europei, Turcia, Insulele Canare", en: "Rest of Europe, Turkey, Canary Islands" },
  americas: { ro: "America de Nord și Mexic", en: "North America and Mexico" },
  world: { ro: "Restul lumii", en: "Rest of the world" },
  special: { ro: "Israel și Ucraina", en: "Israel and Ukraine" },
};

// Royal Mail First Class (untracked, £5 on the client's list) is left out on purpose:
// original documents should always travel tracked.
export const returns: ReturnOption[] = [
  {
    id: "signedfor",
    region: "uk",
    name: { ro: "Royal Mail Signed For (UK)", en: "Royal Mail Signed For (UK)" },
    shortName: { ro: "Signed For (UK)", en: "Signed For (UK)" },
    price: 10,
    workingDays: 2,
    note: { ro: "Semnătură la primire, de obicei în 1–2 zile lucrătoare", en: "Signed for on delivery, usually 1–2 working days" },
  },
  {
    id: "royalmail",
    region: "uk",
    name: { ro: "Royal Mail Special Delivery (UK)", en: "Royal Mail Special Delivery (UK)" },
    shortName: { ro: "Special Delivery (UK)", en: "Special Delivery (UK)" },
    price: 16,
    workingDays: 1,
    note: { ro: "Livrare urmărită, garantată până la ora 13:00 a doua zi lucrătoare", en: "Tracked, guaranteed by 1pm the next working day" },
  },
  {
    id: "dhluk",
    region: "uk",
    name: { ro: "DHL Express (UK)", en: "DHL Express (UK)" },
    shortName: { ro: "DHL (UK)", en: "DHL (UK)" },
    price: 20,
    workingDays: 1,
    note: { ro: "Curier urmărit, de obicei a doua zi lucrătoare", en: "Tracked courier, usually the next working day" },
  },
  {
    id: "rmintl",
    region: "abroad",
    name: { ro: "Royal Mail International Signed For", en: "Royal Mail International Signed For" },
    shortName: { ro: "Royal Mail (străinătate)", en: "Royal Mail (abroad)" },
    price: 16,
    workingDays: 5,
    note: {
      ro: "Semnătură la primire, de obicei 3–7 zile lucrătoare. Urmărirea depinde de țară",
      en: "Signed for on delivery, usually 3–7 working days. Tracking depends on the country",
    },
  },
  {
    id: "dhl",
    region: "abroad",
    name: { ro: "DHL Express internațional", en: "DHL Express international" },
    shortName: { ro: "DHL (străinătate)", en: "DHL (abroad)" },
    price: dhlZonePrices.eu,
    byZone: true,
    workingDays: 3,
    note: { ro: "Curier urmărit, de obicei 2–4 zile lucrătoare. Prețul depinde de țară", en: "Tracked courier, usually 2–4 working days. Price depends on the country" },
  },
  {
    id: "pickup",
    region: "pickup",
    name: { ro: "Ridicare personală", en: "Collect in person" },
    shortName: { ro: "Ridicare personală", en: "Collect in person" },
    price: 0,
    workingDays: 0,
    note: { ro: "De la biroul nostru, după programare. Gratuit", en: "From our office, by appointment. Free" },
  },
];

/** professional clients (solicitors, notaries, agencies): from the client's agreement */
export const professional = {
  /** agency fee incl. VAT, for up to `perDocuments` documents of the same end client, plus FCDO fees */
  fee: 30,
  perDocuments: 3,
};

export const contact = {
  whatsapp: "447000000000", // TODO: from client
  phoneDisplay: "*phone*", // TODO: from client
  email: "comenzi@fastapostille.co.uk",
  hours: { ro: "Luni–vineri, 9:00–18:00", en: "Monday to Friday, 9am to 6pm" },
  /** trading name from the client's documents; legal name still to come */
  company: "Fast Apostille UK", // TODO: confirm legal name with client
  companyNumber: "*number*", // TODO: from client
  address: "*address*", // TODO: from client
  ico: "*ico*", // TODO: from client
};

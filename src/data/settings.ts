// site settings, shaped like the future HEY CMS data.
// all prices are PLACEHOLDERS until the client confirms them (open question 2).

export type L10n = { ro: string; en: string };

export type DocumentGroup = "civil" | "records" | "legal" | "company" | "education" | "personal";

export type DocumentType = {
  slug: string;
  name: L10n;
  group: DocumentGroup;
  /** needs a UK solicitor or notary certification before the FCDO */
  needsCertification: boolean;
  /** fixed-price translation available (birth, marriage, death) */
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
  { slug: "decree-absolute", name: { ro: "Decizie de divorț (Decree Absolute / Final Order)", en: "Decree Absolute / Final Order" }, group: "legal", needsCertification: false, fixedTranslation: false },
  { slug: "grant-of-probate", name: { ro: "Certificat de succesiune (Grant of Probate)", en: "Grant of Probate" }, group: "legal", needsCertification: false, fixedTranslation: false },
  { slug: "procura", name: { ro: "Procură", en: "Power of attorney" }, group: "legal", needsCertification: true, fixedTranslation: false },
  { slug: "declaratie", name: { ro: "Declarație pe proprie răspundere", en: "Statutory declaration" }, group: "legal", needsCertification: true, fixedTranslation: false },
  { slug: "companies-house", name: { ro: "Certificat Companies House", en: "Companies House certificate" }, group: "company", needsCertification: false, fixedTranslation: false },
  { slug: "acte-firma", name: { ro: "Statut sau hotărâre AGA", en: "Articles or board resolution" }, group: "company", needsCertification: true, fixedTranslation: false },
  { slug: "acte-hmrc", name: { ro: "Act HMRC", en: "HMRC document" }, group: "company", needsCertification: false, fixedTranslation: false },
  { slug: "diploma", name: { ro: "Diplomă", en: "Degree certificate" }, group: "education", needsCertification: true, fixedTranslation: false },
  { slug: "foaie-matricola", name: { ro: "Foaie matricolă", en: "Academic transcript" }, group: "education", needsCertification: true, fixedTranslation: false },
  { slug: "certificat-medical", name: { ro: "Certificat medical", en: "Medical certificate" }, group: "personal", needsCertification: false, fixedTranslation: false },
  { slug: "copie-pasaport", name: { ro: "Copie după pașaport sau permis", en: "Passport or licence copy" }, group: "personal", needsCertification: true, fixedTranslation: false },
  { slug: "scrisoare-angajator", name: { ro: "Scrisoare de la angajator", en: "Employer letter" }, group: "personal", needsCertification: true, fixedTranslation: false },
  { slug: "extras-cont", name: { ro: "Extras de cont", en: "Bank statement" }, group: "personal", needsCertification: true, fixedTranslation: false },
];

export type Country = { code: string; name: L10n; hague: boolean };

// hague = accepts the apostille. verify against the HCCH status table before launch.
export const countries: Country[] = [
  { code: "RO", name: { ro: "România", en: "Romania" }, hague: true },
  { code: "MD", name: { ro: "Republica Moldova", en: "Moldova" }, hague: true },
  { code: "IT", name: { ro: "Italia", en: "Italy" }, hague: true },
  { code: "ES", name: { ro: "Spania", en: "Spain" }, hague: true },
  { code: "FR", name: { ro: "Franța", en: "France" }, hague: true },
  { code: "DE", name: { ro: "Germania", en: "Germany" }, hague: true },
  { code: "PT", name: { ro: "Portugalia", en: "Portugal" }, hague: true },
  { code: "GR", name: { ro: "Grecia", en: "Greece" }, hague: true },
  { code: "BG", name: { ro: "Bulgaria", en: "Bulgaria" }, hague: true },
  { code: "HU", name: { ro: "Ungaria", en: "Hungary" }, hague: true },
  { code: "PL", name: { ro: "Polonia", en: "Poland" }, hague: true },
  { code: "NL", name: { ro: "Țările de Jos", en: "Netherlands" }, hague: true },
  { code: "BE", name: { ro: "Belgia", en: "Belgium" }, hague: true },
  { code: "IE", name: { ro: "Irlanda", en: "Ireland" }, hague: true },
  { code: "US", name: { ro: "Statele Unite", en: "United States" }, hague: true },
  { code: "CA", name: { ro: "Canada", en: "Canada" }, hague: true },
  { code: "AU", name: { ro: "Australia", en: "Australia" }, hague: true },
  { code: "CN", name: { ro: "China", en: "China" }, hague: true },
  { code: "TR", name: { ro: "Turcia", en: "Turkey" }, hague: true },
  { code: "AE", name: { ro: "Emiratele Arabe Unite", en: "United Arab Emirates" }, hague: false },
  { code: "QA", name: { ro: "Qatar", en: "Qatar" }, hague: false },
  { code: "KW", name: { ro: "Kuweit", en: "Kuwait" }, hague: false },
  { code: "EG", name: { ro: "Egipt", en: "Egypt" }, hague: false },
  { code: "JO", name: { ro: "Iordania", en: "Jordan" }, hague: false },
  { code: "TH", name: { ro: "Thailanda", en: "Thailand" }, hague: false },
  { code: "VN", name: { ro: "Vietnam", en: "Vietnam" }, hague: false },
];

export type SpeedId = "standard" | "nextday";

export const speeds: {
  id: SpeedId;
  name: L10n;
  fcdoFee: number;
  serviceFee: number;
  /** working days at the office, from arrival to dispatch */
  workingDays: number;
  note: L10n;
  /** a few words for tight spaces like the calculator */
  shortNote: L10n;
}[] = [
  {
    id: "standard",
    name: { ro: "Normal", en: "Standard" },
    fcdoFee: 45,
    serviceFee: 34,
    workingDays: 5,
    note: { ro: "3–5 zile lucrătoare de la primirea actului", en: "3–5 working days from when we receive it" },
    shortNote: { ro: "3–5 zile", en: "3 to 5 days" },
  },
  {
    id: "nextday",
    name: { ro: "A doua zi", en: "Next day" },
    fcdoFee: 40,
    serviceFee: 59,
    workingDays: 1,
    note: { ro: "Actul trebuie să ajungă la noi până la 10:30", en: "Your document must reach us by 10:30" },
    shortNote: { ro: "ajunge la noi până la 10:30", en: "reach us by 10:30" },
  },
];

export const surcharges = {
  certification: 25,
  translation: 35,
};

export type ReturnId = "royalmail" | "dhl" | "pickup";

export const returns: { id: ReturnId; name: L10n; shortName: L10n; price: number; workingDays: number; note: L10n }[] = [
  {
    id: "royalmail",
    name: { ro: "Royal Mail Special Delivery (UK)", en: "Royal Mail Special Delivery (UK)" },
    shortName: { ro: "Special Delivery (UK)", en: "Special Delivery (UK)" },
    price: 9,
    workingDays: 1,
    note: { ro: "Livrare urmărită, garantată până la ora 13:00 a doua zi lucrătoare", en: "Tracked, guaranteed by 1pm the next working day" },
  },
  {
    id: "dhl",
    name: { ro: "DHL Express internațional", en: "DHL Express international" },
    shortName: { ro: "DHL (străinătate)", en: "DHL (abroad)" },
    price: 45,
    workingDays: 3,
    note: { ro: "Livrare urmărită în România și în restul lumii, 2–4 zile lucrătoare", en: "Tracked delivery to Romania and worldwide, 2–4 working days" },
  },
  {
    id: "pickup",
    name: { ro: "Ridicare personală", en: "Collect in person" },
    shortName: { ro: "Ridicare personală", en: "Collect in person" },
    price: 0,
    workingDays: 0,
    note: { ro: "De la biroul nostru, după programare", en: "From our office, by appointment" },
  },
];

export const contact = {
  whatsapp: "447000000000", // TODO: from client
  phoneDisplay: "*phone*", // TODO: from client
  email: "comenzi@fastapostille.co.uk",
  hours: { ro: "Luni–vineri, 9:00–18:00", en: "Monday to Friday, 9am to 6pm" },
  company: "*company*", // TODO: from client
  companyNumber: "*number*", // TODO: from client
  address: "*address*", // TODO: from client
  ico: "*ico*", // TODO: from client
};

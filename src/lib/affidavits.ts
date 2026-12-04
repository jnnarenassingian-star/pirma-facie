// Standard affidavit templates for the office's draft generator.
// Text uses {key} placeholders; empty values show as highlighted blanks in the preview.
// Wording is the draft sent for Atty. Arenas-Singian's review (Dec 2026) — edit here once she finalizes it.

export type Field = { key: string; label: string; placeholder?: string; options?: string[]; long?: boolean; optional?: boolean; group?: string };
export type Template = {
  id: string;
  title: string;
  /** Short name shown in the picker. */
  name: string;
  /** Two affiants sign this one. */
  joint?: boolean;
  fields: Field[];
  intro: string;
  /** Numbered paragraphs. A paragraph whose only placeholder is an optional, empty field is left out. */
  paras: string[];
};

const civil = ["single", "married", "widowed", "legally separated"];
const person = (n = ""): Field[] => [
  { key: `name${n}`, label: n ? "Second affiant's full name" : "Affiant's full name", placeholder: "Juan dela Cruz" },
  { key: `civil${n}`, label: "Civil status", options: civil },
  { key: `address${n}`, label: "Address", placeholder: "123 Sample St., Brgy. Kapitolyo, Pasig City" },
];
export const idTypes = ["PhilSys ID", "Passport", "Driver's license", "UMID", "PRC ID", "Postal ID", "Other government ID"];
/** The affiant's competent evidence of identity, printed in the jurat. */
const idFields = (n = ""): Field[] => {
  const group = n ? "Second affiant's valid ID (for the jurat)" : "Valid ID (for the jurat)";
  return [
    { key: `idtype${n}`, label: "Type of ID", options: idTypes, group },
    { key: `idno${n}`, label: "ID number", placeholder: "1234-5678-9012-3456", group },
    { key: `idissued${n}`, label: "Date issued", placeholder: "March 15, 2024", group },
    { key: `idplace${n}`, label: "Place issued", placeholder: "Pasig City", group },
    { key: `idvalid${n}`, label: "Valid until", placeholder: "March 15, 2034 (leave blank if none)", optional: true, group },
  ];
};
const pronoun: Field = { key: "his", label: "Refer to the affiant as", options: ["his", "her"] };

export const templates: Template[] = [
  {
    id: "loss", name: "Affidavit of Loss", title: "AFFIDAVIT OF LOSS",
    fields: [...person(), pronoun,
      { key: "item", label: "Item lost", placeholder: "Driver's License No. N01-23-456789 issued by the Land Transportation Office" },
      { key: "date", label: "Date of loss", placeholder: "November 28, 2026" },
      { key: "place", label: "Place of loss", placeholder: "SM Megamall, Mandaluyong City" },
      { key: "how", label: "How it was lost", long: true, placeholder: "I placed my wallet on a table and it was gone when I returned" },
      { key: "efforts", label: "Efforts to find it", placeholder: "retracing my steps and asking the mall's lost and found" },
      { key: "issuer", label: "Issuing office", placeholder: "the Land Transportation Office" },
      { key: "purpose", label: "Purpose", placeholder: "replacement" }],
    intro: "I, {name}, of legal age, {civil}, Filipino, and residing at {address}, after having been duly sworn in accordance with law, hereby depose and state that:",
    paras: [
      "I am the lawful owner of {item}.",
      "On or about {date}, at {place}, I discovered that the said document was lost under the following circumstances: {how}.",
      "Despite diligent efforts to locate it, including {efforts}, I have not been able to find it, and I believe it is now beyond recovery.",
      "The said document has not been sold, pledged, transferred or otherwise disposed of in any manner, nor used for any illegal or unlawful purpose.",
      "Should it be found, I undertake to surrender it to {issuer} and to inform them of its recovery.",
      "I am executing this affidavit to attest to the truth of the foregoing facts and in support of my application for the {purpose} of the said document, and for whatever legal purpose it may serve.",
    ],
  },
  {
    id: "two-persons", name: "Joint Affidavit of Two Disinterested Persons", title: "JOINT AFFIDAVIT OF TWO DISINTERESTED PERSONS", joint: true,
    fields: [...person(), ...person("2"),
      { key: "subject", label: "Person they are attesting for", placeholder: "Maria Santos Reyes" },
      { key: "himher", label: "Pronoun for that person", options: ["him", "her"] },
      { key: "years", label: "Years they have known the person", placeholder: "20" },
      { key: "relationship", label: "How they know the person", placeholder: "neighbors in Barangay Kapitolyo, Pasig City" },
      { key: "dob", label: "Date of birth", placeholder: "March 3, 1990" },
      { key: "pob", label: "Place of birth", placeholder: "Pasig City" },
      { key: "father", label: "Father's full name", placeholder: "Jose Reyes" },
      { key: "mother", label: "Mother's full name", placeholder: "Ana Santos" },
      { key: "extra", label: "Additional fact (optional)", long: true, optional: true, placeholder: "the said birth was not registered with the Local Civil Registrar" },
      { key: "purpose", label: "Purpose", placeholder: "the delayed registration of birth of Maria Santos Reyes" }],
    intro: "We, {name}, of legal age, {civil}, Filipino, and residing at {address}, and {name2}, of legal age, {civil2}, Filipino, and residing at {address2}, after having been duly sworn in accordance with law, hereby depose and state that:",
    paras: [
      "We personally know {subject}, having known {himher} for {years} years as {relationship}.",
      "Of our own personal knowledge, {subject} was born on {dob} at {pob}, to {father} and {mother}.",
      "Of our own personal knowledge, {extra}.",
      "We are not related to {subject} by consanguinity or affinity, and we have no interest in the matter other than to attest to the truth.",
      "We are executing this affidavit to attest to the truth of the foregoing facts and in support of {purpose}, and for whatever legal purpose it may serve.",
    ],
  },
  {
    id: "discrepancy", name: "Affidavit of Discrepancy", title: "AFFIDAVIT OF DISCREPANCY",
    fields: [...person(), pronoun,
      { key: "correct", label: "True and correct name", placeholder: "Juan Santos dela Cruz" },
      { key: "dob", label: "Date of birth", placeholder: "January 5, 1985" },
      { key: "pob", label: "Place of birth", placeholder: "Pasig City" },
      { key: "refdoc", label: "Document that shows the correct entry", placeholder: "Certificate of Live Birth issued by the Philippine Statistics Authority" },
      { key: "discdoc", label: "Document with the wrong entry", placeholder: "SSS records" },
      { key: "detail", label: "What is different", options: ["name", "date of birth", "place of birth", "middle name", "surname"] },
      { key: "wrong", label: "How it appears there", placeholder: "Juan S. Dela Cruz" },
      { key: "reason", label: "Reason for the discrepancy", placeholder: "a clerical or typographical error" },
      { key: "purpose", label: "Purpose", placeholder: "my application with the Social Security System" }],
    intro: "I, {name}, of legal age, {civil}, Filipino, and residing at {address}, after having been duly sworn in accordance with law, hereby depose and state that:",
    paras: [
      "My true and correct name is {correct}, born on {dob} at {pob}, as shown in my {refdoc}.",
      "In my {discdoc}, my {detail} appears as {wrong}.",
      "The said discrepancy was due to {reason}, and was not intended to mislead anyone.",
      "{correct} and {wrong} refer to one and the same person, namely myself.",
      "I am executing this affidavit to attest to the truth of the foregoing facts and in support of {purpose}, and for whatever legal purpose it may serve.",
    ],
  },
  {
    id: "support-consent", name: "Affidavit of Support and Consent", title: "AFFIDAVIT OF SUPPORT AND CONSENT",
    fields: [...person(), pronoun,
      { key: "role", label: "Relationship to the minor", options: ["father", "mother", "legal guardian"] },
      { key: "minor", label: "Minor's full name", placeholder: "Ana Reyes dela Cruz" },
      { key: "child", label: "Son or daughter", options: ["son", "daughter", "ward"] },
      { key: "minorhe", label: "Minor's pronoun", options: ["He", "She"] },
      { key: "minordob", label: "Minor's date of birth", placeholder: "June 1, 2015" },
      { key: "minorpob", label: "Minor's place of birth", placeholder: "Pasig City" },
      { key: "minorpp", label: "Minor's passport no.", placeholder: "P1234567A" },
      { key: "dest", label: "Destination country", placeholder: "Japan" },
      { key: "from", label: "Travel date", placeholder: "December 20, 2026" },
      { key: "to", label: "Return date", placeholder: "January 3, 2027" },
      { key: "why", label: "Purpose of travel", placeholder: "a family vacation" },
      { key: "companion", label: "Travelling with (full name)", placeholder: "Rosa Santos" },
      { key: "comprel", label: "Companion's relationship to the minor", placeholder: "maternal grandmother" },
      { key: "comppp", label: "Companion's passport no.", placeholder: "P7654321B" }],
    intro: "I, {name}, of legal age, {civil}, Filipino, and residing at {address}, after having been duly sworn in accordance with law, hereby depose and state that:",
    paras: [
      "I am the {role} of {minor}, a minor, born on {minordob} at {minorpob}, holder of Philippine Passport No. {minorpp}.",
      "I hereby give my full consent for my {child} to travel to {dest} on or about {from} until {to}, for the purpose of {why}.",
      "{minorhe} will travel with {companion}, {comprel}, holder of Passport No. {comppp}, who will take care of the minor for the entire duration of the trip.",
      "I undertake to support my {child} financially, including travel, accommodation and other expenses, during the said trip.",
      "I am executing this affidavit to attest to the truth of the foregoing facts and in support of the application for a travel clearance with the Department of Social Welfare and Development, and for whatever legal purpose it may serve.",
    ],
  },
  {
    id: "no-income", name: "Affidavit of No Income", title: "AFFIDAVIT OF NO INCOME",
    fields: [...person(), pronoun,
      { key: "since", label: "No income since", placeholder: "January 2024" },
      { key: "situation", label: "Current situation", placeholder: "a full-time homemaker" },
      { key: "period", label: "Period with no income tax return", placeholder: "the year 2025" },
      { key: "purpose", label: "Purpose", placeholder: "my scholarship application with XYZ University" }],
    intro: "I, {name}, of legal age, {civil}, Filipino, and residing at {address}, after having been duly sworn in accordance with law, hereby depose and state that:",
    paras: [
      "I am presently unemployed and have had no regular source of income since {since}.",
      "I am {situation}, and I do not own or operate any business.",
      "Because I had no income for {period}, I did not file an income tax return for that period.",
      "I am executing this affidavit to attest to the truth of the foregoing facts and in support of {purpose}, and for whatever legal purpose it may serve.",
    ],
  },
];

// Every template ends with the ID questions for the jurat (both affiants for joint affidavits).
for (const t of templates) t.fields.push(...idFields(), ...(t.joint ? idFields("2") : []));

/** Jurat text with placeholders, filled like the body. */
export function juratText(t: Template, v: Record<string, string>) {
  const one = (n = "") => `{idtype${n}} No. {idno${n}}, issued on {idissued${n}} at {idplace${n}}` + (v[`idvalid${n}`]?.trim() ? ` / valid until {idvalid${n}}` : "");
  return t.joint
    ? `SUBSCRIBED AND SWORN to before me this ____ day of ______________ 20__ in Pasig City, Philippines, affiants exhibiting to me their competent evidence of identity, {name} with ${one()}, and {name2} with ${one("2")}.`
    : `SUBSCRIBED AND SWORN to before me this ____ day of ______________ 20__ in Pasig City, Philippines, affiant exhibiting to me {his} ${one()}.`;
}

export const templateById = (id: string) => templates.find((t) => t.id === id) ?? templates[0];

/** Default values: first option of each select. */
export function defaults(t: Template): Record<string, string> {
  return Object.fromEntries(t.fields.filter((f) => f.options).map((f) => [f.key, f.options![0]]));
}

/** Split text into literal strings and {key} references. */
export function tokens(text: string): (string | { key: string })[] {
  return text.split(/(\{\w+\})/).filter(Boolean).map((p) => (/^\{\w+\}$/.test(p) ? { key: p.slice(1, -1) } : p));
}

/** Paragraphs that use an optional field which is empty are dropped. */
export function visibleParas(t: Template, v: Record<string, string>) {
  const optional = new Set(t.fields.filter((f) => f.optional).map((f) => f.key));
  return t.paras.filter((p) => !tokens(p).some((x) => typeof x !== "string" && optional.has(x.key) && !v[x.key]?.trim()));
}

// Sample content. Replace prices, hours and names with the practice's real details before launch.
export type Service = {
  id: string; name: string; category: "Notarial" | "Drafting" | "Advice" | "Business";
  price: number | null; unit?: string; minutes: number; minLabel?: string; blurb: string; bring: string[]; modes?: ("In person" | "Online")[];
};

export const services: Service[] = [
  { id: "notarize", name: "Notarization", category: "Notarial", price: 300, unit: "per type of document", minutes: 30,
    blurb: "Notarization of affidavits, special powers of attorney and contracts of lease you already have.",
    bring: ["The copies you need, plus 2 extra copies for the notary, all unsigned", "A valid government ID and a photocopy of it"] },
  { id: "draft", name: "Drafting and notarization", category: "Drafting", price: 600, unit: "per type of document", minutes: 60,
    blurb: "We draft your affidavit, SPA or contract of lease, then notarize it in the same visit.",
    bring: ["The copies you need plus 2 extra for the notary, once the draft is final (we can print for you)", "A valid government ID and a photocopy of it", "The details the document should state"] },
  { id: "deed", name: "Deed of absolute sale", category: "Drafting", price: null, minutes: 60,
    blurb: "For vehicles and real property. We draft it, check the registration details, and notarize.",
    bring: ["Registration documents of the property (title, OR/CR or tax declaration)", "A valid government ID of each party, with a photocopy", "The copies you need, plus 2 extra copies for the notary"] },
  { id: "review", name: "Document review", category: "Advice", price: 3000, minutes: 180, minLabel: "min. 3 hrs",
    blurb: "A lawyer reads your contract or legal papers and explains what to change before you sign.",
    bring: ["All relevant documents, uploaded before your visit"], modes: ["In person", "Online"] },
  { id: "consult", name: "Legal consultation", category: "Advice", price: 1500, unit: "per hour", minutes: 60, minLabel: "min. 1 hr",
    blurb: "Talk to a lawyer about family, property, labor or business matters, in person or by video call.",
    bring: ["Relevant documents, if any"], modes: ["In person", "Online"] },
  { id: "retainer", name: "Business retainer", category: "Business", price: 8000, unit: "per month", minutes: 30,
    blurb: "Monthly notarization allowance, contract templates and priority slots for small businesses.",
    bring: ["Business registration (DTI or SEC)", "Authorized signatory's ID"] },
];

export const priceLabel = (s: Service) => (s.price === null ? "Ask for a quote" : "₱" + s.price.toLocaleString("en-PH"));
export const lengthLabel = (s: Service) => s.minLabel ?? (s.minutes >= 60 ? `${s.minutes / 60} hr` : `${s.minutes} min`);

export const office = {
  attorney: "Atty. Janine Aira D. Arenas-Singian",
  address: "Pasig City, Metro Manila",
  email: "jnnarenas.singian@gmail.com",
  phone: "0917 169 1254",
  viber: "viber://chat?number=%2B639171691254",
  messenger: "", // e.g. "https://m.me/YourPageName" once the Facebook Page name is known
};

export const hours = [
  { day: "Monday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Tuesday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Wednesday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Thursday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Friday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Saturday", open: "", close: "", note: "By appointment" },
  { day: "Sunday", open: "", close: "" },
];
export const hoursLabel = (h: (typeof hours)[number]) => (h.open ? `${h.open} to ${h.close}` : (h as { note?: string }).note ?? "Closed");

// Closed the day before, the day of, and the day after each holiday.
const holidays = ["2026-12-08", "2026-12-25", "2026-12-30", "2027-01-01", "2027-02-25", "2027-03-25", "2027-03-26", "2027-04-09", "2027-05-01", "2027-06-12"];
const closedDays = new Set(holidays.flatMap((h) => [-1, 0, 1].map((o) => { const d = new Date(h + "T00:00:00"); d.setDate(d.getDate() + o); return d.toDateString(); })));
export const isHolidayClosure = (d: Date) => closedDays.has(d.toDateString());

export const refundPolicy = [
  "Reschedule or cancel at least 24 hours before your appointment: free, with a full refund if you paid online.",
  "Drafting and review work that we have already started or sent to you is not refunded.",
  "If we need to cancel or move your appointment, you get a full refund or a free new slot, whichever you prefer.",
  "Refunds go back to your GCash or card within 7 business days.",
];

export const faqs = [
  { q: "Do I need to come in person to get a document notarized?",
    a: "Yes. Under the Rules on Notarial Practice, every signer must appear in person before the notary. Booking online saves your slot and lets us review your papers first, so the visit is quick." },
  { q: "What should I bring?",
    a: "The number of copies you need, plus 2 extra copies for the notary, all left unsigned, and one valid government-issued ID with your photo and signature, such as a passport, driver's license, UMID, PhilSys ID or PRC ID. Bring the original ID and a photocopy of it." },
  { q: "Can I pay online?",
    a: "Yes. You can pay with GCash or a debit or credit card when you book, or pay at the office on the day." },
  { q: "Should I sign the document before I arrive?",
    a: "No. Leave it unsigned. You sign in front of the notary during your appointment." },
  { q: "Can I reschedule or cancel?",
    a: "Yes, from the client portal, at least 24 hours before your appointment, with a full refund if you paid online. Refunds reach your GCash or card within 7 business days." },
  { q: "Can I have a consultation online?",
    a: "Yes. Consultations and document reviews can be in person in Pasig City or by video call. Choose when you book." },
  { q: "How long does it take?",
    a: "A notarization takes about 30 minutes. Drafting and notarization, and deeds of absolute sale, take about an hour. Document reviews take at least 3 hours." },
];

export const posts = [
  { id: "affidavit-of-loss", title: "Lost your ID or passbook? What an affidavit of loss needs to say", date: "2026-11-24", read: 4, tag: "Guides",
    excerpt: "The five details every affidavit of loss should include, and the offices that will ask for one.",
    body: ["An affidavit of loss is a sworn statement that a document or item was lost and could not be found after a diligent search. Banks, the LTO, schools and government offices ask for one before issuing a replacement.",
      "It should state who you are, what was lost, when and where you last had it, what you did to find it, and why you need the statement. Keep it factual and short.",
      "Bring a government ID and any proof you have, such as an old photocopy or a reference number. We can draft it for you and notarize it in the same visit."] },
  { id: "spa-guide", title: "When you need a special power of attorney, and when you don't", date: "2026-11-10", read: 5, tag: "Guides",
    excerpt: "Selling a car while abroad? Claiming a parcel for a parent? Here is how an SPA works.",
    body: ["A special power of attorney lets someone you trust act for you on a specific matter. It is the document most often needed by OFW families.",
      "It must name the person, describe exactly what they may do, and be signed by you before a notary, or before a consular officer if you are abroad.",
      "A general instruction like 'to transact on my behalf' is often refused. Be specific about the bank, the property or the office."] },
  { id: "holiday-hours", title: "Holiday hours for December 2026", date: "2026-12-01", read: 1, tag: "News",
    excerpt: "We close the day before, the day of and the day after each holiday. Book early for year-end deadlines.",
    body: ["We close the day before, the day of and the day after each holiday. This December we are closed on December 7 to 9, December 24 to 26, and December 29 to January 2. Regular hours resume on January 4.",
      "Slots fill up quickly before the holidays. Book online to reserve yours."] },
];

export type Appt = { id: string; service: string; date: string; time: string; status: "Confirmed" | "Pending" | "Completed"; paid: boolean; amount: number; method?: string };
export type Doc = { id: string; name: string; type: string; status: "Received" | "In review" | "Ready for signing" | "Notarized"; updated: string; size: string };
export type Msg = { id: string; from: "client" | "office"; text: string; at: string };

export const sampleAppts: Appt[] = [
  { id: "PF-2412", service: "Drafting and notarization", date: "2026-12-10", time: "10:30 AM", status: "Confirmed", paid: true, amount: 600, method: "GCash" },
  { id: "PF-2398", service: "Notarization", date: "2026-11-18", time: "2:00 PM", status: "Completed", paid: true, amount: 300, method: "Card" },
];
export const sampleDocs: Doc[] = [
  { id: "d1", name: "SPA draft, bank account", type: "PDF", status: "Ready for signing", updated: "2026-12-02", size: "184 KB" },
  { id: "d2", name: "Deed of sale, Toyota Vios 2019", type: "PDF", status: "In review", updated: "2026-12-01", size: "1.2 MB" },
  { id: "d3", name: "Affidavit of loss, ATM card", type: "PDF", status: "Notarized", updated: "2026-11-18", size: "96 KB" },
  { id: "d4", name: "Passport, photo page", type: "JPG", status: "Received", updated: "2026-11-18", size: "740 KB" },
];
export const sampleMsgs: Msg[] = [
  { id: "m1", from: "office", text: "Hi! We've received your SPA details. The draft is ready in Documents. Please check the bank name and account number.", at: "Yesterday, 3:12 PM" },
  { id: "m2", from: "client", text: "Thank you. The account number ends in 4471, not 4417.", at: "Yesterday, 3:40 PM" },
  { id: "m3", from: "office", text: "Fixed. See you on Dec 9 at 10:30 AM. Please bring the original ID you uploaded.", at: "Yesterday, 4:05 PM" },
];

export const slotsFor = (d: Date) => {
  const day = d.getDay();
  if (day === 0 || isHolidayClosure(d)) return [];
  const base = day === 6 ? ["9:00 AM", "10:00 AM", "11:00 AM", "1:00 PM", "2:00 PM"]
    : ["9:00 AM", "9:30 AM", "10:30 AM", "11:15 AM", "1:30 PM", "2:00 PM", "3:00 PM", "3:45 PM", "4:30 PM", "5:15 PM"];
  // Deterministic "already booked" pattern so the calendar looks lived-in.
  return base.filter((_, i) => (d.getDate() + i) % 4 !== 0);
};

/** Services the client must pay for before the office confirms (no pay-at-office option). */
export const payFirstServices = ["notarize", "draft"];
export const payFirstNames = ["Notarization", "Drafting and notarization"];

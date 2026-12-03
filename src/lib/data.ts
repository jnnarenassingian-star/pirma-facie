// Sample content. Replace prices, hours and names with the practice's real details before launch.
export type Service = {
  id: string; name: string; category: "Notarial" | "Drafting" | "Advice" | "Business";
  price: number; from?: boolean; minutes: number; blurb: string; bring: string[];
};

export const services: Service[] = [
  { id: "notarize", name: "Notarization", category: "Notarial", price: 300, from: true, minutes: 20,
    blurb: "Acknowledgment or jurat for affidavits, contracts and other documents you already have.",
    bring: ["The unsigned document, with copies", "One current government ID with photo and signature"] },
  { id: "affidavit", name: "Affidavit drafting", category: "Drafting", price: 800, minutes: 30,
    blurb: "Affidavit of loss, of discrepancy, of support, joint affidavits and more, drafted and notarized.",
    bring: ["Details of what the affidavit should state", "Supporting papers, if any", "Government ID"] },
  { id: "spa", name: "Special power of attorney", category: "Drafting", price: 1200, minutes: 30,
    blurb: "Let someone act for you on a specific transaction: a bank, a sale, a government office.",
    bring: ["Name and ID details of your attorney-in-fact", "What they may do for you", "Government ID"] },
  { id: "deed", name: "Deed of absolute sale", category: "Drafting", price: 2500, from: true, minutes: 45,
    blurb: "For vehicles and real property. We draft, check the title details, and notarize.",
    bring: ["Title or OR/CR copy", "IDs of buyer and seller", "Agreed price and terms"] },
  { id: "review", name: "Contract review", category: "Advice", price: 3000, from: true, minutes: 60,
    blurb: "A lawyer reads your lease, employment or supplier contract and marks what to change.",
    bring: ["The contract, uploaded before the visit", "Your questions"] },
  { id: "consult", name: "Legal consultation", category: "Advice", price: 1500, minutes: 60,
    blurb: "One hour with a lawyer, in person or by video, on family, property, labor or business matters.",
    bring: ["A short summary of your concern", "Any related documents"] },
  { id: "retainer", name: "Business retainer", category: "Business", price: 8000, minutes: 30,
    blurb: "Monthly notarization allowance, contract templates and priority slots for small businesses.",
    bring: ["Business registration (DTI or SEC)", "Authorized signatory's ID"] },
];

export const hours = [
  { day: "Monday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Tuesday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Wednesday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Thursday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Friday", open: "9:00 AM", close: "6:00 PM" },
  { day: "Saturday", open: "9:00 AM", close: "1:00 PM" },
  { day: "Sunday", open: "", close: "" },
];

export const faqs = [
  { q: "Do I need to come in person to get a document notarized?",
    a: "Yes. Under the Rules on Notarial Practice, every signer must appear in person before the notary. Booking online saves your slot and lets us review your papers first, so the visit is quick." },
  { q: "What ID should I bring?",
    a: "One current government-issued ID with your photo and signature, such as a passport, driver's license, UMID, PhilSys ID or PRC ID. Bring the original, not a photocopy." },
  { q: "Can I pay online?",
    a: "Yes. You can pay with GCash or a debit or credit card when you book, or pay at the desk on the day." },
  { q: "Should I sign the document before I arrive?",
    a: "No. Leave it unsigned. You sign in front of the notary during your appointment." },
  { q: "Can I reschedule or cancel?",
    a: "Yes, from the client portal, up to 2 hours before your slot. Online payments for cancelled bookings are refunded in full." },
  { q: "How long does it take?",
    a: "Most notarizations take about 20 minutes. Drafted documents are usually ready the same day if you send details when you book." },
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
    excerpt: "We close on December 24, 25, 30 and 31, and January 1. Book early for year-end deadlines.",
    body: ["We are closed on December 24, 25, 30 and 31, and on January 1. Regular hours resume on January 2.",
      "Slots fill up quickly before the holidays. Book online to reserve yours."] },
];

export type Appt = { id: string; service: string; date: string; time: string; status: "Confirmed" | "Pending" | "Completed"; paid: boolean; amount: number; method?: string };
export type Doc = { id: string; name: string; type: string; status: "Received" | "In review" | "Ready for signing" | "Notarized"; updated: string; size: string };
export type Msg = { id: string; from: "client" | "office"; text: string; at: string };

export const sampleAppts: Appt[] = [
  { id: "PF-2412", service: "Special power of attorney", date: "2026-12-09", time: "10:30 AM", status: "Confirmed", paid: true, amount: 1200, method: "GCash" },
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
  if (day === 0) return [];
  const base = day === 6 ? ["9:00 AM", "9:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "12:30 PM"]
    : ["9:00 AM", "9:30 AM", "10:30 AM", "11:15 AM", "1:30 PM", "2:00 PM", "3:00 PM", "3:45 PM", "4:30 PM", "5:15 PM"];
  // Deterministic "already booked" pattern so the calendar looks lived-in.
  return base.filter((_, i) => (d.getDate() + i) % 4 !== 0);
};

// Shared option lists + display metadata for the Complaint / Ticketing module.
// `value` must match the backend enum names or the controller's allowed-category
// list exactly (JsonStringEnumConverter handles ComplaintStatus by name).

export const COMPLAINT_CATEGORIES = [
  { value: "Maintenance", label: "মেরামত" },
  { value: "Cleanliness", label: "পরিচ্ছন্নতা" },
  { value: "Food", label: "খাবার" },
  { value: "Security", label: "নিরাপত্তা" },
  { value: "Roommate", label: "রুমমেট" },
  { value: "Other", label: "অন্যান্য" },
];

export const COMPLAINT_STATUSES = [
  { value: "Open", label: "খোলা", badge: "bg-amber-100 text-amber-800" },
  { value: "InProgress", label: "চলমান", badge: "bg-blue-100 text-blue-800" },
  { value: "Resolved", label: "সমাধান হয়েছে", badge: "bg-emerald-100 text-emerald-800" },
  { value: "Rejected", label: "বাতিল", badge: "bg-red-100 text-red-700" },
];

const byValue = (list) => Object.fromEntries(list.map((x) => [x.value, x]));

const CATEGORY_MAP = byValue(COMPLAINT_CATEGORIES);
const STATUS_MAP = byValue(COMPLAINT_STATUSES);

export const categoryLabel = (v) => CATEGORY_MAP[v]?.label ?? v ?? "—";
export const statusMeta = (v) =>
  STATUS_MAP[v] ?? { value: v, label: v ?? "—", badge: "bg-slate-100 text-slate-700" };

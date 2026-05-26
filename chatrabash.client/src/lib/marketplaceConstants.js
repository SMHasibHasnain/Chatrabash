// Shared option lists + display metadata for the Marketplace module.
// `value` must match the backend enum names exactly (JsonStringEnumConverter
// serializes/accepts MarketplaceAdStatus and ItemCondition by name).

export const MARKETPLACE_CATEGORIES = [
  { value: "Books", label: "বই ও শিক্ষা" },
  { value: "Electronics", label: "ইলেকট্রনিক্স" },
  { value: "Furniture", label: "আসবাবপত্র" },
  { value: "Clothing", label: "পোশাক" },
  { value: "Appliances", label: "গৃহস্থালি যন্ত্রপাতি" },
  { value: "Other", label: "অন্যান্য" },
];

export const ITEM_CONDITIONS = [
  { value: "New", label: "নতুন" },
  { value: "LikeNew", label: "নতুনের মতো" },
  { value: "Used", label: "ব্যবহৃত" },
  { value: "ForParts", label: "পার্টসের জন্য" },
];

export const AD_STATUSES = [
  { value: "Pending", label: "অপেক্ষমাণ", badge: "bg-amber-100 text-amber-800" },
  { value: "Approved", label: "অনুমোদিত", badge: "bg-emerald-100 text-emerald-800" },
  { value: "Sold", label: "বিক্রিত", badge: "bg-slate-200 text-slate-700" },
  { value: "Rejected", label: "বাতিল", badge: "bg-red-100 text-red-700" },
];

const byValue = (list) => Object.fromEntries(list.map((x) => [x.value, x]));

const CATEGORY_MAP = byValue(MARKETPLACE_CATEGORIES);
const CONDITION_MAP = byValue(ITEM_CONDITIONS);
const STATUS_MAP = byValue(AD_STATUSES);

export const categoryLabel = (v) => CATEGORY_MAP[v]?.label ?? v ?? "—";
export const conditionLabel = (v) => CONDITION_MAP[v]?.label ?? v ?? "—";
export const statusMeta = (v) =>
  STATUS_MAP[v] ?? { value: v, label: v ?? "—", badge: "bg-slate-100 text-slate-700" };

import { useState } from "react";
import { Check, X, Trash2, RefreshCw } from "lucide-react";
import ManagerPageFrame from "../../layouts/ManagerPageFrame";
import { useHostelAds, useModerateAd, useDeleteAd } from "../../hooks/useMarketplace";
import { getApiErrorMessage } from "../../lib/axiosClient";
import {
  MARKETPLACE_CATEGORIES,
  AD_STATUSES,
  categoryLabel,
  conditionLabel,
  statusMeta,
} from "../../lib/marketplaceConstants";
import { formatBdDate } from "../../lib/datetime";

export default function ManagerMarketplacePage() {
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  const { data: ads = [], isLoading, isError, error, refetch, isFetching } = useHostelAds({
    status: status || undefined,
    category: category || undefined,
  });
  const moderate = useModerateAd();
  const remove = useDeleteAd();

  const busy = moderate.isPending || remove.isPending;

  const onModerate = (adId, approve) => {
    moderate.mutate({ adId, approve }, { onError: (e) => alert(getApiErrorMessage(e)) });
  };

  const onDelete = (adId, title) => {
    if (!window.confirm(`“${title}” বিজ্ঞাপনটি স্থায়ীভাবে মুছবেন?`)) return;
    remove.mutate(adId, { onError: (e) => alert(getApiErrorMessage(e)) });
  };

  return (
    <ManagerPageFrame
      title="মার্কেটপ্লেস মডারেশন"
      subtitle="আপনার হোস্টেলের সব বিজ্ঞাপন — অনুমোদন, বাতিল ও মুছে ফেলা"
      badge={
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          রিফ্রেশ
        </button>
      }
    >
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-500">স্ট্যাটাস</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">সব</option>
            {AD_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-500">ক্যাটাগরি</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">সব</option>
            {MARKETPLACE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <p className="py-10 text-center font-medium text-[var(--cb-primary)]">লোড হচ্ছে...</p>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
          {getApiErrorMessage(error, "বিজ্ঞাপন লোড করা যায়নি।")}
        </div>
      ) : ads.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm">
          কোনো বিজ্ঞাপন পাওয়া যায়নি।
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-3 pl-4">পণ্য</th>
                <th className="px-3 py-3">মূল্য</th>
                <th className="px-3 py-3">ক্যাটাগরি</th>
                <th className="px-3 py-3">বিক্রেতা</th>
                <th className="px-3 py-3">স্ট্যাটাস</th>
                <th className="px-3 py-3">তারিখ</th>
                <th className="px-3 py-3">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {ads.map((ad) => {
                const meta = statusMeta(ad.status);
                const isPending = ad.status === "Pending";
                return (
                  <tr key={ad.id} className="border-t border-slate-100 align-top">
                    <td className="px-3 py-3 pl-4">
                      <p className="font-bold text-slate-900">{ad.title}</p>
                      <p className="line-clamp-2 max-w-xs text-xs text-slate-500">{ad.description}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{conditionLabel(ad.condition)}</p>
                    </td>
                    <td className="px-3 py-3 font-semibold text-[var(--cb-primary)]">
                      ৳{Number(ad.price).toLocaleString("bn-BD")}
                    </td>
                    <td className="px-3 py-3 text-xs">{categoryLabel(ad.category)}</td>
                    <td className="px-3 py-3 text-xs">{ad.sellerName || "—"}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${meta.badge}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-500">{formatBdDate(ad.createdAt)}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={!isPending || busy}
                          title={!isPending ? "শুধু অপেক্ষমাণ বিজ্ঞাপন অনুমোদন করা যায়" : ""}
                          onClick={() => onModerate(ad.id, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-40"
                        >
                          <Check className="h-3 w-3" />
                          অনুমোদন
                        </button>
                        <button
                          type="button"
                          disabled={!isPending || busy}
                          title={!isPending ? "শুধু অপেক্ষমাণ বিজ্ঞাপন বাতিল করা যায়" : ""}
                          onClick={() => onModerate(ad.id, false)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100 disabled:opacity-40"
                        >
                          <X className="h-3 w-3" />
                          বাতিল
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onDelete(ad.id, ad.title)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-40"
                        >
                          <Trash2 className="h-3 w-3" />
                          মুছুন
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </ManagerPageFrame>
  );
}

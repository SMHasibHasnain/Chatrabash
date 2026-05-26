import { useState } from "react";
import { useForm } from "react-hook-form";
import { PlusCircle, Tag, CheckCircle2, Store, RefreshCw, X } from "lucide-react";
import { useApprovedAds, useCreateAd, useMarkAsSold } from "../../hooks/useMarketplace";
import { getApiErrorMessage } from "../../lib/axiosClient";
import {
  MARKETPLACE_CATEGORIES,
  ITEM_CONDITIONS,
  categoryLabel,
  conditionLabel,
} from "../../lib/marketplaceConstants";
import { getUserIdFromStorage } from "../../lib/auth";
import { formatBdDate } from "../../lib/datetime";

export default function BoarderMarketplacePage() {
  const [category, setCategory] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const myId = getUserIdFromStorage();

  const { data: ads = [], isLoading, isError, error, refetch, isFetching } =
    useApprovedAds(category || undefined);
  const markSold = useMarkAsSold();

  const onMarkSold = (adId) => {
    if (!window.confirm("এই বিজ্ঞাপনটি বিক্রিত হিসেবে চিহ্নিত করবেন?")) return;
    markSold.mutate(adId, {
      onError: (e) => alert(getApiErrorMessage(e)),
    });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-4 py-5 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 md:text-2xl">
              <Store className="h-6 w-6 text-[var(--cb-primary)]" />
              মার্কেটপ্লেস
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              আপনার হোস্টেলের অনুমোদিত বিজ্ঞাপন — কেনাবেচা করুন
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--cb-primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95"
          >
            <PlusCircle className="h-4 w-4" />
            নতুন বিজ্ঞাপন দিন
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <label className="text-xs font-bold text-slate-500">ক্যাটাগরি</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">সব ক্যাটাগরি</option>
            {MARKETPLACE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => refetch()}
            className="ml-auto inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            রিফ্রেশ
          </button>
        </div>

        {isLoading ? (
          <p className="py-10 text-center font-medium text-[var(--cb-primary)]">লোড হচ্ছে...</p>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
            {getApiErrorMessage(error, "বিজ্ঞাপন লোড করা যায়নি।")}
          </div>
        ) : ads.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm">
            এই মুহূর্তে কোনো অনুমোদিত বিজ্ঞাপন নেই।
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ads.map((ad) => (
              <article
                key={ad.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{ad.title}</h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {conditionLabel(ad.condition)}
                  </span>
                </div>
                <p className="line-clamp-3 flex-1 text-sm text-slate-600">{ad.description}</p>
                <p className="mt-3 text-2xl font-extrabold text-[var(--cb-primary)]">
                  ৳{Number(ad.price).toLocaleString("bn-BD")}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
                    <Tag className="h-3 w-3" />
                    {categoryLabel(ad.category)}
                  </span>
                  <span>· {ad.sellerName || "অজ্ঞাত বিক্রেতা"}</span>
                </div>
                <p className="mt-2 text-xs text-slate-400">{formatBdDate(ad.createdAt)}</p>

                {ad.sellerId === myId && (
                  <button
                    type="button"
                    onClick={() => onMarkSold(ad.id)}
                    disabled={markSold.isPending}
                    className="mt-4 inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    বিক্রিত হিসেবে চিহ্নিত করুন
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {formOpen && <PostAdModal onClose={() => setFormOpen(false)} />}
    </div>
  );
}

function PostAdModal({ onClose }) {
  const createAd = useCreateAd();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { title: "", description: "", price: "", condition: "Used", category: "Books" },
  });

  const onSubmit = (values) => {
    createAd.mutate(
      { ...values, price: Number(values.price) },
      {
        onSuccess: () => {
          alert("বিজ্ঞাপন জমা হয়েছে — ম্যানেজারের অনুমোদনের পর তালিকায় দেখাবে।");
          onClose();
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-secondary)] px-6 py-4 text-white">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <PlusCircle className="h-5 w-5" />
            নতুন বিজ্ঞাপন
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">শিরোনাম</label>
            <input
              {...register("title", { required: "শিরোনাম দিন।", maxLength: { value: 120, message: "সর্বোচ্চ ১২০ অক্ষর।" } })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--cb-primary)]"
              placeholder="যেমন: ব্যবহৃত সাইকেল"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">বিবরণ</label>
            <textarea
              {...register("description", { required: "বিবরণ দিন।", maxLength: { value: 2000, message: "সর্বোচ্চ ২০০০ অক্ষর।" } })}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--cb-primary)]"
              placeholder="পণ্যের অবস্থা, ব্যবহারের সময়কাল ইত্যাদি"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-500">মূল্য (৳)</label>
              <input
                type="number"
                step="0.01"
                {...register("price", {
                  required: "মূল্য দিন।",
                  min: { value: 0, message: "মূল্য ঋণাত্মক হতে পারে না।" },
                })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--cb-primary)]"
                placeholder="০"
              />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-500">অবস্থা</label>
              <select
                {...register("condition")}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                {ITEM_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">ক্যাটাগরি</label>
            <select
              {...register("category", { required: true })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              {MARKETPLACE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {createAd.isError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {getApiErrorMessage(createAd.error)}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={createAd.isPending}
              className="flex-1 rounded-xl bg-[var(--cb-primary)] py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {createAd.isPending ? "জমা হচ্ছে..." : "জমা দিন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

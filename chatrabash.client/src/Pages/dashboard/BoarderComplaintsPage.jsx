import { useState } from "react";
import { useForm } from "react-hook-form";
import { PlusCircle, MessageSquareWarning, RefreshCw, X, Tag } from "lucide-react";
import { useMyComplaints, useCreateComplaint } from "../../hooks/useComplaints";
import { getApiErrorMessage } from "../../lib/axiosClient";
import {
  COMPLAINT_CATEGORIES,
  categoryLabel,
  statusMeta,
} from "../../lib/complaintConstants";
import { formatBdDateTime } from "../../lib/datetime";

export default function BoarderComplaintsPage() {
  const [formOpen, setFormOpen] = useState(false);

  const { data: complaints = [], isLoading, isError, error, refetch, isFetching } =
    useMyComplaints();

  return (
    <div className="flex-1 overflow-y-auto bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-4 py-5 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 md:text-2xl">
              <MessageSquareWarning className="h-6 w-6 text-[var(--cb-primary)]" />
              অভিযোগ বক্স
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              আপনার অভিযোগ ও পরামর্শ ম্যানেজারকে পাঠান — স্ট্যাটাস ও উত্তর এখানে দেখুন
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--cb-primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95"
          >
            <PlusCircle className="h-4 w-4" />
            নতুন অভিযোগ
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div className="mb-6 flex items-center justify-end">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            রিফ্রেশ
          </button>
        </div>

        {isLoading ? (
          <p className="py-10 text-center font-medium text-[var(--cb-primary)]">লোড হচ্ছে...</p>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
            {getApiErrorMessage(error, "অভিযোগ লোড করা যায়নি।")}
          </div>
        ) : complaints.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm">
            আপনি এখনো কোনো অভিযোগ জমা দেননি।
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {complaints.map((c) => {
              const meta = statusMeta(c.status);
              return (
                <article
                  key={c.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900">{c.title}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${meta.badge}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="whitespace-pre-line text-sm text-slate-600">{c.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
                      <Tag className="h-3 w-3" />
                      {categoryLabel(c.category)}
                    </span>
                    <span>· জমা: {formatBdDateTime(c.createdAt)}</span>
                  </div>

                  {c.managerResponse && (
                    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                        ম্যানেজারের উত্তর
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm text-emerald-900">
                        {c.managerResponse}
                      </p>
                      {c.respondedAt && (
                        <p className="mt-1 text-xs text-emerald-700/80">
                          {formatBdDateTime(c.respondedAt)}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {formOpen && <NewComplaintModal onClose={() => setFormOpen(false)} />}
    </div>
  );
}

function NewComplaintModal({ onClose }) {
  const createComplaint = useCreateComplaint();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { title: "", description: "", category: "Maintenance" },
  });

  const onSubmit = (values) => {
    createComplaint.mutate(values, {
      onSuccess: () => {
        alert("আপনার অভিযোগ জমা হয়েছে।");
        onClose();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-secondary)] px-6 py-4 text-white">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <PlusCircle className="h-5 w-5" />
            নতুন অভিযোগ
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">শিরোনাম</label>
            <input
              {...register("title", {
                required: "শিরোনাম দিন।",
                maxLength: { value: 150, message: "সর্বোচ্চ ১৫০ অক্ষর।" },
              })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--cb-primary)]"
              placeholder="যেমন: পানির ট্যাপ নষ্ট"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">বিবরণ</label>
            <textarea
              {...register("description", {
                required: "বিবরণ দিন।",
                maxLength: { value: 2000, message: "সর্বোচ্চ ২০০০ অক্ষর।" },
              })}
              rows={4}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--cb-primary)]"
              placeholder="সমস্যাটি বিস্তারিত লিখুন"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">ক্যাটাগরি</label>
            <select
              {...register("category", { required: true })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {createComplaint.isError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {getApiErrorMessage(createComplaint.error)}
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
              disabled={createComplaint.isPending}
              className="flex-1 rounded-xl bg-[var(--cb-primary)] py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {createComplaint.isPending ? "জমা হচ্ছে..." : "জমা দিন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

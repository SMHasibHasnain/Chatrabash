import { useState } from "react";
import { MessageSquareWarning, RefreshCw, Trash2, X, Tag, Save } from "lucide-react";
import ManagerPageFrame from "../../layouts/ManagerPageFrame";
import {
  useHostelComplaints,
  useRespondToComplaint,
  useUpdateComplaintStatus,
  useDeleteComplaint,
} from "../../hooks/useComplaints";
import { getApiErrorMessage } from "../../lib/axiosClient";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  categoryLabel,
  statusMeta,
} from "../../lib/complaintConstants";
import { formatBdDateTime } from "../../lib/datetime";

export default function ManagerComplaintsPage() {
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [respondingId, setRespondingId] = useState(null);

  const {
    data: complaints = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useHostelComplaints({
    status: status || undefined,
    category: category || undefined,
  });

  const updateStatus = useUpdateComplaintStatus();
  const remove = useDeleteComplaint();

  const busy = updateStatus.isPending || remove.isPending;

  const handleStatusChange = (complaintId, nextStatus) => {
    updateStatus.mutate(
      { complaintId, status: nextStatus },
      { onError: (e) => alert(getApiErrorMessage(e)) }
    );
  };

  const handleDelete = (complaintId, title) => {
    if (!window.confirm(`“${title}” অভিযোগটি স্থায়ীভাবে মুছবেন?`)) return;
    remove.mutate(complaintId, { onError: (e) => alert(getApiErrorMessage(e)) });
  };

  return (
    <ManagerPageFrame
      title="অভিযোগ ব্যবস্থাপনা"
      subtitle="বোর্ডারদের অভিযোগ দেখুন, উত্তর দিন ও স্ট্যাটাস আপডেট করুন"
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
            {COMPLAINT_STATUSES.map((s) => (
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
            {COMPLAINT_CATEGORIES.map((c) => (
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
          {getApiErrorMessage(error, "অভিযোগ লোড করা যায়নি।")}
        </div>
      ) : complaints.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm">
          <MessageSquareWarning className="mx-auto mb-2 h-8 w-8 text-slate-400" />
          কোনো অভিযোগ পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid gap-4">
          {complaints.map((c) => {
            const meta = statusMeta(c.status);
            return (
              <article
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">{c.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                        <Tag className="h-3 w-3" />
                        {categoryLabel(c.category)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {c.boarderName || c.boarderId} · জমা: {formatBdDateTime(c.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <select
                      value={c.status}
                      disabled={busy}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold disabled:opacity-50"
                    >
                      {COMPLAINT_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(c.id, c.title)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-40"
                    >
                      <Trash2 className="h-3 w-3" />
                      মুছুন
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{c.description}</p>

                {c.managerResponse && respondingId !== c.id && (
                  <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                      আপনার উত্তর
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

                {respondingId === c.id ? (
                  <RespondForm
                    complaint={c}
                    onClose={() => setRespondingId(null)}
                  />
                ) : (
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setRespondingId(c.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {c.managerResponse ? "উত্তর পরিবর্তন করুন" : "উত্তর দিন"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </ManagerPageFrame>
  );
}

function RespondForm({ complaint, onClose }) {
  const [text, setText] = useState(complaint.managerResponse ?? "");
  const [nextStatus, setNextStatus] = useState(complaint.status);
  const respond = useRespondToComplaint();

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) {
      alert("উত্তর লিখুন।");
      return;
    }
    respond.mutate(
      {
        complaintId: complaint.id,
        managerResponse: text.trim(),
        status: nextStatus,
      },
      {
        onSuccess: () => onClose(),
        onError: (err) => alert(getApiErrorMessage(err)),
      }
    );
  };

  return (
    <form onSubmit={submit} className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <label className="text-xs font-bold uppercase tracking-wide text-slate-500">উত্তর</label>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={2000}
        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--cb-primary)]"
        placeholder="বোর্ডারকে উত্তর লিখুন..."
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-500">স্ট্যাটাস</label>
          <select
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
          >
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <X className="h-3 w-3" />
            বাতিল
          </button>
          <button
            type="submit"
            disabled={respond.isPending}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--cb-primary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-3 w-3" />
            {respond.isPending ? "সংরক্ষণ..." : "সংরক্ষণ করুন"}
          </button>
        </div>
      </div>
    </form>
  );
}

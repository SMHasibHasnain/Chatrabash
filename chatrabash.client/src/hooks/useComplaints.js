import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as svc from "../services/complaintService";

// Central place for query keys so mutations can invalidate consistently.
export const complaintKeys = {
  all: ["complaints"],
  mine: ["complaints", "mine"],
  manage: (status, category) => ["complaints", "manage", status || "all", category || "all"],
};

// ---------- Queries ----------

// Boarder: every complaint the caller has filed (most recent first).
export function useMyComplaints() {
  return useQuery({
    queryKey: complaintKeys.mine,
    queryFn: svc.fetchMyComplaints,
  });
}

// Manager: every complaint in the hostel; optional status / category filters.
export function useHostelComplaints({ status, category } = {}) {
  return useQuery({
    queryKey: complaintKeys.manage(status, category),
    queryFn: () => svc.fetchHostelComplaints({ status, category }),
  });
}

// ---------- Mutations ----------
// All mutations invalidate the whole "complaints" tree so both the boarder
// list and the manager table refetch after a change.

function useComplaintMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: complaintKeys.all }),
  });
}

export function useCreateComplaint() {
  return useComplaintMutation(svc.createComplaint);
}

export function useRespondToComplaint() {
  return useComplaintMutation(({ complaintId, managerResponse, status }) =>
    svc.respondToComplaint(complaintId, { managerResponse, status })
  );
}

export function useUpdateComplaintStatus() {
  return useComplaintMutation(({ complaintId, status }) =>
    svc.updateComplaintStatus(complaintId, status)
  );
}

export function useDeleteComplaint() {
  return useComplaintMutation(svc.deleteComplaint);
}

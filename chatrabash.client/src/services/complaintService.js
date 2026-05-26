import axiosClient from "../lib/axiosClient";

// All endpoints return the backend's { success, message, data } envelope.
// Service functions unwrap `data` so callers/hooks work with plain payloads.

// ---------- Boarder ----------

export async function createComplaint(payload) {
  // payload: { title, description, category }
  const { data } = await axiosClient.post("/api/complaints", payload);
  return data?.data;
}

export async function fetchMyComplaints() {
  const { data } = await axiosClient.get("/api/complaints/mine");
  return data?.data ?? [];
}

// ---------- Manager ----------

export async function fetchHostelComplaints({ status, category } = {}) {
  const params = {};
  if (status) params.status = status;
  if (category) params.category = category;
  const { data } = await axiosClient.get("/api/complaints/manage", { params });
  return data?.data ?? [];
}

export async function respondToComplaint(complaintId, payload) {
  // payload: { managerResponse, status? }
  const { data } = await axiosClient.put(
    `/api/complaints/manage/${complaintId}/respond`,
    payload
  );
  return data?.data;
}

export async function updateComplaintStatus(complaintId, status) {
  const { data } = await axiosClient.put(
    `/api/complaints/manage/${complaintId}/status`,
    { status }
  );
  return data?.data;
}

export async function deleteComplaint(complaintId) {
  const { data } = await axiosClient.delete(`/api/complaints/manage/${complaintId}`);
  return data;
}

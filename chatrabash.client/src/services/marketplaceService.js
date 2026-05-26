import axiosClient from "../lib/axiosClient";

// All endpoints return the backend's { success, message, data } envelope.
// Service functions unwrap `data` so callers/hooks work with plain payloads.

// ---------- Boarder ----------

export async function fetchApprovedAds(category) {
  const params = {};
  if (category) params.category = category;
  const { data } = await axiosClient.get("/api/marketplace/ads", { params });
  return data?.data ?? [];
}

export async function createAd(payload) {
  // payload: { title, description, price, condition, category }
  const { data } = await axiosClient.post("/api/marketplace/ads", payload);
  return data?.data;
}

export async function markAdSold(adId) {
  const { data } = await axiosClient.put(`/api/marketplace/ads/${adId}/sold`);
  return data?.data;
}

// ---------- Manager ----------

export async function fetchHostelAds({ status, category } = {}) {
  const params = {};
  if (status) params.status = status;
  if (category) params.category = category;
  const { data } = await axiosClient.get("/api/marketplace/manage/ads", { params });
  return data?.data ?? [];
}

export async function approveAd(adId) {
  const { data } = await axiosClient.put(`/api/marketplace/manage/ads/${adId}/approve`);
  return data?.data;
}

export async function rejectAd(adId) {
  const { data } = await axiosClient.put(`/api/marketplace/manage/ads/${adId}/reject`);
  return data?.data;
}

export async function deleteAd(adId) {
  const { data } = await axiosClient.delete(`/api/marketplace/manage/ads/${adId}`);
  return data;
}

import axios from "axios";
import { API_BASE } from "./api";

// Shares the same base URL resolution and Bearer-token convention as the
// existing fetch layer (lib/api.js), so both can coexist during the migration.
const axiosClient = axios.create({ baseURL: API_BASE });

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Pulls a human-readable message out of the backend's two error shapes:
// ErrorResponse { success, message } and FluentValidation's ValidationProblemDetails.
export function getApiErrorMessage(error, fallback = "কিছু একটা সমস্যা হয়েছে।") {
  const data = error?.response?.data;
  if (typeof data === "string" && data) return data;
  if (data?.message) return data.message;
  if (data?.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first[0]) return first[0];
  }
  return data?.title || error?.message || fallback;
}

export default axiosClient;

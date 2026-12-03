export const API_BASE_URL = "http://localhost:5000/api";

export function getAuthHeaders() {
  const token = localStorage.getItem("cb_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}
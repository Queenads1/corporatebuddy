// export const API_BASE_URL = "http://localhost:5000/api";

// export function getAuthHeaders() {
//   const token = localStorage.getItem("cb_token");
//   return {
//     "Content-Type": "application/json",
//     ...(token ? { Authorization: `Bearer ${token}` } : {})
//   };
// }


// const isLocalhost =
//   typeof window !== "undefined" &&
//   (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

// export const API_BASE_URL =
//   import.meta.env.VITE_API_URL ||
//   (isLocalhost
//     ? "http://localhost:5000/api"
//     : "https://corporatebuddy-api.onrender.com/api");

// export function getAuthHeaders() {
//   const token = localStorage.getItem("cb_token") || localStorage.getItem("ashcombe_token");
//   return token
//     ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
//     : { "Content-Type": "application/json" };
// }


const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const envUrl = import.meta.env.VITE_API_URL;
const safeEnvUrl = envUrl && !envUrl.includes("localhost") ? envUrl : "";

// On Vercel / production, ALWAYS connect to your live Render backend (never localhost)
export const API_BASE_URL = isLocalhost
  ? "http://localhost:5000/api"
  : safeEnvUrl || "https://corporatebuddy-api.onrender.com/api";

export function getAuthHeaders() {
  const token = localStorage.getItem("cb_token") || localStorage.getItem("ashcombe_token");
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}
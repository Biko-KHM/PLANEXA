import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || "";

export const apiBaseUrl =
  rawBaseUrl === "''" || rawBaseUrl === '""'
    ? ""
    : rawBaseUrl.replace(/\/+$/, "");

export function hasApiBackend() {
  return Boolean(apiBaseUrl) || import.meta.env.DEV;
}

export function resolveBackendUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (!apiBaseUrl) return path;
  return `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl || undefined,
  timeout: 45000,
});

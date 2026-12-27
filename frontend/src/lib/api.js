import axios from "axios";

export const panelPath = window.location.pathname.match(/^\/[a-f0-9]{40}(?=\/|$)/)?.[0];
export const api = axios.create({
  baseURL: "/api",
  headers: panelPath ? { "X-Panel": panelPath.slice(1) } : {},
});

api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && error.config?.url !== "/session") {
    window.dispatchEvent(new Event("session-expired"));
  }
  return Promise.reject(error);
});

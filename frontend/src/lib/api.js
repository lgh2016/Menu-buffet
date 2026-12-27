import axios from "axios";

// Keep API calls, navigation and stored image references inside this deployment.
const prefix = new URL(process.env.PUBLIC_URL || "/", window.location.origin).pathname.replace(/\/$/, "");
export const siteRoot = prefix + "/";
export const assetUrl = path => /^\/(images|api\/uploads)\//.test(path) ? prefix + path : path;
const key = window.location.pathname.slice(siteRoot.length).split("/")[0];
export const panelPath = /^[a-f0-9]{40}$/.test(key) ? siteRoot + key : undefined;
export const api = axios.create({
  baseURL: siteRoot + "api",
  headers: panelPath ? { "X-Panel": key } : {},
});

api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && error.config?.url !== "/session") {
    window.dispatchEvent(new Event("session-expired"));
  }
  return Promise.reject(error);
});

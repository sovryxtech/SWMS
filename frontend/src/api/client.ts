import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token =
    sessionStorage.getItem("token") || localStorage.getItem("token");
  if (token) {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Forward the active locale so the backend can localise responses
  try {
    const locale = localStorage.getItem("swms_locale") ?? "en";
    config.headers["X-Locale"] = locale;
    config.headers["Accept-Language"] = locale;
  } catch {
    /* ignore — localStorage may be unavailable in some contexts */
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");
    const isMockToken = token?.startsWith("mock-token-");

    if (error.response?.status === 401 && !isMockToken) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      if (!window.location.pathname.includes("/login")) {
        // Redirect to the appropriate portal login page based on the current path
        const path = window.location.pathname;
        if (path.startsWith("/consumer")) {
          window.location.href = "/consumer/login";
        } else if (path.startsWith("/meter-reader")) {
          window.location.href = "/meter-reader/login";
        } else {
          window.location.href = "/admin/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;


import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Get a fresh CSRF token from Spring Security.
export const getCsrfToken = async () => {
  const response = await api.get("/auth/csrf");
  return response.data.token;
};

// Add the CSRF token to requests that modify data.
api.interceptors.request.use(async (config) => {
  const method = (config.method || "get").toLowerCase();

  const requiresCsrf = [
    "post",
    "put",
    "patch",
    "delete",
  ].includes(method);

  if (requiresCsrf) {
    const token = await getCsrfToken();
    config.headers.set("X-XSRF-TOKEN", token);
  }

  return config;
});

export default api;

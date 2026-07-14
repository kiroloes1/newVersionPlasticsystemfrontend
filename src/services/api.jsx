import axios from "axios";

export const api = axios.create({
  baseURL: "https://new-plastic-system.vercel.app/v1",
  withCredentials: true, // to send cookies
});

/* ================= REQUEST INTERCEPTOR ================= */

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; 
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshRes = await axios.post(
          "https://new-plastic-system.vercel.app/v1/users/refresh-token",
          {},
          { withCredentials: true }
        );

        const newToken = refreshRes.data.accessToken;
        localStorage.setItem("token", newToken);
        originalRequest.headers.Authorization = "Bearer " + newToken;

        return api(originalRequest);
      } catch ( refreshError) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        console.error("Token refresh failed:", refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
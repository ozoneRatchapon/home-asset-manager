import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

// ดักจับ request เพื่อใส่ Token อัตโนมัติ (ถ้ามี)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ดักจับ response เพื่อจัดการ error
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AxiosError } from "axios";
import api from "../../api/client";
import { useAuthStore } from "../../stores/authStore";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/register", formData);
      setAuth(data.user, data.token);
      navigate("/"); // สมัครเสร็จไปหน้าแรก
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ error: string }>;
      setError(axiosErr.response?.data?.error || "Registration failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-xl bg-white p-8 shadow-lg"
      >
        <h1 className="text-2xl font-bold text-gray-800">สร้างบัญชีใหม่</h1>
        {error && <div className="text-sm text-red-500">{error}</div>}

        <input
          type="text"
          placeholder="ชื่อของคุณ"
          className="w-full rounded-lg border p-3 outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="อีเมล"
          className="w-full rounded-lg border p-3 outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="รหัสผ่าน"
          className="w-full rounded-lg border p-3 outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          required
        />

        <button className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 transition">
          สมัครสมาชิก
        </button>

        <p className="text-center text-sm text-gray-600">
          มีบัญชีอยู่แล้ว?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </form>
    </div>
  );
}

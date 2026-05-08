import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";
import { getCategories } from "../../api/categories";
import type { Asset } from "../../types/asset";
import { ArrowLeft, Save } from "lucide-react";

export default function AddAsset() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    brand: "",
    model: "",
    price: "",
    location: "",
    description: "",
  });

  // ดึงหมวดหมู่มาให้เลือกใน Dropdown
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const mutation = useMutation({
    mutationFn: (newAsset: Partial<Asset>) => api.post("/assets", newAsset),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      navigate("/assets");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      ...formData,
      price: formData.price ? parseFloat(formData.price) : 0,
      category_id: formData.category_id || undefined,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> กลับ
      </button>

      <div className="bg-white rounded-2xl shadow-sm border p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          เพิ่มทรัพย์สินใหม่
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ชื่อทรัพย์สิน *
            </label>
            <input
              type="text"
              required
              className="w-full rounded-lg border p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              หมวดหมู่
            </label>
            <select
              className="w-full rounded-lg border p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) =>
                setFormData({ ...formData, category_id: e.target.value })
              }
            >
              <option value="">เลือกหมวดหมู่</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ราคา (บาท)
            </label>
            <input
              type="number"
              className="w-full rounded-lg border p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ยี่ห้อ (Brand)
            </label>
            <input
              type="text"
              className="w-full rounded-lg border p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) =>
                setFormData({ ...formData, brand: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              รุ่น (Model)
            </label>
            <input
              type="text"
              className="w-full rounded-lg border p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) =>
                setFormData({ ...formData, model: e.target.value })
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              สถานที่วาง (Location)
            </label>
            <input
              type="text"
              className="w-full rounded-lg border p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="เช่น ห้องรับแขก, ชั้น 2"
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full flex justify-center items-center rounded-lg bg-blue-600 py-3 font-bold text-white hover:bg-blue-700 transition disabled:bg-blue-300"
            >
              <Save className="mr-2 h-5 w-5" />
              {mutation.isPending ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

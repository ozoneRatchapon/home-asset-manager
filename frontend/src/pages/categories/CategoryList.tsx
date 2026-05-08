import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCategories,
  createCategory,
  deleteCategory,
} from "../../api/categories";
import { useState } from "react";
import { Plus, Trash2, Tags } from "lucide-react";
import { AxiosError } from "axios";

export default function CategoryList() {
  const queryClient = useQueryClient();
  const [newCatName, setNewCatName] = useState("");

  // ดึงข้อมูล
  const {
    data: categories,
    isLoading,
    error: queryError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // Mutation สำหรับเพิ่ม
  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setNewCatName("");
    },
  });

  // Mutation สำหรับลบ
  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const [createError, setCreateError] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    if (!newCatName.trim()) return;
    createMutation.mutate(
      { name: newCatName, color: "#3b82f6" },
      {
        onError: (err: unknown) => {
          const axiosErr = err as AxiosError<{ error: string }>;
          setCreateError(
            axiosErr.response?.data?.error || "Failed to create category",
          );
        },
      },
    );
  };

  if (isLoading) return <div className="p-8">กำลังโหลด...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">จัดการหมวดหมู่</h1>
        <div className="flex items-center text-sm text-gray-500">
          <Tags className="mr-2 h-4 w-4" />
          ทั้งหมด {categories?.length || 0} รายการ
        </div>
      </div>

      {queryError && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg border border-red-200 text-sm">
          Failed to load categories. Please check your connection.
        </div>
      )}
      {createError && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg border border-red-200 text-sm">
          {createError}
        </div>
      )}

      {/* ฟอร์มเพิ่มหมวดหมู่ */}
      <form
        onSubmit={handleAdd}
        className="flex gap-2 bg-white p-4 rounded-xl shadow-sm border"
      >
        <input
          type="text"
          placeholder="ชื่อหมวดหมู่ใหม่ เช่น เครื่องใช้ไฟฟ้า..."
          className="flex-1 rounded-lg border px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          value={newCatName}
          onChange={(e) => setNewCatName(e.target.value)}
        />
        <button
          disabled={createMutation.isPending}
          className="flex items-center rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 transition disabled:bg-blue-300"
        >
          <Plus className="mr-1 h-4 w-4" />
          เพิ่ม
        </button>
      </form>

      {/* รายการหมวดหมู่ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories?.map((cat) => (
          <div
            key={cat.id}
            className="group flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border hover:border-blue-200 transition"
          >
            <div className="flex items-center space-x-3">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: cat.color || "#3b82f6" }}
              />
              <span className="font-medium text-gray-700">{cat.name}</span>
            </div>
            <button
              onClick={() => {
                if (window.confirm("ยืนยันการลบหมวดหมู่?"))
                  deleteMutation.mutate(cat.id);
              }}
              className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}

        {categories?.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border-2 border-dashed">
            ยังไม่มีหมวดหมู่ เริ่มสร้างอันแรกได้เลย!
          </div>
        )}
      </div>
    </div>
  );
}

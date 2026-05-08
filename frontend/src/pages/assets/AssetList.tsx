import { useQuery } from "@tanstack/react-query";
import api from "../../api/client";
import type { Asset } from "../../types/asset";
import { Box, Plus, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AssetList() {
  const navigate = useNavigate();
  const { data: assets, isLoading } = useQuery<Asset[]>({
    queryKey: ["assets"],
    queryFn: async () => {
      const { data } = await api.get("/assets");
      return data;
    },
  });

  if (isLoading) return <div className="p-8">กำลังโหลดรายการทรัพย์สิน...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">รายการทรัพย์สิน</h1>
        <button
          onClick={() => navigate("/assets/add")}
          className="flex items-center rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 transition"
        >
          <Plus className="mr-2 h-4 w-4" />
          เพิ่มทรัพย์สิน
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets?.map((asset) => (
          <div
            key={asset.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition p-4"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-50 p-3 rounded-xl">
                <Box className="h-6 w-6 text-blue-600" />
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  asset.status === "active"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {asset.status.toUpperCase()}
              </span>
            </div>

            <h3 className="font-bold text-lg text-gray-800">{asset.name}</h3>
            <p className="text-sm text-gray-500 mb-4">
              {asset.brand} {asset.model}
            </p>

            <div className="flex items-center text-sm text-gray-600 mb-2">
              <MapPin className="mr-2 h-4 w-4" />
              {asset.location || "ไม่ระบุสถานที่"}
            </div>

            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <span className="font-bold text-blue-600">
                {asset.price?.toLocaleString() || 0} ฿
              </span>
              <button className="text-sm text-gray-400 hover:text-blue-600">
                ดูรายละเอียด
              </button>
            </div>
          </div>
        ))}

        {assets?.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border-2 border-dashed">
            <Box className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">ยังไม่มีข้อมูลทรัพย์สิน</p>
          </div>
        )}
      </div>
    </div>
  );
}

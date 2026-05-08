import { useQuery } from "@tanstack/react-query";
import api from "../../api/client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import {
  Package,
  DollarSign,
  Wrench,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

interface Stats {
  total_assets: number;
  total_value: number;
  active_count: number;
  broken_count: number;
  repairing_count: number;
  category_breakdown: {
    category_name: string;
    count: number;
    total_value: number;
  }[];
  recent_assets: {
    id: string;
    name: string;
    price?: number;
    status: string;
    created_at: string;
  }[];
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color: string;
}

const StatCard = ({ icon: Icon, label, value, color }: StatCardProps) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
    </div>
    <p className="text-3xl font-bold text-gray-800">{value}</p>
  </div>
);

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["stats"],
    queryFn: async () => {
      const { data } = await api.get("/stats");
      return data;
    },
  });

  if (isLoading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">กำลังโหลดข้อมูล...</div>
      </div>
    );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">ภาพรวมทรัพย์สิน</h1>

      {/* StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          label="ทรัพย์สินทั้งหมด"
          value={stats?.total_assets ?? 0}
          color="bg-blue-500"
        />
        <StatCard
          icon={DollarSign}
          label="มูลค่ารวม (฿)"
          value={stats?.total_value?.toLocaleString() ?? 0}
          color="bg-emerald-500"
        />
        <StatCard
          icon={Wrench}
          label="กำลังซ่อม"
          value={stats?.repairing_count ?? 0}
          color="bg-amber-500"
        />
        <StatCard
          icon={AlertTriangle}
          label="ชำรุด"
          value={stats?.broken_count ?? 0}
          color="bg-red-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            แยกตามหมวดหมู่
          </h2>
          {stats?.category_breakdown?.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={stats.category_breakdown}
                  dataKey="count"
                  nameKey="category_name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }: { name?: string; value?: number }) =>
                    `${name ?? ""} (${value ?? 0})`
                  }
                >
                  {stats.category_breakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [value, "จำนวน"]} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400">
              ยังไม่มีข้อมูล
            </div>
          )}
        </div>

        {/* Recent Assets */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            เพิ่มล่าสุด
          </h2>
          <div className="space-y-3">
            {stats?.recent_assets?.map((asset) => (
              <div
                key={asset.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="font-medium text-gray-700">{asset.name}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(asset.created_at).toLocaleDateString("th-TH")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-blue-600">
                    {asset.price?.toLocaleString() ?? 0} ฿
                  </p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      asset.status === "active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {asset.status}
                  </span>
                </div>
              </div>
            ))}
            {!stats?.recent_assets?.length && (
              <div className="text-center text-gray-400 py-8">
                ยังไม่มีทรัพย์สิน
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

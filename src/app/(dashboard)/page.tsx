"use client";

import { useAuth } from "@/lib/auth-context";
import { useState, useEffect } from "react";

const API_URL = "http://localhost:3000/v1";

interface OrderSummary {
  totalOrders: number;
  pendingOrders: number;
}

export default function Home() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<OrderSummary>({ totalOrders: 0, pendingOrders: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchSummary() {
      try {
        const res = await fetch(`${API_URL}/order/`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok && data.data) {
          const orders = data.data;
          const total = orders.length;
          const pending = orders.filter((o: any) => o.status === "pending").length;
          setSummary({ totalOrders: total, pendingOrders: pending });
        }
      } catch {
        // keep defaults
      } finally {
        setIsLoading(false);
      }
    }
    fetchSummary();
  }, []);

  const stats = [
    { label: "Total Orders", value: isLoading ? "..." : summary.totalOrders, icon: "📦", color: "bg-blue-50 text-blue-600" },
    { label: "Revenue", value: "--", icon: "💰", color: "bg-green-50 text-green-600" },
    { label: "Pending Orders", value: isLoading ? "..." : summary.pendingOrders, icon: "⏳", color: "bg-yellow-50 text-yellow-600" },
    { label: "Menu Items", value: "--", icon: "🍔", color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          Welcome back, {user?.name || "Admin"}! Here's an overview of your store.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-slate-200 p-6 hover:border-slate-300 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} rounded-full p-3`}>
                <span className="text-2xl">{stat.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a
            href="/orders"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all text-left"
          >
            <h3 className="font-semibold text-slate-900">View Orders</h3>
            <p className="text-sm text-slate-500 mt-1">Manage customer orders</p>
          </a>
          <a
            href="/menu"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all text-left"
          >
            <h3 className="font-semibold text-slate-900">Manage Menu</h3>
            <p className="text-sm text-slate-500 mt-1">Update burger items</p>
          </a>
          <a
            href="/users"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all text-left"
          >
            <h3 className="font-semibold text-slate-900">Manage Users</h3>
            <p className="text-sm text-slate-500 mt-1">Admin & staff accounts</p>
          </a>
        </div>
      </div>
    </div>
  );
}
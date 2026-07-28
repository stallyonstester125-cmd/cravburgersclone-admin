"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Trash2, CheckCircle, XCircle, Calendar, Tag, DollarSign, Percent, Plus, Loader2, Trash } from "lucide-react";

const API_URL = "http://localhost:3000/v1";

interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  isActive: boolean;
  expiresAt: string;
  usageLimit: number | null;
  usedCount: number;
  createdAt: string;
}

interface CouponFormData {
  code: string;
  discountType: "percentage" | "flat";
  discountValue: string;
  expiresAt: string;
  usageLimit: string;
}

export default function CouponsPage() {
  const { user } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CouponFormData>({
    code: "",
    discountType: "percentage",
    discountValue: "",
    expiresAt: "",
    usageLimit: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const fetchCoupons = async () => {
    try {
      const res = await fetch(`${API_URL}/coupon/`, {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch coupons");
      setCoupons(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load coupons");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        code: formData.code.toUpperCase().trim(),
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        expiresAt: new Date(formData.expiresAt).toISOString(),
        usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
      };

      const res = await fetch(`${API_URL}/coupon/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create coupon");

      setShowSuccess(true);
      setFormData({ code: "", discountType: "percentage", discountValue: "", expiresAt: "", usageLimit: "" });
      fetchCoupons();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create coupon");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    setDeletingId(id);
    try {
      const res = await fetch(`${API_URL}/coupon/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete coupon");
      fetchCoupons();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete coupon");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDiscount = (type: string, value: number) => {
    return type === "percentage" ? `${value}%` : `$${value.toFixed(2)}`;
  };

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  const setDefaultExpiry = () => {
    const today = new Date();
    today.setHours(23, 59, 0, 0);
    setFormData(prev => ({ ...prev, expiresAt: today.toISOString().slice(0, 16) }));
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Coupons</h1>
          <p className="text-slate-500 mt-1">Manage discount coupons</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading coupons...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Coupons</h1>
        <p className="text-slate-500 mt-1">Manage discount coupons</p>
      </div>

      {/* Success message */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5" />
          <span>Coupon created successfully!</span>
          <button onClick={() => setShowSuccess(false)} className="ml-auto text-green-500 hover:text-green-700">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 animate-in slide-in-from-top-2">
          <XCircle className="w-5 h-5" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto text-red-500 hover:text-red-700">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Create Coupon Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-slate-600" />
          Create New Coupon
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-0 md:grid md:grid-cols-2 md:gap-4">
          <div className="md:col-span-1">
            <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1">
              Coupon Code <span className="text-red-500">*</span>
            </label>
            <input
              id="code"
              type="text"
              value={formData.code.toUpperCase()}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              required
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent text-uppercase"
              placeholder="e.g., SAVE10"
            />
          </div>

          <div className="md:col-span-1">
            <label htmlFor="discountType" className="block text-sm font-medium text-slate-700 mb-1">
              Discount Type <span className="text-red-500">*</span>
            </label>
            <select
              id="discountType"
              value={formData.discountType}
              onChange={(e) => setFormData({ ...formData, discountType: e.target.value as "percentage" | "flat" })}
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
            >
              <option value="percentage">Percentage %</option>
              <option value="flat">Flat Amount $</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <label htmlFor="discountValue" className="block text-sm font-medium text-slate-700 mb-1">
              Discount Value <span className="text-red-500">*</span>
            </label>
            <input
              id="discountValue"
              type="number"
              step={formData.discountType === "percentage" ? "1" : "0.01"}
              min={formData.discountType === "percentage" ? "1" : "0.01"}
              max={formData.discountType === "percentage" ? "100" : undefined}
              value={formData.discountValue}
              onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
              required
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              placeholder={formData.discountType === "percentage" ? "e.g., 10" : "e.g., 5.00"}
            />
            <p className="text-xs text-slate-500 mt-1">
              {formData.discountType === "percentage" ? "1-100%" : "Flat amount in dollars"}
            </p>
          </div>

          <div className="md:col-span-1">
            <label htmlFor="expiresAt" className="block text-sm font-medium text-slate-700 mb-1">
              Expiry Date/Time <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                id="expiresAt"
                type="datetime-local"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                required
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={setDefaultExpiry}
                disabled={isSubmitting}
                className="px-3 py-2.5 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-200 transition-colors"
                title="Set to end of today"
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">Defaults to end of today if not set</p>
          </div>

          <div className="md:col-span-1">
            <label htmlFor="usageLimit" className="block text-sm font-medium text-slate-700 mb-1">
              Usage Limit (optional)
            </label>
            <input
              id="usageLimit"
              type="number"
              min="1"
              value={formData.usageLimit}
              onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              placeholder="Unlimited"
            />
            <p className="text-xs text-slate-500 mt-1">Leave empty for unlimited uses</p>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Create Coupon
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Coupons List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">All Coupons</h2>
        </div>
        {coupons.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">No coupons yet</p>
            <p className="text-slate-400 mt-1">Create your first coupon above</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Code</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Value</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Expiry</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Usage</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {coupons.map((coupon) => {
                  const expired = isExpired(coupon.expiresAt);
                  const usageExceeded = coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit;
                  const isActive = coupon.isActive && !expired && !usageExceeded;

                  return (
                    <tr key={coupon._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <code className="text-sm font-mono font-medium text-slate-900 bg-slate-100 px-2 py-1 rounded">{coupon.code}</code>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          coupon.discountType === "percentage"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-green-100 text-green-800"
                        }`}>
                          {coupon.discountType === "percentage" ? (
                                <>
                                  <Percent className="w-3 h-3 mr-1" />
                                  Percentage
                                </>
                              ) : (
                                <>
                                  <DollarSign className="w-3 h-3 mr-1" />
                                  Flat
                                </>
                              )}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {formatDiscount(coupon.discountType, coupon.discountValue)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(coupon.expiresAt)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {coupon.usageLimit !== null
                          ? `${coupon.usedCount} / ${coupon.usageLimit}`
                          : `${coupon.usedCount} / Unlimited`}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isActive
                            ? "bg-green-100 text-green-800"
                            : expired
                            ? "bg-red-100 text-red-800"
                            : usageExceeded
                            ? "bg-orange-100 text-orange-800"
                            : "bg-slate-100 text-slate-800"
                        }`}>
                          {isActive ? "Active" : expired ? "Expired" : usageExceeded ? "Limit Reached" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(coupon._id)}
                          disabled={deletingId === coupon._id}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                          aria-label="Delete coupon"
                        >
                          {deletingId === coupon._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../layouts/AppLayout";
import { createChitPlan } from "../../api/adminChitApi";
import api from "../../api/axios";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import PlanDeleteAnalysisModal from "../../components/PlanDeleteAnalysisModal";

const AdminChitPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  // Tabs + actions
  const [activeTab, setActiveTab] = useState("ACTIVE"); // ACTIVE | DELETED
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [confirmType, setConfirmType] = useState(null); // SOFT | RESTORE | HARD
  const [actionLoading, setActionLoading] = useState(false);

  // Delete analysis modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  // Export tracking (UI only: ZIP must be downloaded before hard delete)
  const [zipDownloadedPlans, setZipDownloadedPlans] = useState({}); // { [planId]: true }

  // Form state (kept from original file)
  const [form, setForm] = useState({
    name: "",
    totalMonths: "",
    baseInstallment: "",
    postLiftInstallment: "",
    startDate: "",
    planType: "AUCTION",
    dueDay: "15",
    bidDay: "17",
  });

  // Individual month amounts for Fixed Plans
  const [fixedAmounts, setFixedAmounts] = useState({});

  const navigate = useNavigate();

  /* ================= LOAD PLANS (BY TAB) ================= */
  const loadPlans = async () => {
    try {
      setLoading(true);
      const url =
        activeTab === "ACTIVE"
          ? "/api/admin/plans/active"
          : "/api/admin/plans/deleted";

      const res = await api.get(url);
      setPlans(res.data || []);
    } catch (err) {
      console.error("Failed to load plans", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
    // effect reruns when activeTab changes (tab-driven list)
  }, [activeTab]); // dependency array drives when this effect should rerun. [web:3]

  /* ================= EXPORTS ================= */
  const downloadFile = async (url, filename) => {
    try {
      const res = await api.get(url, { responseType: "blob" });
      const blob = new Blob([res.data]);
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      link.click();
    } catch (e) {
      alert(e?.response?.data || "Download failed");
    }
  };

  const downloadPdf = async (planId) => {
    await downloadFile(`/api/admin/plans/${planId}/export/pdf`, `plan-${planId}.pdf`);
  };

  const downloadExcel = async (planId) => {
    await downloadFile(
      `/api/admin/plans/${planId}/export/excel`,
      `plan-${planId}.xlsx`
    );
  };

  const downloadZip = async (planId) => {
    await downloadFile(`/api/admin/plans/${planId}/export/zip`, `plan-${planId}.zip`);
    setZipDownloadedPlans((prev) => ({ ...prev, [planId]: true }));
  };

  /* ================= FIXED BID CHART ================= */
  // Converts object {1: "140000"} to "1:140000,2:..." (ignores empty)
  const generateBidChartString = () =>
    Object.entries(fixedAmounts)
      .filter(([_, amt]) => amt !== "" && amt !== null && amt !== undefined)
      .map(([month, amt]) => `${month}:${amt}`)
      .join(",");

  // When months changes, optionally trim fixedAmounts to prevent stale extra months
  useEffect(() => {
    if (form.planType !== "FIXED") return;
    const months = Number(form.totalMonths || 0);
    if (!months) return;

    setFixedAmounts((prev) => {
      const next = {};
      for (let i = 1; i <= months; i++) next[i] = prev[i] ?? "";
      return next;
    });
  }, [form.planType, form.totalMonths]);

  /* ================= CREATE PLAN ================= */
  const handleCreate = async (e) => {
    e.preventDefault();

    if (!form.name || !form.totalMonths || !form.baseInstallment || !form.startDate) {
      alert("Please fill in all basic fields.");
      return;
    }

    try {
      setCreating(true);

      const payload = {
        name: form.name,
        planType: form.planType,
        totalMonths: Number(form.totalMonths),
        baseInstallment: Number(form.baseInstallment),
        postLiftInstallment: Number(form.postLiftInstallment || form.baseInstallment),
        startDate: form.startDate,
        dueDay: Number(form.dueDay),
        bidDay: Number(form.bidDay),
        status: "RUNNING",
        fixedBidChart: form.planType === "FIXED" ? generateBidChartString() : null,
      };

      await createChitPlan(payload);

      setForm({
        name: "",
        totalMonths: "",
        baseInstallment: "",
        postLiftInstallment: "",
        startDate: "",
        planType: "AUCTION",
        dueDay: "15",
        bidDay: "17",
      });
      setFixedAmounts({});
      await loadPlans();
      alert("Chit Plan created successfully!");
    } catch (err) {
      console.error("Failed to create plan", err);
      alert("Error: " + (err?.response?.data || "Failed to create plan"));
    } finally {
      setCreating(false);
    }
  };

  /* ================= DELETE / RESTORE ACTIONS ================= */
  const softDelete = async () => {
    setActionLoading(true);
    try {
      await api.post(`/api/admin/plans/${selectedPlan.id}/soft-delete`);
      await loadPlans();
    } catch (e) {
      alert(e?.response?.data || "Soft delete failed");
    } finally {
      setActionLoading(false);
      setConfirmType(null);
      setSelectedPlan(null);
    }
  };

  const restorePlan = async () => {
    setActionLoading(true);
    try {
      await api.post(`/api/admin/plans/${selectedPlan.id}/restore`);
      await loadPlans();
    } catch (e) {
      alert(e?.response?.data || "Restore failed");
    } finally {
      setActionLoading(false);
      setConfirmType(null);
      setSelectedPlan(null);
    }
  };

  const hardDelete = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/api/admin/plans/${selectedPlan.id}/hard-delete`);
      await loadPlans();
    } catch (e) {
      alert(e?.response?.data || "Hard delete blocked");
    } finally {
      setActionLoading(false);
      setConfirmType(null);
      setSelectedPlan(null);
    }
  };

  /* ================= DELETE ANALYSIS MODAL ACTIONS ================= */
  const openDeleteAnalysis = (planId) => {
    setSelectedPlanId(planId);
    setShowDeleteModal(true);
  };

  const softDeletePlan = async () => {
    try {
      await api.post(`/api/admin/plans/${selectedPlanId}/soft-delete`);
      setShowDeleteModal(false);
      loadPlans();
    } catch (e) {
      alert(e?.response?.data || "Soft delete failed");
    }
  };

  const hardDeletePlan = async () => {
    const allowHard =
      zipDownloadedPlans[selectedPlanId] === true;

    if (!allowHard) {
      alert("Please download ZIP before hard delete.");
      return;
    }

    try {
      await api.delete(`/api/admin/plans/${selectedPlanId}/hard-delete`);
      setShowDeleteModal(false);
      loadPlans();
    } catch (e) {
      alert(e?.response?.data || "Hard delete blocked");
    }
  };

  const confirmTitle = useMemo(() => {
    if (!confirmType) return "";
    if (confirmType === "SOFT") return "SOFT DELETE";
    if (confirmType === "RESTORE") return "RESTORE PLAN";
    return "HARD DELETE";
  }, [confirmType]);

  const confirmMessage = useMemo(() => {
    if (!confirmType || !selectedPlan) return "";
    if (confirmType === "SOFT")
      return `Are you sure you want to soft delete "${selectedPlan.name}"?`;
    if (confirmType === "RESTORE")
      return `Are you sure you want to restore "${selectedPlan.name}"?`;
    return `Are you sure you want to permanently hard delete "${selectedPlan.name}"? This cannot be undone.`;
  }, [confirmType, selectedPlan]);

  const onConfirmAction =
    confirmType === "SOFT"
      ? softDelete
      : confirmType === "RESTORE"
      ? restorePlan
      : hardDelete;

  /* ================= UI ================= */
  return (
    <AppLayout title="Chit Plans Management">
      {/* TABS */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setActiveTab("ACTIVE")}
          className={`px-4 py-2 rounded ${
            activeTab === "ACTIVE" ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
        >
          Active Plans
        </button>
        <button
          onClick={() => setActiveTab("DELETED")}
          className={`px-4 py-2 rounded ${
            activeTab === "DELETED" ? "bg-red-600 text-white" : "bg-gray-100"
          }`}
        >
          Deleted Plans
        </button>

        <button
          onClick={loadPlans}
          className="ml-auto px-4 py-2 rounded bg-white border text-sm hover:bg-gray-50"
        >
          Refresh List
        </button>
      </div>

      {/* CREATE PLAN FORM (ONLY ACTIVE TAB) */}
      {activeTab === "ACTIVE" && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-8">
          <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center">
            <span className="bg-blue-600 w-2 h-6 rounded mr-3"></span>
            Create New Chit Plan
          </h2>

          <form onSubmit={handleCreate} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Plan Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Diamond 2.5L"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Plan Type
                </label>
                <select
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={form.planType}
                  onChange={(e) => setForm({ ...form, planType: e.target.value })}
                >
                  <option value="AUCTION">Auction (Competitive)</option>
                  <option value="FIXED">Fixed (Standard Chart)</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Total Months
                </label>
                <input
                  type="number"
                  placeholder="20"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={form.totalMonths}
                  onChange={(e) => setForm({ ...form, totalMonths: e.target.value })}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Start Date
                </label>
                <input
                  type="date"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Base Installment (₹)
                </label>
                <input
                  type="number"
                  placeholder="5000"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-semibold text-blue-700"
                  value={form.baseInstallment}
                  onChange={(e) => setForm({ ...form, baseInstallment: e.target.value })}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Post-Lift EMI (₹)
                </label>
                <input
                  type="number"
                  placeholder="6000"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-semibold text-green-700"
                  value={form.postLiftInstallment}
                  onChange={(e) =>
                    setForm({ ...form, postLiftInstallment: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Due Day
                </label>
                <input
                  type="number"
                  max="31"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={form.dueDay}
                  onChange={(e) => setForm({ ...form, dueDay: e.target.value })}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-gray-400 mb-1 tracking-wider uppercase">
                  Bid Day
                </label>
                <input
                  type="number"
                  max="31"
                  className="border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={form.bidDay}
                  onChange={(e) => setForm({ ...form, bidDay: e.target.value })}
                />
              </div>
            </div>

            {/* DYNAMIC FIXED BID CHART SECTION */}
            {form.planType === "FIXED" && Number(form.totalMonths) > 0 && (
              <div className="mt-4 p-5 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                    Monthly Prize Chart (Fixed)
                  </h3>
                  <span className="text-xs text-slate-400 italic">
                    Enter the amount members receive each month
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
                  {[...Array(Number(form.totalMonths))].map((_, i) => (
                    <div
                      key={i}
                      className="flex flex-col bg-white p-2 rounded shadow-sm border border-slate-100"
                    >
                      <label className="text-[10px] font-black text-blue-500 mb-1">
                        MONTH {i + 1}
                      </label>
                      <input
                        type="number"
                        placeholder="₹ Amount"
                        className="text-sm font-medium border-none focus:ring-0 p-0 outline-none"
                        value={fixedAmounts[i + 1] ?? ""}
                        onChange={(e) =>
                          setFixedAmounts({ ...fixedAmounts, [i + 1]: e.target.value })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={creating}
              className="w-full bg-slate-800 text-white font-bold py-3.5 rounded-xl hover:bg-slate-900 disabled:opacity-50 shadow-xl transition-all transform active:scale-[0.98]"
            >
              {creating ? "Creating Plan..." : "LAUNCH CHIT PLAN"}
            </button>
          </form>
        </div>
      )}

      {/* PLANS TABLE */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <div className="p-5 border-b bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-slate-700">
            {activeTab === "ACTIVE" ? "Existing Chit Plans" : "Deleted Chit Plans"}
          </h3>
          <div className="text-xs text-gray-500">
            Showing: <span className="font-semibold">{activeTab}</span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <span className="text-gray-500 font-medium">Syncing plans...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white text-gray-400 text-[11px] uppercase tracking-wider border-b">
                <tr>
                  <th className="px-6 py-4">Plan Information</th>
                  <th className="px-6 py-4">Structure</th>
                  <th className="px-6 py-4">EMI Details (₹)</th>
                  <th className="px-6 py-4">Exports</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Management</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {plans.map((plan) => {
                  const isDeleted = !!plan.deleted || activeTab === "DELETED";
                  const zipDownloaded =
                    zipDownloadedPlans[plan.id] === true || !!plan.zipDownloadedAt;
                  const canHardDelete = isDeleted && zipDownloaded;

                  return (
                    <tr
                      key={plan.id}
                      className="hover:bg-blue-50/30 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                          {plan.name}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          Start:{" "}
                          {plan.startDate
                            ? new Date(plan.startDate).toLocaleDateString()
                            : "-"}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5">
                          <span
                            className={`w-fit px-2 py-0.5 text-[10px] font-black rounded border ${
                              plan.planType === "FIXED"
                                ? "bg-purple-50 text-purple-600 border-purple-100"
                                : "bg-blue-50 text-blue-600 border-blue-100"
                            }`}
                          >
                            {plan.planType}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium">
                            {plan.totalMonths} Months Tenure
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex justify-between w-32">
                            <span className="text-gray-400 text-[10px]">PRE-LIFT:</span>
                            <span className="font-bold text-slate-700">
                              ₹
                              {(
                                plan.baseInstallment || plan.installmentAmount || 0
                              )?.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="flex justify-between w-32">
                            <span className="text-gray-400 text-[10px]">POST-LIFT:</span>
                            <span className="font-bold text-green-600">
                              ₹{(plan.postLiftInstallment || 0)?.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* EXPORTS */}
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => downloadPdf(plan.id)}
                            className="bg-white border border-gray-200 px-3 py-1 rounded-lg text-xs font-bold text-slate-700 hover:bg-gray-50 transition-all shadow-sm"
                          >
                            PDF
                          </button>

                          <button
                            onClick={() => downloadExcel(plan.id)}
                            className="bg-white border border-gray-200 px-3 py-1 rounded-lg text-xs font-bold text-slate-700 hover:bg-gray-50 transition-all shadow-sm"
                          >
                            Excel
                          </button>

                          <button
                            onClick={() => downloadZip(plan.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shadow-sm border ${
                              zipDownloaded
                                ? "bg-green-100 text-green-800 border-green-200 hover:bg-green-200"
                                : "bg-yellow-100 text-yellow-900 border-yellow-200 hover:bg-yellow-200"
                            }`}
                            title={
                              zipDownloaded
                                ? "ZIP downloaded"
                                : "Download ZIP (mandatory before hard delete)"
                            }
                          >
                            ZIP
                          </button>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        {isDeleted ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></span>
                            DELETED
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2"></span>
                            {plan.status || "ACTIVE"}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        {!isDeleted ? (
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => navigate(`/admin/chits/${plan.id}/members`)}
                              className="bg-white border border-gray-200 px-4 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-800 hover:text-white hover:border-slate-800 transition-all shadow-sm"
                            >
                              Manage Members
                            </button>

                            <button
                              onClick={() => openDeleteAnalysis(plan.id)}
                              className="bg-orange-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-orange-600"
                            >
                              Analyze Delete
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedPlan(plan);
                                setConfirmType("RESTORE");
                              }}
                              className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-green-700 transition-all shadow-sm"
                            >
                              Restore
                            </button>

                            <button
                              onClick={() => openDeleteAnalysis(plan.id)}
                              disabled={!canHardDelete}
                              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                                canHardDelete
                                  ? "bg-red-600 text-white hover:bg-red-700"
                                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
                              }`}
                              title={
                                canHardDelete
                                  ? ""
                                  : "Download ZIP before hard delete"
                              }
                            >
                              Hard Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {(!plans || plans.length === 0) && !loading && (
                  <tr>
                    <td className="px-6 py-10 text-center text-gray-500" colSpan={6}>
                      No plans found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CONFIRM MODAL */}
      {confirmType && selectedPlan && (
        <ConfirmActionModal
          title={confirmTitle}
          message={confirmMessage}
          danger={confirmType !== "RESTORE"}
          loading={actionLoading}
          onConfirm={onConfirmAction}
          onCancel={() => {
            setConfirmType(null);
            setSelectedPlan(null);
          }}
        />
      )}

      {/* DELETE ANALYSIS MODAL */}
      {showDeleteModal && (
        <PlanDeleteAnalysisModal
          planId={selectedPlanId}
          onClose={() => setShowDeleteModal(false)}
          onSoftDelete={softDeletePlan}
          onHardDelete={hardDeletePlan}
        />
      )}
    </AppLayout>
  );
};

export default AdminChitPlans;

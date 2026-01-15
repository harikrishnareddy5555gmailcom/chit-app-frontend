import { useEffect, useMemo, useState, useCallback } from "react";
import api from "../../api/axios";
import UserDeleteAnalysisModal from "../../components/UserDeleteAnalysisModal";
import ConfirmActionModal from "../../components/ConfirmActionModal";

const STATUS_COLORS = {
  ACTIVE: "bg-green-100 text-green-700",
  REMOVED: "bg-yellow-100 text-yellow-800",
  DELETED: "bg-red-100 text-red-700",
};

const Members = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeStatus, setActiveStatus] = useState("ACTIVE");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  // Selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals & Actions
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [canHardDelete, setCanHardDelete] = useState(false);
  const [showConfirmBulkDelete, setShowConfirmBulkDelete] = useState(false);
  const [showConfirmBulkRestore, setShowConfirmBulkRestore] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  /* ================= LOAD USERS ================= */
  const loadUsers = useCallback(() => {
    setLoading(true);
    api.get("/api/admin/user-management/all")
      .then(res => {
        setMembers(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /* ================= FILTER ================= */
  const filteredUsers = useMemo(() => {
    return members
      .filter(u => u.status === activeStatus)
      .filter(u => roleFilter === "ALL" || u.role === roleFilter)
      .filter(u =>
        `${u.fullName} ${u.email} ${u.phone}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
  }, [members, activeStatus, roleFilter, search]);

  /* ================= SELECTION ================= */
  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredUsers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredUsers.map(u => u.id));
    }
  };

  /* ================= SINGLE USER ACTIONS ================= */
  const handleAnalyze = async (userId) => {
    try {
      setActionLoading(true);
      const res = await api.get(`/api/admin/user-management/${userId}/delete-analysis`);
      setSelectedUserId(userId);
      setCanHardDelete(res.data.safeToDelete);
      setShowAnalysisModal(true);
    } catch (err) {
      console.error("Analysis failed", err);
      alert("Failed to analyze user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleHardDelete = async () => {
    if (!window.confirm("⚠️ This will permanently delete the user. Continue?")) {
      return;
    }

    setActionLoading(true);
    try {
      await api.delete(`/api/admin/user-management/${selectedUserId}/hard-delete`);
      setShowAnalysisModal(false);
      setSelectedUserId(null);
      setCanHardDelete(false);
      loadUsers();
    } catch (err) {
      console.error("Hard delete failed", err);
      alert(err?.response?.data?.error || "Hard delete blocked by backend safety rules");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseAnalysis = () => {
    setShowAnalysisModal(false);
    setSelectedUserId(null);
    setCanHardDelete(false);
  };

  /* ================= BULK ACTIONS ================= */
  const confirmBulkDelete = async () => {
    setActionLoading(true);
    try {
      await api.post("/api/admin/user-management/bulk-soft-delete", selectedIds);
    } catch (err) {
      alert("Bulk delete failed");
    } finally {
      setShowConfirmBulkDelete(false);
      setSelectedIds([]);
      loadUsers();
      setActionLoading(false);
    }
  };

  const confirmBulkRestore = async () => {
    setActionLoading(true);
    try {
      await api.post("/api/admin/user-management/bulk-restore", selectedIds);
    } catch (err) {
      alert("Bulk restore failed");
    } finally {
      setShowConfirmBulkRestore(false);
      setSelectedIds([]);
      loadUsers();
      setActionLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">System Users</h1>
        <a
          href="/admin/members/create"
          className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-md"
        >
          + Create Member
        </a>
      </div>

      {/* FILTER BAR - 3 SECTIONS ONLY */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-lg flex flex-wrap gap-4">
        <input
          placeholder="Search name, email, phone..."
          className="border border-gray-200 px-4 py-3 rounded-xl w-80 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          className="border border-gray-200 px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
        >
          <option value="ALL">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="MEMBER">Member</option>
        </select>

        <div className="ml-auto flex gap-2">
          {["ACTIVE", "REMOVED", "DELETED"].map(s => (
            <button
              key={s}
              onClick={() => {
                setActiveStatus(s);
                setSelectedIds([]);
              }}
              className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-sm ${
                activeStatus === s
                  ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg"
                  : "bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* BULK BAR */}
      {selectedIds.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-5 mb-8 flex justify-between items-center shadow-lg">
          <span className="font-bold text-xl text-blue-800">
            {selectedIds.length} users selected
          </span>

          <div className="flex gap-3">
            {activeStatus === "ACTIVE" && (
              <button
                onClick={() => setShowConfirmBulkDelete(true)}
                className="px-6 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 disabled:opacity-50 transition-all shadow-md"
                disabled={actionLoading}
              >
                Delete Selected
              </button>
            )}

            {activeStatus === "DELETED" && (
              <button
                onClick={() => setShowConfirmBulkRestore(true)}
                className="px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 disabled:opacity-50 transition-all shadow-md"
                disabled={actionLoading}
              >
                Restore Selected
              </button>
            )}
          </div>
        </div>
      )}

      {/* TABLE - NO ENABLE/DISABLE BUTTONS */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <tr>
              <th className="p-5 text-center w-12">
                <input
                  type="checkbox"
                  checked={selectedIds.length === filteredUsers.length && filteredUsers.length > 0}
                  onChange={toggleSelectAll}
                  className="w-5 h-5 rounded border-2 border-gray-300 focus:ring-4 focus:ring-blue-300"
                />
              </th>
              <th className="p-5 text-left font-bold text-lg text-gray-800">Name</th>
              <th className="p-5 text-left font-bold text-lg text-gray-800">Email</th>
              <th className="p-5 text-left font-bold text-lg text-gray-800">Phone</th>
              <th className="p-5 text-left font-bold text-lg text-gray-800">Role</th>
              <th className="p-5 text-left font-bold text-lg text-gray-800">Status</th>
              <th className="p-5 text-center font-bold text-lg text-gray-800">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="7" className="p-16 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                  <p className="text-xl text-gray-500 font-semibold">Loading users...</p>
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-16 text-center">
                  <p className="text-2xl text-gray-500 font-semibold">
                    No users found in <span className="text-blue-600 font-black">{activeStatus}</span> section
                  </p>
                </td>
              </tr>
            ) : (
              filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all">
                  <td className="p-5 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(u.id)}
                      onChange={() => toggleSelect(u.id)}
                      className="w-5 h-5 rounded border-2 border-gray-300 focus:ring-4 focus:ring-blue-300"
                    />
                  </td>
                  <td className="p-5 font-bold text-xl text-gray-900">{u.fullName}</td>
                  <td className="p-5 text-lg text-gray-700 max-w-xs truncate">{u.email}</td>
                  <td className="p-5 text-lg text-gray-700">{u.phone || '-'}</td>
                  <td className="p-5">
                    <span className={`px-4 py-2 text-sm rounded-full font-bold shadow-md ${
                      u.role === "ADMIN" 
                        ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white" 
                        : "bg-gradient-to-r from-blue-400 to-blue-500 text-white"
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-5">
                    <span className={`px-4 py-2 text-sm rounded-full font-bold shadow-md ${STATUS_COLORS[u.status] || "bg-gray-200 text-gray-700"}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-5 text-center">
                    {u.role !== "ADMIN" ? (
                      <div className="flex gap-3 justify-center">
                        {/* ✅ ONLY ANALYZE BUTTON - No Enable/Disable */}
                        <button
                          onClick={() => handleAnalyze(u.id)}
                          className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-bold rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-105 disabled:opacity-50"
                          disabled={actionLoading}
                        >
                          Analyze
                        </button>
                      </div>
                    ) : (
                      <span className="px-6 py-2.5 bg-gradient-to-r from-purple-400 to-purple-500 text-white text-sm font-bold rounded-xl shadow-lg">
                        Protected
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODALS */}
      {showAnalysisModal && (
        <UserDeleteAnalysisModal
          userId={selectedUserId}
          onClose={handleCloseAnalysis}
          onHardDelete={handleHardDelete}
          canHardDelete={canHardDelete}
          loading={actionLoading}
        />
      )}

      {showConfirmBulkDelete && (
        <ConfirmActionModal
          title="Bulk Delete"
          message="Soft delete selected users? They can be restored later."
          danger
          loading={actionLoading}
          onConfirm={confirmBulkDelete}
          onCancel={() => setShowConfirmBulkDelete(false)}
        />
      )}

      {showConfirmBulkRestore && (
        <ConfirmActionModal
          title="Bulk Restore"
          message="Restore selected users to active?"
          loading={actionLoading}
          onConfirm={confirmBulkRestore}
          onCancel={() => setShowConfirmBulkRestore(false)}
        />
      )}
    </div>
  );
};

export default Members;

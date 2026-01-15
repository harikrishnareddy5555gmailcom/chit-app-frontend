import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { safeClear } from "../utils/storage";
import ChangePasswordModal from "../components/ChangePasswordModal";
import api from "../api/axios"; // ✅ ADD THIS

const AdminLayout = () => {
  const navigate = useNavigate();

  // ✅ Admin Name
  const [adminName, setAdminName] = useState("Admin");

  // State to control the visibility of the Change Password Modal
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const logout = () => {
    safeClear();
    navigate("/login");
  };

  // ✅ Fetch current logged-in admin details
  const fetchAdminInfo = async () => {
    try {
      const res = await api.get("/api/auth/me");
      const fullName = res?.data?.fullName;
      if (fullName) setAdminName(fullName);
    } catch (err) {
      console.warn("⚠️ Unable to fetch admin info", err?.response?.data || err?.message);
      // fallback: show email prefix
      const email = localStorage.getItem("userId");
      if (email && email.includes("@")) setAdminName(email.split("@")[0]);
    }
  };

  useEffect(() => {
    fetchAdminInfo();
  }, []);

  const menu = [
    { path: "/admin/dashboard", label: "Dashboard" },
    { path: "/admin/installments/pending", label: "Pending Installments" },
    { path: "/admin/chits", label: "Chit Plans" },
    { path: "/admin/members", label: "Members" },
    { path: "/admin/reports", label: "Reports" },
    { path: "/admin/payment-requests", label: "Payment Requests" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white shadow-md border-r flex flex-col">
        {/* ✅ Updated Header */}
        <div className="p-4 border-b">
          <div className="font-bold text-lg text-blue-700">Chit Admin</div>
          <div className="text-xs text-gray-500 mt-1">
            Welcome, <span className="font-semibold text-gray-700">{adminName}</span>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {menu.map((m) => (
            <NavLink
              key={m.path}
              to={m.path}
              className={({ isActive }) =>
                `block px-3 py-2 rounded text-sm ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`
              }
            >
              {m.label}
            </NavLink>
          ))}
        </nav>

        {/* SETTINGS SECTION */}
        <div className="p-3 border-t space-y-1">
          {/* Change Password Button */}
          <button
            onClick={() => setIsPasswordModalOpen(true)}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2"
          >
            <span role="img" aria-label="lock">
              🔒
            </span>{" "}
            Change Password
          </button>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* CONTENT */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>

      {/* MODALS */}
      <ChangePasswordModal
        visible={isPasswordModalOpen}
        onCancel={() => setIsPasswordModalOpen(false)}
      />
    </div>
  );
};

export default AdminLayout;

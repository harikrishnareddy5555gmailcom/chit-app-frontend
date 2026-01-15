import { NavLink } from "react-router-dom";

const links = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/chits", label: "Chit Plans" },

  // ✅ NEW: System Users (User Management)
  { to: "/admin/members", label: "System Users" },

  // ✅ EXISTING: Create Member (kept safe)
  { to: "/admin/members/create", label: "Create Member" },

  // ✅ NEW: Announcements
  { to: "/admin/announcements", label: "Announcements" },

  { to: "/admin/installments/pending", label: "Installments" },
  { to: "/admin/bids", label: "Bids" },
  { to: "/admin/payouts", label: "Payouts" },
  { to: "/admin/reports", label: "Reports" },
];

const AdminSidebar = () => {
  return (
    <aside className="w-64 bg-white border-r p-4 space-y-2">
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          className={({ isActive }) =>
            `block px-3 py-2 rounded text-sm ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          {l.label}
        </NavLink>
      ))}
    </aside>
  );
};

export default AdminSidebar;

import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";

/* LAYOUTS */
import AdminLayout from "./layouts/AdminLayout";
import MemberLayout from "./pages/member/MemberLayout";

/* AUTH */
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ResetPassword from "./pages/auth/ResetPassword";

/* MEMBER */
import MemberDashboard from "./pages/member/MemberDashboard";
import MemberInstallmentTable from "./pages/member/MemberInstallmentTable";
import MemberHistory from "./pages/member/MemberHistory";
import ProfileSettings from "./pages/member/ProfileSettings";

/* ADMIN */
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPendingInstallments from "./pages/admin/AdminPendingInstallments";
import AdminPaymentRequests from "./pages/admin/AdminPaymentRequests";
import AdminChitPlans from "./pages/admin/AdminChitPlans";
import AdminPlanMembers from "./pages/admin/AdminPlanMembers";
import AdminMemberHistory from "./pages/admin/AdminMemberHistory";
import AdminCreateMember from "./pages/admin/AdminCreateMember";
import AdminReports from "./pages/admin/AdminReports";
import AdminProfile from "./pages/admin/AdminProfile";

// ✅ ADD THIS IMPORT
import Members from "./pages/admin/Members";

// ✅ ADD THIS IMPORT (NEW)
import Announcements from "./pages/admin/Announcements";

function App() {
  return (
    <Routes>
      {/* 1. PUBLIC AUTH ROUTES */}
      <Route path="/login" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/register" element={<Register />} />

      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 2. MEMBER ROUTES */}
      <Route element={<ProtectedRoute allowedRole="ROLE_MEMBER" />}>
        <Route element={<MemberLayout />}>
          <Route path="/member/dashboard" element={<MemberDashboard />} />
          <Route path="/member/payments" element={<MemberInstallmentTable />} />
          <Route path="/member/history" element={<MemberHistory />} />
          <Route path="/member/profile" element={<ProfileSettings />} />
        </Route>
      </Route>

      {/* 3. ADMIN ROUTES */}
      <Route element={<ProtectedRoute allowedRole="ROLE_ADMIN" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route
            path="/admin/installments/pending"
            element={<AdminPendingInstallments />}
          />

          {/* ✅ FIXED: System Users page */}
          <Route path="/admin/members" element={<Members />} />

          {/* KEEP EXISTING CREATE MEMBER PAGE */}
          <Route path="/admin/members/create" element={<AdminCreateMember />} />

          {/* ✅ NEW: Announcements Page */}
          <Route path="/admin/announcements" element={<Announcements />} />

          <Route path="/admin/payment-requests" element={<AdminPaymentRequests />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/profile" element={<AdminProfile />} />

          <Route path="/admin/chits" element={<AdminChitPlans />} />
          <Route path="/admin/chits/:planId/members" element={<AdminPlanMembers />} />
          <Route
            path="/admin/memberships/:membershipId/history"
            element={<AdminMemberHistory />}
          />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;

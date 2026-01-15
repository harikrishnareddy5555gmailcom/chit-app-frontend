import api from "./axios";

/**
 * Fetch members currently assigned to a specific chit plan
 */
export const fetchMembersByPlan = (planId) => {
  return api.get(`/api/admin/chits/${planId}/members`);
};

/**
 * ✅ CORRECTED: Fetch ONLY members who are NOT in the current plan.
 * The URL must match the @GetMapping in your AdminController.
 */
export const fetchAvailableMembers = (planId) => {
  // Changed from /api/admin/users/... to /api/admin/chits/...
  return api.get(`/api/admin/chits/${planId}/available-members`);
};

/**
 * Fetch all registered users
 */
export const fetchAllMembers = () => {
  return api.get("/api/admin/users");
};
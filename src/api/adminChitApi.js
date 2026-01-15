import api from "./axios";

/**
 * Fetch all chit plans
 */
export const fetchAllChitPlans = () => {
  return api.get("/api/admin/chits");
};

/**
 * Create a new chit plan
 */
export const createChitPlan = (data) => {
  return api.post("/api/admin/chit-plans", data);
};

/**
 * Assign member to chit plan
 * IMPORTANT:
 *  - planId must be number
 *  - memberId must be number
 *  - payload must be { memberId: number }
 */

export const assignMemberToPlan = (planId, memberId) => {
  return api.post(
    `/api/admin/chits/${Number(planId)}/assign-member`,
    { 
      // Key must match 'memberId' in the Java DTO exactly
      memberId: Number(memberId) 
    }
  );
};

export const removeMemberFromPlan = (planId, membershipId) => {
  return api.delete(`/api/admin/chits/${planId}/remove-member/${membershipId}`);
};



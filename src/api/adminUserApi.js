import axios from "./axios";

/**
 * Create a MEMBER user
 */
export const createMember = (data) => {
  return axios.post("/api/admin/users", data);
};

/**
 * (Optional future)
 * Get all members
 */
export const fetchMembers = () => {
  return axios.get("/api/admin/users?role=MEMBER");
};

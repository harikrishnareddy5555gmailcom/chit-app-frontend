import api from "./axios";

export const fetchMemberDashboard = () => {
  return api.get("/api/member/dashboard");
};

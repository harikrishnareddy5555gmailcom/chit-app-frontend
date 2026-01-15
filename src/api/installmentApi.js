// // src/api/installmentApi.js
// import api from "./axios";

// export const fetchInstallments = (membershipId) => {
//   return api.get(`/api/memberships/${membershipId}/installments`);
// };

// export const requestPayment = (membershipId, installmentId) => {
//   return api.post(
//     `/api/memberships/${membershipId}/installments/${installmentId}/request-payment`
//   );
// };
import api from "./axios";

// NEW secure API
export const fetchMemberInstallments = () =>
  api.get("/api/member/installments");

export const requestPayment = (installmentId, notes) => {
  return api.post(
    `/api/member/installments/${installmentId}/request-payment`,
    { notes }
  );
};


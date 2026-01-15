import axios from "./axios";

/**
 * Get all payment requests (REQUESTED)
 */
export const fetchPaymentRequests = () => {
  // Ensure this matches your AdminController @GetMapping
  return axios.get("/api/admin/installments/requests/requested");
};

/**
 * Approve payment
 */
export const approvePayment = (installmentId, amountPaid) => {
  return axios.post(
    `/api/admin/installments/${installmentId}/approve`,
    { amountPaid }
  );
};

/**
 * ✅ Added: Reject payment
 * This provides the missing export causing your SyntaxError
 */
export const rejectPayment = (installmentId) => {
  return axios.post(`/api/admin/installments/${installmentId}/reject`);
};
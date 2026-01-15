import api from "./axios";

export const fetchPendingInstallments = () => {
  return api.get("/api/admin/installments/pending");
};

// ✅ Updated: supports optional adminNotes + paidDate
// Backward compatible:
// markInstallmentPaid(id, amount) still works as before.
export const markInstallmentPaid = (id, amount, adminNotes = null, paidDate = null) => {
  const params = { amount };

  if (adminNotes && adminNotes.trim() !== "") {
    params.adminNotes = adminNotes;
  }

  // ✅ paidDate must be "YYYY-MM-DD"
  if (paidDate) {
    params.paidDate = paidDate;
  }

  return api.post(`/api/admin/installments/${id}/mark-paid`, null, { params });
};

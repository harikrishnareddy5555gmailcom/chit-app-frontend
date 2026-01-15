// 📁 src/components/PlanDeleteAnalysisModal.jsx
// ✅ FULL FILE - Save this exactly as-is (no missing words)

import { useEffect, useState } from "react";
import api from "../api/axios";

const PlanDeleteAnalysisModal = ({ planId, onClose, onSoftDelete, onHardDelete }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/api/admin/plans/${planId}/delete-analysis`)
      .then((res) => {
        setAnalysis(res.data);
        setLoading(false);
      })
      .catch(() => {
        alert("Failed to analyze plan");
        setLoading(false);
      });
  }, [planId]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded shadow">Analyzing...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-lg p-6">
        <h2 className="text-lg font-bold mb-4">Plan Delete Analysis</h2>

        {analysis.warnings?.length > 0 ? (
          <div className="bg-yellow-50 border border-yellow-300 p-4 rounded mb-4">
            <p className="font-semibold text-yellow-800 mb-2">Warnings:</p>
            <ul className="list-disc ml-5 text-sm text-yellow-800">
              {analysis.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-300 p-4 rounded mb-4">
            No blocking dependencies found.
          </div>
        )}

        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-200 rounded"
          >
            Cancel
          </button>

          <button
            onClick={onSoftDelete}
            className="px-4 py-2 text-sm bg-orange-600 text-white rounded"
          >
            Soft Delete
          </button>

          {analysis.safeToHardDelete && (
            <button
              onClick={onHardDelete}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded"
            >
              Hard Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlanDeleteAnalysisModal;

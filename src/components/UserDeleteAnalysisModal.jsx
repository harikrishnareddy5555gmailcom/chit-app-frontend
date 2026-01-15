import { useEffect, useState } from "react";
import api from "../api/axios";


const UserDeleteAnalysisModal = ({ 
  userId, 
  onClose, 
  onHardDelete,    // NEW: Hard delete callback
  canHardDelete,   // NEW: Eligibility from parent
  loading          // NEW: Loading state from parent
}) => {
  const [analysis, setAnalysis] = useState(null);
  const [modalLoading, setModalLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    if (!userId) return;


    setModalLoading(true);
    setError(null);
    api
      .get(`/api/admin/user-management/${userId}/delete-analysis`)
      .then((res) => {
        setAnalysis(res.data);
        setModalLoading(false);
      })
      .catch((err) => {
        console.error("Delete analysis error:", err);
        setError("Failed to load delete analysis");
        setModalLoading(false);
      });
  }, [userId]);


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-lg overflow-hidden">
        
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-800">
            User Delete Analysis
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 text-xl"
            disabled={loading || modalLoading}
          >
            ✕
          </button>
        </div>


        {/* BODY */}
        <div className="p-6 space-y-4">
          {modalLoading && (
            <p className="text-center text-slate-600">
              Loading analysis...
            </p>
          )}


          {error && (
            <p className="text-center text-red-600 font-medium">
              {error}
            </p>
          )}


          {analysis && (
            <>
              {/* SAFE TO DELETE */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  Safe to delete
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    analysis.safeToDelete
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {analysis.safeToDelete ? "YES" : "NO"}
                </span>
              </div>


              {/* DEPENDENCIES */}
              <div className="border rounded-lg p-4 space-y-2 bg-slate-50">
                <h3 className="text-sm font-semibold text-slate-700">
                  Dependencies
                </h3>


                <div className="flex justify-between text-sm">
                  <span>Chit Memberships</span>
                  <span className="font-medium">
                    {analysis.membershipsCount ?? 0}
                  </span>
                </div>


                <div className="flex justify-between text-sm">
                  <span>Installments</span>
                  <span className="font-medium">
                    {analysis.installmentsCount ?? 0}
                  </span>
                </div>


                <div className="flex justify-between text-sm">
                  <span>Bids</span>
                  <span className="font-medium">
                    {analysis.bidsCount ?? 0}
                  </span>
                </div>
              </div>


              {/* WARNINGS */}
              {analysis.warnings && analysis.warnings.length > 0 && (
                <div className="border border-red-200 bg-red-50 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-red-700 mb-2">
                    Warnings
                  </h3>
                  <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                    {analysis.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>


        {/* FOOTER - UPDATED WITH HARD DELETE */}
        <div className="px-6 py-4 border-t border-slate-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-slate-600 text-white hover:bg-slate-700 disabled:opacity-50"
            disabled={loading || modalLoading}
          >
            Close
          </button>
          
          {/* NEW: Hard Delete Button - ONLY when safe */}
          {analysis?.safeToDelete && onHardDelete && (
            <button
              onClick={onHardDelete}
              className="px-4 py-2 bg-red-700 text-white rounded hover:bg-red-800 disabled:opacity-50 flex items-center space-x-2"
              disabled={loading || modalLoading}
            >
              <span>⚠️ Hard Delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};


export default UserDeleteAnalysisModal;

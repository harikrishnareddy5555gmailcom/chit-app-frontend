// src/layouts/AppLayout.jsx
import { useNavigate } from "react-router-dom";
import { safeClear } from "../utils/storage";

const AppLayout = ({ title, children }) => {
  const navigate = useNavigate();

  const logout = () => {
    safeClear();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold">{title}</h1>
        <button
          onClick={logout}
          className="text-sm text-red-600 hover:underline"
        >
          Logout
        </button>
      </header>

      <main className="p-6">{children}</main>
    </div>
  );
};

export default AppLayout;

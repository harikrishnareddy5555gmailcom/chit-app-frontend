import { useState } from "react";
import { createMember } from "../../api/adminUserApi";

const AdminCreateMember = () => {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await createMember(form);
      setSuccess("Member created successfully");
      setForm({
        fullName: "",
        email: "",
        phone: "",
        password: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create member"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-bold mb-4">
        Create Member
      </h1>

      {success && (
        <div className="bg-green-100 text-green-800 p-2 mb-3">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-800 p-2 mb-3">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          name="fullName"
          placeholder="Full Name"
          value={form.fullName}
          onChange={handleChange}
          required
          className="border p-2 w-full"
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className="border p-2 w-full"
        />

        <input
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={handleChange}
          required
          className="border p-2 w-full"
        />

        <input
          name="password"
          type="password"
          placeholder="Temporary Password"
          value={form.password}
          onChange={handleChange}
          required
          className="border p-2 w-full"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2"
        >
          {loading ? "Creating..." : "Create Member"}
        </button>
      </form>
    </div>
  );
};

export default AdminCreateMember;

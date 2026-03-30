import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { MdSchool, MdEmail, MdLock, MdLogin } from "react-icons/md";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      toast(err.response?.data?.message || "Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon"><MdSchool size={48} color="#4f46e5" /></div>
          <h1 className="login-title">AdmissionCRM</h1>
          <p className="login-subtitle">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrap">
              <MdEmail className="input-icon" />
              <input
                className="form-input input-with-icon"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-icon-wrap">
              <MdLock className="input-icon" />
              <input
                className="form-input input-with-icon"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>
          <button className="btn btn-primary login-btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : <><MdLogin style={{ marginRight: 6 }} /> Sign In</>}
          </button>
        </form>

        <div className="login-hint">
          <p>Demo accounts:</p>
          <div className="login-hint-grid">
            <span className="badge badge-danger">Admin</span>
            <span className="badge badge-info">AdmissionOfficer</span>
            <span className="badge badge-gray">Management</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

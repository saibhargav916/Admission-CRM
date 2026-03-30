import { useEffect, useState } from "react";
import API from "../services/api";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { MdManageAccounts, MdAdd, MdDelete, MdPeople } from "react-icons/md";

const emptyForm = { name: "", email: "", password: "", role: "AdmissionOfficer" };

const ROLE_BADGE = { Admin: "badge-danger", AdmissionOfficer: "badge-info", Management: "badge-gray" };

const UsersPage = () => {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const fetchUsers = async () => {
    const res = await API.get("/auth/users");
    setUsers(res.data);
  };

  useEffect(() => {
    async function load() { const res = await API.get("/auth/users"); setUsers(res.data); }
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/auth/register", form);
      setForm(emptyForm);
      setShowForm(false);
      fetchUsers();
      toast(`User "${form.name}" created successfully`);
    } catch (err) {
      toast(err.response?.data?.message || "Error creating user", "error");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await API.delete(`/auth/users/${id}`);
      fetchUsers();
      toast("User deleted");
    } catch (err) {
      toast(err.response?.data?.message || "Error", "error");
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1><MdManageAccounts style={{ verticalAlign: "middle", marginRight: 8 }} />User Management</h1>
          <p>Create and manage system users and their roles</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Cancel" : <><MdAdd /> New User</>}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><span className="card-title">Create New User</span></div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="User full name" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@college.com" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" required minLength={6} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <select className="form-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="Admin">Admin</option>
                    <option value="AdmissionOfficer">Admission Officer</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
              </div>
              <div className="form-actions" style={{ marginTop: 14 }}>
                <button className="btn btn-primary" type="submit">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Users</span>
          <span className="badge badge-gray">{users.length} total</span>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={6}><div className="empty-state"><div className="empty-state-icon"><MdPeople size={36} /></div><p>No users found</p></div></td></tr>
              ) : users.map((u, i) => (
                <tr key={u._id}>
                  <td style={{ color: "var(--gray-400)", width: 40 }}>{i + 1}</td>
                  <td style={{ fontWeight: 600, color: "var(--gray-900)" }}>
                    {u.name}
                    {u._id === currentUser?.id && <span className="badge badge-gray" style={{ marginLeft: 8, fontSize: 10 }}>You</span>}
                  </td>
                  <td style={{ color: "var(--gray-500)" }}>{u.email}</td>
                  <td><span className={`badge ${ROLE_BADGE[u.role]}`}>{u.role}</span></td>
                  <td style={{ color: "var(--gray-500)" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    {u._id !== currentUser?.id && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id, u.name)}><MdDelete /> Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;

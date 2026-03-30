import { useState, useEffect } from "react";
import API from "../services/api";
import { useToast } from "../context/ToastContext";
import { MdApartment, MdAdd } from "react-icons/md";

const InstitutionPage = () => {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", totalCapacity: "", capCategory: "" });
  const [data, setData] = useState([]);

  const fetchData = async () => {
    const res = await API.get("/institutions");
    setData(res.data);
  };

  useEffect(() => {
    async function load() { const res = await API.get("/institutions"); setData(res.data); }
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/institutions", {
        name: form.name,
        totalCapacity: Number(form.totalCapacity) || 0,
        capCategory: form.capCategory
      });
      setForm({ name: "", totalCapacity: "", capCategory: "" });
      fetchData();
      toast("Institution added successfully");
    } catch (err) {
      toast(err.response?.data?.message || "Error", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1><MdApartment style={{ verticalAlign: "middle", marginRight: 8 }} />Institutions</h1>
        <p>Manage top-level institutions. Set an optional institution-level seat cap.</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header"><span className="card-title">Add Institution</span></div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Institution Name *</label>
                <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. RV College of Engineering" required />
              </div>
              <div className="form-group">
                <label className="form-label">Institution-level Cap <span style={{ color: "var(--gray-400)", fontWeight: 400 }}>(optional)</span></label>
                <input className="form-input" type="number" min="0" value={form.totalCapacity} onChange={(e) => setForm({ ...form, totalCapacity: e.target.value })} placeholder="e.g. 500 (0 = no cap)" />
              </div>
              <div className="form-group">
                <label className="form-label">Cap Category <span style={{ color: "var(--gray-400)", fontWeight: 400 }}>(optional)</span></label>
                <input className="form-input" value={form.capCategory} onChange={(e) => setForm({ ...form, capCategory: e.target.value })} placeholder="e.g. J&K, NRI" />
              </div>
            </div>
            <div className="form-actions" style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit"><MdAdd /> Add Institution</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Institutions</span>
          <span className="badge badge-gray">{data.length} total</span>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Institution Name</th><th>Total Cap</th><th>Cap Category</th></tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan={4}><div className="empty-state"><div className="empty-state-icon"><MdApartment size={36} /></div><p>No institutions added yet</p></div></td></tr>
              ) : data.map((item, i) => (
                <tr key={item._id}>
                  <td style={{ color: "var(--gray-400)", width: 40 }}>{i + 1}</td>
                  <td style={{ fontWeight: 500, color: "var(--gray-900)" }}>{item.name}</td>
                  <td>{item.totalCapacity > 0 ? <span className="badge badge-warning">{item.totalCapacity} seats</span> : <span style={{ color: "var(--gray-400)" }}>No cap</span>}</td>
                  <td>{item.capCategory || <span style={{ color: "var(--gray-400)" }}>—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InstitutionPage;

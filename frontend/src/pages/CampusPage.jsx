import { useEffect, useState } from "react";
import API from "../services/api";
import { MdLocationCity, MdAdd } from "react-icons/md";

const CampusPage = () => {
  const [name, setName] = useState("");
  const [institutionId, setInstitutionId] = useState("");
  const [institutions, setInstitutions] = useState([]);
  const [campusList, setCampusList] = useState([]);

  const fetchAll = async () => {
    const [inst, camp] = await Promise.all([API.get("/institutions"), API.get("/campus")]);
    setInstitutions(inst.data);
    setCampusList(camp.data);
  };

  useEffect(() => {
    async function load() {
      const [inst, camp] = await Promise.all([API.get("/institutions"), API.get("/campus")]);
      setInstitutions(inst.data);
      setCampusList(camp.data);
    }
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await API.post("/campus", { name, institutionId });
    setName(""); setInstitutionId("");
    fetchAll();
  };

  return (
    <div>
      <div className="page-header">
        <h1><MdLocationCity style={{ verticalAlign: "middle", marginRight: 8 }} />Campus</h1>
        <p>Configure campuses under each institution</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header"><span className="card-title">Add Campus</span></div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Campus Name</label>
                <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Main Campus" required />
              </div>
              <div className="form-group">
                <label className="form-label">Institution</label>
                <select className="form-select" value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} required>
                  <option value="">Select Institution</option>
                  {institutions.map((i) => <option key={i._id} value={i._id}>{i.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions" style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit"><MdAdd /> Add Campus</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Campuses</span>
          <span className="badge badge-gray">{campusList.length} total</span>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr><th>#</th><th>Campus Name</th><th>Institution</th></tr></thead>
            <tbody>
              {campusList.length === 0 ? (
                <tr><td colSpan={3}><div className="empty-state"><div className="empty-state-icon"><MdLocationCity size={36} /></div><p>No campuses added yet</p></div></td></tr>
              ) : campusList.map((c, i) => (
                <tr key={c._id}>
                  <td style={{ color: "var(--gray-400)", width: 40 }}>{i + 1}</td>
                  <td style={{ fontWeight: 500, color: "var(--gray-900)" }}>{c.name}</td>
                  <td><span className="badge badge-info">{c.institutionId?.name || "—"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CampusPage;

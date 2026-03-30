import { useEffect, useState } from "react";
import API from "../services/api";
import { MdAccountTree, MdAdd } from "react-icons/md";

const DepartmentPage = () => {
  const [name, setName] = useState("");
  const [campusId, setCampusId] = useState("");
  const [campusList, setCampusList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);

  const fetchAll = async () => {
    const [camp, dept] = await Promise.all([API.get("/campus"), API.get("/departments")]);
    setCampusList(camp.data);
    setDepartmentList(dept.data);
  };

  useEffect(() => {
    async function load() {
      const [camp, dept] = await Promise.all([API.get("/campus"), API.get("/departments")]);
      setCampusList(camp.data);
      setDepartmentList(dept.data);
    }
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await API.post("/departments", { name, campusId });
    setName(""); setCampusId("");
    fetchAll();
  };

  return (
    <div>
      <div className="page-header">
        <h1><MdAccountTree style={{ verticalAlign: "middle", marginRight: 8 }} />Departments</h1>
        <p>Manage academic departments under each campus</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header"><span className="card-title">Add Department</span></div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Department Name</label>
                <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Computer Science" required />
              </div>
              <div className="form-group">
                <label className="form-label">Campus</label>
                <select className="form-select" value={campusId} onChange={(e) => setCampusId(e.target.value)} required>
                  <option value="">Select Campus</option>
                  {campusList.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions" style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit"><MdAdd /> Add Department</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Departments</span>
          <span className="badge badge-gray">{departmentList.length} total</span>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr><th>#</th><th>Department Name</th><th>Campus</th></tr></thead>
            <tbody>
              {departmentList.length === 0 ? (
                <tr><td colSpan={3}><div className="empty-state"><div className="empty-state-icon"><MdAccountTree size={36} /></div><p>No departments added yet</p></div></td></tr>
              ) : departmentList.map((d, i) => (
                <tr key={d._id}>
                  <td style={{ color: "var(--gray-400)", width: 40 }}>{i + 1}</td>
                  <td style={{ fontWeight: 500, color: "var(--gray-900)" }}>{d.name}</td>
                  <td><span className="badge badge-info">{d.campusId?.name || "—"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DepartmentPage;

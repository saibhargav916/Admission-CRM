import { useEffect, useState } from "react";
import API from "../services/api";
import { useToast } from "../context/ToastContext";
import { MdMenuBook, MdAdd } from "react-icons/md";

const empty = { name: "", departmentId: "", academicYear: "", courseType: "UG", entryType: "Regular", admissionMode: "Government", intake: "", KCET: "", COMEDK: "", MANAGEMENT: "", supernumerarySeats: "" };

const ProgramPage = () => {
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    const [dept, prog] = await Promise.all([API.get("/departments"), API.get("/programs")]);
    setDepartments(dept.data);
    setPrograms(prog.data);
  };

  useEffect(() => {
    async function load() {
      const [dept, prog] = await Promise.all([API.get("/departments"), API.get("/programs")]);
      setDepartments(dept.data);
      setPrograms(prog.data);
    }
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const intake = Number(form.intake);
    const total = Number(form.KCET) + Number(form.COMEDK) + Number(form.MANAGEMENT);
    if (intake !== total) { setError(`Quota sum (${total}) must equal intake (${intake})`); return; }
    setError("");
    try {
      await API.post("/programs", {
        name: form.name, departmentId: form.departmentId, academicYear: form.academicYear,
        courseType: form.courseType, entryType: form.entryType, admissionMode: form.admissionMode,
        intake,
        quotas: { KCET: Number(form.KCET), COMEDK: Number(form.COMEDK), MANAGEMENT: Number(form.MANAGEMENT) },
        supernumerarySeats: Number(form.supernumerarySeats) || 0
      });
      setForm(empty);
      fetchAll();
      toast("Program added successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Error creating program");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1><MdMenuBook style={{ verticalAlign: "middle", marginRight: 8 }} />Programs</h1>
        <p>Configure programs, intake, quota distribution and supernumerary seats</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header"><span className="card-title">Add Program</span></div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Program Name *</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. CSE" required />
              </div>
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select className="form-select" name="departmentId" value={form.departmentId} onChange={handleChange} required>
                  <option value="">Select Department</option>
                  {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Academic Year *</label>
                <input className="form-input" name="academicYear" value={form.academicYear} onChange={handleChange} placeholder="e.g. 2025-26" required />
              </div>
              <div className="form-group">
                <label className="form-label">Course Type</label>
                <select className="form-select" name="courseType" value={form.courseType} onChange={handleChange}>
                  <option value="UG">UG</option>
                  <option value="PG">PG</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Entry Type</label>
                <select className="form-select" name="entryType" value={form.entryType} onChange={handleChange}>
                  <option value="Regular">Regular</option>
                  <option value="Lateral">Lateral</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admission Mode</label>
                <select className="form-select" name="admissionMode" value={form.admissionMode} onChange={handleChange}>
                  <option value="Government">Government</option>
                  <option value="Management">Management</option>
                </select>
              </div>
            </div>

            <div className="divider" />
            <div style={{ marginBottom: 10, fontSize: 13, fontWeight: 600, color: "var(--gray-600)" }}>Seat Matrix</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Total Intake *</label>
                <input className="form-input" name="intake" type="number" min="1" value={form.intake} onChange={handleChange} placeholder="e.g. 60" required />
              </div>
              <div className="form-group">
                <label className="form-label">KCET Seats *</label>
                <input className="form-input" name="KCET" type="number" min="0" value={form.KCET} onChange={handleChange} placeholder="e.g. 30" required />
              </div>
              <div className="form-group">
                <label className="form-label">COMEDK Seats *</label>
                <input className="form-input" name="COMEDK" type="number" min="0" value={form.COMEDK} onChange={handleChange} placeholder="e.g. 15" required />
              </div>
              <div className="form-group">
                <label className="form-label">Management Seats *</label>
                <input className="form-input" name="MANAGEMENT" type="number" min="0" value={form.MANAGEMENT} onChange={handleChange} placeholder="e.g. 15" required />
              </div>
              <div className="form-group">
                <label className="form-label">Supernumerary Seats <span style={{ color: "var(--gray-400)", fontWeight: 400 }}>(optional)</span></label>
                <input className="form-input" name="supernumerarySeats" type="number" min="0" value={form.supernumerarySeats} onChange={handleChange} placeholder="e.g. 5 (NRI/foreign)" />
              </div>
            </div>

            {form.intake && (
              <div style={{ marginTop: 10, fontSize: 12.5, color: "var(--gray-500)" }}>
                Quota sum: <strong>{Number(form.KCET || 0) + Number(form.COMEDK || 0) + Number(form.MANAGEMENT || 0)}</strong> / Intake: <strong>{form.intake}</strong>
                {form.supernumerarySeats > 0 && <span style={{ marginLeft: 12 }}>+ <strong>{form.supernumerarySeats}</strong> supernumerary</span>}
              </div>
            )}

            <div className="form-actions" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" type="submit"><MdAdd /> Add Program</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Programs</span>
          <span className="badge badge-gray">{programs.length} total</span>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Program</th><th>Department</th><th>Year</th><th>Type</th>
                <th>Intake</th><th>KCET</th><th>COMEDK</th><th>Mgmt</th><th>Supernumerary</th>
              </tr>
            </thead>
            <tbody>
              {programs.length === 0 ? (
                <tr><td colSpan={9}><div className="empty-state"><div className="empty-state-icon"><MdMenuBook size={36} /></div><p>No programs configured yet</p></div></td></tr>
              ) : programs.map((p) => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600, color: "var(--gray-900)" }}>{p.name}</td>
                  <td>{p.departmentId?.name || "—"}</td>
                  <td>{p.academicYear}</td>
                  <td>
                    <span className="badge badge-primary">{p.courseType}</span>{" "}
                    <span className="badge badge-gray">{p.entryType}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{p.intake}</td>
                  <td>{p.quotas?.KCET}</td>
                  <td>{p.quotas?.COMEDK}</td>
                  <td>{p.quotas?.MANAGEMENT}</td>
                  <td>
                    {p.supernumerarySeats > 0
                      ? <span className="badge badge-info">{p.filledSupernumerary}/{p.supernumerarySeats}</span>
                      : <span style={{ color: "var(--gray-400)" }}>—</span>}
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

export default ProgramPage;

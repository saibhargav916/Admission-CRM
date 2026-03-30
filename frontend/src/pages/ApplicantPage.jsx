import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import { useToast } from "../context/ToastContext";
import { MdPeople, MdAdd, MdEventSeat, MdPayment, MdCheckCircle } from "react-icons/md";

const emptyForm = {
  name: "", email: "", phone: "", category: "GM",
  entryType: "Regular", quota: "KCET", marks: "",
  programId: "", allotmentNumber: "", documentsStatus: "Pending",
  isSupernumerary: false
};

const feeBadge = { Pending: "badge-warning", Paid: "badge-success" };

const ApplicantPage = () => {
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [programs, setPrograms] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
  const [showForm, setShowForm] = useState(false);
  const [seatInfo, setSeatInfo] = useState(null);
  const [search, setSearch] = useState("");
  const [filterQuota, setFilterQuota] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const fetchApplicants = useCallback(async (page = 1) => {
    const params = new URLSearchParams({ page, limit: 20 });
    if (search) params.set("search", search);
    if (filterQuota) params.set("quota", filterQuota);
    if (filterStatus === "pending") params.set("isAllocated", "false");
    if (filterStatus === "allocated") params.set("isAllocated", "true");
    const res = await API.get(`/applicants?${params}`);
    setApplicants(res.data.data);
    setPagination(res.data.pagination);
  }, [search, filterQuota, filterStatus]);

  const fetchPrograms = async () => {
    const res = await API.get("/programs");
    setPrograms(res.data);
  };

  useEffect(() => {
    async function load() {
      await Promise.all([fetchPrograms(), fetchApplicants(1)]);
    }
    load();
  }, [fetchApplicants]);

  const handleChange = (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    const updated = { ...form, [e.target.name]: val };
    setForm(updated);
    if (e.target.name === "programId" && e.target.value) {
      API.get(`/applicants/seats/${e.target.value}`).then((res) => setSeatInfo(res.data)).catch(() => setSeatInfo(null));
    }
    if (e.target.name === "programId" && !e.target.value) setSeatInfo(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/applicants", { ...form, marks: Number(form.marks) });
      setForm(emptyForm);
      setSeatInfo(null);
      setShowForm(false);
      fetchApplicants(1);
      toast("Applicant added successfully");
    } catch (err) {
      toast(err.response?.data?.message || "Error creating applicant", "error");
    }
  };

  const allocateSeat = async (id) => {
    try {
      const res = await API.post("/applicants/allocate", { applicantId: id });
      fetchApplicants(pagination.page);
      toast(res.data.message);
    } catch (err) { toast(err.response?.data?.message || "Error", "error"); }
  };

  const markFeePaid = async (id) => {
    try {
      await API.post("/applicants/fee", { applicantId: id, feeStatus: "Paid" });
      fetchApplicants(pagination.page);
      toast("Fee marked as paid");
    } catch (err) { toast(err.response?.data?.message || "Error", "error"); }
  };

  const updateDocStatus = async (id, documentsStatus) => {
    try {
      await API.patch(`/applicants/${id}`, { documentsStatus });
      fetchApplicants(pagination.page);
      toast("Document status updated");
    } catch (err) { toast(err.response?.data?.message || "Error", "error"); }
  };

  const confirmAdmission = async (id) => {
    try {
      const res = await API.post("/applicants/confirm", { applicantId: id });
      fetchApplicants(pagination.page);
      toast(`Admission confirmed: ${res.data.admissionNumber}`);
    } catch (err) { toast(err.response?.data?.message || "Error", "error"); }
  };

  const selectedQuotaRemaining = seatInfo && form.quota
    ? (form.isSupernumerary ? seatInfo.remaining.SUPERNUMERARY : seatInfo.remaining[form.quota])
    : null;

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Applicants</h1>
          <p>Manage applicants, allocate seats and confirm admissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setSeatInfo(null); }}>
          {showForm ? "✕ Cancel" : <><MdAdd /> New Applicant</>}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><span className="card-title">New Applicant</span></div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="Applicant full name" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" name="email" type="email" value={form.email} onChange={handleChange} placeholder="email@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" name="phone" type="tel" pattern="[0-9]{10}" value={form.phone} onChange={handleChange} placeholder="10-digit number" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                    <option value="GM">GM</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="OBC">OBC</option>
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
                  <label className="form-label">Quota</label>
                  <select className="form-select" name="quota" value={form.quota} onChange={handleChange} disabled={form.isSupernumerary}>
                    <option value="KCET">KCET</option>
                    <option value="COMEDK">COMEDK</option>
                    <option value="MANAGEMENT">Management</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Marks / Rank</label>
                  <input className="form-input" name="marks" type="number" value={form.marks} onChange={handleChange} placeholder="e.g. 95" />
                </div>
                <div className="form-group">
                  <label className="form-label">Allotment No. (Govt)</label>
                  <input className="form-input" name="allotmentNumber" value={form.allotmentNumber} onChange={handleChange} placeholder="KCET/COMEDK allotment no." />
                </div>
                <div className="form-group">
                  <label className="form-label">Program *</label>
                  <select className="form-select" name="programId" value={form.programId} onChange={handleChange} required>
                    <option value="">Select Program</option>
                    {programs.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.courseType})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Document Status</label>
                  <select className="form-select" name="documentsStatus" value={form.documentsStatus} onChange={handleChange}>
                    <option value="Pending">Pending</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Verified">Verified</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <label className="supernumerary-toggle">
                  <input type="checkbox" name="isSupernumerary" checked={form.isSupernumerary} onChange={handleChange} />
                  <span style={{ marginLeft: 8, fontSize: 13.5, fontWeight: 500, color: "var(--gray-700)" }}>
                    Supernumerary Seat (NRI / Foreign National / Special Category)
                  </span>
                </label>
              </div>

              {seatInfo && (
                <div className="seat-availability">
                  <div className="seat-availability-title">Seat Availability for Selected Program</div>
                  <div className="seat-availability-grid">
                    {["KCET", "COMEDK", "MANAGEMENT"].map((q) => (
                      <div key={q} className={`seat-quota-card ${!form.isSupernumerary && form.quota === q ? "active" : ""} ${seatInfo.remaining[q] === 0 ? "full" : ""}`}>
                        <div className="seat-quota-name">{q}</div>
                        <div className="seat-quota-nums">
                          <span className="seat-filled">{seatInfo.filledSeats[q]}</span>
                          <span className="seat-sep">/</span>
                          <span className="seat-total">{seatInfo.quotas[q]}</span>
                        </div>
                        <div className="seat-quota-remaining">
                          {seatInfo.remaining[q] === 0
                            ? <span style={{ color: "var(--danger)", fontWeight: 600 }}>Full</span>
                            : <span style={{ color: "var(--success)" }}>{seatInfo.remaining[q]} left</span>}
                        </div>
                      </div>
                    ))}
                    {seatInfo.supernumerarySeats > 0 && (
                      <div className={`seat-quota-card ${form.isSupernumerary ? "active" : ""} ${seatInfo.remaining.SUPERNUMERARY === 0 ? "full" : ""}`}>
                        <div className="seat-quota-name">SUPERNUMERARY</div>
                        <div className="seat-quota-nums">
                          <span className="seat-filled">{seatInfo.filledSupernumerary}</span>
                          <span className="seat-sep">/</span>
                          <span className="seat-total">{seatInfo.supernumerarySeats}</span>
                        </div>
                        <div className="seat-quota-remaining">
                          {seatInfo.remaining.SUPERNUMERARY === 0
                            ? <span style={{ color: "var(--danger)", fontWeight: 600 }}>Full</span>
                            : <span style={{ color: "var(--success)" }}>{seatInfo.remaining.SUPERNUMERARY} left</span>}
                        </div>
                      </div>
                    )}
                  </div>
                  {selectedQuotaRemaining === 0 && (
                    <div className="alert alert-danger" style={{ marginTop: 12, marginBottom: 0 }}>
                      ⚠️ {form.isSupernumerary ? "Supernumerary" : form.quota} quota is full. Allocation will be blocked.
                    </div>
                  )}
                </div>
              )}

              <div className="form-actions" style={{ marginTop: 16 }}>
                <button className="btn btn-primary" type="submit"><MdAdd /> Save Applicant</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Applicants</span>
          <span className="badge badge-gray">{pagination.total} total</span>
        </div>
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="filter-bar">
            <input
              className="form-input" style={{ maxWidth: 240 }}
              placeholder="Search by name or email..."
              value={search} onChange={(e) => { setSearch(e.target.value); fetchApplicants(1); }}
            />
            <select className="form-select" style={{ maxWidth: 140 }} value={filterQuota} onChange={(e) => { setFilterQuota(e.target.value); fetchApplicants(1); }}>
              <option value="">All Quotas</option>
              <option value="KCET">KCET</option>
              <option value="COMEDK">COMEDK</option>
              <option value="MANAGEMENT">Management</option>
            </select>
            <select className="form-select" style={{ maxWidth: 160 }} value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); fetchApplicants(1); }}>
              <option value="">All Statuses</option>
              <option value="pending">Not Allocated</option>
              <option value="allocated">Allocated</option>
            </select>
            {(search || filterQuota || filterStatus) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(""); setFilterQuota(""); setFilterStatus(""); }}>Clear</button>
            )}
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Applicant</th><th>Program</th><th>Quota</th><th>Category</th>
                <th>Documents</th><th>Fee</th><th>Seat</th><th>Admission No.</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applicants.length === 0 ? (
                <tr><td colSpan={9}><div className="empty-state"><div className="empty-state-icon"><MdPeople size={36} /></div><p>No applicants found</p></div></td></tr>
              ) : applicants.map((a) => (
                <tr key={a._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--gray-900)" }}>
                      {a.name}
                      {a.isSupernumerary && <span className="badge badge-info" style={{ marginLeft: 6, fontSize: 10 }}>SNQ</span>}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--gray-400)" }}>{a.email || a.phone || "—"}</div>
                  </td>
                  <td>
                    <div>{a.programId?.name || "—"}</div>
                    {a.programId?.courseType && <span className="badge badge-gray" style={{ fontSize: 10 }}>{a.programId.courseType}</span>}
                  </td>
                  <td>
                    {a.isSupernumerary
                      ? <span className="badge badge-info">Supernumerary</span>
                      : <span className="badge badge-primary">{a.quota}</span>}
                  </td>
                  <td><span className="badge badge-gray">{a.category}</span></td>
                  <td>
                    <select className="form-select" style={{ height: 28, fontSize: 12, padding: "0 8px" }}
                      value={a.documentsStatus} onChange={(e) => updateDocStatus(a._id, e.target.value)}>
                      <option value="Pending">Pending</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Verified">Verified</option>
                    </select>
                  </td>
                  <td><span className={`badge ${feeBadge[a.feeStatus]}`}>{a.feeStatus}</span></td>
                  <td>
                    {a.isAllocated
                      ? <span className="badge badge-success">✓ Allocated</span>
                      : <span className="badge badge-gray">Pending</span>}
                  </td>
                  <td>
                    {a.admissionNumber
                      ? <code className="admission-code">{a.admissionNumber}</code>
                      : <span style={{ color: "var(--gray-400)" }}>—</span>}
                  </td>
                  <td>
                    <div className="actions-cell">
                      {!a.isAllocated && <button className="btn btn-primary btn-sm" onClick={() => allocateSeat(a._id)}><MdEventSeat /> Allocate</button>}
                      {a.isAllocated && a.feeStatus === "Pending" && <button className="btn btn-warning btn-sm" onClick={() => markFeePaid(a._id)}><MdPayment /> Mark Paid</button>}
                      {a.isAllocated && a.feeStatus === "Paid" && !a.admissionNumber && <button className="btn btn-success btn-sm" onClick={() => confirmAdmission(a._id)}><MdCheckCircle /> Confirm</button>}
                      {a.admissionNumber && <span className="badge badge-success"><MdCheckCircle style={{ marginRight: 4 }} />Done</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination.pages > 1 && (
          <div className="pagination">
            <button className="btn btn-ghost btn-sm" disabled={pagination.page === 1} onClick={() => fetchApplicants(pagination.page - 1)}>← Prev</button>
            <span className="pagination-info">Page {pagination.page} of {pagination.pages} ({pagination.total} total)</span>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page === pagination.pages} onClick={() => fetchApplicants(pagination.page + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicantPage;

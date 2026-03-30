import { useEffect, useState } from "react";
import API from "../services/api";
import { MdPeople, MdCheckCircle, MdDescription, MdPayment, MdSchool, MdMenuBook } from "react-icons/md";

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("matrix");

  useEffect(() => {
    async function load() {
      try {
        const res = await API.get("/applicants/dashboard");
        setData(res.data);
      } catch { /* handled by interceptor */ }
    }
    load();
  }, []);

  if (!data) return (
    <div className="empty-state" style={{ marginTop: 80 }}>
      <div className="empty-state-icon"><MdSchool size={40} /></div>
      <p>Loading dashboard...</p>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Real-time overview of admissions, seat allocation and pending actions</p>
      </div>

      <div className="stats-grid">
        <StatCard Icon={MdPeople} color="#eef2ff" iconColor="#4f46e5" value={data.totalApplicants} label="Total Applicants" />
        <StatCard Icon={MdCheckCircle} color="#dcfce7" iconColor="#16a34a" value={data.confirmed} label="Confirmed Admissions" />
        <StatCard Icon={MdDescription} color="#fef3c7" iconColor="#d97706" value={data.pendingDocs} label="Pending Documents" />
        <StatCard Icon={MdPayment} color="#fee2e2" iconColor="#dc2626" value={data.feePending} label="Fee Pending" />
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Admission Analytics</span>
          <div className="tab-group">
            {["matrix", "pendingDocs", "feePending"].map((tab) => (
              <button
                key={tab}
                className={`tab-btn${activeTab === tab ? " active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "matrix" ? "Seat Matrix" : tab === "pendingDocs" ? `Pending Docs (${data.pendingDocs})` : `Fee Pending (${data.feePending})`}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "matrix" && (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Program</th><th>Year</th><th>Type</th><th>Intake</th>
                  <th>KCET</th><th>COMEDK</th><th>Management</th>
                  <th>Admitted</th><th>Remaining</th><th>Fill %</th>
                </tr>
              </thead>
              <tbody>
                {data.seatMatrix.length === 0 ? (
                  <tr><td colSpan={10}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><MdMenuBook size={36} /></div>
                      <p>No programs configured yet</p>
                    </div>
                  </td></tr>
                ) : data.seatMatrix.map((row, i) => {
                  const pct = Math.round((row.totalAdmitted / row.intake) * 100) || 0;
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 600, color: "var(--gray-900)" }}>{row.program}</td>
                      <td style={{ color: "var(--gray-500)" }}>{row.academicYear}</td>
                      <td><span className="badge badge-primary">{row.courseType}</span></td>
                      <td style={{ fontWeight: 600 }}>{row.intake}</td>
                      <td><QuotaCell filled={row.filledSeats.KCET} total={row.quotas.KCET} /></td>
                      <td><QuotaCell filled={row.filledSeats.COMEDK} total={row.quotas.COMEDK} /></td>
                      <td><QuotaCell filled={row.filledSeats.MANAGEMENT} total={row.quotas.MANAGEMENT} /></td>
                      <td style={{ fontWeight: 600 }}>{row.totalAdmitted}</td>
                      <td>
                        <span style={{ color: (row.intake - row.totalAdmitted) === 0 ? "var(--danger)" : "var(--success)", fontWeight: 600 }}>
                          {row.intake - row.totalAdmitted}
                        </span>
                      </td>
                      <td style={{ minWidth: 120 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="progress-bar-wrap" style={{ flex: 1 }}>
                            <div className="progress-bar-fill" style={{
                              width: `${pct}%`,
                              background: pct >= 100 ? "var(--danger)" : pct >= 75 ? "var(--warning)" : "var(--success)"
                            }} />
                          </div>
                          <span style={{ fontSize: 12, color: "var(--gray-500)", width: 34, textAlign: "right" }}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "pendingDocs" && (
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Applicant</th><th>Email</th><th>Program</th><th>Quota</th><th>Doc Status</th></tr></thead>
              <tbody>
                {data.pendingDocsList.length === 0 ? (
                  <tr><td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><MdCheckCircle size={36} color="var(--success)" /></div>
                      <p>All documents verified</p>
                    </div>
                  </td></tr>
                ) : data.pendingDocsList.map((a) => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: 600, color: "var(--gray-900)" }}>{a.name}</td>
                    <td style={{ color: "var(--gray-500)" }}>{a.email || "—"}</td>
                    <td>{a.programId?.name || "—"}</td>
                    <td><span className="badge badge-primary">{a.quota}</span></td>
                    <td>
                      <span className={`badge ${a.documentsStatus === "Submitted" ? "badge-info" : "badge-warning"}`}>
                        {a.documentsStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "feePending" && (
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Applicant</th><th>Email</th><th>Program</th><th>Quota</th><th>Fee Status</th></tr></thead>
              <tbody>
                {data.feePendingList.length === 0 ? (
                  <tr><td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><MdCheckCircle size={36} color="var(--success)" /></div>
                      <p>No fee pending</p>
                    </div>
                  </td></tr>
                ) : data.feePendingList.map((a) => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: 600, color: "var(--gray-900)" }}>{a.name}</td>
                    <td style={{ color: "var(--gray-500)" }}>{a.email || "—"}</td>
                    <td>{a.programId?.name || "—"}</td>
                    <td><span className="badge badge-primary">{a.quota}</span></td>
                    <td><span className="badge badge-warning">Pending</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ Icon, color, iconColor, value, label }) => {
  const IconComp = Icon;
  return (
    <div className="stat-card">
      <div className="stat-card-icon" style={{ background: color }}>
        <IconComp size={22} color={iconColor} />
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  );
};

const QuotaCell = ({ filled, total }) => {
  const full = filled >= total;
  return (
    <span style={{ color: full ? "var(--danger)" : "var(--gray-700)", fontWeight: full ? 600 : 400 }}>
      {filled}/{total}
      {full && <span className="badge badge-danger" style={{ marginLeft: 6 }}>Full</span>}
    </span>
  );
};

export default DashboardPage;

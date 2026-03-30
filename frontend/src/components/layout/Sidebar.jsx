import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  MdDashboard, MdApartment, MdLocationCity, MdAccountTree,
  MdMenuBook, MdPeople, MdManageAccounts, MdLogout
} from "react-icons/md";

const NAV = [
  {
    section: "Overview",
    items: [{ to: "/dashboard", icon: MdDashboard, label: "Dashboard", roles: ["Admin", "AdmissionOfficer", "Management"] }]
  },
  {
    section: "Master Setup",
    items: [
      { to: "/institutions", icon: MdApartment, label: "Institutions", roles: ["Admin"] },
      { to: "/campus", icon: MdLocationCity, label: "Campus", roles: ["Admin"] },
      { to: "/departments", icon: MdAccountTree, label: "Departments", roles: ["Admin"] },
      { to: "/programs", icon: MdMenuBook, label: "Programs", roles: ["Admin"] }
    ]
  },
  {
    section: "Admissions",
    items: [{ to: "/applicants", icon: MdPeople, label: "Applicants", roles: ["Admin", "AdmissionOfficer"] }]
  },
  {
    section: "System",
    items: [{ to: "/users", icon: MdManageAccounts, label: "Users", roles: ["Admin"] }]
  }
];

const ROLE_BADGE = {
  Admin: "badge-danger",
  AdmissionOfficer: "badge-info",
  Management: "badge-gray"
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-title">
          <MdMenuBook style={{ marginRight: 8, verticalAlign: "middle" }} />
          AdmissionCRM
        </div>
        <div className="sidebar-brand-sub">Management Portal</div>
      </div>

      {user && (
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user.name}</div>
            <span className={`badge ${ROLE_BADGE[user.role]}`} style={{ fontSize: 10 }}>{user.role}</span>
          </div>
        </div>
      )}

      {NAV.map((group) => {
        const visibleItems = group.items.filter((item) => !item.roles || item.roles.includes(user?.role));
        if (visibleItems.length === 0) return null;
        return (
          <div className="sidebar-section" key={group.section}>
            <div className="sidebar-section-label">{group.section}</div>
            <ul className="sidebar-nav">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
                    >
                      <Icon className="nav-icon" />
                      {item.label}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={handleLogout}>
          <MdLogout /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

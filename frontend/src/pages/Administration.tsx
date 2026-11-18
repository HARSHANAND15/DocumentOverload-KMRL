import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import { useAuth } from "../context/AuthContext";

type ActiveTab = "users" | "roles" | "departments" | "audit";

type DirectoryUser = {
  initials: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: "Active" | "Inactive";
  lastActive: string;
  color: string;
};

const DIRECTORY_USERS: DirectoryUser[] = [
  {
    initials: "RK",
    name: "Rajesh Kumar",
    email: "rajesh.kumar@admin.kmrl.co.in",
    department: "Operations & Administration",
    role: "System Administrator",
    status: "Active",
    lastActive: "Today, 10:42 AM",
    color: "#1d4ed8",
  },
  {
    initials: "SN",
    name: "Sudha Nair",
    email: "s.nair@kmrl.co.in",
    department: "Operations",
    role: "Department Manager",
    status: "Active",
    lastActive: "Today, 09:18 AM",
    color: "#0d9488",
  },
  {
    initials: "PM",
    name: "Priya Menon",
    email: "p.menon@kmrl.co.in",
    department: "Safety",
    role: "Staff User",
    status: "Active",
    lastActive: "Yesterday, 05:36 PM",
    color: "#d97706",
  },
  {
    initials: "AD",
    name: "Arun Das",
    email: "a.das@kmrl.co.in",
    department: "Engineering",
    role: "Staff User",
    status: "Active",
    lastActive: "Yesterday, 03:12 PM",
    color: "#7c3aed",
  },
  {
    initials: "MP",
    name: "Mohan Pillai",
    email: "m.pillai@kmrl.co.in",
    department: "Maintenance",
    role: "Staff User",
    status: "Inactive",
    lastActive: "08 Nov 2026, 02:00 PM",
    color: "#64748b",
  },
];

const ROLE_CARDS = [
  {
    title: "System Administrator",
    count: "3 accounts",
    color: "#1d4ed8",
    background: "#eff6ff",
    permissions: ["Full platform governance", "User & role administration", "Audit log visibility"],
  },
  {
    title: "Department Manager",
    count: "12 accounts",
    color: "#0f766e",
    background: "#f0fdfa",
    permissions: ["Department document oversight", "Resolution review", "Operational reporting"],
  },
  {
    title: "Staff User",
    count: "148 accounts",
    color: "#b45309",
    background: "#fffbeb",
    permissions: ["Secure document submission", "Own document tracking", "Knowledge search"],
  },
];

const DEPARTMENTS = [
  { name: "Engineering", lead: "A. Menon", users: 36, color: "#2563eb", icon: "⚡" },
  { name: "Maintenance", lead: "P. Nair", users: 31, color: "#d97706", icon: "🔧" },
  { name: "Operations", lead: "S. Nair", users: 42, color: "#059669", icon: "🚆" },
  { name: "Safety", lead: "R. George", users: 18, color: "#dc2626", icon: "🛡" },
  { name: "HR", lead: "L. George", users: 13, color: "#7c3aed", icon: "👥" },
  { name: "Signalling & Telecom", lead: "D. Varma", users: 20, color: "#0891b2", icon: "📡" },
];

const AUDIT_ENTRIES = [
  { event: "New employee account created", actor: "Rajesh Kumar", time: "Today, 10:42 AM", icon: "＋", color: "#2563eb" },
  { event: "Document workflow approved", actor: "Operations Administration", time: "Today, 09:15 AM", icon: "✓", color: "#059669" },
  { event: "Department access policy updated", actor: "Sudha Nair", time: "Yesterday, 04:32 PM", icon: "⚙", color: "#7c3aed" },
  { event: "Security session reviewed", actor: "KMRL System", time: "Yesterday, 11:10 AM", icon: "◉", color: "#d97706" },
];

const tabLabels: Record<ActiveTab, { label: string; icon: string }> = {
  users: { label: "User Directory", icon: "👤" },
  roles: { label: "Roles & Permissions", icon: "🛡" },
  departments: { label: "Departments", icon: "⌘" },
  audit: { label: "Audit Activity", icon: "◷" },
};

export default function Administration() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>("users");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return DIRECTORY_USERS.filter((directoryUser) => {
      const queryMatch =
        !normalizedQuery ||
        [directoryUser.name, directoryUser.email, directoryUser.department, directoryUser.role]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      const statusMatch = statusFilter === "All" || directoryUser.status === statusFilter;
      return queryMatch && statusMatch;
    });
  }, [query, statusFilter]);

  const renderUsers = () => (
    <>
      <div
        className="kmrl-card"
        style={{
          padding: "16px 18px",
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", gap: 10, flex: 1, minWidth: 260, alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <span
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#94a3b8",
              }}
            >
              ⌕
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, role or department..."
              style={{
                height: 40,
                width: "100%",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "0 12px 0 34px",
                color: "#0f172a",
                fontSize: 12.5,
                outline: "none",
              }}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as "All" | "Active" | "Inactive")}
            style={{
              height: 40,
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              padding: "0 10px",
              color: "#334155",
              fontSize: 12,
              fontWeight: 600,
              background: "#fff",
            }}
          >
            <option value="All">All status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
        <span style={{ color: "#64748b", fontSize: 12, fontWeight: 600 }}>
          {filteredUsers.length} records shown
        </span>
      </div>

      <div className="kmrl-card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="kmrl-table" style={{ minWidth: 840 }}>
            <thead>
              <tr>
                <th>User</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last active</th>
                <th style={{ textAlign: "right" }}>Directory</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((directoryUser) => (
                <tr key={directoryUser.email}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          color: "#fff",
                          background: directoryUser.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 800,
                          fontSize: 11,
                        }}
                      >
                        {directoryUser.initials}
                      </div>
                      <div>
                        <div style={{ color: "#0f172a", fontSize: 12.5, fontWeight: 800 }}>
                          {directoryUser.name}
                        </div>
                        <div style={{ color: "#64748b", fontSize: 10.5, marginTop: 2 }}>
                          {directoryUser.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: "#334155", fontSize: 12 }}>{directoryUser.department}</td>
                  <td>
                    <span
                      style={{
                        background: "#eff6ff",
                        color: "#1d4ed8",
                        border: "1px solid #bfdbfe",
                        borderRadius: 20,
                        padding: "4px 9px",
                        fontWeight: 700,
                        fontSize: 10.5,
                      }}
                    >
                      {directoryUser.role}
                    </span>
                  </td>
                  <td>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        fontSize: 11,
                        fontWeight: 700,
                        color: directoryUser.status === "Active" ? "#047857" : "#64748b",
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: directoryUser.status === "Active" ? "#10b981" : "#94a3b8",
                        }}
                      />
                      {directoryUser.status}
                    </span>
                  </td>
                  <td style={{ color: "#64748b", fontSize: 11.5 }}>{directoryUser.lastActive}</td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      style={{
                        border: "1px solid #cbd5e1",
                        borderRadius: 7,
                        background: "#fff",
                        color: "#475569",
                        padding: "5px 9px",
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: "default",
                      }}
                      title="Directory management endpoint can be connected here when enabled"
                    >
                      View profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  const renderRoles = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(255px, 1fr))", gap: 16 }}>
      {ROLE_CARDS.map((role) => (
        <div key={role.title} className="kmrl-card" style={{ padding: 20, borderTop: `3px solid ${role.color}` }}>
          <div
            style={{
              width: 38,
              height: 38,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              background: role.background,
              color: role.color,
              marginBottom: 14,
              fontSize: 18,
            }}
          >
            🛡
          </div>
          <div style={{ color: "#0f172a", fontWeight: 800, fontSize: 14 }}>{role.title}</div>
          <div style={{ color: role.color, fontSize: 11, fontWeight: 800, marginTop: 4 }}>{role.count}</div>
          <div style={{ height: 1, background: "#e2e8f0", margin: "16px 0" }} />
          {role.permissions.map((permission) => (
            <div key={permission} style={{ display: "flex", gap: 8, color: "#475569", fontSize: 12, marginBottom: 10 }}>
              <span style={{ color: role.color, fontWeight: 800 }}>✓</span>
              {permission}
            </div>
          ))}
        </div>
      ))}
    </div>
  );

  const renderDepartments = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(235px, 1fr))", gap: 14 }}>
      {DEPARTMENTS.map((department) => (
        <div key={department.name} className="kmrl-card" style={{ padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div
              style={{
                width: 39,
                height: 39,
                borderRadius: 10,
                background: `${department.color}16`,
                color: department.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
              }}
            >
              {department.icon}
            </div>
            <span style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>{department.users} users</span>
          </div>
          <div style={{ marginTop: 14, color: "#0f172a", fontWeight: 800, fontSize: 13.5 }}>{department.name}</div>
          <div style={{ marginTop: 4, color: "#64748b", fontSize: 11.5 }}>Department lead · {department.lead}</div>
          <div style={{ height: 5, background: "#e2e8f0", marginTop: 15, borderRadius: 10, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.min(100, 25 + department.users * 1.5)}%`, background: department.color, borderRadius: 10 }} />
          </div>
        </div>
      ))}
    </div>
  );

  const renderAudit = () => (
    <div className="kmrl-card" style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ padding: "17px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ color: "#0f172a", fontWeight: 800, fontSize: 13.5 }}>Recent governance activity</div>
          <div style={{ color: "#64748b", fontSize: 11, marginTop: 3 }}>Audit events are retained for compliance review.</div>
        </div>
        <span style={{ color: "#2563eb", fontSize: 11, fontWeight: 800 }}>LIVE LOG</span>
      </div>
      <div style={{ padding: "4px 20px" }}>
        {AUDIT_ENTRIES.map((entry, index) => (
          <div
            key={entry.event}
            style={{
              display: "flex",
              gap: 12,
              padding: "16px 0",
              borderBottom: index < AUDIT_ENTRIES.length - 1 ? "1px solid #f1f5f9" : "none",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                color: entry.color,
                background: `${entry.color}14`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
              }}
            >
              {entry.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#0f172a", fontSize: 12.5, fontWeight: 700 }}>{entry.event}</div>
              <div style={{ color: "#64748b", fontSize: 11, marginTop: 3 }}>Performed by {entry.actor}</div>
            </div>
            <div style={{ color: "#94a3b8", fontSize: 10.5, textAlign: "right" }}>{entry.time}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <PageLayout currentPage="Administration">
      <div
        style={{
          borderRadius: 16,
          padding: "25px 28px",
          color: "#fff",
          background: "linear-gradient(135deg, #071a36 0%, #173f78 57%, #2563b9 100%)",
          boxShadow: "0 12px 28px rgba(15, 46, 94, 0.25)",
          marginBottom: 22,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", right: -70, top: -150, background: "rgba(56,189,248,.16)" }} />
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 9px", border: "1px solid rgba(125,211,252,.38)", color: "#bae6fd", borderRadius: 20, fontSize: 10, fontWeight: 800, letterSpacing: 0.45 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#38bdf8" }} />
              PLATFORM GOVERNANCE CONSOLE
            </div>
            <h1 style={{ margin: "11px 0 6px", fontSize: 25, fontWeight: 800, letterSpacing: -0.45 }}>Administration & Access Control</h1>
            <p style={{ margin: 0, maxWidth: 650, color: "#c8d8ef", fontSize: 12.5, lineHeight: 1.55 }}>
              Manage account access, department governance, operational roles and security activity from one KMRL control center.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/register?role=employee")}
            style={{
              border: "none",
              borderRadius: 9,
              padding: "10px 16px",
              background: "#fff",
              color: "#173f78",
              fontWeight: 800,
              fontSize: 12,
              cursor: "pointer",
              boxShadow: "0 4px 15px rgba(0,0,0,.16)",
            }}
          >
            ＋ Register Employee
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {[
          { label: "ACTIVE ACCOUNTS", value: "163", detail: "98.2% verified", color: "#2563eb", icon: "👥" },
          { label: "ADMINISTRATORS", value: "3", detail: "No escalation pending", color: "#7c3aed", icon: "🛡" },
          { label: "DEPARTMENTS", value: "6", detail: "All governance active", color: "#0d9488", icon: "⌘" },
          { label: "AUDIT EVENTS", value: "1,284", detail: "Last 30 days", color: "#d97706", icon: "◷" },
        ].map((stat) => (
          <div className="col-xl-3 col-sm-6" key={stat.label}>
            <div className="kmrl-card stat-card" style={{ borderTop: `3px solid ${stat.color}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-number" style={{ color: "#0f172a" }}>{stat.value}</div>
                </div>
                <div className="stat-icon" style={{ background: `${stat.color}15`, color: stat.color }}>{stat.icon}</div>
              </div>
              <div className="stat-note" style={{ color: stat.color }}>● {stat.detail}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="kmrl-card" style={{ padding: "8px", marginBottom: 18, display: "flex", gap: 5, overflowX: "auto" }}>
        {(Object.keys(tabLabels) as ActiveTab[]).map((tab) => {
          const selected = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              style={{
                border: "none",
                borderRadius: 8,
                padding: "9px 13px",
                whiteSpace: "nowrap",
                background: selected ? "#173f78" : "transparent",
                color: selected ? "#fff" : "#64748b",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: selected ? "0 3px 8px rgba(23,63,120,.18)" : "none",
              }}
            >
              <span style={{ marginRight: 6 }}>{tabLabels[tab].icon}</span>
              {tabLabels[tab].label}
            </button>
          );
        })}
      </div>

      {activeTab === "users" && renderUsers()}
      {activeTab === "roles" && renderRoles()}
      {activeTab === "departments" && renderDepartments()}
      {activeTab === "audit" && renderAudit()}

      <div style={{ marginTop: 16, fontSize: 10.5, color: "#94a3b8", textAlign: "center" }}>
        Signed in as {user?.name || "KMRL Administrator"} · KMRL Document Intelligence Governance Console
      </div>
    </PageLayout>
  );
}

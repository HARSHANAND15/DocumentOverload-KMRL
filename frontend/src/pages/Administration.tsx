import PageLayout from "../components/PageLayout";

const users = [
  ["RK", "Rajesh Kumar", "rajesh.kumar@kmrl.co.in", "Administration", "Administrator", "Active", "10 Sep 2026, 14:32"],
  ["SN", "Sudha Nair", "s.nair@kmrl.co.in", "Operations", "Department Manager", "Active", "10 Sep 2026, 11:15"],
  ["PM", "Priya Menon", "p.menon@kmrl.co.in", "Safety & QA", "Staff/User", "Active", "09 Sep 2026, 17:40"],
  ["AD", "Arun Das", "a.das@kmrl.co.in", "Operations", "Staff/User", "Active", "08 Sep 2026, 09:22"],
  ["MP", "Mohan Pillai", "m.pillai@kmrl.co.in", "Technical", "Staff/User", "Inactive", "02 Sep 2026, 14:00"],
  ["DV", "Deepa Varma", "d.varma@kmrl.co.in", "Civil & Infra", "Department Manager", "Active", "07 Sep 2026, 16:55"],
  ["LG", "Leela George", "l.george@kmrl.co.in", "Human Resources", "Staff/User", "Active", "06 Sep 2026, 10:30"],
  ["VA", "Visitor Account", "visitor@kmrl.co.in", "—", "Viewer", "Inactive", "Never"],
];

export default function Administration() {
  return (
    <PageLayout>
      <div className="admin-page">
        <div className="admin-heading">
          <div>
            <h1>Administration</h1>

            <p>
              Manage users, roles, permissions, and system audit logs.
            </p>
          </div>

          <button className="primary-button">
            ＋ &nbsp; Add User
          </button>
        </div>

        <div className="admin-tabs">
          <span className="active">Users</span>
          <span>Roles & Permissions</span>
          <span>Departments</span>
          <span>Audit Logs</span>
        </div>

        <div className="users-table panel">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Active</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user[1]}>
                  <td>
                    <div className="user-cell">
                      <div className="table-avatar">
                        {user[0]}
                      </div>

                      <div>
                        <strong>{user[1]}</strong>
                        <small>{user[2]}</small>
                      </div>
                    </div>
                  </td>

                  <td>{user[3]}</td>

                  <td>
                    <span className="role-tag">
                      {user[4]}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`user-status ${
                        user[5] === "Active"
                          ? "active-status"
                          : "inactive-status"
                      }`}
                    >
                      • &nbsp;{user[5]}
                    </span>
                  </td>

                  <td>{user[6]}</td>

                  <td className="user-actions">
                    <button>Edit</button>
                    <button>Disable</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageLayout>
  );
}
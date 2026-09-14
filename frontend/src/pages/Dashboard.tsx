import Navbar from "../components/Navbar";

const Dashboard = () => {
  return (
    <div className="app-shell">
      <Navbar currentPage="Dashboard" />

      <main className="main-wrapper">
        <section className="page-content">
          <div className="page-container">

            <h1 className="page-title">
              Good morning, Rajesh
            </h1>

            <div className="page-subtitle mb-4">
              Here's an overview of your document workspace —
              Friday, 11 September 2026.
            </div>

            {/* Stats */}

            <div className="row g-3 mb-3">

              <div className="col-md-3">
                <div className="kmrl-card stat-card">
                  <div className="stat-icon">▢</div>
                  <div className="stat-number">4,218</div>
                  <div className="stat-label">Total Documents</div>
                  <div className="stat-note">+127 this month</div>
                </div>
              </div>

              <div className="col-md-3">
                <div className="kmrl-card stat-card">
                  <div className="stat-icon">⟳</div>
                  <div className="stat-number">34</div>
                  <div className="stat-label">Processing</div>
                  <div className="stat-note">In progress now</div>
                </div>
              </div>

              <div className="col-md-3">
                <div className="kmrl-card stat-card">
                  <div className="stat-icon">☼</div>
                  <div className="stat-number">3,891</div>
                  <div className="stat-label">AI Processed</div>
                  <div className="stat-note">92.3% of total</div>
                </div>
              </div>

              <div className="col-md-3">
                <div className="kmrl-card stat-card">
                  <div className="stat-icon">△</div>
                  <div className="stat-number">18</div>
                  <div className="stat-label">Needs Attention</div>
                  <div className="stat-note">Requires review</div>
                </div>
              </div>

            </div>

            {/* Processing */}

            <div className="row g-3 mb-3">

              <div className="col-md-8">
                <div className="kmrl-card">

                  <div className="card-header-custom">
                    Document Processing Activity
                  </div>

                  <div className="card-body-custom">

                    {[
                      ["Uploaded", "4,218", "100%"],
                      ["OCR Processing", "12", "8%"],
                      ["AI Processing", "22", "12%"],
                      ["Completed", "3,891", "92%"],
                      ["Failed", "11", "2%"],
                    ].map(([label, value, width]) => (

                      <div
                        key={label}
                        className="d-flex align-items-center mb-3"
                      >
                        <div
                          style={{
                            width: 120,
                            fontSize: 11,
                            color: "#667085",
                          }}
                        >
                          {label}
                        </div>

                        <div
                          style={{
                            flex: 1,
                            height: 7,
                            background: "#e9edf3",
                            borderRadius: 10,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width,
                              height: "100%",
                              background:
                                label === "Completed"
                                  ? "#12b886"
                                  : "#5468ff",
                            }}
                          />
                        </div>

                        <strong
                          style={{
                            width: 55,
                            textAlign: "right",
                            fontSize: 11,
                          }}
                        >
                          {value}
                        </strong>
                      </div>

                    ))}

                  </div>
                </div>
              </div>

              {/* Quick actions */}

              <div className="col-md-4">
                <div className="kmrl-card">

                  <div className="card-header-custom">
                    Quick Actions
                  </div>

                  <div className="card-body-custom">

                    <a
                      href="/upload"
                      className="btn-kmrl d-block text-decoration-none mb-2"
                    >
                      ↥ &nbsp; Upload Document
                    </a>

                    <a
                      href="/search"
                      className="d-block p-2 mb-2 text-decoration-none"
                      style={{
                        background: "#edf1f7",
                        color: "#101828",
                        borderRadius: 5,
                        fontSize: 12,
                      }}
                    >
                      ⌕ &nbsp; Smart Search
                    </a>

                    <a
                      href="/documents"
                      className="d-block p-2 text-decoration-none"
                      style={{
                        background: "#edf1f7",
                        color: "#101828",
                        borderRadius: 5,
                        fontSize: 12,
                      }}
                    >
                      ▢ &nbsp; Browse Documents
                    </a>

                  </div>
                </div>
              </div>

            </div>

            {/* Attention */}

            <div className="kmrl-card mb-3">

              <div className="card-header-custom d-flex justify-content-between">
                <span>Needs Attention</span>

                <span className="kmrl-badge badge-failed">
                  4 items
                </span>
              </div>

              <div className="card-body-custom">

                {[
                  "Equipment_Service_Record_Aug26.xlsx failed OCR processing",
                  "Vendor_Agreement_Infra.pdf is missing department metadata",
                  "HR_Communication_Sep26.pdf awaiting manager review",
                  "Safety_Audit_2026.pdf marked CRITICAL priority",
                ].map((item, index) => (

                  <div
                    key={item}
                    className="p-2 mb-2"
                    style={{
                      background:
                        index === 1 ? "#fff8e6" : "#fff0f0",
                      color:
                        index === 1 ? "#a15c00" : "#c62828",
                      borderRadius: 5,
                      fontSize: 11,
                    }}
                  >
                    ● &nbsp; {item}
                  </div>

                ))}

              </div>
            </div>

            {/* Recent documents */}

            <div className="kmrl-card">

              <div className="card-header-custom d-flex justify-content-between">
                <span>Recent Documents</span>

                <a
                  href="/documents"
                  style={{
                    color: "#2467d6",
                    fontSize: 10,
                    textDecoration: "none",
                  }}
                >
                  View all →
                </a>
              </div>

              <table className="kmrl-table">

                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Category</th>
                    <th>Department</th>
                    <th>Uploaded By</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td>Maintenance_Report_April_2026.pdf</td>
                    <td>Maintenance</td>
                    <td>Operations</td>
                    <td>S. Nair</td>
                    <td>10 Sep 2026</td>
                    <td>
                      <span className="kmrl-badge badge-completed">
                        Completed
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td>Safety_Inspection_Station.pdf</td>
                    <td>Safety</td>
                    <td>Safety & QA</td>
                    <td>P. Menon</td>
                    <td>09 Sep 2026</td>
                    <td>
                      <span className="kmrl-badge badge-processing">
                        Processing
                      </span>
                    </td>
                  </tr>
                </tbody>

              </table>

            </div>

          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
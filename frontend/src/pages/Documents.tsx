import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/PageLayout";

const documents = [
  ["Maintenance_Report_April_2026.pdf", "Maintenance", "Operations", "Completed", "S. Nair", "10 Sep 2026", "v1.2"],
  ["Safety_Inspection_Station_A.pdf", "Safety", "Safety & QA", "Processing", "P. Menon", "09 Sep 2026", "v1.0"],
  ["Vendor_Agreement_Alstom.pdf", "Vendor Contract", "Procurement", "Completed", "R. Kumar", "08 Sep 2026", "v2.1"],
  ["Operations_Circular_042_2026.pdf", "Operations", "Operations", "Completed", "A. Das", "07 Sep 2026", "v1.0"],
  ["Equipment_Service_Record.xlsx", "Maintenance", "Technical", "Failed", "M. Pillai", "06 Sep 2026", "v1.0"],
  ["Engineering_Inspection_Viaduct_B.pdf", "Engineering", "Civil & Infra", "Completed", "D. Varma", "05 Sep 2026", "v1.3"],
  ["HR_Communication_Sep2026.pdf", "HR", "Human Resources", "Completed", "L. George", "04 Sep 2026", "v1.0"],
  ["Regulatory_Compliance_CM.pdf", "Regulatory", "Legal & Compliance", "Completed", "R. Kumar", "03 Sep 2026", "v3.0"],
];

export default function Documents() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");

  const navigate = useNavigate();

  const filtered = documents.filter((doc) => {
    const matchesSearch = doc[0]
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All Categories" || doc[1] === category;

    const matchesStatus =
      status === "All Status" || doc[3] === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <PageLayout>
      <div className="page-heading-row">
        <div>
          <h1>Documents</h1>
          <p>{filtered.length} documents found</p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/upload")}
        >
          ↥ &nbsp; Upload Document
        </button>
      </div>

      <div className="document-toolbar">
        <div className="search-input">
          <span>⌕</span>

          <input
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All Categories</option>
          <option>Maintenance</option>
          <option>Safety</option>
          <option>Engineering</option>
          <option>Operations</option>
          <option>Vendor Contract</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>All Status</option>
          <option>Completed</option>
          <option>Processing</option>
          <option>Failed</option>
        </select>

        <div className="view-buttons">
          ☷ &nbsp; ▦
        </div>
      </div>

      <div className="documents-table panel">
        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Category</th>
              <th>Department</th>
              <th>AI Status</th>
              <th>Uploaded By</th>
              <th>Updated</th>
              <th>Version</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((doc, index) => (
              <tr key={doc[0]}>
                <td>
                  <button
                    className="document-link"
                    onClick={() =>
                      navigate(`/documents/${index + 1}`)
                    }
                  >
                    <span className="file-icon">□</span>
                    {doc[0]}
                  </button>
                </td>

                <td>
                  <span className="tag">{doc[1]}</span>
                </td>

                <td>{doc[2]}</td>

                <td>
                  <span
                    className={`status ${
                      doc[3] === "Completed"
                        ? "success"
                        : doc[3] === "Processing"
                        ? "processing"
                        : "failed"
                    }`}
                  >
                    • &nbsp;{doc[3]}
                  </span>
                </td>

                <td>{doc[4]}</td>
                <td>{doc[5]}</td>
                <td>{doc[6]}</td>

                <td className="actions">
                  ◉ &nbsp; ↓
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span>Showing 1–{filtered.length} of 10</span>

        <div>
          <button>← Prev</button>
          <button className="active-page">1</button>
          <button>2</button>
          <button>Next →</button>
        </div>
      </div>
    </PageLayout>
  );
}
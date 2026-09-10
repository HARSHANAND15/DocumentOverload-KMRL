import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDocuments } from "../services/document.service";
import { DocItem, DocumentCategory } from "../types";

const categories: DocumentCategory[] = [
  "engineering",
  "safety",
  "compliance",
  "hr",
  "finance",
  "general",
];

const statusBadge: Record<string, string> = {
  pending: "bg-warning text-dark",
  processed: "bg-success",
  failed: "bg-danger",
};

const Dashboard = () => {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const data = await getDocuments(search || undefined, category || undefined);
      setDocs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDocs();
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Documents</h4>
        <Link to="/upload" className="btn btn-primary">
          + Upload Document
        </Link>
      </div>

      <form className="row g-2 mb-4" onSubmit={handleSearch}>
        <div className="col-md-6">
          <input
            className="form-control"
            placeholder="Search by title, tags, summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <button className="btn btn-outline-secondary w-100" type="submit">
            Search
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-muted">Loading documents...</p>
      ) : docs.length === 0 ? (
        <p className="text-muted">No documents found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Uploaded By</th>
                <th>Size</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc) => (
                <tr key={doc._id}>
                  <td>{doc.title}</td>
                  <td className="text-capitalize">{doc.category}</td>
                  <td>
                    <span className={`badge ${statusBadge[doc.status]}`}>{doc.status}</span>
                  </td>
                  <td>{doc.uploadedBy?.name}</td>
                  <td>{doc.fileSizeKb} KB</td>
                  <td>
                    <Link to={`/documents/${doc._id}`} className="btn btn-sm btn-outline-primary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

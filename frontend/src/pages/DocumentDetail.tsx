import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getDocumentById } from "../services/document.service";
import { DocItem } from "../types";

const DocumentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [doc, setDoc] = useState<DocItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getDocumentById(id)
      .then(setDoc)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container py-4">Loading...</div>;
  if (!doc) return <div className="container py-4">Document not found.</div>;

  return (
    <div className="container py-4" style={{ maxWidth: 700 }}>
      <Link to="/" className="btn btn-sm btn-outline-secondary mb-3">
        ← Back to documents
      </Link>
      <div className="card p-4 shadow-sm">
        <h4>{doc.title}</h4>
        <p className="text-muted mb-2">{doc.originalFileName}</p>
        <div className="d-flex gap-2 mb-3">
          <span className="badge bg-secondary text-capitalize">{doc.category}</span>
          <span className="badge bg-info text-dark text-capitalize">{doc.status}</span>
        </div>
        {doc.aiSummary && (
          <div className="mb-3">
            <h6>AI Summary</h6>
            <p>{doc.aiSummary}</p>
          </div>
        )}
        {doc.tags.length > 0 && (
          <div className="mb-3">
            <h6>Tags</h6>
            {doc.tags.map((tag) => (
              <span key={tag} className="badge bg-light text-dark border me-1">
                {tag}
              </span>
            ))}
          </div>
        )}
        <hr />
        <p className="small text-muted mb-0">
          Uploaded by {doc.uploadedBy?.name} • {doc.fileSizeKb} KB •{" "}
          {new Date(doc.createdAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default DocumentDetail;

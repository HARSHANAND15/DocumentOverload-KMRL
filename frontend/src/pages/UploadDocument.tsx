import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { uploadDocument } from "../services/document.service";

const UploadDocument = () => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file to upload");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const doc = await uploadDocument(file, title, tags);
      navigate(`/documents/${doc._id}`);
    } catch (err) {
      setError("Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: 560 }}>
      <h4 className="mb-4">Upload Document</h4>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Safety Inspection Report - Aluva Station" />
        </div>
        <div className="mb-3">
          <label className="form-label">Tags (comma separated)</label>
          <input className="form-control" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g. inspection, aluva, q3" />
        </div>
        <div className="mb-3">
          <label className="form-label">File (PDF, DOCX, XLSX, images)</label>
          <input
            type="file"
            className="form-control"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </div>
        <button className="btn btn-primary w-100" type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>
    </div>
  );
};

export default UploadDocument;

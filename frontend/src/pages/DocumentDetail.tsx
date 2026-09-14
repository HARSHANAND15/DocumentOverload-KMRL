import { useNavigate } from "react-router-dom";
import PageLayout from "../components/PageLayout";

export default function DocumentDetail() {
  const navigate = useNavigate();

  return (
    <PageLayout>
      <div className="detail-page">
        <button
          className="back-button"
          onClick={() => navigate("/documents")}
        >
          ← Back to Documents
        </button>

        <div className="detail-header">
          <div>
            <span className="file-icon large">□</span>

            <div>
              <h1>Maintenance_Report_April_2026.pdf</h1>
              <p>Maintenance · Operations · Version 1.2</p>
            </div>
          </div>

          <button className="primary-button">
            ↓ Download
          </button>
        </div>

        <div className="detail-grid">
          <div className="panel">
            <h3>AI Summary</h3>

            <p className="summary">
              This maintenance report contains inspection and
              service information for metro infrastructure and
              equipment during April 2026.
            </p>

            <h3>AI Classification</h3>

            <div className="classification">
              <span>Maintenance</span>
              <strong>94% confidence</strong>
            </div>

            <h3>Extracted Information</h3>

            <div className="metadata-grid">
              <div>
                <small>Department</small>
                <strong>Operations</strong>
              </div>

              <div>
                <small>Uploaded By</small>
                <strong>S. Nair</strong>
              </div>

              <div>
                <small>Upload Date</small>
                <strong>10 Sep 2026</strong>
              </div>

              <div>
                <small>AI Status</small>
                <strong className="success-text">Completed</strong>
              </div>
            </div>
          </div>

          <div className="panel">
            <h3>Document Information</h3>

            <div className="info-list">
              <div>
                <span>File type</span>
                <strong>PDF</strong>
              </div>

              <div>
                <span>File size</span>
                <strong>2.4 MB</strong>
              </div>

              <div>
                <span>Version</span>
                <strong>v1.2</strong>
              </div>

              <div>
                <span>OCR</span>
                <strong>Completed</strong>
              </div>

              <div>
                <span>Indexed</span>
                <strong>Yes</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
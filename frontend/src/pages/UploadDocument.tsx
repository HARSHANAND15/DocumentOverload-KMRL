import { useRef, useState } from "react";
import PageLayout from "../components/PageLayout";

export default function UploadDocument() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleFile = (selected: File | undefined) => {
    if (selected) setFile(selected);
  };

  return (
    <PageLayout className="upload-page">
      <div className="upload-container">
        <h1>Upload Document</h1>

        <p>
          Upload a document to begin AI-powered processing and
          classification.
        </p>

        <div
          className="upload-box"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
        >
          <div className="upload-icon">↥</div>

          <h3>Drag & drop your document here</h3>

          <span>
            or <b>browse</b> from your computer
          </span>

          <div className="file-types">
            <span>PDF</span>
            <span>PNG</span>
            <span>JPG</span>
            <span>XLSX</span>
            <span>DOCX</span>
          </div>

          <small>Maximum file size: 100 MB</small>

          <input
            ref={inputRef}
            type="file"
            hidden
            accept=".pdf,.png,.jpg,.jpeg,.xlsx,.docx"
            onChange={(e) =>
              handleFile(e.target.files?.[0])
            }
          />
        </div>

        {file && (
          <div className="selected-file">
            <strong>Selected document</strong>
            <span>{file.name}</span>

            <button className="primary-button">
              Start AI Processing
            </button>
          </div>
        )}

        <div className="demo-upload">
          — or try a demo upload —

          <button
            onClick={() =>
              setFile(
                new File(
                  ["Demo maintenance report"],
                  "Maintenance_Report_April_2026.pdf",
                  { type: "application/pdf" }
                )
              )
            }
          >
            Simulate: Maintenance_Report_April_2026.pdf
          </button>
        </div>
      </div>
    </PageLayout>
  );
}
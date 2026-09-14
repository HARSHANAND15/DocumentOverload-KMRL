import { useState } from "react";
import PageLayout from "../components/PageLayout";

const examples = [
  "documents related to equipment maintenance",
  "safety inspection reports 2026",
  "vendor contracts procurement",
  "OCR processing failures",
];

export default function SmartSearch() {
  const [query, setQuery] = useState("");

  return (
    <PageLayout>
      <div className="search-page">
        <h1>Smart Search</h1>

        <p className="subtitle">
          Semantic search powered by AI — find documents by
          meaning, not just keywords.
        </p>

        <div className="big-search">
          <span>⌕</span>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents, topics, tags, or keywords..."
          />

          <button>Search</button>
        </div>

        <div className="category-pills">
          {[
            "All Categories",
            "Maintenance",
            "Safety",
            "Engineering",
            "Operations",
            "Vendor Contract",
          ].map((item, index) => (
            <button className={index === 0 ? "selected" : ""} key={item}>
              {item}
            </button>
          ))}
        </div>

        <div className="try-search-title">
          TRY THESE SEARCHES
        </div>

        <div className="example-searches">
          {examples.map((example) => (
            <button
              key={example}
              onClick={() => setQuery(example)}
            >
              <span>⌕</span>
              {example}
              <b>›</b>
            </button>
          ))}
        </div>

        <div className="semantic-info">
          <strong>ϟ &nbsp; Semantic search is enabled</strong>

          <p>
            Results are ranked by meaning and relevance, not just
            keyword matches. Documents with related concepts will
            appear even if your exact search term isn't present.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
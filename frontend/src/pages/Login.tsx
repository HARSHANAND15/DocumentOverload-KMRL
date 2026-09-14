import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "employee" ? "employee" : "admin";

  const [activeRole, setActiveRole] = useState<"admin" | "employee">(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password123");

  // Keep state in sync when URL changes or on role tab switch
  useEffect(() => {
    if (activeRole === "admin") {
      setEmail("rajesh.kumar@kmrl.co.in");
    } else {
      setEmail("priya.nair@kmrl.co.in");
    }
  }, [activeRole]);

  useEffect(() => {
    const urlRole = searchParams.get("role");
    if (urlRole === "employee" || urlRole === "admin") {
      setActiveRole(urlRole);
    }
  }, [searchParams]);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();

    const userData =
      activeRole === "admin"
        ? {
            id: "1",
            name: "Rajesh Kumar",
            email: email || "rajesh.kumar@kmrl.co.in",
            role: "admin",
            department: "Operations & Administration",
          }
        : {
            id: "2",
            name: "Priya Nair",
            email: email || "priya.nair@kmrl.co.in",
            role: "staff",
            department: "Safety & QA Operations",
          };

    localStorage.setItem("kmrl_user", JSON.stringify(userData));
    navigate("/dashboard");
  };

  return (
    <div
      className="app-shell"
      style={{
        minHeight: "100vh",
        display: "flex",
      }}
    >
      {/* Left branding */}
      <section
        style={{
          width: "30%",
          minWidth: 330,
          background: "linear-gradient(150deg,#173f78,#123563)",
          color: "white",
          padding: "48px 38px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 450,
            height: 450,
            border: "2px solid rgba(255,255,255,.08)",
            borderRadius: "50%",
            right: -250,
            bottom: -100,
          }}
        />

        <div className="d-flex align-items-center gap-3">
          <div className="kmrl-logo">▦</div>
          <div>
            <strong>KMRL</strong>
            <div style={{ fontSize: 10, color: "#aac0dd" }}>
              Kochi Metro Rail Limited
            </div>
          </div>
        </div>

        <div style={{ marginTop: 60 }}>
          <h1
            style={{
              fontSize: 27,
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            Document
            <br />
            Intelligence
            <br />
            Portal
          </h1>

          <p
            style={{
              marginTop: 18,
              fontSize: 12,
              lineHeight: 1.7,
              color: "#b9cbe3",
            }}
          >
            AI-powered document management for KMRL. Centralized storage,
            intelligent classification, and semantic search — purpose-built for
            infrastructure operations.
          </p>

          <div style={{ marginTop: 38 }}>
            {[
              "Role-based access control (Admin & Employee)",
              "AI-powered classification & summarization",
              "Semantic search across all documents",
            ].map((item) => (
              <div
                key={item}
                className="d-flex gap-3 align-items-center mb-4"
                style={{ fontSize: 11 }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 4,
                    background: "rgba(52,125,239,.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✦
                </div>
                {item}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 40 }}>
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#e2e8f0",
                padding: "8px 16px",
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              ← Back to Main Website
            </button>
          </div>
        </div>
      </section>

      {/* Right Login Section */}
      <section
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: 25,
          background: "#f8fafc",
        }}
      >
        <div
          className="kmrl-card"
          style={{
            width: 420,
            padding: 32,
            background: "#ffffff",
            borderRadius: 16,
            boxShadow: "0 10px 30px rgba(16,24,40,0.08)",
            border: "1px solid #e2e8f0",
          }}
        >
          {/* Top navigation back button for mobile / clarity */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{
                background: "none",
                border: "none",
                color: "#64748b",
                fontSize: 12,
                cursor: "pointer",
                padding: 0,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              ← Back to Home
            </button>

            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: 12,
                background: activeRole === "admin" ? "#e0e7ff" : "#ccfbf1",
                color: activeRole === "admin" ? "#4338ca" : "#0f766e",
              }}
            >
              {activeRole === "admin" ? "ADMINISTRATOR" : "STAFF / EMPLOYEE"}
            </span>
          </div>

          {/* Role switcher tabs */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              background: "#f1f5f9",
              padding: 4,
              borderRadius: 10,
              marginBottom: 24,
            }}
          >
            <button
              type="button"
              onClick={() => setActiveRole("admin")}
              style={{
                border: "none",
                padding: "9px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                background: activeRole === "admin" ? "#ffffff" : "transparent",
                color: activeRole === "admin" ? "#1e3a8a" : "#64748b",
                boxShadow:
                  activeRole === "admin"
                    ? "0 2px 6px rgba(0,0,0,0.08)"
                    : "none",
                transition: "all 0.15s ease",
              }}
            >
              🛡️ Admin Portal
            </button>
            <button
              type="button"
              onClick={() => setActiveRole("employee")}
              style={{
                border: "none",
                padding: "9px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                background: activeRole === "employee" ? "#ffffff" : "transparent",
                color: activeRole === "employee" ? "#0f766e" : "#64748b",
                boxShadow:
                  activeRole === "employee"
                    ? "0 2px 6px rgba(0,0,0,0.08)"
                    : "none",
                transition: "all 0.15s ease",
              }}
            >
              👤 Employee Portal
            </button>
          </div>

          <h2
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: "#0f172a",
              marginBottom: 4,
            }}
          >
            {activeRole === "admin" ? "Admin Sign In" : "Employee Sign In"}
          </h2>

          <p
            style={{
              color: "#64748b",
              fontSize: 12,
              marginBottom: 24,
            }}
          >
            {activeRole === "admin"
              ? "Access administrative console, user governance & logs."
              : "Access documents, semantic AI search & team records."}
          </p>

          <form onSubmit={handleSignIn}>
            <label
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#334155",
                display: "block",
                marginBottom: 6,
              }}
            >
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control mb-3"
              style={{
                fontSize: 12,
                height: 40,
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "0 12px",
                width: "100%",
              }}
              required
            />

            <div className="d-flex justify-content-between align-items-center mb-1">
              <label
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#334155",
                  margin: 0,
                }}
              >
                Password
              </label>

              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                style={{
                  color: "#2467d6",
                  fontSize: 11,
                  textDecoration: "none",
                }}
              >
                Forgot password?
              </a>
            </div>

            <div className="position-relative" style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control"
                style={{
                  fontSize: 12,
                  height: 40,
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "0 40px 0 12px",
                  width: "100%",
                }}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: "#64748b",
                  fontSize: 14,
                }}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "👁️" : "🙈"}
              </button>
            </div>

            <div className="form-check mt-3 mb-4" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                className="form-check-input"
                type="checkbox"
                id="remember"
                defaultChecked
              />
              <label
                className="form-check-label"
                htmlFor="remember"
                style={{ fontSize: 11, color: "#64748b", cursor: "pointer", margin: 0 }}
              >
                Keep me signed in for 30 days
              </label>
            </div>

            <button
              type="submit"
              className="btn-kmrl w-100"
              style={{
                height: 42,
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                background:
                  activeRole === "admin"
                    ? "linear-gradient(135deg, #173f78 0%, #0f2b54 100%)"
                    : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
                color: "white",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.2s",
              }}
            >
              Sign In as {activeRole === "admin" ? "Administrator" : "Employee"} →
            </button>
          </form>

          <hr style={{ margin: "22px 0 16px", borderColor: "#f1f5f9" }} />

          <div
            style={{
              fontSize: 10.5,
              color: "#64748b",
              lineHeight: 1.5,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span>🔒</span>
            <span>
              Secured with TLS 1.3 encryption. KMRL intranet authorization active.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
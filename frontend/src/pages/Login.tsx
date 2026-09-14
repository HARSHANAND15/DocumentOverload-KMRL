import { useState } from "react";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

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
          background:
            "linear-gradient(150deg,#173f78,#123563)",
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

          <div className="kmrl-logo">
            ▦
          </div>

          <div>
            <strong>KMRL</strong>
            <div
              style={{
                fontSize: 10,
                color: "#aac0dd",
              }}
            >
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
            AI-powered document management for KMRL.
            Centralized storage, intelligent classification,
            and semantic search — purpose-built for
            infrastructure operations.
          </p>

          <div style={{ marginTop: 38 }}>

            {[
              "Role-based access control",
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

        </div>
      </section>

      {/* Login */}

      <section
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: 25,
        }}
      >

        <div
          className="kmrl-card"
          style={{
            width: 390,
            padding: 28,
          }}
        >

          <h2
            style={{
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            Sign in to your account
          </h2>

          <p
            style={{
              color: "#667085",
              fontSize: 11,
              marginBottom: 28,
            }}
          >
            Use your KMRL organization credentials.
          </p>

          <label
            style={{
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            Email address
          </label>

          <input
            type="email"
            defaultValue="rajesh.kumar@kmrl.co.in"
            className="form-control mt-2 mb-3"
            style={{ fontSize: 11, height: 37 }}
          />

          <div className="d-flex justify-content-between">

            <label
              style={{
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              Password
            </label>

            <a
              href="#"
              style={{
                color: "#2467d6",
                fontSize: 10,
              }}
            >
              Forgot password?
            </a>

          </div>

          <div className="position-relative">

            <input
              type={showPassword ? "text" : "password"}
              defaultValue="password123"
              className="form-control mt-2"
              style={{
                fontSize: 11,
                height: 37,
                paddingRight: 40,
              }}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(!showPassword)
              }
              style={{
                position: "absolute",
                right: 10,
                top: 8,
                border: "none",
                background: "transparent",
              }}
            >
              {showPassword ? "◉" : "◌"}
            </button>

          </div>

          <div className="form-check mt-3 mb-3">

            <input
              className="form-check-input"
              type="checkbox"
              id="remember"
            />

            <label
              className="form-check-label"
              htmlFor="remember"
              style={{ fontSize: 10 }}
            >
              Keep me signed in for 30 days
            </label>

          </div>

          <button
            className="btn-kmrl w-100"
            style={{ height: 36 }}
          >
            Sign In
          </button>

          <hr />

          <div
            style={{
              fontSize: 9,
              color: "#667085",
              lineHeight: 1.5,
            }}
          >
            🔒 &nbsp; Secured with TLS 1.3 encryption.
            Access restricted to authorized KMRL personnel.
          </div>

        </div>

      </section>

    </div>
  );
};

export default Login;
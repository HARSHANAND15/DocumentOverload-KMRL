import { useState, FormEvent, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { adminRegister, employeeRegister } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";

const DEPARTMENTS = [
  "Maintenance",
  "Engineering",
  "Operations",
  "Signalling & Telecom",
  "Safety",
  "HR",
];

const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "admin" ? "admin" : "employee";

  const [role, setRole] = useState<"admin" | "employee">(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState(role === "admin" ? "Operations & Administration" : "Maintenance");
  const [employeeId, setEmployeeId] = useState("");
  const [designation, setDesignation] = useState("");
  const [adminSecret, setAdminSecret] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setError("");
    if (role === "admin") {
      setDepartment("Operations & Administration");
      if (!email || email === "priya.nair@kmrl.co.in") {
        setEmail("new.admin@admin.kmrl.co.in");
      }
    } else {
      setDepartment("Maintenance");
      if (!email || email === "new.admin@admin.kmrl.co.in") {
        setEmail("staff.member@kmrl.co.in");
      }
    }
  }, [role]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const lowerEmail = email.toLowerCase().trim();
    const isAdminEmail =
      lowerEmail.endsWith("@admin.kmrl.co.in") ||
      lowerEmail.includes(".admin@") ||
      lowerEmail.startsWith("admin.") ||
      lowerEmail === "admin@kmrl.co.in";

    // Validate email distinction
    if (role === "admin" && !isAdminEmail) {
      setError(
        "Admin registration requires an administrative email (e.g. name@admin.kmrl.co.in). Employee emails cannot be used for admin accounts."
      );
      return;
    }

    if (role === "employee" && isAdminEmail) {
      setError(
        "Admin email format detected. Administrator emails cannot be used for Employee accounts. Please use your standard staff email (e.g. name@kmrl.co.in)."
      );
      return;
    }

    setLoading(true);
    try {
      let user;
      if (role === "admin") {
        user = await adminRegister({
          name,
          email: lowerEmail,
          password,
          adminSecret,
          department,
          designation: designation || "System Administrator",
        });
      } else {
        user = await employeeRegister({
          name,
          email: lowerEmail,
          password,
          department,
          employeeId: employeeId || undefined,
          designation: designation || "Technical Staff",
        });
      }

      loginUser(user);
      navigate("/dashboard");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Registration failed. Please check your credentials.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="container d-flex justify-content-center align-items-center py-5"
      style={{ minHeight: "90vh" }}
    >
      <div
        className="card shadow p-4"
        style={{
          width: "100%",
          maxWidth: 520,
          borderRadius: 16,
          border: "1px solid #e2e8f0",
        }}
      >
        <div className="text-center mb-3">
          <h4 className="fw-bold mb-1" style={{ color: "#0f172a" }}>
            KMRL Account Registration
          </h4>
          <p className="text-muted small">
            Register an authorized Administrator or Staff account
          </p>
        </div>

        {/* Role toggle tabs */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 6,
            background: "#f1f5f9",
            padding: 4,
            borderRadius: 10,
            marginBottom: 20,
          }}
        >
          <button
            type="button"
            onClick={() => setRole("admin")}
            style={{
              border: "none",
              padding: "8px 12px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              background: role === "admin" ? "#ffffff" : "transparent",
              color: role === "admin" ? "#1e3a8a" : "#64748b",
              boxShadow: role === "admin" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
            }}
          >
            🛡️ Admin Account
          </button>
          <button
            type="button"
            onClick={() => setRole("employee")}
            style={{
              border: "none",
              padding: "8px 12px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              background: role === "employee" ? "#ffffff" : "transparent",
              color: role === "employee" ? "#0f766e" : "#64748b",
              boxShadow: role === "employee" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
            }}
          >
            👤 Employee / Staff
          </button>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Full Name *</label>
            <input
              className="form-control form-control-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rajesh Kumar"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">
              {role === "admin" ? "Admin Email Address *" : "Employee Email Address *"}
            </label>
            <input
              type="email"
              className="form-control form-control-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === "admin" ? "name@admin.kmrl.co.in" : "name@kmrl.co.in"}
              required
            />
            <div className="form-text" style={{ fontSize: 11 }}>
              {role === "admin"
                ? "Must end with @admin.kmrl.co.in or have admin identifier."
                : "Standard KMRL employee email (e.g. @kmrl.co.in). Cannot use admin handles."}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Password *</label>
            <input
              type="password"
              className="form-control form-control-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
            />
          </div>

          {role === "admin" ? (
            <>
              <div className="mb-3">
                <label className="form-label small fw-semibold">
                  Admin Authorization Key (Secret) *
                </label>
                <input
                  type="password"
                  className="form-control form-control-sm"
                  value={adminSecret}
                  onChange={(e) => setAdminSecret(e.target.value)}
                  placeholder="Enter the administrator authorization key"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Department</label>
                <input
                  className="form-control form-control-sm"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div className="mb-3">
                <label className="form-label small fw-semibold">
                  KMRL Operational Department *
                </label>
                <select
                  className="form-select form-select-sm"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Employee ID</label>
                  <input
                    className="form-control form-control-sm"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="e.g. KMRL-EMP-1042"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Designation</label>
                  <input
                    className="form-control form-control-sm"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Senior Technician"
                  />
                </div>
              </div>
            </>
          )}

          <button
            className="btn btn-primary w-100 mt-2"
            type="submit"
            disabled={loading}
            style={{
              background:
                role === "admin"
                  ? "linear-gradient(135deg, #173f78 0%, #0f2b54 100%)"
                  : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
              border: "none",
              fontWeight: 600,
            }}
          >
            {loading
              ? "Registering..."
              : `Create ${role === "admin" ? "Admin" : "Employee"} Account`}
          </button>
        </form>

        <p className="text-center mt-3 mb-0 small text-muted">
          Already registered?{" "}
          <Link to={`/login?role=${role}`} className="fw-semibold text-decoration-none">
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

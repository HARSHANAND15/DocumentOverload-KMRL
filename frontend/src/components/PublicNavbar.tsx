import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Network", href: "#network" },
  { label: "Technology", href: "#technology" },
  { label: "Contact", href: "#contact" },
];

interface PublicNavbarProps {
  onOpenStaffPortal?: () => void;
}

const PublicNavbar = ({ onOpenStaffPortal }: PublicNavbarProps) => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handlePortalClick = () => {
    navigate("/login");
  };

  return (
    <header className={`public-navbar${scrolled ? " scrolled" : ""}`}>
      <div className="public-navbar-inner">
        {/* Brand */}
        <div
          className="public-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <div className="public-logo">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="1" width="6" height="6" rx="1" fill="white" />
              <rect x="9" y="1" width="6" height="6" rx="1" fill="white" />
              <rect x="1" y="9" width="6" height="6" rx="1" fill="white" />
              <rect x="9" y="9" width="6" height="6" rx="1" fill="white" />
            </svg>
          </div>
          <div>
            <div className="public-brand-title">KMRL</div>
            <div className="public-brand-subtitle">KOCHI METRO RAIL</div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="public-nav-links">
          {navLinks.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        {/* Sign In Button (Direct to Login) */}
        <button
          type="button"
          className="staff-portal-btn"
          onClick={handlePortalClick}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0.85 }}
          >
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
          Sign In
        </button>
      </div>
    </header>
  );
};

export default PublicNavbar;

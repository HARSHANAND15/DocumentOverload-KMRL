import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar";
import PublicFooter from "../components/PublicFooter";
import StaffPortalModal from "../components/StaffPortalModal";
import "../styles/landing.css";

/* ── Count-up hook ── */
function useCountUp(target: number, duration = 2000, started = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);

  return count;
}

/* ── Animated Stats Bar ── */
const stats = [
  { target: 4218, suffix: "+", label: "Documents Managed",    duration: 2200 },
  { target: 92,   suffix: "%", label: "AI Processing Accuracy", duration: 1600 },
  { target: 8,    suffix: "",  label: "Departments Connected",  duration: 1200 },
  { target: 28,   suffix: "km",label: "Network Supported",      duration: 1400 },
];

function StatItem({ target, suffix, label, duration, started }: {
  target: number; suffix: string; label: string; duration: number; started: boolean;
}) {
  const count = useCountUp(target, duration, started);
  const display = target >= 1000
    ? count.toLocaleString("en-IN")
    : count.toString();
  return (
    <div>
      <strong>{display}{suffix}</strong>
      <span>{label}</span>
    </div>
  );
}

function AnimatedStatsBar() {
  const ref = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect(); } },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="stats-bar" ref={ref}>
      {stats.map((s) => (
        <StatItem key={s.label} {...s} started={started} />
      ))}
    </section>
  );
}

/* ── SVG Icon Components ── */
const IconAI = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/>
    <path d="M12 16a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2z"/>
    <path d="M4.93 4.93a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0L4.93 7.76a2 2 0 0 1 0-2.83z"/>
    <path d="M14.83 14.83a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-1.41-1.41a2 2 0 0 1 0-2.83z"/>
    <path d="M2 12a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2 2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/>
    <path d="M16 12a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>
  </svg>
);

const IconSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.35-4.35"/>
  </svg>
);

const IconShield = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const IconRefresh = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
  </svg>
);

const IconZap = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

const IconFile = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
);

const IconPhone = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const IconMail = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const IconMapPin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

/* ── Data ── */
const timeline = [
  { year: "2012", label: "12", title: "Foundation", text: "KMRL incorporated to design, build and operate Kochi Metro Rail." },
  { year: "2017", label: "17", title: "Phase 1 Launch", text: "Commercial operations commenced on the Aluva–Palarivattom corridor." },
  { year: "2020", label: "20", title: "Network Expansion", text: "Extended network to SN Junction, connecting 25 stations." },
  { year: "2026", label: "26", title: "Document Intelligence", text: "AI-powered document management platform deployed across all departments." },
];

const features = [
  {
    Icon: IconAI,
    title: "AI-Powered Intelligence",
    text: "Automated document classification, OCR extraction, and semantic summarization using state-of-the-art language models.",
    highlights: ["document classification", "semantic"],
  },
  {
    Icon: IconSearch,
    title: "Semantic Search",
    text: "Find any document by meaning, not keywords. Search across 4,000+ operational documents in milliseconds.",
    highlights: ["4,000+ operational documents", "milliseconds"],
  },
  {
    Icon: IconShield,
    title: "Role-Based Access",
    text: "Granular permissions ensure the right people access the right documents. Full audit trail for every interaction.",
    highlights: ["permissions", "interaction"],
  },
  {
    Icon: IconRefresh,
    title: "Version Control",
    text: "Track every revision with timestamped version history and one-click document restoration.",
    highlights: ["version history"],
  },
  {
    Icon: IconZap,
    title: "Instant Processing",
    text: "Six-stage AI pipeline processes new uploads in under 90 seconds — from raw file to fully classified, tagged, and searchable.",
    highlights: ["90 seconds"],
  },
  {
    Icon: IconFile,
    title: "Compliance Ready",
    text: "Built for regulatory document management. Meets government infrastructure data governance requirements.",
    highlights: ["document management", "data governance"],
  },
];

const divisions = [
  { emoji: "🏗", label: "Engineering & Infrastructure" },
  { emoji: "🛡", label: "Safety & Quality Assurance" },
  { emoji: "⚙", label: "Operations & Maintenance" },
  { emoji: "⚖", label: "Legal & Regulatory Compliance" },
  { emoji: "👥", label: "Human Resources" },
  { emoji: "📋", label: "Procurement & Vendor Management" },
  { emoji: "💲", label: "Finance & Accounts" },
  { emoji: "✅", label: "Civil & Infrastructure" },
];

/* ── Highlight helper ── */
function highlightText(text: string, highlights: string[]) {
  let result = text;
  const parts: (string | JSX.Element)[] = [];
  let remaining = text;
  let key = 0;

  for (const hl of highlights) {
    const idx = remaining.indexOf(hl);
    if (idx !== -1) {
      if (idx > 0) parts.push(remaining.slice(0, idx));
      parts.push(<span key={key++} className="feature-highlight">{hl}</span>);
      remaining = remaining.slice(idx + hl.length);
    }
  }
  if (remaining) parts.push(remaining);
  return parts.length > 0 ? parts : result;
}

const LandingPage = () => {
  const navigate = useNavigate();
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);

  return (
    <div className="landing-page">
      <PublicNavbar onOpenStaffPortal={() => setIsStaffModalOpen(true)} />

      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="hero-bg" />
        <div className="hero-inner">
          {/* Left */}
          <div className="hero-left">
            <span className="hero-badge">● KOCHI METRO RAIL LIMITED</span>
            <h1 className="hero-title">
              Moving Kochi.<br />
              <span>Intelligently.</span>
            </h1>
            <p className="hero-text">
              Kerala's first Metro Rail system, now powered by AI-driven
              document intelligence. Connecting 25 stations across 28 km of
              world-class infrastructure.
            </p>
            <div className="hero-buttons">
              <button
                type="button"
                className="btn-primary-dark"
                onClick={() => setIsStaffModalOpen(true)}
              >
                Access Staff Portal →
              </button>
              <a href="#about" className="btn-outline-dark">Learn More</a>
            </div>
          </div>

          {/* Right – Metro info card */}
          <div className="hero-right">
            <div className="hero-card">
              {/* Card image — Kochi Metro train */}
              <div
                className="hero-card-image"
                style={{
                  backgroundImage: [
                    "linear-gradient(180deg, rgba(5,20,50,0.18) 0%, rgba(5,20,50,0.04) 100%)",
                    "url('https://images.unsplash.com/photo-1474487548417-781cb71495f3?q=80&w=1400&auto=format&fit=crop')",
                  ].join(", "),
                  backgroundSize: "cover",
                  backgroundPosition: "center 60%",
                }}
              >
                <span className="docs-managed-badge">
                  <strong>4,218</strong>
                  <small>Docs Managed</small>
                </span>
              </div>
              <div className="hero-card-body">
                <div className="hero-card-top">
                  <span className="hero-card-line">KOCHI METRO</span>
                  <span className="hero-card-status">OPERATIONAL</span>
                </div>
                <h4>Aluva — Thrippunithura</h4>
                <p>25 Stations · 28 km · Daily Ridership 80,000+</p>
                <div className="hero-card-stats">
                  <div>
                    <small>On-Time Rate</small>
                    <strong>97.2%</strong>
                  </div>
                  <div>
                    <small>Fleet Size</small>
                    <strong className="stat-blue">24 Trains</strong>
                  </div>
                </div>
              </div>
              <div className="hero-line-chip">
                <span className="dot-blue" /> Blue Line · 28km
                <span className="dot-dot" />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator — bottom of full-screen hero */}
        <div className="scroll-indicator">↓ Scroll to explore</div>
      </section>


      {/* ── STATS BAR — animated count-up —── */}
      <AnimatedStatsBar />

      {/* ── ABOUT ── */}
      <section className="about-section" id="about">
        <div className="about-inner">
          <div className="about-left">
            <span className="section-eyebrow">ABOUT KMRL</span>
            <h2>Kerala's Premier<br />Urban Mobility System</h2>
            <p>
              Kochi Metro Rail Limited (KMRL) is a joint venture of the{" "}
              <a href="#" className="text-link">Government of Kerala</a> and the{" "}
              <a href="#" className="text-link">Government of India</a>, established to
              design, build, and operate the Kochi Metro Rail system. Since
              2017, KMRL has transformed urban commuting in Kerala's commercial
              capital.
            </p>
            <p>
              With 25 stations spanning 28 km of elevated and underground
              track, KMRL serves over 80,000 daily passengers{" "}
              <a href="#" className="text-link">while maintaining</a> one of India's highest on-time
              performance records at 97.2%.
            </p>
            <div className="pill-row">
              <span className="pill">Engineering Excellence</span>
              <span className="pill">Sustainability</span>
              <span className="pill">Accessibility</span>
              <span className="pill">Safety First</span>
            </div>
          </div>

          <div className="about-right">
            {timeline.map((item) => (
              <div className="timeline-item" key={item.year}>
                <div className="timeline-dot">{item.label}</div>
                <div>
                  <span className="timeline-year">{item.year}</span>
                  <h5>{item.title}</h5>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="features-section" id="services">
        <div className="features-inner">
          <span className="section-eyebrow center">DOCUMENT INTELLIGENCE PLATFORM</span>
          <h2 className="center">
            Solving Document Overload<br />with Artificial Intelligence
          </h2>
          <p className="features-subtext">
            KMRL manages thousands of engineering drawings,{" "}
            <span className="text-link-plain">maintenance records</span>,{" "}
            <span className="text-link-plain">safety reports</span>, and{" "}
            <span className="text-link-plain">regulatory documents</span>. Our AI platform makes
            every document instantly{" "}
            <span className="text-link-plain">findable</span> and{" "}
            <span className="text-link-plain">actionable</span>.
          </p>

          <div className="features-grid">
            {features.map((f) => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon"><f.Icon /></div>
                <h4>{f.title}</h4>
                <p>{highlightText(f.text, f.highlights)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="cta-banner">
        <span className="section-eyebrow light center">OPERATIONAL EXCELLENCE</span>
        <h2 className="center">
          Precision-engineered for<br />Kerala's future.
        </h2>
        <p className="cta-subtext">
          Every document. Every record. Every inspection. Managed with
          intelligence and purpose.
        </p>
        <div className="center">
          <button
            type="button"
            className="btn-white"
            onClick={() => setIsStaffModalOpen(true)}
          >
            Access the Portal →
          </button>
        </div>
      </section>

      {/* ── WHAT WE MANAGE ── */}
      <section className="divisions-section" id="network">
        <div className="divisions-inner">
          <span className="section-eyebrow center">CORE DIVISIONS</span>
          <h2 className="center">What We Manage</h2>
          <div className="divisions-grid">
            {divisions.map((d) => (
              <div className="division-card" key={d.label}>
                <div className="division-icon">{d.emoji}</div>
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="contact-section" id="contact">
        <span className="section-eyebrow center">GET IN TOUCH</span>
        <h2 className="center">Connect with KMRL</h2>
        <p className="contact-subtext">
          For passenger services, tender enquiries, or{" "}
          <span className="text-link-plain">partnership</span>{" "}
          opportunities, our team is ready to assist.
        </p>

        <div className="contact-cards">
          <div className="contact-card">
            <div className="contact-icon-box"><IconPhone /></div>
            <div>
              <small>Passenger Helpline</small>
              <strong>1800 599 0600</strong>
            </div>
          </div>
          <div className="contact-card">
            <div className="contact-icon-box"><IconMail /></div>
            <div>
              <small>Email</small>
              <strong>info@kmrl.co.in</strong>
            </div>
          </div>
          <div className="contact-card">
            <div className="contact-icon-box"><IconMapPin /></div>
            <div>
              <small>Head Office</small>
              <strong>KMRL Bhavan, Kochi, Kerala</strong>
            </div>
          </div>
        </div>

        <div className="center">
          <button
            type="button"
            className="btn-primary-dark btn-large"
            onClick={() => setIsStaffModalOpen(true)}
          >
            Access Staff Document Portal →
          </button>
        </div>
      </section>

      <PublicFooter onOpenStaffPortal={() => setIsStaffModalOpen(true)} />

      {/* Staff Portal Popup Modal (Admin & Employee) */}
      <StaffPortalModal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
      />
    </div>
  );
};

export default LandingPage;
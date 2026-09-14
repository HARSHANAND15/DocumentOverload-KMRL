interface PublicFooterProps {
  onOpenStaffPortal?: () => void;
}

const PublicFooter = ({ onOpenStaffPortal }: PublicFooterProps) => {
  return (
    <footer className="public-footer">
      <div className="footer-top">
        {/* Brand */}
        <div className="footer-brand-col">
          <div className="public-brand">
            <div className="public-logo">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1" fill="#00d2b4" />
                <rect x="9" y="1" width="6" height="6" rx="1" fill="#3b82f6" />
                <rect x="1" y="9" width="6" height="6" rx="1" fill="#3b82f6" />
                <rect x="9" y="9" width="6" height="6" rx="1" fill="#00d2b4" />
              </svg>
            </div>
            <div>
              <div className="public-brand-title">KMRL</div>
              <div className="public-brand-subtitle">KOCHI METRO RAIL</div>
            </div>
          </div>
          <p className="footer-desc">
            A 50:50 Joint Venture between the Government of India and the
            Government of Kerala, operating rapid transit for Greater Kochi.
          </p>
        </div>

        {/* Quick links */}
        <div className="footer-links-col">
          <h4>QUICK LINKS</h4>
          <a href="#about">About KMRL</a>
          <a href="#network">Network Map</a>
          <a href="#fares">Fares &amp; Tickets</a>
          <a href="#accessibility">Accessibility</a>
          <a href="#tenders">Tenders</a>
        </div>

        {/* Resources */}
        <div className="footer-links-col">
          <h4>RESOURCES</h4>
          <a
            href="/login"
            className="colored"
            onClick={(e) => {
              if (onOpenStaffPortal) {
                e.preventDefault();
                onOpenStaffPortal();
              }
            }}
          >
            Staff Portal
          </a>
          <a href="#reports">Annual Reports</a>
          <a href="#sustainability" className="colored">Sustainability</a>
          <a href="#press">Press Releases</a>
          <a href="#rti" className="colored">RTI</a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © 2026 Kochi Metro Rail Limited. All rights reserved. CIN:
          U60200KL2011SGC028418
        </span>
        <div className="footer-bottom-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Use</a>
          <a href="#accessibility2">Accessibility</a>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
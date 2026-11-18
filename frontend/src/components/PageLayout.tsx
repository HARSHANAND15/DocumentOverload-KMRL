import Navbar from "./Navbar";

interface Props {
  children: React.ReactNode;
  className?: string;
}

export default function PageLayout({ children, className = "" }: Props) {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-wrapper">
        <section className={`page-content ${className}`}>
          <div className="metro-watermark">
            <div className="metro-line line-one"></div>
            <div className="metro-line line-two"></div>
            <div className="metro-station station-one"></div>
            <div className="metro-station station-two"></div>
            <div className="metro-station station-three"></div>
            <div className="metro-train">
              <div className="train-window"></div>
              <div className="train-window"></div>
              <div className="train-window"></div>
            </div>
          </div>

          <div className="page-inner">{children}</div>
        </section>
      </main>
    </div>
  );
}
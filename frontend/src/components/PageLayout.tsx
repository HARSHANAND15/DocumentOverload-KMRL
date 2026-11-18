import Navbar from "./Navbar";

interface Props {
  children: React.ReactNode;
  className?: string;
  currentPage?: string;
}

export default function PageLayout({ children, className = "", currentPage = "All Documents" }: Props) {
  return (
    <div className="app-shell">
      <Navbar currentPage={currentPage} />

      <main className="main-wrapper">
        <section className={`page-content ${className}`}>
          <div className="page-container">{children}</div>
        </section>
      </main>
    </div>
  );
}
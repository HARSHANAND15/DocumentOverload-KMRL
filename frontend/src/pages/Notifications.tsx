import PageLayout from "../components/PageLayout";

const notifications = [
  {
    icon: "✓",
    title: "Maintenance_Report_April.pdf has finished AI processing.",
    text: "Document classified as Maintenance with 94% confidence.",
    time: "2 min ago",
    type: "success",
  },
  {
    icon: "△",
    title: "Vendor_Contract_Infra.pdf requires metadata review.",
    text: "Department field is missing. Please update before the document can be indexed.",
    time: "1 hour ago",
    type: "warning",
  },
  {
    icon: "⊗",
    title: "Safety_Report_Jun26.pdf failed OCR processing.",
    text: "The document may be a scanned image with low resolution. Please re-upload a higher quality version.",
    time: "2 hours ago",
    type: "danger",
  },
  {
    icon: "⚙",
    title: "System maintenance scheduled for 12 Sep 2026, 02:00 AM IST.",
    text: "Expected downtime: 30 minutes. Document uploads will be unavailable during this window.",
    time: "4 hours ago",
    type: "system",
  },
  {
    icon: "✓",
    title: "Operations_Circular_042.pdf processing complete.",
    text: "Document indexed and available for search.",
    time: "Yesterday",
    type: "success",
  },
  {
    icon: "△",
    title: "Engineering_Inspection_Viaduct_B.pdf marked as Critical priority.",
    text: "Document has been flagged by P. Menon for urgent review.",
    time: "Yesterday",
    type: "danger",
  },
  {
    icon: "♙",
    title: "New user account created: priya.nair@kmrl.co.in",
    text: "Role: Staff/User · Department: Safety & QA",
    time: "2 days ago",
    type: "system",
  },
];

export default function Notifications() {
  return (
    <PageLayout>
      <div className="notifications-page">
        <div className="notifications-header">
          <div>
            <h1>Notifications</h1>
            <p>3 unread notifications</p>
          </div>

          <button>Mark all as read</button>
        </div>

        <div className="notification-tabs">
          <span className="active">All <b>3</b></span>
          <span>Processing <b>1</b></span>
          <span>System</span>
          <span>Attention Required <b>2</b></span>
        </div>

        <div className="notification-list">
          {notifications.map((item) => (
            <div
              className={`notification-card ${item.type}`}
              key={item.title}
            >
              <div className="notification-icon">
                {item.icon}
              </div>

              <div className="notification-content">
                <strong>
                  <i>•</i> {item.title}
                </strong>

                <p>{item.text}</p>
              </div>

              <time>{item.time}</time>
            </div>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
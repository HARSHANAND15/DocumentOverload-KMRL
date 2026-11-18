import { useEffect, useMemo, useState } from "react";
import PageLayout from "../components/PageLayout";
import {
  getDocumentNotifications,
  KMRLNotification,
  listKMRLDocuments,
} from "../services/document.service";
import { useAuth } from "../context/AuthContext";

type NotificationFilter = "all" | "unread" | "processing" | "resolved";

const appearance = (notification: KMRLNotification) => {
  if (notification.type === "solution_approved") {
    return {
      icon: "✓",
      label: "Resolution approved",
      color: "#059669",
      background: "#ecfdf5",
      border: "#a7f3d0",
    };
  }
  if (notification.type === "new_upload") {
    return {
      icon: "↑",
      label: "New submission",
      color: "#2563eb",
      background: "#eff6ff",
      border: "#bfdbfe",
    };
  }
  return {
    icon: "◷",
    label: "Workflow update",
    color: "#d97706",
    background: "#fffbeb",
    border: "#fde68a",
  };
};

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<KMRLNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    setIsLoading(true);
    setError("");
    try {
      const documents = await listKMRLDocuments();
      const scopedEmail = user?.role === "admin" ? undefined : user?.email;
      setNotifications(getDocumentNotifications(documents, scopedEmail));
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Notifications could not be loaded. Please check the API connection and retry."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadNotifications();
  }, [user?.email, user?.role]);

  const unreadCount = notifications.filter((notification) => !readIds.has(notification.id)).length;
  const workflowCount = notifications.filter((notification) => notification.type === "status_change").length;
  const resolvedCount = notifications.filter((notification) => notification.type === "solution_approved").length;

  const visibleNotifications = useMemo(() => {
    if (activeFilter === "unread") {
      return notifications.filter((notification) => !readIds.has(notification.id));
    }
    if (activeFilter === "processing") {
      return notifications.filter((notification) => notification.type === "status_change");
    }
    if (activeFilter === "resolved") {
      return notifications.filter((notification) => notification.type === "solution_approved");
    }
    return notifications;
  }, [activeFilter, notifications, readIds]);

  const markAllRead = () => setReadIds(new Set(notifications.map((notification) => notification.id)));

  const filters: Array<{ key: NotificationFilter; label: string; count: number }> = [
    { key: "all", label: "All activity", count: notifications.length },
    { key: "unread", label: "Unread", count: unreadCount },
    { key: "processing", label: "Workflow", count: workflowCount },
    { key: "resolved", label: "Resolved", count: resolvedCount },
  ];

  return (
    <PageLayout currentPage="Notifications">
      <div
        style={{
          padding: "24px 28px",
          borderRadius: 16,
          color: "#fff",
          background: "linear-gradient(135deg, #0d2f4f 0%, #155e75 55%, #0f766e 100%)",
          boxShadow: "0 12px 28px rgba(13, 94, 117, .22)",
          position: "relative",
          overflow: "hidden",
          marginBottom: 22,
        }}
      >
        <div style={{ position: "absolute", right: -70, bottom: -100, width: 300, height: 300, borderRadius: "50%", background: "rgba(45,212,191,.15)" }} />
        <div style={{ position: "relative", zIndex: 1, display: "flex", gap: 18, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#ccfbf1", border: "1px solid rgba(153,246,228,.35)", padding: "4px 9px", borderRadius: 20, fontSize: 10, fontWeight: 800, letterSpacing: .45 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2dd4bf" }} />
              LIVE DOCUMENT ACTIVITY
            </div>
            <h1 style={{ margin: "11px 0 6px", fontSize: 25, letterSpacing: -.45, fontWeight: 800 }}>Notifications Center</h1>
            <p style={{ margin: 0, color: "#ccfbf1", fontSize: 12.5, maxWidth: 650, lineHeight: 1.55 }}>
              Stay informed about submissions, routing updates, departmental reviews and approved resolutions.
            </p>
          </div>
          <div style={{ display: "flex", gap: 9, alignItems: "center" }}>
            <button
              type="button"
              onClick={() => void loadNotifications()}
              disabled={isLoading}
              style={{
                border: "1px solid rgba(255,255,255,.3)",
                borderRadius: 8,
                background: "rgba(255,255,255,.12)",
                color: "#fff",
                padding: "9px 12px",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: isLoading ? "not-allowed" : "pointer",
              }}
            >
              {isLoading ? "Syncing..." : "↻ Refresh"}
            </button>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              style={{
                border: "none",
                borderRadius: 8,
                background: "#fff",
                color: "#0f766e",
                padding: "9px 12px",
                fontSize: 11.5,
                fontWeight: 800,
                cursor: unreadCount === 0 ? "not-allowed" : "pointer",
                opacity: unreadCount === 0 ? .65 : 1,
              }}
            >
              Mark all read
            </button>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {[
          { label: "UNREAD ALERTS", value: unreadCount, note: "Needs your attention", color: "#2563eb", icon: "✦" },
          { label: "WORKFLOW UPDATES", value: workflowCount, note: "Active document movement", color: "#d97706", icon: "◷" },
          { label: "RESOLUTIONS", value: resolvedCount, note: "Approved by administrators", color: "#059669", icon: "✓" },
        ].map((metric) => (
          <div className="col-md-4" key={metric.label}>
            <div className="kmrl-card stat-card" style={{ borderTop: `3px solid ${metric.color}` }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div>
                  <div className="stat-label">{metric.label}</div>
                  <div className="stat-number" style={{ color: "#0f172a" }}>{metric.value}</div>
                </div>
                <div className="stat-icon" style={{ color: metric.color, background: `${metric.color}14` }}>{metric.icon}</div>
              </div>
              <div className="stat-note" style={{ color: metric.color }}>● {metric.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="kmrl-card" style={{ padding: "8px", marginBottom: 16, display: "flex", gap: 5, overflowX: "auto" }}>
        {filters.map((filter) => {
          const selected = activeFilter === filter.key;
          return (
            <button
              key={filter.key}
              type="button"
              onClick={() => setActiveFilter(filter.key)}
              style={{
                border: "none",
                borderRadius: 8,
                padding: "8px 12px",
                background: selected ? "#0f766e" : "transparent",
                color: selected ? "#fff" : "#64748b",
                fontSize: 11.5,
                fontWeight: 700,
                whiteSpace: "nowrap",
                cursor: "pointer",
              }}
            >
              {filter.label}
              <span
                style={{
                  marginLeft: 7,
                  display: "inline-flex",
                  minWidth: 18,
                  height: 18,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 9.5,
                  background: selected ? "rgba(255,255,255,.2)" : "#f1f5f9",
                  color: selected ? "#fff" : "#64748b",
                }}
              >
                {filter.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="kmrl-card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "17px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <div style={{ color: "#0f172a", fontWeight: 800, fontSize: 14 }}>Document activity feed</div>
            <div style={{ color: "#64748b", fontSize: 11, marginTop: 3 }}>Notifications are generated from the live KMRL document workflow.</div>
          </div>
          <span style={{ color: "#0f766e", background: "#f0fdfa", border: "1px solid #99f6e4", borderRadius: 20, padding: "4px 8px", fontWeight: 800, fontSize: 9.5 }}>LIVE</span>
        </div>

        {error ? (
          <div style={{ padding: 28 }}>
            <div style={{ background: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca", borderRadius: 10, padding: "13px 15px", fontSize: 12.5 }}>{error}</div>
          </div>
        ) : isLoading ? (
          <div style={{ padding: "46px 24px", textAlign: "center", color: "#64748b" }}>
            <div className="spinner-border spinner-border-sm text-primary" role="status" />
            <div style={{ marginTop: 10, fontSize: 12.5, fontWeight: 600 }}>Synchronizing live document activity...</div>
          </div>
        ) : visibleNotifications.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center" }}>
            <div style={{ margin: "0 auto 12px", width: 48, height: 48, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdfa", color: "#0f766e", fontSize: 20 }}>✓</div>
            <div style={{ color: "#0f172a", fontWeight: 800, fontSize: 14 }}>You are all caught up</div>
            <div style={{ marginTop: 5, color: "#64748b", fontSize: 12 }}>No activity matches the selected filter.</div>
          </div>
        ) : (
          <div style={{ padding: "2px 20px" }}>
            {visibleNotifications.map((notification, index) => {
              const display = appearance(notification);
              const isRead = readIds.has(notification.id);
              return (
                <button
                  type="button"
                  key={notification.id}
                  onClick={() => setReadIds((current) => new Set([...current, notification.id]))}
                  style={{
                    display: "flex",
                    width: "100%",
                    alignItems: "center",
                    gap: 14,
                    padding: "17px 2px",
                    border: "none",
                    borderBottom: index < visibleNotifications.length - 1 ? "1px solid #f1f5f9" : "none",
                    background: "transparent",
                    cursor: "pointer",
                    textAlign: "left",
                    opacity: isRead ? .7 : 1,
                  }}
                >
                  <div style={{ width: 38, height: 38, flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 11, background: display.background, color: display.color, border: `1px solid ${display.border}`, fontWeight: 900, fontSize: 16 }}>
                    {display.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      {!isRead && <span style={{ width: 6, height: 6, borderRadius: "50%", background: display.color }} />}
                      <span style={{ color: "#0f172a", fontWeight: 800, fontSize: 12.5 }}>{notification.title}</span>
                      <span style={{ color: display.color, background: display.background, borderRadius: 12, padding: "2px 7px", fontSize: 9.5, fontWeight: 800 }}>{display.label}</span>
                    </div>
                    <div style={{ color: "#64748b", marginTop: 5, fontSize: 11.5, lineHeight: 1.45 }}>{notification.message}</div>
                    <div style={{ color: "#94a3b8", marginTop: 6, fontSize: 10.5 }}>{notification.department}</div>
                  </div>
                  <div style={{ color: "#94a3b8", flex: "0 0 auto", fontSize: 10.5, textAlign: "right", maxWidth: 135 }}>{notification.timestamp}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import * as signalR from "@microsoft/signalr";
import "../style/Notification.css";

function Notification({ notifications, setNotifications }) {
  const { id } = useParams();
  const connectionRef = useRef(null);

  const [readIds, setReadIds] = useState(new Set());
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Fetch history
  useEffect(() => {
    if (!id) return;
    fetch(`https://localhost:7181/api/notification/${id}`)
      .then(res => res.json())
      .then(data => setNotifications(data))
      .catch(err => console.error("Fetch error:", err));
  }, [id, setNotifications]);

  // SignalR live updates
  useEffect(() => {
    if (!id) return;
    if (!connectionRef.current) {
      connectionRef.current = new signalR.HubConnectionBuilder()
        .withUrl(`https://localhost:7181/notificationHub?customerId=${id}`, {
          transport: signalR.HttpTransportType.WebSockets,
          withCredentials: true
        })
        .withAutomaticReconnect()
        .build();

      connectionRef.current.on("ReceiveNotification", (message) => {
        const newNotif = {
          id: Date.now(),
          message,
          // ✅ Store UTC, same as backend
          timestamp: new Date().toISOString(),
          isRead: false
        };
        setNotifications(prev => [newNotif, ...prev]);
      });

      connectionRef.current.start().catch(err => console.error("SignalR error:", err));
    }
    return () => { if (connectionRef.current) connectionRef.current.stop(); };
  }, [id, setNotifications]);

  // Mark as read
  const handleMarkAsRead = (notifId) => {
    setReadIds(prev => new Set(prev).add(notifId));
    setNotifications(prev =>
      prev.map(n =>
        (n.id || n.timestamp) === notifId ? { ...n, isRead: true } : n
      )
    );
  };

  // Filtering
  const filteredList = notifications.filter(n => {
    const key = n.id || n.timestamp;
    const isRead = readIds.has(key) || n.isRead;
    if (filter === "unread") return !isRead;
    if (filter === "read") return isRead;
    return true;
  });

  // Pagination
  const totalPages = Math.ceil(filteredList.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedList = filteredList.slice(startIndex, startIndex + pageSize);

  return (
    <div className="notification-page">
      <h2 className="page-title">Notifications</h2>

      {/* Tabs */}
      <div className="tabs">
        {["all", "unread", "read"].map(tab => (
          <button
            key={tab}
            className={`tab-btn ${filter === tab ? "active" : ""}`}
            onClick={() => {
              setFilter(tab);
              setCurrentPage(1);
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="notification-list">
        {paginatedList.length === 0 ? (
          <div className="notif-row empty">No {filter} notifications</div>
        ) : (
          paginatedList.map((n) => {
            const key = n.id || n.timestamp;
            const isRead = readIds.has(key) || n.isRead;

            // ✅ Convert UTC → IST here
            const dateObj = new Date(n.timestamp);
            const timeStr = dateObj.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
              timeZone: "Asia/Kolkata"
            });
            const dateStr = dateObj.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              timeZone: "Asia/Kolkata"
            });

            return (
              <div
                key={key}
                className={`notif-row ${isRead ? "read" : "unread"}`}
                onClick={() => handleMarkAsRead(key)}
              >
                <div className="message">{n.message}</div>
                <div className="timestamp">{timeStr} • {dateStr}</div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
          >
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Notification;

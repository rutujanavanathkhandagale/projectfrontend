import React from "react";
import { Link } from "react-router-dom";
import { BsBellFill } from "react-icons/bs";
import { FiShield } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

const Header = ({ notifications = [] }) => {
  const { user } = useAuth();

  // Derive initials for the profile avatar
  const initials = user?.name
    ? user.name.split(" ").map(part => part[0]).join("").toUpperCase()
    : "?";

  // Proper unread count
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <>
      <style>{`
        .header-container {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background-color: #1a1a1a;
          height: 70px;
          display: flex;
          align-items: center;
          padding: 0 30px;
          z-index: 1000;
          justify-content: space-between;
        }

        .nav-section {
          display: flex;
          align-items: center;
        }

        .nav-link {
          color: #fff;
          font-weight: 500;
          font-size: 0.95rem;
          text-decoration: none;
          margin-right: 25px;
        }

        .header-bell-container {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #333333;
          padding: 10px;
          border-radius: 12px;
          cursor: pointer;
          text-decoration: none;
          transition: background 0.3s;
        }

        .header-bell-container:hover {
          background-color: #444444;
        }

        .bell-icon-gold {
          font-size: 1.4rem;
          color: #FFD700;
        }

        .header-notif-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          background-color: #ff4757;
          color: white;
          font-size: 10px;
          font-weight: 800;
          min-width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #1a1a1a;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }

        .header-divider {
          height: 24px;
          width: 1px;
          background-color: rgba(255, 255, 255, 0.2);
          margin: 0 20px;
        }

        .profile-group {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #fff;
        }

        .avatar-gradient {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: linear-gradient(135deg, #8e2de2 0%, #ff0080 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #fff;
        }

        .user-label {
          font-weight: 600;
          font-size: 0.95rem;
        }
      `}</style>

      <header className="header-container">
        <div className="nav-section">
          <FiShield className="d-md-none" style={{ color: "#ffb3d9", fontSize: "1.8rem", marginRight: "10px" }} />
          <span className="fw-bold text-white d-md-none">FraudShield</span>
        </div>

        <div className="nav-section">
          <nav className="d-none d-md-flex">
            <Link to="/about" className="nav-link">About</Link>
          </nav>

          {/* Bell with count */}
          <Link to={`/notification/${user?.id || 1}`} className="header-bell-container">
            <BsBellFill className="bell-icon-gold" />
            {unreadCount > 0 && (
              <span className="header-notif-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          <div className="header-divider"></div>

          <div className="profile-group">
            <div className="avatar-gradient">{initials}</div>
            <span className="user-label d-none d-sm-block">
              {user?.name || "Guest"}
            </span>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;

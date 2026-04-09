import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiEdit,
  FiBell,
  FiSettings,
  FiLogOut,
  FiMenu
} from 'react-icons/fi';
import { FaUserCircle } from "react-icons/fa";
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ collapsed, setCollapsed }) {
  const toggleSidebar = () => {
    if (setCollapsed) setCollapsed(!collapsed);
  };

  const { user, logout } = useAuth();

  // 👉 Use userId from localStorage since backend doesn’t return customerId at login
  const id = localStorage.getItem("customerId") || localStorage.getItem("userId");

  return (
    <div
      className="shadow sidebar"
      style={{
        width: collapsed ? "80px" : "260px",
        height: "calc(100vh - 70px)",
        background: "linear-gradient(180deg, #2e003e 0%, #35174f 50%, #38041e 100%)",
        color: "white",
        position: "fixed",
        top: "70px",
        left: 0,
        zIndex: 999,
        transition: "width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)",
        overflowY: "auto",
        overflowX: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* TOP SECTION */}
      <div>
        <div
          style={{
            padding: collapsed ? "20px 0" : "20px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
            transition: "all 0.4s ease"
          }}
        >
          <Link
            to={`/dashboard/${id}`}   // ✅ dynamic dashboard link
            className="text-white text-decoration-none d-flex align-items-center"
            style={{
              overflow: "hidden",
              whiteSpace: "nowrap",
              maxWidth: collapsed ? "0px" : "200px",
              opacity: collapsed ? 0 : 1,
              transition: "all 0.4s ease"
            }}
          >
            <span className="fs-4 fw-bold">FraudShield</span>
          </Link>

          <FiMenu
            onClick={toggleSidebar}
            style={{
              cursor: "pointer",
              fontSize: "24px",
              minWidth: "24px",
              color: "#ffb3d9",
              transition: "transform 0.3s ease"
            }}
          />
        </div>

        <hr className="border-light mx-3 mt-0 mb-3" style={{ opacity: 0.3 }} />

        <SidebarMenu collapsed={collapsed} id={id} />
      </div>

      {/* BOTTOM SECTION */}
      <div style={{ paddingBottom: "20px" }}>
        <hr className="border-light mx-3" style={{ opacity: 0.3 }} />
        <MenuItem icon={<FiSettings />} text="Settings" path="/settings" collapsed={collapsed} />

        {/* User Info */}
        <div
          className="text-light"
          style={{
            padding: collapsed ? "0px" : "10px 20px",
            opacity: collapsed ? 0 : 0.9,
            maxHeight: collapsed ? "0px" : "60px",
            overflow: "hidden",
            whiteSpace: "nowrap",
            transition: "all 0.4s ease"
          }}
        >
          <small>Logged in as:</small><br />
          <strong>{user?.name || "Guest"}</strong>
        </div>

        {/* Logout Button */}
        <div
          onClick={logout}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            padding: "12px 15px",
            margin: collapsed ? "5px auto" : "5px 15px",
            width: collapsed ? "50px" : "auto",
            borderRadius: "8px",
            cursor: "pointer",
            color: "#ffb3d9",
            fontWeight: "bold",
            transition: "all 0.3s ease",
            overflow: "hidden"
          }}
        >
          <span style={{ fontSize: "1.2rem", minWidth: "24px", display: "flex", justifyContent: "center" }}>
            <FiLogOut />
          </span>
          <span
            style={{
              whiteSpace: "nowrap",
              maxWidth: collapsed ? "0px" : "100px",
              opacity: collapsed ? 0 : 1,
              marginLeft: collapsed ? "0px" : "12px",
              transition: "all 0.4s ease"
            }}
          >
            Logout
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- MENU LIST ---------------- */
function SidebarMenu({ collapsed, id }) {
  return (
    <div>
      <MenuItem icon={<FiHome />} text="Dashboard" path={`/dashboard/${id}`} collapsed={collapsed} />
      <MenuItem icon={<FiEdit />} text="Fill Details" path="/fill-details" collapsed={collapsed} />
      <MenuItem icon={<FaUserCircle />} text="Profile" path={`/profile/${id}`} collapsed={collapsed} />
      <MenuItem icon={<FiBell />} text="Notification" path={`/notification/${id}`} collapsed={collapsed} />
    </div>
  );
}

/* ---------------- SINGLE MENU ITEM ---------------- */
function MenuItem({ icon, text, collapsed, path }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = location.pathname === path;

  return (
    <div
      onClick={() => navigate(path)}
      title={collapsed ? text : ""}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "flex-start",
        padding: "12px 15px",
        margin: collapsed ? "5px auto" : "5px 15px",
        width: collapsed ? "50px" : "auto",
        borderRadius: "8px",
        cursor: "pointer",
        color: "white",
        transition: "all 0.3s ease",
        background: isActive ? "rgba(255, 255, 255, 0.2)" : "transparent",
        borderLeft: isActive && !collapsed ? "4px solid #fff" : "4px solid transparent",
        overflow: "hidden"
      }}
    >
      <span style={{ fontSize: "1.2rem", minWidth: "24px", display: "flex", justifyContent: "center" }}>
        {icon}
      </span>
      <span
        style={{
          whiteSpace: "nowrap",
          maxWidth: collapsed ? "0px" : "200px",
          opacity: collapsed ? 0 : 1,
          marginLeft: collapsed ? "0px" : "12px",
          fontWeight: isActive ? "bold" : "normal",
          transition: "all 0.4s ease"
        }}
      >
        {text}
      </span>
    </div>
  );
}

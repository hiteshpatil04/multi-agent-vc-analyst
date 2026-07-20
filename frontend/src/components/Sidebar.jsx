import React from "react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "📊 Dashboard" },
  { to: "/decision-assistant", label: "🤖 AI Decision Assistant" },
  { to: "/upload", label: "📤 Upload Pitch Deck" },
  { to: "/profile", label: "👤 Profile" },
];

export default function Sidebar() {
  return (
    <div className="premium-sidebar">
      <div className="premium-sidebar-heading">Menu</div>
      <nav className="d-flex flex-column gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `premium-sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto text-center">
        <div style={{ fontSize: "0.75rem", color: "var(--text-light)", opacity: 0.5 }}>
          v1.0.0
        </div>
      </div>
    </div>
  );
}

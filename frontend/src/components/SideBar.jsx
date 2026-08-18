import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  ClipboardList,
  Clock,
  BookOpen,
  Briefcase,
  User,
  FileText,
  Users,
  Compass,
  Mail,
  MoreVertical,
  X,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [humanGuidanceOpen, setHumanGuidanceOpen] = useState(true);

  const userName = user?.name || localStorage.getItem("user_name") || "User";
  const userEmail = user?.email || localStorage.getItem("user_email") || "";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard, link: "/dashboard" },
    { label: "My Plan", icon: ClipboardList, link: "/myplan" },
    { label: "My Timeline", icon: Clock, link: "/timeline" },
    { label: "My Jobs", icon: Briefcase, link: "/jobs" },
    { label: "My Profile", icon: User, link: "/profile" },
    { label: "My Resume", icon: FileText, link: "/resume" },
    { label: "Career Guidance", icon: Compass, link: "/career-guidance" },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`
        fixed top-0 left-0 z-50 h-screen bg-white border-r border-gray-200
        transition-transform duration-300 ease-in-out w-64
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        flex flex-col
      `}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 40 40" className="w-8 h-8">
              <path
                d="M10 8 Q 15 8, 18 12 Q 21 16, 18 20 Q 15 24, 10 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M22 16 Q 25 16, 28 20 Q 31 24, 28 28 Q 25 32, 22 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-2xl font-semibold">Career.ai</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="space-y-1">
            {menuItems.map((item, idx) => (
              <MenuItem key={idx} {...item} />
            ))}
            
          </div>
        </nav>
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white text-lg font-semibold flex-shrink-0">
              {(userName[0] || "U").toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">
                {userName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {userEmail}
              </p>
            </div>
            <button onClick={handleLogout} className="p-1 hover:bg-gray-100 rounded transition-colors" title="Logout">
              <LogOut size={18} className="text-gray-600" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function MenuItem({ label, icon: Icon, active, small, link }) {
  const navigate = useNavigate();
  return (
    <button
      className={`
      flex items-center gap-3 w-full px-3 py-2 rounded-lg cursor-pointer transition-colors
      ${active ? "bg-gray-100 font-medium" : "hover:bg-gray-100"}
      ${small ? "text-sm" : ""}
    `}
      onClick={() => navigate(link)}
    >
      <Icon size={small ? 18 : 20} className="text-gray-600 flex-shrink-0" />
      <span className={`text-gray-700 ${active ? "font-medium" : ""}`}>
        {label}
      </span>
    </button>
  );
}

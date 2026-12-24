import { memo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Layers,
  ChevronDown,
  History,
  User,
  LogOut,
  Package,
} from "lucide-react";

// Keep static config outside the component so it isn't recreated on every render
const PROCESSING_LINKS = [
  {
    label: "Pending",
    path: "/user/processing/pending",
    dotColor: "bg-amber-400",
  },
  {
    label: "Delivered",
    path: "/user/processing/delivered",
    dotColor: "bg-emerald-500",
  },
  {
    label: "Received",
    path: "/user/processing/received",
    dotColor: "bg-indigo-500",
  },
];

const MAIN_LINKS = [
  { label: "History", path: "/user/history", icon: History },
  { label: "User Profile", path: "/user/profile", icon: User },
];

function Sidebar({ isCollapsed }) {
  const { pathname } = useLocation();
  const isProcessingActive = pathname.startsWith("/user/processing");
  const [isProcessingOpen, setIsProcessingOpen] = useState(true);

  const handleLogout = () => {
    console.log("Logging out...");
  };

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-56 lg:w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm">
          <Package className="h-5 w-5" />
        </div>
        {!isCollapsed && (
          <span className="truncate text-lg font-bold tracking-tight text-slate-900">
            Logi Track
          </span>
        )}
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {/* Collapsible "Processing" Group */}
        <div>
          <button
            type="button"
            onClick={() => setIsProcessingOpen((prev) => !prev)}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              isProcessingActive
                ? "bg-indigo-50 text-indigo-600"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span className="flex items-center gap-3">
              <Layers className="h-5 w-5 shrink-0" />
              {!isCollapsed && <span>Processing</span>}
            </span>
            {!isCollapsed && (
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isProcessingOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>

          {/* Sub-menu items */}
          {!isProcessingOpen && !isCollapsed && (
            <div className="mt-1.5 space-y-1 pl-4">
              {PROCESSING_LINKS.map(({ label, path, dotColor }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? dotColor : "bg-transparent"
                        }`}
                      />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* History & User Profile */}
        {MAIN_LINKS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!isCollapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Logout Button */}
      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default memo(Sidebar);

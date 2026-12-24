import { memo } from "react";
import { Bell, PanelLeft } from "lucide-react";

function TopNavbar({ onToggleSidebar }) {
  const notificationCount = 3;

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-4 md:px-6 lg:px-8">
      {/* Left: Tablet/Desktop Sidebar Toggle */}
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
      >
        <PanelLeft className="h-5 w-5" />
      </button>

      {/* Right: Notifications & User Info */}
      <div className="flex items-center gap-4 lg:gap-6">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100"
        >
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white ring-2 ring-white">
              {notificationCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-4 lg:pl-6">
          <img
            src="https://i.pravatar.cc/80?img=12"
            alt="User avatar"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-indigo-100"
          />
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold text-slate-900">John Doe</p>
            <p className="text-xs text-slate-500">User</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default memo(TopNavbar);

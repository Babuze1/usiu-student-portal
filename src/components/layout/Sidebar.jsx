import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { signOut } from "../../firebase/auth";
import { ROUTES } from "../../utils/routes";

const studentNav = [
  { label: "Dashboard", path: ROUTES.DASHBOARD, icon: "🏠" },
  { label: "Grades & GPA", path: ROUTES.GRADES, icon: "📊" },
  { label: "Fees", path: ROUTES.FEES, icon: "💳" },
  { label: "Timetable", path: ROUTES.TIMETABLE, icon: "📅" },
  { label: "Registration", path: ROUTES.REGISTRATION, icon: "📖" },
  { label: "AI Assistant", path: ROUTES.ASSISTANT, icon: "🤖" },
  { label: "Library", path: ROUTES.LIBRARY, icon: "🏛️" },
  { label: "Services", path: ROUTES.SERVICES, icon: "📋" },
];

const adminNav = [{ label: "Admin Panel", path: ROUTES.ADMIN, icon: "🛡️" }];

export default function Sidebar({ isOpen, onClose }) {
  const { profile } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate(ROUTES.LOGIN);
  }

  const navItems = [
    ...studentNav,
    ...(profile?.role === "admin" ? adminNav : []),
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-52 bg-white border-r border-gray-200 z-30
          flex flex-col transition-transform duration-200
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:z-auto
        `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-200">
          <div className="w-8 h-8 rounded-full bg-usiu-navy flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">U</span>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-900 leading-tight">
              USIU-Africa
            </p>
            <p className="text-xs text-gray-400">Student Portal</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          <p className="text-xs text-gray-400 font-medium px-2 mb-2 uppercase tracking-wider">
            Main
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm mb-0.5 transition
                ${
                  isActive
                    ? "bg-blue-50 text-usiu-navy font-medium border-l-2 border-usiu-navy"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`
              }>
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User profile + sign out */}
        <div className="px-3 py-3 border-t border-gray-200">
          <NavLink
            to={ROUTES.PROFILE}
            onClick={onClose}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-100 transition mb-1">
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-blue-700 text-xs font-medium">
                {profile?.displayName?.[0] ?? "S"}
              </span>
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-gray-900 truncate">
                {profile?.displayName ?? "Student"}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {profile?.programme ?? profile?.role}
              </p>
            </div>
          </NavLink>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition">
            <span className="text-base">🚪</span>
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

import { useEffect, useState } from "react";
import type { FC } from "react";
import type { NavItem, ItemContentProps } from "@/types/sidebar";
import { useProfile } from "@/context/ProfileContext";
import { useTheme } from "@/context/ThemeContext";
import { Link, NavLink, useLocation } from "react-router-dom";

const ItemContent: FC<ItemContentProps> = ({ item, isCollapsed }) => (
  <div className={`flex items-center ${isCollapsed ? "gap-0" : "gap-3"}`}>
    <i className={`${item.icon} text-lg transition-colors duration-200`}></i>
    <span
      className={`${isCollapsed ? "hidden" : "flex-1"} duration-200 transition-colors`}
    >
      {item.label}
    </span>
    {item.badge ? (
      <span
        className={`text-xs bg-global-redpink text-light-bg px-2 py-0.5 rounded-full shadow ${isCollapsed ? "hidden" : ""}`}
      >
        {item.badge}
      </span>
    ) : null}
  </div>
);

const Sidebar: FC = () => {
  const { avatarUrl } = useProfile();
  const { toggleTheme } = useTheme();
  const location = useLocation();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("sidebar-collapsed");
      return saved ? saved === "true" : false;
    } catch {
      return false;
    }
  });
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem("sidebar-collapsed", String(isCollapsed));
    } catch {
      // ignore storage failures (private mode / blocked storage)
    }
  }, [isCollapsed]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsOpenMobile(false);
  }, [location.pathname]);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (isOpenMobile) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isOpenMobile]);

  const navItems: NavItem[] = [
    {
      icon: "ri-dashboard-horizontal-fill",
      label: "Dashboard",
      to: "/work/dashboard",
    },
    {
      icon: "ri-git-repository-line",
      label: "Repository",
      to: "/work/repository",
    },
    { icon: "ri-global-line", label: "HTML/CSS/JS", to: "/work/website" },
    { icon: "ri-reactjs-line", label: "React", to: "/work/react" },
    {
      icon: "ri-tailwind-css-fill",
      label: "TailwindCSS",
      to: "/work/tailwindcss",
    },
    { icon: "ri-flutter-fill", label: "Flutter", to: "/work/flutter" },
    { icon: "ri-stack-fill", label: "Tech Stack", to: "/work/tech-stack" },
    { icon: "ri-tools-line", label: "Tooling", to: "/work/tooling" },
    {
      icon: "ri-line-chart-line",
      label: "Performance",
      to: "/work/performance",
    },
    { icon: "ri-book-line", label: "Docs", to: "/work/docs" },
    { icon: "ri-gallery-line", label: "Gallery", to: "/work/gallery" },
    { icon: "ri-inbox-2-fill", label: "Blog", to: "/work/blog" },
  ];

  const baseAsideClass = `glass-premium px-4 py-6 gap-2 overflow-hidden border-r border-l-0 border-light-border dark:border-dark-border transition-[width] duration-300 ease-out`;
  const widthClass = isCollapsed ? "w-20" : "w-64";

  // Shared nav list renderer
  const renderNavItems = (collapsed: boolean) => (
    <ul className="space-y-1">
      {navItems.map((item) => (
        <li key={item.label}>
          {item.to && item.to !== "#" ? (
            <NavLink
              to={item.to}
              end={item.to === "/dashboard"}
              data-testid={`sidebar-link-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              aria-label={item.label}
              className={({ isActive }) =>
                `group flex items-center ${collapsed ? "justify-center" : "px-3"} py-2.5 rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring font-medium text-[0.82rem] ${isActive ? `${collapsed ? " bg-matte-azure/12" : "bg-matte-azure/10"} text-matte-azure` : "text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 hover:translate-x-0.5"}`
              }
              title={collapsed ? item.label : undefined}
            >
              <ItemContent item={item} isCollapsed={collapsed} />
            </NavLink>
          ) : item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`sidebar-link-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              aria-label={item.label}
              className={`group flex items-center ${collapsed ? "justify-center" : "px-3"} py-2.5 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 hover:translate-x-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring font-medium text-[0.82rem]`}
              title={collapsed ? item.label : undefined}
            >
              <ItemContent item={item} isCollapsed={collapsed} />
            </a>
          ) : (
            <button
              data-testid={`sidebar-link-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              aria-label={item.label}
              className={`group w-full ${collapsed ? "justify-center" : "text-left px-3"} flex items-center py-2.5 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 hover:translate-x-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring font-medium text-[0.82rem]`}
              title={collapsed ? item.label : undefined}
              type="button"
            >
              <ItemContent item={item} isCollapsed={collapsed} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );

  // Shared settings section renderer
  const renderSettings = (collapsed: boolean) => (
    <div>
      {!collapsed && (
        <p className="px-3 text-[0.65rem] font-medium uppercase tracking-widest text-light-text-secondary dark:text-dark-text-secondary opacity-50 mb-2">
          settings
        </p>
      )}
      <div className="mt-auto">
        <div
          className={`mx-3 mb-3 ${collapsed ? "border-t border-light-border dark:border-dark-border" : ""}`}
        ></div>
        <ul className="space-y-1 mb-4">
          <li>
            <Link
              to="/"
              data-testid="sidebar-link-home"
              aria-label="Go to homepage"
              className={`w-full flex items-center gap-3 ${collapsed ? "justify-center" : "px-3"} py-2.5 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 hover:translate-x-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring font-medium text-[0.82rem]`}
            >
              <i className="ri-home-4-line text-lg"></i>
              {!collapsed && (
                <span className="flex-1 text-left">
                  Home
                </span>
              )}
            </Link>
          </li>
          <li>
            <button
              onClick={toggleTheme}
              data-testid="sidebar-link-theme"
              aria-label="Toggle color theme"
              className={`w-full flex items-center gap-3 ${collapsed ? "justify-center" : "px-3"} py-2.5 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text dark:hover:text-dark-text hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 hover:translate-x-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring font-medium text-[0.82rem]`}
              title={collapsed ? "Dark mode" : undefined}
            >
              <i className="ri-moon-line text-lg dark:hidden"></i>
              <i className="hidden ri-sun-line text-lg dark:block"></i>
              {!collapsed && <span className="flex-1 text-left">Themes</span>}
            </button>
          </li>
        </ul>
        <div
          className={`mx-3 p-2 rounded-2xl ${collapsed ? "bg-light-surface/30 dark:bg-dark-surface/30 border border-light-border dark:border-dark-border" : "backdrop-blur-md bg-light-surface/40 dark:bg-dark-surface/40 border border-light-border dark:border-dark-border p-3"}`}
        >
          <a href="https://github.com/tp-job">
            <div
              className={`${collapsed ? "flex justify-center" : "flex items-center gap-3"}`}
            >
              <div className="relative shrink-0">
                <img
                  src={avatarUrl}
                  alt="profile"
                  loading="lazy"
                  decoding="async"
                  className={`${collapsed ? "w-12 h-12" : "w-10 h-10"} object-cover rounded-full`}
                />
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-[0.82rem] font-medium text-light-text dark:text-dark-text truncate">
                    Nevinas_ka
                  </div>
                  <div className="text-[0.70rem] text-light-text-secondary dark:text-dark-text-secondary truncate">
                    tp-job
                  </div>
                </div>
              )}
            </div>
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ======================== */}
      {/* Desktop Sidebar */}
      {/* ======================== */}
      <div
        className={`hidden lg:flex lg:flex-col h-screen sticky top-0 ${baseAsideClass} ${widthClass}`}
      >
        {/* top */}
        <div className="flex items-center justify-between px-1 py-1 mb-2">
          <div className="flex items-center gap-2 px-2 py-2">
            <i className="ri-code-s-slash-line text-xl text-matte-azure"></i>
            {!isCollapsed && (
              <div>
                <p className="text-lg text-light-text dark:text-dark-text">Frontend Developer</p>
                <p className="text-sm opacity-70 font-zen text-light-text-secondary dark:text-dark-text-secondary">フロントエンド</p>
              </div>
            )}
          </div>
          <button
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand" : "Collapse"}
            onClick={() => setIsCollapsed((v) => !v)}
            className="text-sm opacity-70 p-2 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 transition-colors focus:outline-none"
          >
            <i
              className={`ri-arrow-right-wide-fill transition-transform ${isCollapsed ? "rotate-90" : ""}`}
            ></i>
          </button>
        </div>

        {!isCollapsed && (
          <p className="px-3 text-[0.65rem] font-medium uppercase tracking-widest text-light-text-secondary dark:text-dark-text-secondary opacity-50 mb-2">
            Main Menu
          </p>
        )}
        <div
          className="mt-3 flex-1 overflow-y-auto pr-2"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0, black 12px, black calc(100% - 12px), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0, black 12px, black calc(100% - 12px), transparent 100%)",
          }}
        >
          {renderNavItems(isCollapsed)}
        </div>
        {renderSettings(isCollapsed)}
      </div>

      {/* ======================== */}
      {/* Mobile Top Bar */}
      {/* ======================== */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between px-4 bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-xl border-b border-light-border dark:border-dark-border shadow-sm">
        <div className="flex items-center gap-2">
          <i className="ri-code-s-slash-line text-xl text-matte-azure"></i>
          <p className="text-[0.82rem] font-medium text-light-text dark:text-dark-text">Frontend Developer</p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpenMobile(true)}
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 transition-colors focus:outline-none"
          aria-label="Open menu"
        >
          <i className="ri-menu-2-line text-xl"></i>
        </button>
      </div>

      {/* ======================== */}
      {/* Mobile Sidebar Overlay */}
      {/* ======================== */}
      <div
        inert={!isOpenMobile}
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${isOpenMobile ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        {/* backdrop */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setIsOpenMobile(false)}
        ></div>

        {/* sidebar panel */}
        <div
          className={`absolute left-0 top-0 h-full w-72 glass-premium px-4 py-6 border-r border-l-0 border-light-border dark:border-dark-border shadow-xl flex flex-col min-h-0 transition-transform duration-300 ease-out ${isOpenMobile ? "translate-x-0" : "-translate-x-full"}`}
        >
          {/* header */}
          <div className="flex items-center justify-between px-1 py-1 mb-1">
            <div className="flex items-center gap-2 px-2 py-2">
              <i className="ri-code-s-slash-line text-xl text-matte-azure"></i>
              <div>
                <p className="text-lg text-light-text dark:text-dark-text">Frontend Developer</p>
                <p className="text-sm opacity-70 font-zen text-light-text-secondary dark:text-dark-text-secondary">フロントエンド</p>
              </div>
            </div>
            <button
              aria-label="Close sidebar"
              onClick={() => setIsOpenMobile(false)}
              className="p-2 rounded-xl text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-surface/50 dark:hover:bg-dark-surface/50 transition-colors focus:outline-none"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* menu */}
          <p className="px-3 text-[0.65rem] font-medium uppercase tracking-widest text-light-text-secondary dark:text-dark-text-secondary opacity-50 mb-2">
            Main Menu
          </p>
          <div className="mt-3 flex-1 overflow-y-auto pr-2 min-h-0">
            {renderNavItems(false)}
          </div>

          {/* settings */}
          {renderSettings(false)}
        </div>
      </div>
    </>
  );
};

export default Sidebar;

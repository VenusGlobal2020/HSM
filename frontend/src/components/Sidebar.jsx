import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    User,
    LogOut,
    Home,
    Users,
    FileText,
    MapPin,
    List,
    UserCheck,
    ScanFace,
    MessageCircle,
    X,
} from "lucide-react";
import BrandMark from "./ui/BrandMark";

const iconMap = {
    home: Home,
    users: Users,
    "all-users": Users,
    "hs-records": FileText,
    "all-hs-records": FileText,
    "nigrahni-list": List,
    "nigrahni-page": UserCheck,
    "hs-add": MapPin,
    "profile-page": User,
    "face-search": ScanFace,
    "notify-numbers": MessageCircle,
};

const masterLinks = [
    { title: "Home", key: "home", path: "/" },
    { title: "Users", key: "users", path: "/master/users" },
    { title: "All Users", key: "all-users", path: "/master/all-users/page" },
];
const masterAdminLinks = [
    { title: "Search HS (Face)", key: "face-search", path: "/face-search" },
    { title: "Home", key: "home", path: "/" },
    { title: "HS Records", key: "hs-records", path: "/hs/list-all" },
    { title: "Nigrahni List", key: "nigrahni-list", path: "/attendance/get-attendance" },
];
const superAdminLinks = [
    { title: "Search HS (Face)", key: "face-search", path: "/face-search" },
    { title: "Home", key: "home", path: "/" },
    { title: "Profile", key: "profile-page", path: "/user-info/profile-page" },
    { title: "Users", key: "users", path: "/super-admin/users" },
    { title: "HS Records", key: "hs-records", path: "/hs/hs-record-list" },
    { title: "All HS Records", key: "all-hs-records", path: "/hs/list-all" },
    { title: "Nigrahni Users", key: "nigrahni-page", path: "/nigrahni/users-page" },
    { title: "Nigrahni List", key: "nigrahni-list", path: "/attendance/get-attendance" },
];
const baseAdminLinks = [
    { title: "Search HS (Face)", key: "face-search", path: "/face-search" },
    { title: "Home", key: "home", path: "/" },
    { title: "Profile", key: "profile-page", path: "/user-info/profile-page" },
    { title: "Users", key: "users", path: "/base-admin/users" },
    { title: "Add HS", key: "hs-add", path: "/hs/hs-form-page" },
    { title: "HS Records", key: "hs-records", path: "/hs/hs-record-list" },
    { title: "All HS Records", key: "all-hs-records", path: "/hs/list-all" },
    { title: "Nigrahni Users", key: "nigrahni-page", path: "/nigrahni/users-page" },
    { title: "Notify Numbers", key: "notify-numbers", path: "/base-admin/notify-numbers" },
    { title: "Nigrahni List", key: "nigrahni-list", path: "/attendance/get-attendance" },
];
const adminLinks = [
    { title: "Search HS (Face)", key: "face-search", path: "/face-search" },
    { title: "Home", key: "home", path: "/" },
    { title: "Profile", key: "profile-page", path: "/user-info/profile-page" },
    { title: "HS Records", key: "hs-records", path: "/hs/hs-record-list" },
    { title: "All HS Records", key: "all-hs-records", path: "/hs/list-all" },
    { title: "Nigrahni Users", key: "nigrahni-page", path: "/nigrahni/users-page" },
    { title: "Nigrahni List", key: "nigrahni-list", path: "/attendance/get-attendance" },
];
const viewAdminLinks = [
    { title: "Search HS (Face)", key: "face-search", path: "/face-search" },
    { title: "Home", key: "home", path: "/" },
    { title: "HS Records", key: "hs-records", path: "/hs/hs-record-list" },
    { title: "Nigrahni List", key: "nigrahni-list", path: "/attendance/my-attendance" },
];

const linksByRole = {
    master: masterLinks,
    master_admin: masterAdminLinks,
    super_admin: superAdminLinks,
    base_admin: baseAdminLinks,
    admin: adminLinks,
    view_admin: viewAdminLinks,
};

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
    const { user, logout, userInfo } = useAuth();
    const links = linksByRole[user.role] || [];

    return (
        <>
            <aside
                className={`fixed top-0 left-0 z-50 flex h-screen w-64 flex-col bg-ink-950 transition-transform duration-300 ease-in-out ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-64"
                } lg:translate-x-0`}
            >
                {/* Brand */}
                <div className="flex items-center justify-between gap-2 px-4 py-4">
                    <div className="flex items-center gap-2.5">
                        <BrandMark size="sm" />
                        <div className="leading-tight">
                            <p className="font-display text-sm font-semibold text-white">HSM</p>
                            <p className="text-[11px] text-ink-400">History Sheeter Mgmt.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1 text-ink-400 hover:bg-ink-800 hover:text-white lg:hidden"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* User */}
                <div className="mx-3 mb-3 flex items-center gap-3 rounded-xl bg-ink-900 px-3 py-2.5">
                    <div className="relative shrink-0">
                        {userInfo?.img_url ? (
                            <img
                                alt="user avatar"
                                src={userInfo.img_url}
                                className="h-9 w-9 rounded-full object-cover ring-2 ring-ink-700"
                            />
                        ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-800 text-ink-300">
                                <User size={16} />
                            </div>
                        )}
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink-900 bg-success-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{user.username}</p>
                        <p className="truncate text-[11px] capitalize text-ink-400">{user.role.replace("_", " ")}</p>
                    </div>
                </div>

                {/* Nav */}
                <nav className="scrollbar-thin flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
                    {links.map((menu) => {
                        const Icon = iconMap[menu.key] || FileText;
                        const isFaceSearch = menu.path === "/face-search";
                        return (
                            <NavLink
                                key={menu.key}
                                to={menu.path}
                                onClick={() => setSidebarOpen(false)}
                                end
                                className={({ isActive }) =>
                                    `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                        isActive
                                            ? "bg-accent-500 text-white shadow-sm"
                                            : isFaceSearch
                                            ? "text-accent-300 hover:bg-ink-800"
                                            : "text-ink-300 hover:bg-ink-800 hover:text-white"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon size={17} className={isFaceSearch && !isActive ? "face-scan-icon" : ""} />
                                        <span className="flex-1">{menu.title}</span>
                                        {isActive && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="border-t border-ink-800 p-3">
                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-danger-600/30 bg-danger-500/10 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-danger-600 hover:text-white"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </aside>

            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </>
    );
}

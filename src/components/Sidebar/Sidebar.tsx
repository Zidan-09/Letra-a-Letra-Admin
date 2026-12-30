import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    ArrowRightLeft,
    Gamepad,
    Shield,
    Palette,
    Gift,
    ChartColumn,
    ScrollText,
    History,
    Tickets
} from "lucide-react";

import styles from "./Sidebar.module.css";
import { usePermissions } from "../../hooks/profile/usePermissions";
import type { PermissionKey } from "../../contexts/profile/ProfileContext";

/**
 * Navigation items mapped to the permission keys delivered by the backend
 * (`/admin/me`). An item is shown when the admin holds that key with the
 * `VIEW` action — or, more precisely, when they hold the key at all, since
 * some modules are reachable via CREATE/EDIT-only grants. Dashboard has no
 * permission key and is always shown (landing page, no module data).
 */
const items: Array<{
    label: string;
    to: string;
    icon: typeof LayoutDashboard;
    permissionKey: PermissionKey | null;
}> = [
    {
        label: "Dashboard",
        to: "/admin",
        icon: LayoutDashboard,
        permissionKey: null
    },
    {
        label: "Usuários",
        to: "/admin/users",
        icon: Users,
        permissionKey: "USER"
    },
    {
        label: "Transações",
        to: "/admin/transactions",
        icon: ArrowRightLeft,
        permissionKey: "TRANSACTIONS"
    },
    {
        label: "Games",
        to: "/admin/games",
        icon: Gamepad,
        permissionKey: "GAME"
    },
    {
        label: "Administradores",
        to: "/admin/admins",
        icon: Shield,
        permissionKey: "ADMIN"
    },
    {
        label: "Itens",
        to: "/admin/items",
        icon: Palette,
        permissionKey: "ITEMS"
    },
    {
        label: "Ofertas",
        to: "/admin/offers",
        icon: Gift,
        permissionKey: "OFFERS"
    },
    {
        label: "Níveis",
        to: "/admin/levels",
        icon: ChartColumn,
        permissionKey: "LEVELS"
    },
    {
        label: "Logs",
        to: "/admin/logs",
        icon: ScrollText,
        permissionKey: "LOGS"
    },
    {
        label: "Auditoria",
        to: "/admin/audit",
        icon: History,
        permissionKey: "AUDIT"
    },
    {
        label: "Tickets",
        to: "/admin/tickets",
        icon: Tickets,
        permissionKey: "TICKET"
    }
];

export function Sidebar() {
    const { has } = usePermissions();

    // Recomputed on every render from ProfileContext, so the menu updates
    // immediately when the session/permissions change.
    const visibleItems = items.filter(
        (item) => item.permissionKey === null || has(item.permissionKey)
    );

    return (
        <aside className={styles.container}>
            <div className={styles.logo}>
                <img src="/logo2.png" alt="Letra a Letra" />
                <span>Painel Administrativo</span>
            </div>

            <nav className={styles.navigation}>
                {visibleItems.map(({ label, to, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === "/admin"}
                        className={({ isActive }) =>
                            `${styles.item} ${isActive ? styles.active : ""}`
                        }
                    >
                        <Icon size={20} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

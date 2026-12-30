import { useProfile } from "./useProfile";
import type { PermissionKey, PermissionAction } from "../../contexts/profile/ProfileContext";

/**
 * Centralised read access to the permissions delivered by the backend
 * (`GET /admin/me`, stored in ProfileContext at login). This is a view
 * concern only: it hides navigation the admin cannot use, it is NOT an
 * authorization mechanism — the backend remains the source of truth.
 *
 * - `has(key)` — the module is granted at all (any action).
 * - `can(key, action)` — a specific action is granted.
 * - Dashboard (`/admin`) has no permission key of its own, so it is
 *   always visible (it is the landing page and exposes no module data).
 */
export function usePermissions() {
    const { permissions } = useProfile();

    const list = permissions ?? [];

    function has(key: PermissionKey): boolean {
        return list.some((permission) => permission.key === key);
    }

    function can(key: PermissionKey, action: PermissionAction): boolean {
        return list.find((permission) => permission.key === key)?.actions.includes(action) ?? false;
    }

    return { permissions: list, has, can };
}

import { createContext } from "react";

export type PermissionKey =
"USER" |
"LOGS" |
"ADMIN" |
"ITEMS" |
"GAME" |
"LEVELS" |
"OFFERS" |
"TRANSACTIONS" |
"AUDIT" |
"TICKET";

/** Backwards-compatible aliases used across the panel. */
export type Key = PermissionKey;

export type PermissionAction =
"VIEW" |
"CREATE" |
"EDIT" |
"DELETE" |
"TOGGLE";

export type Action = PermissionAction;

export type Permission = {
    key: PermissionKey;
    actions: PermissionAction[];
}

export type Profile = {
    id: string;
    username: string;
    email: string;
    permissions: Permission[];
}

export type ProfileContextData = {
    id: string;
    username: string;
    email: string;
    permissions: Permission[];
    set: (profile: Profile) => void;
    reset: () => void;
}

export const ProfileContext = createContext<ProfileContextData | null>(null);
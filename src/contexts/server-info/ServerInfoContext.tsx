import { createContext } from "react";

/**
 * Payload of `GET /admin/info`. Received once per session (see
 * `ServerInfoProvider`); every field is optional because an older API
 * build may omit some of them.
 */
export type ServerInfo = {
    name?: string | null;
    version?: string | null;
    environment?: string | null;
    framework?: {
        name?: string | null;
        version?: string | null;
    } | null;
    javaVersion?: string | null;
    database?: {
        engine?: string | null;
        version?: string | null;
    } | null;
    startedAt?: number | null;
    uptimeSeconds?: number | null;
    operatingSystem?: string | null;
};

export type ServerInfoContextData = {
    serverInfo?: ServerInfo;
};

export const ServerInfoContext = createContext<ServerInfoContextData | null>(null);

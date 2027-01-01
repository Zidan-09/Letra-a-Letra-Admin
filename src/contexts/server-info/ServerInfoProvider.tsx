import { useEffect, useRef, useState, type ReactNode } from "react";
import { ServerInfoContext, type ServerInfo } from "./ServerInfoContext";
import { DashboardRequests } from "../../pages/dashboard/lib/Dashboard";
import { useAuth } from "../../hooks/auth/useAuth";

interface Props {
    children: ReactNode;
}

/**
 * Fetches `GET /admin/info` exactly once per session, when the first
 * authenticated screen mounts, and shares the payload with the whole
 * protected area: the dashboard badge and the server-info panel in the
 * header both read `serverInfo` from here. The info is static for the
 * session, so there is no polling or refetching — the only exception is
 * a remount after logout/login (new token), which resets the loaded
 * state and loads the new session's payload.
 */
type LoadedInfo = {
    token: string;
    info: ServerInfo;
};

export function ServerInfoProvider({ children }: Props) {
    const [loaded, setLoaded] = useState<LoadedInfo>();
    const { token } = useAuth();

    // The payload belongs to the session that loaded it: after logout it
    // stays hidden (no token) and is discarded on the next login.
    const serverInfo = token && loaded?.token === token ? loaded.info : undefined;

    // Guards the single fetch per session. Lives in a ref because StrictMode
    // double-invokes effects in development: without it, the effect would
    // fire `/admin/info` twice on mount.
    const requestedForToken = useRef<string | null>(null);

    useEffect(() => {
        if (!token) {
            requestedForToken.current = null;
            return;
        }

        if (requestedForToken.current === token) return;
        requestedForToken.current = token;

        let cancelled = false;
        const sessionToken = token;

        (async () => {
            try {
                const info = await DashboardRequests.getInfo();
                if (!cancelled) setLoaded({ token: sessionToken, info });
            } catch {
                // Display-only data: keep the last known value (if any) and
                // let consumers render their fallbacks. A failed info call
                // must never break the panel (login, WS, dashboard).
                if (!cancelled) requestedForToken.current = null;
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [token]);

    return (
        <ServerInfoContext.Provider value={{ serverInfo }}>
            {children}
        </ServerInfoContext.Provider>
    );
}

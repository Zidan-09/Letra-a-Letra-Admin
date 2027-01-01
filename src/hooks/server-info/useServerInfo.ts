import { useContext } from "react";
import { ServerInfoContext } from "../../contexts/server-info/ServerInfoContext";

export function useServerInfo() {
    const context = useContext(ServerInfoContext);

    if (!context)
        throw new Error(
            "useServerInfo deve ser usado dentro de ServerInfoProvider."
        );

    return context;
}

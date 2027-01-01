import { apiFetch } from "../../../lib/http";
import type { ServerInfo } from "../../../contexts/server-info/ServerInfoContext";

export class DashboardRequests {

    static async getInfo() {
        return apiFetch<ServerInfo>("/admin/info", {
            method: "GET"
        });
    }

}

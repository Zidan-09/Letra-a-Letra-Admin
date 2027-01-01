import { apiFetch } from "../../../lib/http";

export class DashboardRequests {

    static async getInfo() {
        return apiFetch<unknown>("/admin/info", {
            method: "GET"
        });
    }

}

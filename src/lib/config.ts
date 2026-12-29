const API_URL = "https://api.letraaletradev.qzz.io";
const WS_URL = "wss://api.letraaletradev.qzz.io/ws/admin";

type HttpResponse<T> = {
    success: boolean;
    code: string;
    message: string;
    data: T;
}

type SuccessResponse<T> = {
    success: true;
    data: T;
}

type SuccessResponseVoid = {
    success: true;
    data: Record<string, never>;
}

type ErrorResponse = {
    success: false;
    code: string;
    message: string;
}

function isSuccess<T>(payload: unknown): payload is SuccessResponse<T> {
    return typeof payload === "object" && payload !== null && (payload as { success?: unknown }).success === true && "data" in payload;
}

export { API_URL, WS_URL, type HttpResponse, type SuccessResponse, type SuccessResponseVoid, type ErrorResponse, isSuccess }
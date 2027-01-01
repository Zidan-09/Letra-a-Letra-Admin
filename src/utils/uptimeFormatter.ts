/**
 * Formats a duration in seconds as days/hours/minutes/seconds, omitting
 * zero units — except seconds, always shown. e.g. `1d 2h 3m 4s`, `76s`.
 * Falls back when absent/invalid (mirrors `formatDateTimeBR` in `date.ts`).
 */
export function formatUptime(seconds: number | null | undefined, fallback = "—"): string {
    if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds < 0) {
        return fallback;
    }

    let remaining = Math.floor(seconds);
    const days = Math.floor(remaining / 86400);
    remaining %= 86400;
    const hours = Math.floor(remaining / 3600);
    remaining %= 3600;
    const minutes = Math.floor(remaining / 60);
    remaining %= 60;

    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    parts.push(`${remaining}s`);

    return parts.join(" ");
}

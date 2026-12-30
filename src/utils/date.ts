/**
 * Parsing/formatting helpers for date-time values returned by the API.
 *
 * The OpenAPI contract declares `format: date-time` (ISO-8601 strings), but
 * Java backends without a proper JavaTime serializer can emit a
 * `LocalDateTime` as a numeric array (`[2026,7,29,14,30,0]`, optionally with
 * nanoseconds as 7th element), and SQL-backed endpoints may use a
 * space separator (`2026-07-29 14:30:00`) and/or >3 fractional digits.
 * `new Date(...)` yields `Invalid Date` for arrays and over-long fractions
 * in some engines, which is what surfaced in the UI.
 *
 * Semantics are preserved: values without an offset are wall-clock local
 * times (constructed as local components, never shifted), values with an
 * offset/Z are instants and are displayed in the viewer's local timezone
 * via `toLocale*` — the same behaviour the rest of the panel already uses.
 */

export type ApiDateTimeValue = string | number | number[] | null | undefined;

const ISO_LIKE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?$/;

function fromComponents(parts: number[]): Date | null {
    const [year, month, day, hour = 0, minute = 0, second = 0, nanoseconds = 0] = parts;
    if ([year, month, day, hour, minute, second].some((v) => typeof v !== "number" || Number.isNaN(v))) {
        return null;
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;

    const millis = Math.trunc((nanoseconds ?? 0) / 1_000_000);
    const date = new Date(year, month - 1, day, hour, minute, second, millis);

    // Guard against silent rollover (e.g. month 13 rolling into next year).
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day ||
        date.getHours() !== hour ||
        date.getMinutes() !== minute ||
        date.getSeconds() !== second
    ) {
        return null;
    }

    return date;
}

export function parseApiDateTime(value: ApiDateTimeValue): Date | null {
    if (value === null || value === undefined || value === "") return null;

    // Java LocalDateTime array form: [year, month, day, hour, minute[, second[, nanos]]]
    if (Array.isArray(value)) {
        return value.length >= 3 ? fromComponents(value) : null;
    }

    // Epoch seconds (< 1e11-ish magnitudes are seconds) or milliseconds.
    if (typeof value === "number") {
        if (!Number.isFinite(value)) return null;
        const millis = Math.abs(value) < 1e11 ? value * 1000 : value;
        const date = new Date(millis);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    if (typeof value !== "string") return null;

    const trimmed = value.trim();
    if (!trimmed) return null;

    const match = trimmed.match(ISO_LIKE);
    if (match) {
        const [, y, mo, d, h, mi, s, fraction, offset] = match;

        if (!offset) {
            // No offset: wall-clock local time, fraction truncated to millis.
            const nanos = fraction ? Number(fraction.padEnd(9, "0").slice(0, 9)) : 0;
            return fromComponents([
                Number(y), Number(mo), Number(d), Number(h), Number(mi), Number(s ?? 0), nanos,
            ]);
        }

        const normalizedOffset = offset === "Z" ? "Z" : offset.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
        const millisPart = fraction ? `.${fraction.slice(0, 3).padEnd(3, "0")}` : "";
        const date = new Date(
            `${y}-${mo}-${d}T${h}:${mi}:${s ?? "00"}${millisPart}${normalizedOffset}`
        );
        return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** Formats as `dd/mm/yyyy - hh:mm:ss` (pt-BR), or `fallback` when absent/invalid. */
export function formatDateTimeBR(value: ApiDateTimeValue, fallback = "—"): string {
    const date = parseApiDateTime(value);
    if (!date) return fallback;

    return (
        date.toLocaleDateString("pt-BR") +
        " - " +
        date.toLocaleTimeString("pt-BR")
    );
}

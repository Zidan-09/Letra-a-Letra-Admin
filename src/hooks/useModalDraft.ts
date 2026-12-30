import { useCallback, useEffect, useRef } from "react";

/**
 * Preserves a modal form's draft in memory while the modal is closed.
 *
 * All popups in this panel stay mounted (they only return `null` when
 * closed), so component state already survives an accidental close
 * (overlay click / Esc / ×). What destroyed the draft was the explicit
 * reset-on-close in each component. This hook centralises the *policy*:
 *
 * - `reset()` — call only after a successful submit (or an explicit
 *   "start over" action). Delegates to the component's own reset logic.
 * - `snapshotFor(id)` / `save(value)` / `clear()` — for edit forms keyed
 *   by record: reopening the same record restores its draft; opening a
 *   different record never inherits another record's values.
 *
 * No localStorage/sessionStorage is used: drafts may hold e-mails,
 * permission matrices or reward references, so they live only for the
 * current page session, in a ref that dies with the page.
 */

type DraftOptions = {
    /** Restores the component's initial field values. */
    onReset?: () => void;
};

export function useModalDraft<T = unknown>(options: DraftOptions = {}) {
    const onResetRef = useRef(options.onReset);

    // Keep the latest callback without reading/writing refs during render.
    useEffect(() => {
        onResetRef.current = options.onReset;
    }, [options.onReset]);

    const draftsRef = useRef<Map<string, T>>(new Map());
    const editKeyRef = useRef<string | null>(null);

    /** Clears the visible fields via the component reset and drops any keyed draft. */
    const reset = useCallback(() => {
        onResetRef.current?.();
        if (editKeyRef.current) {
            draftsRef.current.delete(editKeyRef.current);
            editKeyRef.current = null;
        }
    }, []);

    /**
     * For edit forms: call when opening for `id`. Returns the draft saved
     * for that record earlier in this session, or `null` when this record
     * has no saved draft (caller should initialise from the record).
     * Also remembers `id` as the current edit target for `save`/`clear`.
     */
    const snapshotFor = useCallback((id: string | null | undefined): T | null => {
        editKeyRef.current = id ?? null;
        if (!id) return null;
        return draftsRef.current.get(id) ?? null;
    }, []);

    /** Persists the current values for the record passed to `snapshotFor`. */
    const save = useCallback((value: T) => {
        const key = editKeyRef.current;
        if (key) draftsRef.current.set(key, value);
    }, []);

    /** Drops the saved draft (e.g. after a successful submit). */
    const clear = useCallback((id?: string | null) => {
        const key = id ?? editKeyRef.current;
        if (!key) return;
        draftsRef.current.delete(key);
        if (key === editKeyRef.current) editKeyRef.current = null;
    }, []);

    /** Forgets the current edit target without touching stored drafts. */
    const untrack = useCallback(() => {
        editKeyRef.current = null;
    }, []);

    // Safety net: never carry a draft reference past unmount.
    useEffect(() => {
        const drafts = draftsRef.current;
        return () => drafts.clear();
    }, []);

    return { reset, snapshotFor, save, clear, untrack };
}

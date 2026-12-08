"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared poller for the backend `/api/status` endpoint, so every component
 * on the page reads one status instead of starting its own polling loop.
 */
type Status = "connecting" | "ready";

let status: Status = "connecting";
let started = false;
const listeners = new Set<() => void>();

function set(next: Status) {
    status = next;
    listeners.forEach((l) => l());
}

async function poll() {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/status`);
        const data = await res.json();
        if (data.isReady) return set("ready");
    } catch {
        // backend not reachable yet, retry below
    }
    setTimeout(poll, 7000);
}

function subscribe(cb: () => void) {
    listeners.add(cb);
    if (!started) {
        started = true;
        poll();
    }
    return () => listeners.delete(cb);
}

export function useApiStatus() {
    return useSyncExternalStore(
        subscribe,
        () => status,
        () => "connecting" as Status
    );
}

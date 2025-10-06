// frontend/api.ts
// Small wrapper to fetch projects and persist a boolean flag.
// Behavior:
//  - In production (when installed in YouTrack) you should replace the
//    "server" calls (placeholder endpoints below) with the proper YouTrack
//    Apps SDK / REST API calls required by your environment.
//  - In development (local), this file falls back to localStorage so you can test UI.

export type Project = {
  id: string;
  name: string;
};

type ServerProject = {
  id?: string;
  shortName?: string;
  name?: string;
};

const LOCAL_KEY = "yt-test-app:flags"; // JSON map: { [projectId|__global]: boolean }

/**
 * Try to fetch projects from YouTrack server. If it fails (CORS, not installed),
 * returns a small mock list so UI can render in local dev.
 */
export async function getProjects(): Promise<Project[]> {
  try {
    // NOTE: this endpoint is a typical YouTrack REST endpoint path.
    // Depending on your YouTrack version or deployment you may need a different path or auth.
    const res = await fetch("/api/admin/projects?fields=id,name", { credentials: "include" });
    if (!res.ok) throw new Error("Server returned " + res.status);
    const data = await res.json();
    // Map response to our Project type (adjust mapping if your server returns different shape)
    return Array.isArray(data)
      ? data.map((p: ServerProject) => ({ 
          id: p.id ?? p.shortName ?? String(p.name), 
          name: p.name ?? p.shortName ?? "Unknown Project"
        }))
      : [];
  } catch {
    // fallback for local development
    return [
      { id: "PRJ", name: "Demo Project PRJ" },
      { id: "ABC", name: "Demo Project ABC" }
    ];
  }
}

/**
 * Read the persisted flag.
 * - If running inside YouTrack, replace the placeholder fetch with the actual
 *   persistence API (App SDK, REST endpoint, etc).
 * - Otherwise, use localStorage for development.
 */
export async function getFlag(projectId?: string): Promise<boolean> {
  const key = projectId ?? "__global";

  // Try server-side storage (placeholder endpoint). If it fails, use localStorage.
  try {
    // Placeholder: this endpoint will not exist in local dev.
    // Replace with the real server call when you integrate with YouTrack.
    const resp = await fetch(`/api/plugins/youtrack-test-app/flags/${encodeURIComponent(key)}`, {
      credentials: "include"
    });
    if (resp.ok) {
      const json = await resp.json();
      // Expecting { value: boolean } or similar
      if (json && typeof json.value === "boolean") return json.value;
    }
  } catch {
    // ignore and fallback
  }

  // localStorage fallback
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return false;
    const map: Record<string, boolean> = JSON.parse(raw);
    return Boolean(map[key]);
  } catch {
    return false;
  }
}

/**
 * Persist the boolean flag.
 * - Performs an optimistic localStorage update so UI is responsive in dev.
 * - Attempts to call a server endpoint afterwards (placeholder).
 * - Replace the server fetch with appropriate YouTrack App storage API when installed.
 */
export async function setFlag(value: boolean, projectId?: string): Promise<void> {
  const key = projectId ?? "__global";

  // Update localStorage right away for responsiveness (dev)
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const map: Record<string, boolean> = raw ? JSON.parse(raw) : {};
    map[key] = !!value;
    localStorage.setItem(LOCAL_KEY, JSON.stringify(map));
  } catch {
    // ignore localStorage errors
  }

  // Attempt to persist to server (placeholder)
  try {
    await fetch(`/api/plugins/youtrack-test-app/flags/${encodeURIComponent(key)}`, {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ value })
    });
    // if server returns errors, we simply swallow them here and keep local storage as a fallback
  } catch {
    // network error or CORS — ok for local dev
  }
}
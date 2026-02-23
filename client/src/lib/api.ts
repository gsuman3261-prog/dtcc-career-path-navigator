import { queryClient } from "./queryClient";

const API_BASE = "/api";

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message || "Request failed");
  }
  return res.json();
}

export const api = {
  roles: {
    list: () => fetchJSON<any[]>("/roles"),
    get: (id: number) => fetchJSON<any>(`/roles/${id}`),
  },
  userSkills: {
    list: () => fetchJSON<any[]>("/user-skills"),
    upsert: (skillName: string, level: number) =>
      fetchJSON<any>("/user-skills", {
        method: "POST",
        body: JSON.stringify({ skillName, level }),
      }),
  },
  activities: {
    list: () => fetchJSON<any[]>("/activities"),
    create: (data: { name: string; type: string; skill: string; done?: boolean }) =>
      fetchJSON<any>("/activities", {
        method: "POST",
        body: JSON.stringify({ ...data, done: data.done ?? false }),
      }),
    toggle: (id: number) =>
      fetchJSON<any>(`/activities/${id}/toggle`, { method: "PATCH" }),
  },
};

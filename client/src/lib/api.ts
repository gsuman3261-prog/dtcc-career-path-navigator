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
  users: {
    list: () => fetchJSON<any[]>("/users"),
    get: (id: number) => fetchJSON<any>(`/users/${id}`),
  },
  roles: {
    list: () => fetchJSON<any[]>("/roles"),
    get: (id: number) => fetchJSON<any>(`/roles/${id}`),
  },
  userSkills: {
    list: (userId: number) => fetchJSON<any[]>(`/users/${userId}/skills`),
    upsert: (userId: number, skillName: string, level: number) =>
      fetchJSON<any>(`/users/${userId}/skills`, {
        method: "POST",
        body: JSON.stringify({ skillName, level }),
      }),
    delete: (userId: number, skillName: string) =>
      fetchJSON<any>(`/users/${userId}/skills/${encodeURIComponent(skillName)}`, {
        method: "DELETE",
      }),
  },
  roleHistory: {
    list: (userId: number) => fetchJSON<any[]>(`/users/${userId}/role-history`),
  },
  courses: {
    list: () => fetchJSON<any[]>("/courses"),
    bySkill: (skill: string) => fetchJSON<any[]>(`/courses/by-skill/${encodeURIComponent(skill)}`),
  },
  team: {
    isManager: (userId: number) => fetchJSON<{ isManager: boolean }>(`/users/${userId}/is-manager`),
    getMembers: (userId: number) => fetchJSON<any[]>(`/users/${userId}/team?_t=${Date.now()}`),
    getOpenRoles: (userId: number) => fetchJSON<any[]>(`/users/${userId}/open-roles`),
  },
  mentor: {
    chat: (userId: number, messages: { role: "user" | "assistant"; content: string }[], targetRoleId?: number) =>
      fetchJSON<{ reply: string }>("/mentor/chat", {
        method: "POST",
        body: JSON.stringify({ userId, messages, targetRoleId }),
      }),
  },
  activities: {
    list: (userId: number) => fetchJSON<any[]>(`/users/${userId}/activities`),
    create: (userId: number, data: { name: string; type: string; skill: string; done?: boolean }) =>
      fetchJSON<any>(`/users/${userId}/activities`, {
        method: "POST",
        body: JSON.stringify({ ...data, done: data.done ?? false }),
      }),
    toggle: (id: number) =>
      fetchJSON<any>(`/activities/${id}/toggle`, { method: "PATCH" }),
  },
};

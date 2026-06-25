"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<
    { _id: string; name: string; email: string; role: string; isActive: boolean }[]
  >([]);

  async function load() {
    const res = await fetch("/api/admin/users", { credentials: "include" });
    const data = await res.json();
    setUsers(data.users || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggleActive(id: string, isActive: boolean) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isActive: !isActive }),
    });
    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error || "Failed");
      return;
    }
    toast.success("Updated");
    void load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <ul className="mt-6 flex flex-col gap-2">
        {users.map((u) => (
          <li
            key={u._id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <span className="font-medium">{u.name}</span>{" "}
              <span className="text-slate-500">{u.email}</span>{" "}
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">
                {u.role}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void toggleActive(u._id, u.isActive)}
              className={
                u.isActive
                  ? "text-sm text-red-600 hover:underline"
                  : "text-sm text-green-600 hover:underline"
              }
            >
              {u.isActive ? "Deactivate" : "Activate"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

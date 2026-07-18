"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  adminBtnLink,
  adminListItem,
  PageHeader,
  StatusBadge,
} from "@/components/dashboard/DashboardUI";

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
    <div className="space-y-6">
      <PageHeader title="Users" description="Manage job seekers, recruiters, and account status." />

      <ul className="flex flex-col gap-2">
        {users.map((u) => (
          <li key={u._id} className={adminListItem}>
            <div className="min-w-0">
              <span className="font-semibold text-slate-900">{u.name}</span>{" "}
              <span className="text-slate-500">{u.email}</span>{" "}
              <span className="ml-1 inline-flex">
                <StatusBadge status={u.role.replace("_", " ")} />
              </span>
              {!u.isActive ? (
                <span className="ml-2 text-xs font-semibold text-red-600">Inactive</span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => void toggleActive(u._id, u.isActive)}
              className={
                u.isActive
                  ? `${adminBtnLink} !text-red-600 hover:!text-red-700`
                  : `${adminBtnLink} !text-emerald-600 hover:!text-emerald-700`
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

"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { appConfirm } from "@/components/ui/AppAlert";
import {
  adminBtnGhost,
  adminBtnLink,
  adminBtnPrimaryLg,
  adminInput,
  adminListItem,
  PageHeader,
} from "@/components/dashboard/DashboardUI";

type Category = {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  image: string;
  iconPublicId?: string;
  imagePublicId?: string;
  jobCount: number;
  isFeatured: boolean;
};

export default function AdminCategoriesPage() {
  const [list, setList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [iconUrl, setIconUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [iconPublicId, setIconPublicId] = useState("");
  const [imagePublicId, setImagePublicId] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/categories", { credentials: "include" });
    const data = await res.json();
    setList(data.categories || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setName("");
    setSlug("");
    setIsFeatured(false);
    setIconUrl("");
    setImageUrl("");
    setIconPublicId("");
    setImagePublicId("");
  }

  function openEdit(c: Category) {
    setEditing(c);
    setName(c.name);
    setSlug(c.slug);
    setIsFeatured(c.isFeatured);
    setIconUrl(c.icon || "");
    setImageUrl(c.image || "");
    setIconPublicId((c as { iconPublicId?: string }).iconPublicId || "");
    setImagePublicId((c as { imagePublicId?: string }).imagePublicId || "");
  }

  async function uploadAsset(file: File, assetType: "icon" | "image") {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("assetType", assetType);
    const res = await fetch("/api/admin/categories/upload", {
      method: "POST",
      body: fd,
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Upload failed");
      return null;
    }
    return data as { url: string; publicId: string };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = {
        name,
        slug: slug.trim() || undefined,
        icon: iconUrl,
        image: imageUrl,
        iconPublicId,
        imagePublicId,
        isFeatured,
      };
      if (editing) {
        const res = await fetch(`/api/categories/${editing._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Update failed");
          return;
        }
        toast.success("Category updated");
      } else {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Create failed");
          return;
        }
        toast.success("Category created");
      }
      openCreate();
      void load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    const confirmed = await appConfirm(
      "Delete category",
      "Delete this category?",
      { confirmText: "Delete", destructive: true }
    );
    if (!confirmed) return;
    const res = await fetch(`/api/categories/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error || "Delete failed");
      return;
    }
    toast.success("Deleted");
    if (editing?._id === id) openCreate();
    void load();
  }

  async function toggleFeatured(c: Category) {
    const res = await fetch(`/api/categories/${c._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isFeatured: !c.isFeatured }),
    });
    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error || "Failed");
      return;
    }
    void load();
  }

  if (loading) {
    return <p className="text-slate-500">Loading…</p>;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Categories"
        description="Manage homepage categories. Icons and banners use Cloudinary."
      />

      <div className="grid gap-10 lg:grid-cols-2">
        <form
          onSubmit={onSubmit}
          className="admin-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            {editing ? "Edit category" : "New category"}
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            <label className="text-sm text-slate-700">
              <span className="font-medium">Name *</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={adminInput}
              />
            </label>
            <label className="text-sm text-slate-700">
              <span className="font-medium">Slug (optional)</span>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto from name"
                className={adminInput}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured on homepage ordering
            </label>
            <div className="text-sm">
              <span className="font-medium">Icon (PNG/SVG)</span>
              <input
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-xs"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const up = await uploadAsset(f, "icon");
                  if (up) {
                    setIconUrl(up.url);
                    setIconPublicId(up.publicId);
                    toast.success("Icon uploaded");
                  }
                }}
              />
              {iconUrl && (
                <p className="mt-1 truncate text-xs text-slate-500">{iconUrl}</p>
              )}
            </div>
            <div className="text-sm">
              <span className="font-medium">Banner (hover image)</span>
              <input
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-xs"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const up = await uploadAsset(f, "image");
                  if (up) {
                    setImageUrl(up.url);
                    setImagePublicId(up.publicId);
                    toast.success("Banner uploaded");
                  }
                }}
              />
              {imageUrl && (
                <p className="mt-1 truncate text-xs text-slate-500">{imageUrl}</p>
              )}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="submit" disabled={saving} className={adminBtnPrimaryLg}>
              {saving ? "Saving…" : editing ? "Update" : "Create"}
            </button>
            {editing && (
              <button type="button" onClick={openCreate} className={adminBtnGhost}>
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <ul className="flex flex-col gap-2">
          {list.map((c) => (
            <li key={c._id} className={adminListItem}>
              <div>
                <span className="font-semibold text-slate-900">{c.name}</span>
                <span className="ml-2 text-slate-500">/{c.slug}</span>
                <span className="ml-2 text-xs font-semibold text-brand-light">
                  {c.jobCount} jobs (live)
                </span>
                {c.isFeatured && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 text-xs font-semibold text-amber-800">
                    Featured
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void toggleFeatured(c)}
                  className={adminBtnLink}
                >
                  Toggle featured
                </button>
                <button type="button" onClick={() => openEdit(c)} className={adminBtnLink}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void remove(c._id)}
                  className={`${adminBtnLink} !text-red-600`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

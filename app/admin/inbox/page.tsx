"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";

type InboxItem = {
  _id: string;
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  category?: string;
  description?: string;
  type?: string;
  companyName?: string;
  createdAt: string;
  status?: string;
};

export default function AdminInboxPage() {
  const [contacts, setContacts] = useState<InboxItem[]>([]);
  const [grievances, setGrievances] = useState<InboxItem[]>([]);
  const [leads, setLeads] = useState<InboxItem[]>([]);
  const [newsletterCount, setNewsletterCount] = useState(0);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/inbox", { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setContacts(data.contacts || []);
        setGrievances(data.grievances || []);
        setLeads(data.leads || []);
        setNewsletterCount(data.newsletterCount ?? 0);
      }
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Inbox</h1>
      <p className="mt-1 text-sm text-slate-500">
        Contact messages, grievances, leads, and newsletter subscribers.
      </p>

      <p className="mt-6 text-sm font-semibold text-brand">
        Newsletter subscribers: {newsletterCount}
      </p>

      <Section title="Contact messages" items={contacts} render={(c) => (
        <>
          <p className="font-semibold">{c.subject}</p>
          <p className="text-xs text-slate-500">{c.name} · {c.email}</p>
          <p className="mt-2 text-sm text-slate-600">{c.message}</p>
        </>
      )} />

      <Section title="Grievances" items={grievances} render={(g) => (
        <>
          <p className="font-semibold capitalize">{g.category?.replace(/_/g, " ")}</p>
          <p className="text-xs text-slate-500">{g.name} · {g.email}</p>
          <p className="mt-2 text-sm text-slate-600">{g.description}</p>
        </>
      )} />

      <Section title="Leads (apply / hire forms)" items={leads} render={(l) => (
        <>
          <p className="font-semibold capitalize">{l.type} lead</p>
          <p className="text-xs text-slate-500">
            {l.companyName || l.name || l.email || "—"}
          </p>
        </>
      )} />
    </div>
  );
}

function Section({
  title,
  items,
  render,
}: {
  title: string;
  items: InboxItem[];
  render: (item: InboxItem) => React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item._id}
            className="rounded-xl border border-slate-200 bg-white p-4 text-sm"
          >
            {render(item)}
            <p className="mt-2 text-xs text-slate-400">
              {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
            </p>
          </li>
        ))}
      </ul>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">None yet.</p>
      ) : null}
    </section>
  );
}

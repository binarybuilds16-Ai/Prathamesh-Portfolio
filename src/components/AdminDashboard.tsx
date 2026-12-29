"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import type { CmsCollectionKey, CmsStore, ContactEnquiry } from "@/types/portfolio";
import { StatusBadge } from "@/components/StatusBadge";

type TabKey =
  | "overview"
  | "profile"
  | "experiences"
  | "education"
  | "researchProjects"
  | "publications"
  | "certifications"
  | "skills"
  | "techProjects"
  | "activities"
  | "galleryItems"
  | "journalPosts"
  | "resumeVersions"
  | "enquiries"
  | "settings"
  | "backup";

const COLLECTION_TABS: Array<{ key: CmsCollectionKey; label: string }> = [
  { key: "experiences", label: "Experience" },
  { key: "education", label: "Education" },
  { key: "researchProjects", label: "Research" },
  { key: "publications", label: "Publications" },
  { key: "certifications", label: "Certifications" },
  { key: "skills", label: "Skills" },
  { key: "techProjects", label: "Projects" },
  { key: "activities", label: "Activities" },
  { key: "galleryItems", label: "Gallery" },
  { key: "journalPosts", label: "Journal" },
  { key: "resumeVersions", label: "Résumé CVs" },
];

function getItemTitle(item: Record<string, unknown>): string {
  return String(
    item.title ?? item.name ?? item.role ?? item.degree ?? item.id ?? "Untitled"
  );
}

function getItemSubtitle(item: Record<string, unknown>): string {
  return String(
    item.organization ??
      item.venue ??
      item.institution ??
      item.category ??
      item.variant ??
      ""
  );
}

export function AdminDashboard({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [store, setStore] = useState<CmsStore | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [editingItemJson, setEditingItemJson] = useState<string>("");
  const [editingCollection, setEditingCollection] =
    useState<CmsCollectionKey | null>(null);
  const [profileDraft, setProfileDraft] = useState("");
  const [settingsDraft, setSettingsDraft] = useState("");

  const notify = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setMessage("");
    } else {
      setMessage(msg);
      setErrorMsg("");
    }
    setTimeout(() => {
      setMessage("");
      setErrorMsg("");
    }, 4000);
  };

  const loadStore = useCallback(async () => {
    const res = await fetch("/api/admin/store", { cache: "no-store" });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!res.ok) {
      notify("Unable to load CMS data.", true);
      return;
    }
    const data = (await res.json()) as CmsStore;
    setStore(data);
    setProfileDraft(JSON.stringify(data.profile, null, 2));
    setSettingsDraft(JSON.stringify(data.siteSettings, null, 2));
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadStore();
    }
  }, [authenticated, loadStore]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setAuthError(data.error || "Sign-in failed.");
      return;
    }
    setPassword("");
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setStore(null);
  };

  const saveProfile = async () => {
    try {
      const parsed = JSON.parse(profileDraft);
      const res = await fetch("/api/admin/store", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: parsed }),
      });
      const data = (await res.json()) as CmsStore & { error?: string };
      if (!res.ok) return notify(data.error || "Failed to save profile.", true);
      setStore(data);
      notify("Profile saved and published.");
    } catch {
      notify("Invalid JSON format in profile editor.", true);
    }
  };

  const saveSettings = async () => {
    try {
      const parsed = JSON.parse(settingsDraft);
      const res = await fetch("/api/admin/store", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteSettings: parsed }),
      });
      const data = (await res.json()) as CmsStore & { error?: string };
      if (!res.ok) return notify(data.error || "Failed to save settings.", true);
      setStore(data);
      notify("Site settings updated.");
    } catch {
      notify("Invalid JSON format in settings editor.", true);
    }
  };

  const togglePublished = async (
    collection: CmsCollectionKey,
    item: Record<string, unknown>
  ) => {
    const res = await fetch(`/api/admin/collection/${collection}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, published: !item.published }),
    });
    if (!res.ok) return notify("Could not update status.", true);
    const data = (await res.json()) as CmsStore;
    setStore(data);
    notify(!item.published ? "Item published." : "Item moved to draft.");
  };

  const reorderItem = async (
    collection: CmsCollectionKey,
    items: Array<{ id: string }>,
    index: number,
    delta: -1 | 1
  ) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const ids = items.map((i) => i.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    const res = await fetch(`/api/admin/collection/${collection}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: ids }),
    });
    if (!res.ok) return notify("Could not reorder.", true);
    setStore((await res.json()) as CmsStore);
    notify("Sort order updated.");
  };

  const deleteItem = async (collection: CmsCollectionKey, id: string) => {
    if (!window.confirm("Delete this entry permanently?")) return;
    const res = await fetch(
      `/api/admin/collection/${collection}?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (!res.ok) return notify("Delete failed.", true);
    setStore((await res.json()) as CmsStore);
    notify("Entry deleted.");
  };

  const saveEditedItem = async () => {
    if (!editingCollection) return;
    try {
      const parsed = JSON.parse(editingItemJson) as Record<string, unknown>;
      const res = await fetch(`/api/admin/collection/${editingCollection}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as CmsStore & { error?: string };
      if (!res.ok) return notify(data.error || "Save failed.", true);
      setStore(data);
      setEditingCollection(null);
      setEditingItemJson("");
      notify("Changes saved.");
    } catch {
      notify("Invalid JSON syntax.", true);
    }
  };

  const updateEnquiryStatus = async (
    enquiryId: string,
    status: ContactEnquiry["status"]
  ) => {
    const res = await fetch("/api/admin/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enquiryId, status }),
    });
    if (!res.ok) return notify("Could not update enquiry.", true);
    setStore((await res.json()) as CmsStore);
    notify(`Enquiry marked as ${status}.`);
  };

  const deleteEnquiry = async (deleteEnquiryId: string) => {
    if (!window.confirm("Delete this enquiry?")) return;
    const res = await fetch("/api/admin/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deleteEnquiryId }),
    });
    if (!res.ok) return notify("Could not delete enquiry.", true);
    setStore((await res.json()) as CmsStore);
    notify("Enquiry deleted.");
  };

  const importBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as CmsStore & { error?: string };
      if (!res.ok) return notify(data.error || "Import failed.", true);
      setStore(data);
      setProfileDraft(JSON.stringify(data.profile, null, 2));
      setSettingsDraft(JSON.stringify(data.siteSettings, null, 2));
      notify("Backup imported successfully.");
    } catch {
      notify("Invalid backup JSON file.", true);
    }
  };

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="card-surface w-full space-y-5 rounded-3xl p-8"
        >
          <div className="flex items-center gap-2.5 text-[var(--accent)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Owner Access
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Sign in to manage portfolio content, research visibility, journal
              articles, enquiries, and backups.
            </p>
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Admin Passphrase
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
              placeholder="Enter passphrase"
            />
          </div>
          {authError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {authError}
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--accent)] py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            Sign in
          </button>
          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Set <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code>{" "}
            in environment variables for production, or connect Supabase Auth
            with MFA enabled (migration included in{" "}
            <code>supabase/migrations/0001_initial_schema.sql</code>).
          </p>
        </form>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-[var(--text-secondary)] sm:px-6">
        Loading CMS workspace...
      </div>
    );
  }

  const isCollectionTab = COLLECTION_TABS.some((t) => t.key === activeTab);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            Content Management System
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Portfolio Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>

      {message && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[var(--success)]/30 bg-[var(--success-soft)] px-4 py-2.5 text-xs font-medium text-[var(--success)]"
        >
          {message}
        </div>
      )}
      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {[
          { key: "overview" as TabKey, label: "Overview", icon: BarChart3 },
          { key: "profile" as TabKey, label: "Profile", icon: User },
          { key: "enquiries" as TabKey, label: `Enquiries (${store.enquiries.length})`, icon: Mail },
          { key: "settings" as TabKey, label: "Settings", icon: Settings },
          { key: "backup" as TabKey, label: "Backup", icon: Download },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setEditingCollection(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === tab.key
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {COLLECTION_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setEditingCollection(null);
            }}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              activeTab === tab.key
                ? "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30"
                : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card-surface rounded-2xl p-5">
                <p className="text-xs text-[var(--text-muted)]">Total Page Views</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                  {store.analytics.totalViews}
                </p>
              </div>
              <div className="card-surface rounded-2xl p-5">
                <p className="text-xs text-[var(--text-muted)]">Enquiries</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                  {store.enquiries.length}
                </p>
              </div>
              <div className="card-surface rounded-2xl p-5">
                <p className="text-xs text-[var(--text-muted)]">Publications &amp; IP</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                  {store.publications.length}
                </p>
              </div>
              <div className="card-surface rounded-2xl p-5">
                <p className="text-xs text-[var(--text-muted)]">Binary Builds Projects</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                  {store.techProjects.length}
                </p>
              </div>
            </div>

            <div className="card-surface rounded-3xl p-6">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Top Viewed Pages
              </h2>
              {Object.keys(store.analytics.byPath).length === 0 ? (
                <p className="mt-3 text-sm text-[var(--text-muted)]">
                  No visitor views recorded yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--border)] text-sm">
                  {Object.entries(store.analytics.byPath)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([path, count]) => (
                      <li
                        key={path}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {path}
                        </span>
                        <StatusBadge>{count} views</StatusBadge>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="card-surface space-y-4 rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Edit Profile &amp; Biography
              </h2>
              <button
                type="button"
                onClick={saveProfile}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Profile
              </button>
            </div>
            <textarea
              value={profileDraft}
              onChange={(e) => setProfileDraft(e.target.value)}
              rows={22}
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] p-4 font-mono text-xs text-[var(--text-primary)]"
            />
          </div>
        )}

        {activeTab === "settings" && (
          <div className="card-surface space-y-4 rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                SEO, Navigation &amp; Section Visibility Settings
              </h2>
              <button
                type="button"
                onClick={saveSettings}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Settings
              </button>
            </div>
            <textarea
              value={settingsDraft}
              onChange={(e) => setSettingsDraft(e.target.value)}
              rows={20}
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] p-4 font-mono text-xs text-[var(--text-primary)]"
            />
          </div>
        )}

        {activeTab === "backup" && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="card-surface rounded-3xl p-6">
              <Download className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                Export Full Backup
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Download a complete JSON snapshot of all portfolio content,
                settings, and enquiries.
              </p>
              <a
                href="/api/admin/backup"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-medium text-white"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Backup JSON
              </a>
            </div>
            <div className="card-surface rounded-3xl p-6">
              <Upload className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                Import Backup JSON
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Restore content from a previously exported JSON snapshot.
              </p>
              <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Choose JSON file
                <input
                  type="file"
                  accept="application/json"
                  onChange={importBackup}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        )}

        {activeTab === "enquiries" && (
          <div className="space-y-4">
            {store.enquiries.length === 0 ? (
              <div className="card-surface rounded-3xl p-10 text-center text-sm text-[var(--text-muted)]">
                No contact enquiries received yet.
              </div>
            ) : (
              store.enquiries.map((enq) => (
                <article key={enq.id} className="card-surface rounded-2xl p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        {enq.subject}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {enq.name} ({enq.email})
                        {enq.organization ? ` · ${enq.organization}` : ""}
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        enq.status === "new"
                          ? "accent"
                          : enq.status === "replied"
                            ? "success"
                            : "neutral"
                      }
                    >
                      {enq.status}
                    </StatusBadge>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {enq.message}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                    {(["read", "replied", "archived"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateEnquiryStatus(enq.id, st)}
                        className="rounded-full border border-[var(--border)] px-3 py-1 text-xs capitalize text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Mark {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => deleteEnquiry(enq.id)}
                      className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs text-red-600 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {isCollectionTab && (() => {
          const collection = activeTab as CmsCollectionKey;
          const items = [
            ...(store[collection] as unknown as Array<
              { id: string; published?: boolean; sortOrder?: number } & Record<string, unknown>
            >),
          ].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Manage{" "}
                  {COLLECTION_TABS.find((t) => t.key === collection)?.label} (
                  {items.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const id = `item-${Date.now()}`;
                    setEditingCollection(collection);
                    setEditingItemJson(
                      JSON.stringify(
                        {
                          id,
                          title: "New Entry",
                          published: false,
                          sortOrder: items.length + 1,
                        },
                        null,
                        2
                      )
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Entry
                </button>
              </div>

              {editingCollection === collection && (
                <div className="card-surface space-y-3 rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Edit Entry JSON
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCollection(null)}
                        className="rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveEditedItem}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-medium text-white"
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        Save Entry
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={editingItemJson}
                    onChange={(e) => setEditingItemJson(e.target.value)}
                    rows={16}
                    className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] p-4 font-mono text-xs text-[var(--text-primary)]"
                  />
                </div>
              )}

              <div className="space-y-2.5">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="card-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {getItemTitle(item)}
                        </p>
                        <StatusBadge
                          tone={item.published ? "success" : "warning"}
                        >
                          {item.published ? "Published" : "Draft"}
                        </StatusBadge>
                      </div>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {getItemSubtitle(item)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => reorderItem(collection, items, idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-secondary)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => reorderItem(collection, items, idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label="Move down"
                        className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-secondary)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePublished(collection, item)}
                        title={item.published ? "Unpublish" : "Publish"}
                        className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        {item.published ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCollection(collection);
                          setEditingItemJson(JSON.stringify(item, null, 2));
                        }}
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(collection, item.id)}
                        aria-label="Delete"
                        className="rounded-lg border border-[var(--border)] p-1.5 text-red-600 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

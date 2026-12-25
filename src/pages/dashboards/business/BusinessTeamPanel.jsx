import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightLeft,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  MousePointerClick,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../../../components/dashboard-shell/index.js";

const inputClass =
  "w-full rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function getInitials(name = "") {
  return String(name || "E")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase();
}

function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  let out = "";
  const arr = new Uint32Array(length);
  globalThis.crypto?.getRandomValues?.(arr);
  for (let i = 0; i < length; i += 1) {
    out += chars[arr[i] ? arr[i] % chars.length : Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function parseCsvRows(text = "") {
  const lines = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];

  const splitLine = (line) => {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const first = splitLine(lines[0]).map((h) => h.toLowerCase());
  const hasHeader = first.includes("email") || first.includes("name");
  const startIdx = hasHeader ? 1 : 0;
  const idxOf = (key, fallback) => {
    if (!hasHeader) return fallback;
    const found = first.findIndex((h) => h === key || h.includes(key));
    return found >= 0 ? found : fallback;
  };

  const nameIdx = idxOf("name", 0);
  const emailIdx = idxOf("email", 1);
  const desigIdx = hasHeader ? first.findIndex((h) => h.includes("desig") || h.includes("role") || h.includes("title")) : 2;
  const passIdx = hasHeader ? first.findIndex((h) => h.includes("pass")) : 3;

  return lines.slice(startIdx).map((line) => {
    const cols = splitLine(line);
    return {
      name: String(cols[nameIdx] || "").trim(),
      email: String(cols[emailIdx] || "").trim(),
      designation: desigIdx >= 0 ? String(cols[desigIdx] || "").trim() : "",
      password: passIdx >= 0 ? String(cols[passIdx] || "").trim() : "",
    };
  });
}

function ToggleSwitch({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition disabled:opacity-50 ${
        checked ? "bg-[#eab308]" : "bg-[#d6ceb9]"
      }`}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function BusinessTeamPanel({
  company = {},
  members = [],
  onReload,
  onPurchase,
  onCancel,
  onToggleStatus,
  cancellingMemberId = "",
}) {
  const { session } = useAuth();
  const [subTab, setSubTab] = useState("members"); // "members" | "analytics" | "controls"
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Team settings (Theme Lock + Leaver Redirect + Access Control defaults)
  const [themeLocked, setThemeLocked] = useState(Boolean(company.themeLocked));
  const [leaverRedirect, setLeaverRedirect] = useState(company.leaverRedirectEnabled !== false);
  const [memberPerms, setMemberPerms] = useState({
    canEditDesign: company.defaultMemberPermissions?.canEditDesign !== false && !company.themeLocked,
    canEditBio: company.defaultMemberPermissions?.canEditBio !== false,
    canEditContact: company.defaultMemberPermissions?.canEditContact !== false,
    canEditLinks: company.defaultMemberPermissions?.canEditLinks !== false,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setThemeLocked(Boolean(company.themeLocked));
    setLeaverRedirect(company.leaverRedirectEnabled !== false);
    setMemberPerms({
      canEditDesign: company.defaultMemberPermissions?.canEditDesign !== false && !company.themeLocked,
      canEditBio: company.defaultMemberPermissions?.canEditBio !== false,
      canEditContact: company.defaultMemberPermissions?.canEditContact !== false,
      canEditLinks: company.defaultMemberPermissions?.canEditLinks !== false,
    });
  }, [company.themeLocked, company.leaverRedirectEnabled, company.defaultMemberPermissions]);

  // Add / Edit Modal
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    designation: "",
    role: "member",
    department: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  // CSV Bulk Import Modal
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const csvInputRef = useRef(null);

  // Combined Team Analytics
  const [analyticsDays, setAnalyticsDays] = useState(30);
  const [analyticsDept, setAnalyticsDept] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const loadAnalytics = useCallback(
    async (days = analyticsDays, dept = analyticsDept) => {
      if (!session?.accessToken) return;
      setLoadingAnalytics(true);
      try {
        const qs = new URLSearchParams({ days: String(days) });
        if (dept) qs.set("department", dept);
        const res = await apiRequest(`/profile-cards/business/team/analytics?${qs.toString()}`, {
          token: session.accessToken,
        });
        setAnalytics(res?.data || null);
      } catch (error) {
        if (!error.notificationShown) {
          notifyError(error.message || "Could not load team analytics.");
        }
      } finally {
        setLoadingAnalytics(false);
      }
    },
    [session?.accessToken, analyticsDays, analyticsDept]
  );

  useEffect(() => {
    if (subTab === "analytics") {
      void loadAnalytics(analyticsDays, analyticsDept);
    }
  }, [subTab, analyticsDays, analyticsDept, loadAnalytics]);

  const stats = useMemo(() => {
    const total = members.length;
    const active = members.filter((m) => m.status === "active").length;
    const pending = members.filter((m) => m.status === "pending_payment").length;
    const suspended = members.filter((m) => m.status === "suspended").length;
    return { total, active, pending, suspended };
  }, [members]);

  const parsedCsvRows = useMemo(() => parseCsvRows(csvText), [csvText]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (!q) return true;
      return [
        m.employeeUserId?.name,
        m.employeeUserId?.email,
        m.designation,
        m.department,
        m.role,
        m.profileId?.slug,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [members, search, statusFilter]);

  const updateTeamSettings = async (patch, message) => {
    setSavingSettings(true);
    try {
      const res = await apiRequest("/profile-cards/business/team/settings", {
        method: "PATCH",
        token: session?.accessToken,
        body: patch,
      });
      if (res?.data) {
        setThemeLocked(Boolean(res.data.themeLocked));
        setLeaverRedirect(res.data.leaverRedirectEnabled !== false);
        if (res.data.defaultMemberPermissions) {
          setMemberPerms(res.data.defaultMemberPermissions);
        }
      }
      notifySuccess(message || "Team settings updated.");
      await onReload?.();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update team settings.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const downloadSampleCsv = () => {
    const sample = [
      "name,email,designation,password",
      "Amit Sharma,amit@company.com,Sales Manager,",
      "Neha Verma,neha@company.com,Account Executive,Welcome@2026!",
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-team-import-sample.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadCredentialsCsv = (created = []) => {
    const rows = created.filter((c) => c.generatedPassword);
    if (!rows.length) return;
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [
      "Name,Email,Designation,Temporary Password",
      ...rows.map((r) => [esc(r.name), esc(r.email), esc(r.designation), esc(r.generatedPassword)].join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-team-credentials.csv";
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess("Credentials CSV downloaded.");
  };

  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ""));
      setImportResult(null);
    };
    reader.readAsText(file);
  };

  const runBulkImport = async () => {
    if (!parsedCsvRows.length) {
      notifyError("Upload or paste at least one valid CSV row.");
      return;
    }
    setImporting(true);
    try {
      const res = await apiRequest("/profile-cards/business/team/bulk-import", {
        method: "POST",
        token: session?.accessToken,
        body: { rows: parsedCsvRows },
      });
      setImportResult(res?.data || null);
      notifySuccess(res?.message || "Bulk import finished.");
      await onReload?.();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not import CSV.");
      }
    } finally {
      setImporting(false);
    }
  };

  const openCreate = () => {
    setForm({ name: "", email: "", designation: "", role: "member", department: "", password: "" });
    setShowPassword(false);
    setModal({ mode: "create", member: null });
  };

  const openEdit = (member) => {
    setForm({
      name: member.employeeUserId?.name || "",
      email: member.employeeUserId?.email || "",
      designation: member.designation || "",
      role: member.role || "member",
      department: member.department || "",
      password: "",
    });
    setShowPassword(false);
    setModal({ mode: "edit", member });
  };

  const copyText = async (value, label) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      notifySuccess(`${label} copied.`);
    } catch {
      notifyError(`Could not copy ${label.toLowerCase()}.`);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      notifyError("Enter employee name and email.");
      return;
    }
    if (modal?.mode === "create" && form.password.length < 10) {
      notifyError("Initial password must be at least 10 characters.");
      return;
    }
    if (modal?.mode === "edit" && form.password && form.password.length < 10) {
      notifyError("New password must be at least 10 characters.");
      return;
    }

    setSaving(true);
    try {
      if (modal?.mode === "create") {
        const res = await apiRequest("/profile-cards/business/team", {
          method: "POST",
          token: session?.accessToken,
          body: {
            name: form.name.trim(),
            email: form.email.trim(),
            designation: form.designation.trim(),
            role: form.role || "member",
            department: form.department.trim(),
            password: form.password,
          },
        });
        notifySuccess(res.message || "Employee login created.");
      } else {
        const payload = {
          name: form.name.trim(),
          email: form.email.trim(),
          designation: form.designation.trim(),
          role: form.role || "member",
          department: form.department.trim(),
        };
        if (form.password) payload.password = form.password;
        const res = await apiRequest(
          `/profile-cards/business/team/${modal.member._id}`,
          {
            method: "PATCH",
            token: session?.accessToken,
            body: payload,
          }
        );
        notifySuccess(res.message || "Team member updated.");
      }
      setModal(null);
      await onReload?.();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not save team member.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member) => {
    const name = member.employeeUserId?.name || "this team member";
    const confirmed = await confirmAction({
      heading: "Remove team member",
      title: `Delete ${name}?`,
      message:
        "This team member will be removed from your company and lose access to their login.",
      confirmLabel: "Delete member",
      cancelLabel: "Keep member",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      const res = await apiRequest(
        `/profile-cards/business/team/${member._id}`,
        {
          method: "DELETE",
          token: session?.accessToken,
        }
      );
      notifySuccess(res.message || "Team member removed.");
      await onReload?.();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not delete team member.");
      }
    }
  };

  const columns = [
    {
      key: "name",
      label: "Member",
      widthClass: "flex-[1.8] min-w-[230px]",
      sortValue: (row) => row.employeeUserId?.name || "",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5e19e] text-[12px] font-extrabold text-[#3c3214]">
            {getInitials(row.employeeUserId?.name)}
          </span>
          <div className="min-w-0 leading-tight">
            <button
              type="button"
              onClick={() => openEdit(row)}
              className="block max-w-full truncate border-0 bg-transparent p-0 text-left text-[13.5px] font-bold text-[#1e1d1a] hover:text-[#b45309]"
            >
              {row.employeeUserId?.name || "Employee"}
            </button>
            <span className="mt-0.5 block truncate text-[12px] text-[#7a7364]">
              {row.employeeUserId?.email || "Email unavailable"}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "designation",
      label: "Role & Dept",
      widthClass: "flex-[1.2] min-w-[155px]",
      render: (row) => {
        const roleLabel = row.role === "admin" ? "Admin" : row.role === "manager" ? "Manager" : "Member";
        const roleTone =
          row.role === "admin"
            ? "bg-[#fef3c7] text-[#92400e]"
            : row.role === "manager"
              ? "bg-[#e0f2fe] text-[#075985]"
              : "bg-[#f3ecdc] text-[#5e5645]";
        return (
          <div className="min-w-0 leading-tight">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-[12.5px] font-semibold text-[#3c382f]">
                {row.designation || "Team member"}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${roleTone}`}>
                {roleLabel}
              </span>
            </div>
            {row.department && (
              <span className="mt-0.5 block truncate text-[11px] font-medium text-[#7a7364]">
                {row.department}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "slug",
      label: "Profile URL",
      widthClass: "flex-[1.1] min-w-[155px]",
      sortValue: (row) => row.profileId?.slug || "",
      render: (row) => (
        <span className="truncate text-[12px] font-medium text-[#6f6a5f]">
          {row.profileId?.slug ? `/${company.slug || "company"}/${row.profileId.slug}` : "Pending setup"}
        </span>
      ),
    },
    {
      key: "subscription",
      label: "Plan",
      widthClass: "w-[130px] shrink-0",
      sortValue: (row) => row.subscription?.status || row.status || "",
      render: (row) => (
        <div className="leading-tight">
          <strong className="block text-[12.5px] font-bold text-[#1e1d1a]">
            {row.subscription?.status === "active"
              ? `₹${row.subscription.price || 99}/mo`
              : row.status === "pending_payment"
                ? "Unpaid"
                : "—"}
          </strong>
          {row.subscription?.cancelAtPeriodEnd && (
            <span className="text-[10.5px] font-medium text-[#b91c1c]">
              Cancels soon
            </span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      widthClass: "w-[132px] shrink-0",
      render: (row) => (
        <StatusPill
          tone={
            row.status === "suspended"
              ? "peach"
              : row.status === "active" || row.subscription?.status === "active"
                ? "mint"
                : "butter"
          }
          dot={false}
        >
          {row.status === "suspended"
            ? "Suspended"
            : row.status === "pending_payment"
              ? "Pending pay"
              : "Active"}
        </StatusPill>
      ),
    },
  ];

  const rowActions = [
    {
      label: "Edit member",
      icon: Pencil,
      onClick: openEdit,
    },
    {
      label: "Reset password",
      icon: KeyRound,
      onClick: openEdit,
    },
    {
      label: "Copy email",
      icon: Copy,
      onClick: (row) => copyText(row.employeeUserId?.email, "Email"),
    },
    {
      label: "Purchase plan (₹99/mo)",
      icon: CreditCard,
      onClick: (row) => {
        if (row.status === "pending_payment") {
          onPurchase?.(row);
        } else {
          notifyError("This member already has a subscription or is active.");
        }
      },
    },
    {
      label: (row) => (row.status === "suspended" ? "Restore member" : "Suspend member"),
      icon: (row) => (row.status === "suspended" ? UserCheck : UserX),
      dividerBefore: true,
      onClick: (row) => onToggleStatus?.(row),
    },
    {
      label: "Cancel subscription",
      icon: ShieldAlert,
      tone: "danger",
      onClick: (row) => {
        if (
          row.subscription &&
          ["active", "authenticated"].includes(row.subscription.status) &&
          !row.subscription.cancelAtPeriodEnd
        ) {
          onCancel?.(row);
        } else {
          notifyError("No active recurring subscription to cancel.");
        }
      },
    },
    {
      label: "Delete member",
      icon: Trash2,
      tone: "danger",
      dividerBefore: true,
      onClick: handleDelete,
    },
  ];

  const maxChartViews = useMemo(
    () => Math.max(1, ...(analytics?.chart || []).map((d) => Number(d.views || 0))),
    [analytics]
  );

  const leaderboardColumns = [
    {
      key: "name",
      label: "Team Member",
      widthClass: "flex-[1.7] min-w-[200px]",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f5e19e] text-[11px] font-extrabold text-[#3c3214]">
            {getInitials(row.name)}
          </span>
          <div className="min-w-0 leading-tight">
            <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
              {row.name}
            </strong>
            <span className="block truncate text-[11px] text-[#7a7364]">
              {row.designation || (row.role === "owner" ? "Owner" : "Team member")}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      widthClass: "w-[116px] shrink-0",
      render: (row) => (
        <StatusPill tone={row.status === "suspended" ? "peach" : "mint"} dot={false}>
          {row.status === "suspended" ? "Redirected" : "Active"}
        </StatusPill>
      ),
    },
    {
      key: "views",
      label: "Taps / Views",
      widthClass: "w-[110px] shrink-0",
      render: (row) => (
        <strong className="text-[13px] font-extrabold text-[#1e1d1a] tabular-nums">
          {row.views}
        </strong>
      ),
    },
    {
      key: "clicks",
      label: "Clicks",
      widthClass: "w-[88px] shrink-0",
      render: (row) => (
        <span className="text-[12.5px] font-semibold text-[#3c382f] tabular-nums">
          {row.clicks}
        </span>
      ),
    },
    {
      key: "saves",
      label: "Saves",
      widthClass: "w-[88px] shrink-0",
      render: (row) => (
        <span className="text-[12.5px] font-semibold text-[#3c382f] tabular-nums">
          {row.saves}
        </span>
      ),
    },
    {
      key: "leads",
      label: "Leads",
      widthClass: "w-[88px] shrink-0",
      render: (row) => (
        <strong className="text-[13px] font-extrabold text-[#0f6f52] tabular-nums">
          {row.leads}
        </strong>
      ),
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Team"]}
        title="Team."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SecondaryButton
              onClick={() => {
                setImportResult(null);
                setImportOpen(true);
              }}
            >
              <FileSpreadsheet size={15} /> Import CSV
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <UserPlus size={16} /> Add member
            </PrimaryButton>
          </div>
        }
      />

      {/* Sub-Tab Pills: Members | Team Analytics | Access Control & Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "members", label: "Members", icon: Users },
          { id: "analytics", label: "Team Analytics", icon: BarChart3 },
          { id: "controls", label: "Access Control & Controls", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 py-2 text-[12.5px] font-bold transition ${
                active
                  ? "bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#1e1d1a] shadow-[0_6px_16px_-6px_rgba(234,179,8,0.65)]"
                  : "bg-[#f3ecdc] text-[#5e5645] hover:bg-[#ebe2cd]"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MEMBERS SUB-TAB */}
      {subTab === "members" && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryStatCard
              icon={Users}
              label="Total members"
              value={stats.total}
              meta={company.companyName || "Your company"}
              tone="mint"
            />
            <SummaryStatCard
              icon={CheckCircle2}
              label="Active logins"
              value={stats.active}
              meta="Ready to share"
              tone="emerald"
            />
            <SummaryStatCard
              icon={Clock}
              label="Pending payment"
              value={stats.pending}
              meta="₹99/mo per profile"
              tone="butter"
            />
            <SummaryStatCard
              icon={UserX}
              label="Suspended"
              value={stats.suspended}
              meta={leaverRedirect ? "Redirecting to company" : "Access paused"}
              tone="peach"
            />
          </div>

          <FilterToolbar
            right={
              <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[290px]">
                <Search size={15} className="shrink-0 text-[#7d7668]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, role, slug…"
                  className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
                />
              </div>
            }
          >
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter team by status"
              className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="pending_payment">Pending payment</option>
              <option value="suspended">Suspended</option>
            </select>

            {(statusFilter !== "all" || search.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setSearch("");
                }}
                className="border-0 bg-transparent px-2 text-[12.5px] font-semibold text-[#a16207] hover:underline"
              >
                Clear
              </button>
            )}
          </FilterToolbar>

          <DataTable
            eyebrow={company.companyName ? company.companyName.toUpperCase() : "TEAM DIRECTORY"}
            title="Team members"
            columns={columns}
            rows={filteredMembers}
            rowActions={rowActions}
            initialPageSize={8}
            itemLabel="members"
            emptyState={
              <div className="flex flex-col items-center gap-2">
                <Users size={26} className="text-[#9a9282]" />
                <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                  {members.length
                    ? "No matching team members for the selected filters."
                    : "No team members yet. Add your first employee or import a CSV."}
                </p>
                {!members.length && (
                  <div className="mt-1 flex gap-2">
                    <SecondaryButton
                      onClick={() => {
                        setImportResult(null);
                        setImportOpen(true);
                      }}
                    >
                      <FileSpreadsheet size={14} /> Import CSV
                    </SecondaryButton>
                    <PrimaryButton onClick={openCreate}>
                      <Plus size={15} /> Add member
                    </PrimaryButton>
                  </div>
                )}
              </div>
            }
          />
        </>
      )}

      {/* TEAM ANALYTICS SUB-TAB */}
      {subTab === "analytics" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-[#6f6a5f]">
              Combined taps, clicks, saves &amp; leads across owner + all team cards
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(analytics?.departments || []).length > 0 && (
                <select
                  value={analyticsDept}
                  onChange={(e) => setAnalyticsDept(e.target.value)}
                  aria-label="Filter by department"
                  className="h-9 rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 text-[12.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
                >
                  <option value="">All departments</option>
                  {(analytics?.departments || []).map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              )}
              <select
                value={analyticsDays}
                onChange={(e) => setAnalyticsDays(Number(e.target.value))}
                aria-label="Analytics range"
                className="h-9 rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 text-[12.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
              >
                <option value={7}>Last 7 days</option>
                <option value={14}>Last 14 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>
          </div>

          {loadingAnalytics ? (
            <div className="bq-bento py-10">
              <Loader variant="compact" label="Loading team analytics" />
            </div>
          ) : (
            <>
              {/* Combined Team Overview Hero Strip */}
              <div className="bq-bento flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex flex-col gap-1">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#8d8576]">
                    {analyticsDept ? `DEPARTMENT · ${analyticsDept.toUpperCase()}` : "WHOLE-TEAM OVERVIEW"}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <strong className="text-[28px] font-extrabold leading-none tracking-tight text-[#1e1d1a] tabular-nums">
                      {analytics?.totals?.views || 0}
                    </strong>
                    <span className="text-[13px] font-semibold text-[#6f6a5f]">
                      taps in {analyticsDays} days
                    </span>
                    <span className="rounded-full bg-[#e6f8ef] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
                      {analytics?.totals?.wonLeads || 0} won deals
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {(analytics?.leaderboard || []).slice(0, 5).map((m) => (
                      <span
                        key={m.profileId || m.userId}
                        title={m.name}
                        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fbf8f1] bg-[#f5e19e] text-[10px] font-extrabold text-[#3c3214]"
                      >
                        {getInitials(m.name)}
                      </span>
                    ))}
                    {(analytics?.leaderboard || []).length > 5 && (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fbf8f1] bg-[#1e1d1a] text-[10px] font-bold text-white">
                        +{(analytics?.leaderboard || []).length - 5}
                      </span>
                    )}
                  </div>
                  <div className="text-right leading-tight">
                    <strong className="block text-[13px] font-extrabold text-[#1e1d1a]">
                      {(analytics?.leaderboard || []).length} profiles
                    </strong>
                    <span className="text-[11px] font-medium text-[#7a7364]">
                      {analytics?.pipeline?.new || 0} new · {analytics?.pipeline?.contacted || 0} contacted
                    </span>
                  </div>
                </div>
              </div>

              {(analytics?.departmentBreakdown || []).length > 1 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(analytics?.departmentBreakdown || []).map((d) => {
                    const active = analyticsDept.toLowerCase() === d.department.toLowerCase();
                    return (
                      <button
                        key={d.department}
                        type="button"
                        onClick={() => setAnalyticsDept(active ? "" : d.department)}
                        className={`bq-bento flex cursor-pointer items-center justify-between gap-2 p-3.5 text-left transition ${
                          active ? "ring-2 ring-[#eab308]" : "hover:brightness-[0.99]"
                        }`}
                      >
                        <div className="min-w-0">
                          <strong className="block truncate text-[13px] font-extrabold text-[#1e1d1a]">
                            {d.department}
                          </strong>
                          <span className="text-[11px] font-medium text-[#7a7364]">
                            {d.members} {d.members === 1 ? "member" : "members"}
                          </span>
                        </div>
                        <span className="rounded-xl bg-[#fef4d1] px-2.5 py-1 text-[12px] font-extrabold text-[#92400e] tabular-nums">
                          {d.views} taps
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryStatCard
                  icon={Eye}
                  label="Total team taps"
                  value={analytics?.totals?.views || 0}
                  meta={`${analytics?.totals?.uniqueVisitors || 0} unique visitors`}
                  tone="mint"
                />
                <SummaryStatCard
                  icon={UserCheck}
                  label="Total team leads"
                  value={analytics?.totals?.leads || 0}
                  meta={`${analytics?.totals?.conversionRate || 0}% conversion rate`}
                  tone="emerald"
                />
                <SummaryStatCard
                  icon={MousePointerClick}
                  label="Clicks & saves"
                  value={(analytics?.totals?.clicks || 0) + (analytics?.totals?.saves || 0)}
                  meta={`${analytics?.totals?.clicks || 0} clicks · ${analytics?.totals?.saves || 0} vCards`}
                  tone="butter"
                />
                <SummaryStatCard
                  icon={Users}
                  label="Active seats"
                  value={analytics?.totals?.activeSeats || 0}
                  meta={`${analytics?.totals?.pendingSeats || 0} pending · ${analytics?.totals?.suspendedSeats || 0} suspended`}
                  tone="sky"
                />
              </div>

              {/* Daily Activity Bar Chart */}
              <div className="bq-bento p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#8d8576]">
                      TEAM MOMENTUM
                    </span>
                    <h3 className="m-0 text-[16px] font-extrabold text-[#1e1d1a]">
                      Daily taps &amp; leads ({analyticsDays} days)
                    </h3>
                  </div>
                </div>
                <div className="flex h-40 items-end gap-1.5 overflow-x-auto pb-2">
                  {(analytics?.chart || []).map((pt) => {
                    const pct = Math.max(4, Math.round((Number(pt.views || 0) / maxChartViews) * 100));
                    return (
                      <div
                        key={pt.date}
                        title={`${pt.label}: ${pt.views} taps · ${pt.clicks} clicks · ${pt.leads} leads`}
                        className="group flex h-full min-w-[14px] flex-1 flex-col items-center justify-end gap-1"
                      >
                        <div
                          style={{ height: `${pt.views > 0 ? pct : 6}%` }}
                          className={`w-full rounded-t-md transition ${
                            pt.views > 0
                              ? "bg-gradient-to-t from-[#eab308] to-[#fde047] group-hover:brightness-95"
                              : "bg-[#efe8d7]"
                          }`}
                        />
                        {analyticsDays <= 14 && (
                          <span className="truncate text-[9.5px] font-medium text-[#8a8272]">
                            {pt.label.split(" ")[0]}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <DataTable
                eyebrow="LEADERBOARD"
                title="Performance by team member"
                columns={leaderboardColumns}
                rows={analytics?.leaderboard || []}
                initialPageSize={10}
                itemLabel="profiles"
                emptyState={
                  <p className="text-[13px] font-medium text-[#6f6a5f]">
                    Share team cards to start tracking taps and leads here.
                  </p>
                }
              />
            </>
          )}
        </div>
      )}

      {/* BRAND & CONTROLS SUB-TAB */}
      {subTab === "controls" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Theme Lock Card */}
          <article className="bq-bento flex flex-col gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#92400e]">
                  {themeLocked ? <Lock size={20} /> : <Unlock size={20} />}
                </span>
                <div>
                  <h3 className="m-0 text-[15.5px] font-extrabold text-[#1e1d1a]">
                    Theme Lock
                  </h3>
                  <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-[#6f6a5f]">
                    When ON, your employees cannot change brand template, colors, fonts, or cover. They can only edit their own name, phone, email, photo, designation, bio, and links.
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={themeLocked}
                disabled={savingSettings}
                label="Toggle theme lock"
                onChange={(next) =>
                  void updateTeamSettings(
                    { themeLocked: next },
                    next
                      ? "Theme Lock enabled. All team cards now match your brand design."
                      : "Theme Lock disabled."
                  )
                }
              />
            </div>
            <div className="rounded-xl border border-[#ece4d3] bg-[#faf6eb]/80 px-3.5 py-2.5 text-[12px] font-medium text-[#5e584d]">
              Status:{" "}
              <strong className={themeLocked ? "text-[#92400e]" : "text-[#0f6f52]"}>
                {themeLocked ? "Locked to owner brand design" : "Members can customize freely"}
              </strong>
            </div>
          </article>

          {/* Leaver Redirect Card */}
          <article className="bq-bento flex flex-col gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#047857]">
                  <ArrowRightLeft size={20} />
                </span>
                <div>
                  <h3 className="m-0 text-[15.5px] font-extrabold text-[#1e1d1a]">
                    Leaver Redirect
                  </h3>
                  <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-[#6f6a5f]">
                    When an employee leaves or is suspended, their already-printed NFC/QR card automatically redirects visitors to your main company profile &amp; office contact number.
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={leaverRedirect}
                disabled={savingSettings}
                label="Toggle leaver redirect"
                onChange={(next) =>
                  void updateTeamSettings(
                    { leaverRedirectEnabled: next },
                    next
                      ? "Leaver Redirect enabled. Suspended cards route to your company profile."
                      : "Leaver Redirect disabled."
                  )
                }
              />
            </div>
            <div className="rounded-xl border border-[#ece4d3] bg-[#faf6eb]/80 px-3.5 py-2.5 text-[12px] font-medium text-[#5e584d]">
              Status:{" "}
              <strong className={leaverRedirect ? "text-[#047857]" : "text-[#7a7364]"}>
                {leaverRedirect ? "Auto-redirecting suspended cards to company" : "Suspended cards show unavailable"}
              </strong>
            </div>
          </article>

          {/* Access Control Policy Card */}
          <article className="bq-bento flex flex-col gap-4 p-5 md:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#075985]">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <h3 className="m-0 text-[15.5px] font-extrabold text-[#1e1d1a]">
                    Access Control — Default Member Permissions
                  </h3>
                  <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-[#6f6a5f]">
                    Decide what your team members are allowed to edit on their own digital business cards. Assign roles (Admin, Manager, Member) &amp; departments from the Members tab.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { key: "canEditDesign", label: "Design & Theme", hint: "Template, colors & fonts" },
                { key: "canEditBio", label: "Bio & Tagline", hint: "About text & headline" },
                { key: "canEditContact", label: "Phone & Email", hint: "Direct contact details" },
                { key: "canEditLinks", label: "Social & Links", hint: "WhatsApp, social & URLs" },
              ].map((item) => {
                const isOn = Boolean(memberPerms[item.key]);
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d3] bg-[#faf6eb]/85 px-4 py-3"
                  >
                    <div className="min-w-0 leading-tight">
                      <strong className="block text-[13px] font-bold text-[#1e1d1a]">
                        {item.label}
                      </strong>
                      <span className="text-[11px] font-medium text-[#7a7364]">
                        {item.hint}
                      </span>
                    </div>
                    <ToggleSwitch
                      checked={isOn}
                      disabled={savingSettings}
                      label={`Allow members to edit ${item.label}`}
                      onChange={(next) => {
                        const nextPerms = { ...memberPerms, [item.key]: next };
                        setMemberPerms(nextPerms);
                        void updateTeamSettings(
                          { defaultMemberPermissions: nextPerms },
                          `${item.label} editing ${next ? "enabled" : "restricted"} for members.`
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 border-t border-[#ece4d3] pt-3 sm:grid-cols-3">
              {[
                { role: "Admin", tone: "bg-[#fef3c7] text-[#92400e]", desc: "Can manage team cards, brand lock, events & central leads." },
                { role: "Manager", tone: "bg-[#e0f2fe] text-[#075985]", desc: "Can view department performance & manage team leads." },
                { role: "Member", tone: "bg-[#f3ecdc] text-[#5e5645]", desc: "Edits only their own card based on the toggles above." },
              ].map((r) => (
                <div key={r.role} className="flex items-start gap-2.5 rounded-xl border border-[#ece4d3] bg-[#fffdf8] px-3 py-2.5">
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${r.tone}`}>
                    {r.role}
                  </span>
                  <span className="text-[11.5px] leading-snug text-[#5e584d]">{r.desc}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}

      {/* CSV BULK IMPORT MODAL */}
      {importOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setImportOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex max-h-[88vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <div>
                <h2 className="m-0 text-[18px] font-extrabold text-[#1e1d1a]">
                  Bulk import team (CSV)
                </h2>
                <p className="m-0 text-[12px] text-[#6f6a5f]">
                  Columns: <code>name, email, designation, password</code> (blank password auto-generates securely)
                </p>
              </div>
              <button
                type="button"
                aria-label="Close import modal"
                onClick={() => setImportOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#f1eadb]"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={csvInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvFileUpload}
                    className="hidden"
                  />
                  <SecondaryButton onClick={() => csvInputRef.current?.click()}>
                    <Upload size={14} /> Upload CSV file
                  </SecondaryButton>
                  <button
                    type="button"
                    onClick={downloadSampleCsv}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#3c382f] hover:bg-[#faf5e7]"
                  >
                    <Download size={14} /> Sample CSV
                  </button>
                </div>
                <span className="text-[12px] font-semibold text-[#7a7364]">
                  {parsedCsvRows.length} rows detected
                </span>
              </div>

              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => {
                  setCsvText(e.target.value);
                  setImportResult(null);
                }}
                placeholder={"name,email,designation,password\nAmit Sharma,amit@company.com,Sales Manager,\nNeha Verma,neha@company.com,Executive,StrongPass!1"}
                className="w-full resize-y rounded-2xl border border-[#e3dac6] bg-[#fffdf8] p-3 font-mono text-[12px] text-[#1e1d1a] outline-none focus:border-[#eab308]"
              />

              {parsedCsvRows.length > 0 && !importResult && (
                <div className="max-h-40 overflow-y-auto rounded-2xl border border-[#ebe3d0] bg-white p-2.5 text-[12px]">
                  <strong className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#8d8576]">
                    Preview ({Math.min(parsedCsvRows.length, 20)} of {parsedCsvRows.length})
                  </strong>
                  <div className="flex flex-col gap-1">
                    {parsedCsvRows.slice(0, 20).map((r, i) => (
                      <div
                        key={`${r.email}-${i}`}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#faf7ef] px-2.5 py-1"
                      >
                        <span className="truncate font-semibold text-[#1e1d1a]">{r.name || "—"}</span>
                        <span className="truncate text-[#6f6a5f]">{r.email || "—"}</span>
                        <span className="shrink-0 text-[11px] text-[#8a8272]">
                          {r.designation || "Member"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {importResult && (
                <div className="flex flex-col gap-2.5 rounded-2xl border border-[#ccead9] bg-[#eefaf3] p-4 text-[12.5px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-[#047857]">
                      Created: {importResult.created?.length || 0} · Skipped: {importResult.skipped?.length || 0} · Errors: {importResult.errors?.length || 0}
                    </strong>
                    {importResult.created?.some((c) => c.generatedPassword) && (
                      <button
                        type="button"
                        onClick={() => downloadCredentialsCsv(importResult.created)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#a7f3d0] bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#047857]"
                      >
                        <Download size={12} /> Download passwords CSV
                      </button>
                    )}
                  </div>
                  {(importResult.skipped?.length > 0 || importResult.errors?.length > 0) && (
                    <ul className="m-0 list-disc pl-5 text-[11.5px] text-[#7c2d12]">
                      {[...(importResult.skipped || []), ...(importResult.errors || [])]
                        .slice(0, 6)
                        .map((item, idx) => (
                          <li key={idx}>
                            Row {item.row} ({item.email}): {item.reason}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-[#ede5d4] pt-4">
                <SecondaryButton onClick={() => setImportOpen(false)}>
                  Close
                </SecondaryButton>
                <PrimaryButton
                  disabled={!parsedCsvRows.length || importing}
                  onClick={() => void runBulkImport()}
                >
                  {importing ? (
                    <Loader variant="button" label="Importing…" />
                  ) : (
                    <>
                      <Upload size={15} /> Import {parsedCsvRows.length} members
                    </>
                  )}
                </PrimaryButton>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Add / Edit Team Member Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="bq-team-modal-title"
            className="flex w-full max-w-[540px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <div>
                <h2
                  id="bq-team-modal-title"
                  className="text-[18px] font-extrabold text-[#1e1d1a]"
                >
                  {modal.mode === "create" ? "Add team member" : "Edit team member"}
                </h2>
                <p className="text-[12px] text-[#6f6a5f]">
                  {company.companyName || "Company"} · Separate employee login
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#f1eadb]"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 px-6 py-5">
              <label className={labelClass}>
                <span>Employee name *</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                <span>Employee email *</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.com"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                <span>Designation</span>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  placeholder="e.g. Sales Executive, Manager"
                  className={inputClass}
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>Access role</span>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className={inputClass}
                  >
                    <option value="member">Member (Own card)</option>
                    <option value="manager">Manager (Dept &amp; leads)</option>
                    <option value="admin">Admin (Full team control)</option>
                  </select>
                </label>
                <label className={labelClass}>
                  <span>Department</span>
                  <input
                    type="text"
                    list="bq-dept-presets"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="e.g. Sales, Marketing"
                    className={inputClass}
                  />
                  <datalist id="bq-dept-presets">
                    <option value="Sales" />
                    <option value="Marketing" />
                    <option value="Support" />
                    <option value="Operations" />
                    <option value="Leadership" />
                  </datalist>
                </label>
              </div>

              <div className={labelClass}>
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {modal.mode === "create"
                      ? "Initial password (10+ chars) *"
                      : "Reset password (optional, 10+ chars)"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setForm({ ...form, password: generatePassword(12) });
                        setShowPassword(true);
                      }}
                      className="rounded-lg border border-[#e3dac6] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#3c382f] hover:bg-[#faf5e7]"
                    >
                      Generate
                    </button>
                    {form.password && (
                      <button
                        type="button"
                        onClick={() => copyText(form.password, "Password")}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e3dac6] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#3c382f] hover:bg-[#faf5e7]"
                      >
                        <Copy size={10} /> Copy
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] pr-2 focus-within:border-[#eab308] focus-within:bg-white">
                  <input
                    type={showPassword ? "text" : "password"}
                    minLength={modal.mode === "create" ? 10 : undefined}
                    required={modal.mode === "create"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={
                      modal.mode === "create"
                        ? "Minimum 10 characters"
                        : "Leave blank to keep current password"
                    }
                    className="w-full border-0 bg-transparent px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="border-0 bg-transparent p-1.5 text-[#7a7364] hover:text-[#1e1d1a]"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {modal.mode === "create" && (
                <div className="rounded-xl border border-[#ccebd9] bg-[#eaf7f0]/80 px-3.5 py-2.5 text-[12px] font-medium text-[#047857]">
                  After creating, start their ₹99/month profile subscription to activate dashboard access.
                </div>
              )}

              {modal.mode === "edit" && modal.member?.status === "pending_payment" && (
                <button
                  type="button"
                  onClick={() => {
                    const target = modal.member;
                    setModal(null);
                    onPurchase?.(target);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#f2d079] bg-[#fef4d1] px-3.5 py-2 text-[12.5px] font-bold text-[#92400e] hover:bg-[#fde9a4]"
                >
                  <CreditCard size={14} /> Purchase profile · ₹99/mo
                </button>
              )}

              <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#ede5d4] pt-4">
                {modal.mode === "edit" ? (
                  <button
                    type="button"
                    disabled={cancellingMemberId === modal.member?._id}
                    onClick={() => {
                      const target = modal.member;
                      setModal(null);
                      onToggleStatus?.(target);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#1e1d1a] hover:bg-[#faf5e7]"
                  >
                    {modal.member?.status === "suspended" ? (
                      <>
                        <UserCheck size={14} className="text-[#059669]" /> Restore
                      </>
                    ) : (
                      <>
                        <UserX size={14} className="text-[#b91c1c]" /> Suspend
                      </>
                    )}
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <SecondaryButton onClick={() => setModal(null)} disabled={saving}>
                    Cancel
                  </SecondaryButton>
                  <PrimaryButton type="submit" disabled={saving}>
                    {saving ? (
                      <Loader variant="button" label="Saving…" />
                    ) : (
                      <>
                        <Check size={15} />
                        {modal.mode === "create" ? "Create member" : "Save changes"}
                      </>
                    )}
                  </PrimaryButton>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

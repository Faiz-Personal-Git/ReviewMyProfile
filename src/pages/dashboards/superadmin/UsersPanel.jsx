import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  History,
  KeyRound,
  MessageCircle,
  PauseCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import CustomerSegmentsPanel from "./CustomerSegmentsPanel.jsx";
import {
  confirmAction,
  notifyError,
  notifyInfo,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  formatINR,
} from "../../../components/dashboard-shell/index.js";

const formatDate = (v) =>
  v
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(v))
    : "—";

const pretty = (v = "") =>
  String(v || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

function segmentTone(segment) {
  if (segment === "Business Owner") return "sky";
  if (segment === "Team Member") return "butter";
  if (segment === "VIP") return "butter";
  if (segment === "Returning") return "mint";
  if (segment === "Admin") return "peach";
  return "neutral";
}

function getInitials(name = "") {
  return String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase();
}

function generateStrongPassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  let out = "";
  const arr = new Uint32Array(length);
  globalThis.crypto?.getRandomValues?.(arr);
  for (let i = 0; i < length; i += 1) {
    const idx = arr[i] ? arr[i] % chars.length : Math.floor(Math.random() * chars.length);
    out += chars[idx];
  }
  return out;
}

const selectClass =
  "h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none transition focus:border-[#eab308]";

export default function UsersPanel({ onNavigateOrders, onOpenSegments, onMessageUser, onViewActivity }) {
  const { session } = useAuth();
  const [view, setView] = useState("users"); // "users" | "segments"
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [typeFilter, setTypeFilter] = useState("all");
  const [businessFilter, setBusinessFilter] = useState("all");
  const [marketingFilter, setMarketingFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Modal state
  const [selectedUserId, setSelectedUserId] = useState("");
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState("");

  const fetchUsers = useCallback(async () => {
    const res = await apiRequest("/admin/users", {
      token: session?.accessToken,
    });
    return {
      users: res.data?.users || [],
      companies: res.data?.companies || [],
    };
  }, [session?.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchUsers();
        if (!cancelled) {
          setUsers(data.users);
          setCompanies(data.companies);
        }
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(error.message || "Could not load users.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchUsers]);

  useEffect(() => {
    if (!selectedUserId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedUserId("");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedUserId]);

  const reload = useCallback(async () => {
    const data = await fetchUsers();
    setUsers(data.users);
    setCompanies(data.companies);
  }, [fetchUsers]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await reload();
      notifySuccess("Users refreshed.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not refresh users.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const selectedUser = useMemo(
    () => users.find((u) => u._id === selectedUserId) || null,
    [users, selectedUserId]
  );

  // Team members belonging to the selected business owner
  const selectedUserTeam = useMemo(() => {
    if (!selectedUser || selectedUser.accountType !== "business_owner") return [];
    return users.filter((u) => u.parentBusinessOwnerId === selectedUser._id);
  }, [users, selectedUser]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive).length;
    const repeat = users.filter((u) => u.ordersCount >= 2).length;
    const owners = users.filter((u) => u.accountType === "business_owner").length;
    const employees = users.filter((u) => u.accountType === "business_employee").length;
    const lifetimeValue = users.reduce((sum, u) => sum + Number(u.totalSpent || 0), 0);
    const avgValue = total ? lifetimeValue / total : 0;
    return { total, active, repeat, owners, employees, lifetimeValue, avgValue };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (typeFilter === "business_owner" && u.accountType !== "business_owner") return false;
      if (typeFilter === "business_employee" && u.accountType !== "business_employee") return false;
      if (typeFilter === "business_all" && !["business_owner", "business_employee"].includes(u.accountType)) return false;
      if (typeFilter === "standard" && u.accountType !== "standard") return false;
      if (typeFilter === "admin" && !["admin", "superadmin"].includes(u.role)) return false;
      if (typeFilter === "repeat" && u.ordersCount < 2) return false;

      if (businessFilter !== "all") {
        if (businessFilter === "none") {
          if (u.company?._id) return false;
        } else if (u.company?._id !== businessFilter) {
          return false;
        }
      }

      if (marketingFilter !== "all" && (u.marketingStatus || "Not subscribed") !== marketingFilter) {
        return false;
      }

      if (statusFilter === "active" && !u.isActive) return false;
      if (statusFilter === "inactive" && u.isActive) return false;

      if (!q) return true;
      return [
        u.name,
        u.email,
        u.phone,
        u.location,
        u.segment,
        u.marketingStatus,
        u.company?.companyName,
        u.company?.slug,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [users, typeFilter, businessFilter, marketingFilter, statusFilter, search]);

  const openProfile = (user, openReset = false) => {
    setSelectedUserId(user._id);
    setShowPasswordReset(openReset);
    setNewPassword("");
    setShowNewPassword(false);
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

  const setManualSegment = async (user, nextTag) => {
    try {
      await apiRequest(`/admin/users/${user._id}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: { manualSegment: nextTag },
      });
      notifySuccess(nextTag ? `Marked as ${nextTag}.` : "Manual tag removed.");
      await reload();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update segment tag.");
      }
    }
  };

  const resetUserTwoFactor = async (user) => {
    const confirmed = await confirmAction({
      heading: "Reset 2FA",
      title: `Reset two-factor authentication for ${user.name}?`,
      message:
        "This disables their authenticator app and deletes all backup recovery codes so they can sign in with password/OTP again.",
      confirmLabel: "Reset 2FA",
      cancelLabel: "Cancel",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      const res = await apiRequest(`/admin/users/${user._id}/two-factor/reset`, {
        method: "POST",
        token: session?.accessToken,
      });
      notifySuccess(res?.message || "Two-factor authentication reset.");
      await reload();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not reset two-factor authentication.");
      }
    }
  };

  const toggleActive = async (user) => {
    const next = !user.isActive;
    const confirmed = await confirmAction({
      heading: next ? "Activate user" : "Deactivate user",
      title: `${next ? "Activate" : "Deactivate"} ${user.name}?`,
      message: next
        ? `${user.email} will be able to sign in again.`
        : `${user.email} will be blocked from signing in until reactivated.`,
      confirmLabel: next ? "Activate user" : "Deactivate user",
      cancelLabel: "Cancel",
      tone: next ? "primary" : "danger",
    });
    if (!confirmed) return;
    setUpdatingStatusId(user._id);
    try {
      await apiRequest(`/admin/users/${user._id}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: { isActive: next },
      });
      notifySuccess(next ? "User activated." : "User deactivated.");
      await reload();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update user status.");
      }
    } finally {
      setUpdatingStatusId("");
    }
  };

  const submitPasswordReset = async (event) => {
    event.preventDefault();
    if (!selectedUser) return;
    if (newPassword.length < 8) {
      notifyError("Password must be at least 8 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      await apiRequest(`/admin/users/${selectedUser._id}/password`, {
        method: "POST",
        token: session?.accessToken,
        body: { password: newPassword },
      });
      notifySuccess("New password saved. Copy and share it securely with the user.");
      setShowPasswordReset(false);
      await reload();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update password.");
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const exportCsv = () => {
    if (!filteredUsers.length) {
      notifyInfo("No users to export.");
      return;
    }
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const header = [
      "Name",
      "Email",
      "Phone",
      "Type",
      "Business",
      "Orders",
      "Total Spent (INR)",
      "AOV (INR)",
      "Location",
      "Marketing",
      "Status",
      "Joined",
    ];
    const rows = filteredUsers.map((u) => [
      esc(u.name),
      esc(u.email),
      esc(u.phone),
      esc(u.segment),
      esc(u.company?.companyName || ""),
      u.ordersCount,
      u.totalSpent,
      Math.round(u.aov),
      esc(u.location),
      esc(u.marketingStatus || "Not subscribed"),
      esc(u.isActive ? "Active" : "Inactive"),
      esc(formatDate(u.createdAt)),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blinq-users-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredUsers.length} users.`);
  };

  const columns = [
    {
      key: "name",
      label: "User",
      widthClass: "flex-[1.7] min-w-[230px]",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f5e19e] text-[12.5px] font-extrabold text-[#3c3214] shadow-xs">
            {row.profilePhoto ? (
              <img
                src={apiAssetUrl(row.profilePhoto)}
                alt={row.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(row.name)
            )}
          </span>
          <div className="min-w-0 leading-tight">
            <button
              type="button"
              onClick={() => openProfile(row, false)}
              className="block max-w-full truncate border-0 bg-transparent p-0 text-left text-[13.5px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]"
            >
              {row.name}
            </button>
            <span className="mt-0.5 block truncate text-[12px] text-[#7a7364]">
              {row.email || "—"}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "segment",
      label: "Segment",
      widthClass: "w-[140px] shrink-0",
      render: (row) => (
        <StatusPill tone={segmentTone(row.segment)} dot={false}>
          {row.segment}
        </StatusPill>
      ),
    },
    {
      key: "business",
      label: "Business",
      widthClass: "flex-[1.05] min-w-[145px]",
      sortValue: (row) => row.company?.companyName || "",
      render: (row) =>
        row.company?.companyName ? (
          <button
            type="button"
            onClick={() => setBusinessFilter(row.company._id)}
            className="inline-flex max-w-full items-center gap-1.5 border-0 bg-transparent p-0 text-left text-[12.5px] font-semibold text-[#1e1d1a] hover:text-[#b45309]"
          >
            <Building2 size={13} className="shrink-0 text-[#a16207]" />
            <span className="truncate">{row.company.companyName}</span>
          </button>
        ) : (
          <span className="text-[12px] text-[#9a9282]">—</span>
        ),
    },
    {
      key: "ordersCount",
      label: "Orders",
      widthClass: "w-[78px] shrink-0",
      render: (row) => (
        <strong className="text-[13px] font-extrabold text-[#1e1d1a] tabular-nums">
          {row.ordersCount}
        </strong>
      ),
    },
    {
      key: "totalSpent",
      label: "Total spent",
      widthClass: "w-[112px] shrink-0",
      render: (row) => (
        <strong className="text-[13px] font-extrabold text-[#1e1d1a] tabular-nums">
          {formatINR(row.totalSpent || 0)}
        </strong>
      ),
    },
    {
      key: "aov",
      label: "AOV",
      widthClass: "w-[94px] shrink-0",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#5e584d] tabular-nums">
          {formatINR(row.aov || 0)}
        </span>
      ),
    },
    {
      key: "lastOrder",
      label: "Last order",
      widthClass: "w-[148px] shrink-0",
      sortValue: (row) => new Date(row.lastOrder?.createdAt || 0).getTime(),
      render: (row) =>
        row.lastOrder ? (
          <div className="min-w-0 leading-tight">
            <strong className="block truncate text-[12.5px] font-bold text-[#1e1d1a]">
              {formatDate(row.lastOrder.createdAt)}
            </strong>
            <span className="mt-0.5 block truncate text-[11px] text-[#7a7364]">
              {row.lastOrder.orderNumber ? `${row.lastOrder.orderNumber} · ` : ""}
              {pretty(row.lastOrder.status)}
            </span>
          </div>
        ) : (
          <span className="text-[12px] text-[#9a9282]">No orders</span>
        ),
    },
    {
      key: "location",
      label: "Location",
      widthClass: "flex-[0.95] min-w-[130px]",
      render: (row) => (
        <span className="block truncate text-[12.5px] font-medium text-[#5e584d]">
          {row.location || "—"}
        </span>
      ),
    },
    {
      key: "marketingStatus",
      label: "Marketing",
      widthClass: "w-[146px] shrink-0",
      sortValue: (row) => row.marketingStatus || "Not subscribed",
      render: (row) => {
        const status = row.marketingStatus || "Not subscribed";
        const isSubscribed = status === "Subscribed";
        return (
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-semibold ${
              isSubscribed ? "text-[#0f6f52]" : "text-[#6f6a5f]"
            }`}
          >
            {isSubscribed ? (
              <CheckCircle2 size={14} className="shrink-0 text-[#15803d]" />
            ) : (
              <PauseCircle size={14} className="shrink-0 text-[#8d8576]" />
            )}
            <span>{status}</span>
          </span>
        );
      },
    },
    {
      key: "isActive",
      label: "Status",
      widthClass: "w-[104px] shrink-0",
      sortValue: (row) => (row.isActive ? 1 : 0),
      render: (row) => (
        <StatusPill tone={row.isActive ? "mint" : "peach"} dot={false}>
          {row.isActive ? "Active" : "Inactive"}
        </StatusPill>
      ),
    },
  ];

  const rowActions = [
    {
      label: "View profile",
      icon: Eye,
      onClick: (row) => openProfile(row, false),
    },
    ...(onMessageUser
      ? [
          {
            label: "Message user",
            icon: MessageCircle,
            onClick: (row) => onMessageUser(row._id),
          },
        ]
      : []),
    ...(onViewActivity
      ? [
          {
            label: "View activity",
            icon: Activity,
            onClick: (row) => onViewActivity(row._id),
          },
        ]
      : []),
    {
      label: "Set new password",
      icon: KeyRound,
      onClick: (row) => openProfile(row, true),
    },
    {
      label: "View orders",
      icon: ShoppingBag,
      onClick: () => {
        if (onNavigateOrders) onNavigateOrders();
      },
    },
    {
      label: "Copy email",
      icon: Copy,
      onClick: (row) => copyText(row.email, "Email"),
    },
    {
      label: "Filter business team",
      icon: Building2,
      dividerBefore: true,
      onClick: (row) => {
        if (row.company?._id) {
          setBusinessFilter(row.company._id);
          setTypeFilter("business_all");
        } else {
          notifyInfo("This user is not linked to a business.");
        }
      },
    },
    {
      label: (row) => (row.segment === "VIP" ? "Mark as Returning" : "Mark as VIP"),
      icon: (row) => (row.segment === "VIP" ? UserCheck : Star),
      onClick: (row) =>
        setManualSegment(row, row.segment === "VIP" ? "Returning" : "VIP"),
    },
    {
      label: (row) => (row.isActive ? "Deactivate user" : "Activate user"),
      icon: (row) => (row.isActive ? UserX : UserCheck),
      tone: (row) => (row.isActive ? "danger" : "default"),
      dividerBefore: true,
      onClick: toggleActive,
    },
  ];

  const clearFilters = () => {
    setTypeFilter("all");
    setBusinessFilter("all");
    setMarketingFilter("all");
    setStatusFilter("all");
    setSearch("");
  };

  const hasActiveFilters =
    typeFilter !== "all" ||
    businessFilter !== "all" ||
    marketingFilter !== "all" ||
    statusFilter !== "all" ||
    Boolean(search.trim());

  // User Detail Modal (Matches Screenshot 2)
  const userModal = selectedUser && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setSelectedUserId("");
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bq-user-modal-title"
        className="flex max-h-[90vh] w-full max-w-[780px] flex-col overflow-hidden rounded-[26px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
          <h2
            id="bq-user-modal-title"
            className="text-[19px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]"
          >
            {selectedUser.name}
          </h2>
          <button
            type="button"
            onClick={() => setSelectedUserId("")}
            aria-label="Close user profile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] transition hover:bg-[#f1eadb] hover:text-[#1e1d1a]"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          {/* Identity Banner */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#f5e19e] text-[18px] font-extrabold text-[#3c3214]">
              {selectedUser.profilePhoto ? (
                <img
                  src={apiAssetUrl(selectedUser.profilePhoto)}
                  alt={selectedUser.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(selectedUser.name)
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-[17px] font-extrabold text-[#1e1d1a]">
                  {selectedUser.name}
                </strong>
                <StatusPill tone={segmentTone(selectedUser.segment)} dot={false}>
                  {selectedUser.segment}
                </StatusPill>
                <StatusPill tone={selectedUser.isActive ? "mint" : "peach"} dot={false}>
                  {selectedUser.isActive ? "Active" : "Inactive"}
                </StatusPill>
              </div>
              <p className="mt-1 truncate text-[12.5px] font-medium text-[#6f6a5f]">
                {selectedUser.email}
                {selectedUser.phone ? ` · ${selectedUser.phone}` : ""}
              </p>
              <span className="mt-0.5 block text-[11.5px] text-[#8d8576]">
                Joined {formatDate(selectedUser.createdAt)} · Role: {pretty(selectedUser.role)}
              </span>
            </div>
          </div>

          {/* 4 Mini Metric Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-3.5">
              <span className="block text-[11px] font-medium text-[#7a7364]">Orders</span>
              <strong className="mt-1 block text-[19px] font-extrabold text-[#1e1d1a] tabular-nums">
                {selectedUser.ordersCount}
              </strong>
              <span className="mt-0.5 block truncate text-[11px] text-[#8d8576]">
                {selectedUser.lastOrder ? formatDate(selectedUser.lastOrder.createdAt) : "No orders yet"}
              </span>
            </div>
            <div className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-3.5">
              <span className="block text-[11px] font-medium text-[#7a7364]">Lifetime value</span>
              <strong className="mt-1 block text-[19px] font-extrabold text-[#1e1d1a] tabular-nums">
                {formatINR(selectedUser.totalSpent)}
              </strong>
              <span className="mt-0.5 block text-[11px] text-[#8d8576]">Non-cancelled</span>
            </div>
            <div className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-3.5">
              <span className="block text-[11px] font-medium text-[#7a7364]">Average order</span>
              <strong className="mt-1 block text-[19px] font-extrabold text-[#1e1d1a] tabular-nums">
                {formatINR(selectedUser.aov)}
              </strong>
              <span className="mt-0.5 block text-[11px] text-[#8d8576]">Per active order</span>
            </div>
            <div className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-3.5">
              <span className="block text-[11px] font-medium text-[#7a7364]">Account type</span>
              <strong className="mt-1 block truncate text-[15px] font-extrabold text-[#1e1d1a]">
                {pretty(selectedUser.accountType)}
              </strong>
              <span className="mt-0.5 block truncate text-[11px] text-[#8d8576]">
                {selectedUser.company?.companyName || "Personal"}
              </span>
            </div>
          </div>

          {/* 2-Column Contact & Login/Password Access */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Contact & Business */}
            <article className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
              <h3 className="mb-3 text-[14px] font-bold text-[#1e1d1a]">
                Contact &amp; business
              </h3>
              <div className="grid grid-cols-1 gap-3 text-[12.5px]">
                <div>
                  <span className="block text-[11px] font-semibold text-[#8d8576]">Email</span>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <strong className="truncate text-[#1e1d1a]">{selectedUser.email || "—"}</strong>
                    {selectedUser.email && (
                      <button
                        type="button"
                        onClick={() => copyText(selectedUser.email, "Email")}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#e3dac6] bg-white px-2 py-1 text-[11px] font-semibold text-[#3c382f] hover:bg-[#faf5e7]"
                      >
                        <Copy size={11} /> Copy
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-[#f0e8d6] pt-2.5">
                  <div>
                    <span className="block text-[11px] font-semibold text-[#8d8576]">Phone</span>
                    <strong className="mt-0.5 block text-[#1e1d1a]">
                      {selectedUser.phone || "—"}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-[#8d8576]">Location</span>
                    <strong className="mt-0.5 block truncate text-[#1e1d1a]">
                      {selectedUser.location || "—"}
                    </strong>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-[#f0e8d6] pt-2.5">
                  <div>
                    <span className="block text-[11px] font-semibold text-[#8d8576]">Company / Business</span>
                    <strong className="mt-0.5 block truncate text-[#1e1d1a]">
                      {selectedUser.company?.companyName || "Not linked to a business"}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-[#8d8576]">Marketing (Newsletter)</span>
                    <span
                      className={`mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] font-bold ${
                        selectedUser.marketingStatus === "Subscribed"
                          ? "text-[#0f6f52]"
                          : "text-[#6f6a5f]"
                      }`}
                    >
                      {selectedUser.marketingStatus === "Subscribed" ? (
                        <CheckCircle2 size={14} className="shrink-0 text-[#15803d]" />
                      ) : (
                        <PauseCircle size={14} className="shrink-0 text-[#8d8576]" />
                      )}
                      {selectedUser.marketingStatus || "Not subscribed"}
                    </span>
                  </div>
                </div>
                {selectedUser.address && (
                  <div className="border-t border-[#f0e8d6] pt-2.5">
                    <span className="block text-[11px] font-semibold text-[#8d8576]">Address</span>
                    <strong className="mt-0.5 block text-[#1e1d1a]">{selectedUser.address}</strong>
                  </div>
                )}
              </div>
            </article>

            {/* Login & Password Security Card */}
            <article className="flex flex-col gap-3 rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-[14px] font-bold text-[#1e1d1a]">
                  <ShieldCheck size={16} className="text-[#059669]" />
                  Login &amp; password
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPasswordReset((v) => !v)}
                  className="rounded-lg border border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1e1d1a] hover:bg-[#faf5e7]"
                >
                  {showPasswordReset ? "Cancel" : "Reset password"}
                </button>
              </div>

              <div className="rounded-xl border border-[#ece4d3] bg-[#faf6eb]/80 px-3 py-2.5 text-[12px] text-[#5e584d]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#3c382f]">Password status</span>
                  <StatusPill tone={selectedUser.hasPassword ? "mint" : "peach"} dot={false}>
                    {selectedUser.hasPassword ? "Protected (bcrypt)" : "Not set"}
                  </StatusPill>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-[#ece4d3] pt-2">
                  <span className="font-semibold text-[#3c382f]">Two-factor (2FA)</span>
                  <div className="flex items-center gap-2">
                    <StatusPill tone={selectedUser.twoFactorEnabled ? "mint" : "neutral"} dot={false}>
                      {selectedUser.twoFactorEnabled ? "Enabled" : "Off"}
                    </StatusPill>
                    {selectedUser.twoFactorEnabled && (
                      <button
                        type="button"
                        onClick={() => void resetUserTwoFactor(selectedUser)}
                        className="cursor-pointer rounded-lg border border-solid border-[#f3c6b9] bg-[#fff5f2] px-2 py-0.5 text-[11px] font-bold text-[#b91c1c] hover:bg-[#fee2e2]"
                      >
                        Reset 2FA
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#7a7364]">
                  For security, existing passwords are stored as one-way encrypted hashes and cannot be read back in plain text. You can set a new password below anytime.
                </p>
              </div>

              {showPasswordReset && (
                <form onSubmit={submitPasswordReset} className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-white px-3 py-1.5 focus-within:border-[#eab308]">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      minLength={8}
                      required
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 8 chars)"
                      className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                      className="border-0 bg-transparent p-1 text-[#7a7364] hover:text-[#1e1d1a]"
                    >
                      {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setNewPassword(generateStrongPassword(12));
                          setShowNewPassword(true);
                        }}
                        className="rounded-lg border border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#3c382f] hover:bg-[#faf5e7]"
                      >
                        Generate
                      </button>
                      {newPassword && (
                        <button
                          type="button"
                          onClick={() => copyText(newPassword, "New password")}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#3c382f] hover:bg-[#faf5e7]"
                        >
                          <Copy size={11} /> Copy
                        </button>
                      )}
                    </div>
                    <PrimaryButton
                      type="submit"
                      className="py-1.5 text-[12.5px]"
                      disabled={savingPassword || newPassword.length < 8}
                    >
                      {savingPassword ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={14} /> Save password
                        </>
                      )}
                    </PrimaryButton>
                  </div>
                </form>
              )}
            </article>
          </div>

          {/* Business Team Members (when viewing a Business Owner) */}
          {selectedUserTeam.length > 0 && (
            <article className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
              <h3 className="mb-2.5 text-[14px] font-bold text-[#1e1d1a]">
                Business team members ({selectedUserTeam.length})
              </h3>
              <div className="flex flex-col gap-2">
                {selectedUserTeam.map((member) => (
                  <button
                    key={member._id}
                    type="button"
                    onClick={() => openProfile(member, false)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#f0e8d6] bg-[#faf6eb]/75 px-3 py-2 text-left transition hover:bg-[#f4eddc]"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                        {member.name}
                      </strong>
                      <span className="block truncate text-[11.5px] text-[#7a7364]">
                        {member.email}
                      </span>
                    </div>
                    <StatusPill tone={member.isActive ? "mint" : "peach"} dot={false}>
                      {member.isActive ? "Active" : "Inactive"}
                    </StatusPill>
                  </button>
                ))}
              </div>
            </article>
          )}

          {/* Order History */}
          <article className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[#1e1d1a]">Order history</h3>
              {onNavigateOrders && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUserId("");
                    onNavigateOrders();
                  }}
                  className="rounded-lg border border-[#e3dac6] bg-white px-3 py-1 text-[12px] font-semibold text-[#1e1d1a] hover:bg-[#faf5e7]"
                >
                  View all orders
                </button>
              )}
            </div>

            {selectedUser.orderHistory?.length ? (
              <div className="flex flex-col gap-2">
                {selectedUser.orderHistory.map((ord) => (
                  <div
                    key={ord._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#f0e8d6] bg-[#faf6eb]/75 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <strong className="block text-[13px] font-bold text-[#1e1d1a]">
                        {ord.orderNumber || "Order"}
                      </strong>
                      <span className="block text-[11.5px] text-[#7a7364]">
                        {formatDate(ord.createdAt)} · {pretty(ord.paymentStatus)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <StatusPill
                        tone={
                          ord.shipmentStatus === "delivered" || ord.orderStatus === "completed"
                            ? "mint"
                            : ord.orderStatus === "cancelled"
                              ? "peach"
                              : "butter"
                        }
                        dot={false}
                      >
                        {pretty(ord.shipmentStatus)}
                      </StatusPill>
                      <strong className="text-[13px] font-extrabold text-[#1e1d1a] tabular-nums">
                        {formatINR(ord.totalAmount)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-3 text-center text-[12.5px] text-[#7a7364]">
                No orders placed yet.
              </p>
            )}
          </article>
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[#ede5d4] bg-[#fbf8f1] px-6 py-3.5">
          <button
            type="button"
            disabled={updatingStatusId === selectedUser._id}
            onClick={() => toggleActive(selectedUser)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:bg-[#faf5e7] disabled:opacity-50"
          >
            {selectedUser.isActive ? (
              <>
                <UserX size={14} className="text-[#b91c1c]" /> Deactivate
              </>
            ) : (
              <>
                <UserCheck size={14} className="text-[#059669]" /> Activate
              </>
            )}
          </button>
          <div className="flex items-center gap-2">
            {onViewActivity && (
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedUser._id;
                  setSelectedUserId("");
                  onViewActivity(targetId);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-[#eef4fb] px-3.5 py-2 text-[12.5px] font-bold text-[#1d4ed8] transition hover:bg-[#dbeafe]"
              >
                <Activity size={14} /> Activity
              </button>
            )}
            {onMessageUser && (
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedUser._id;
                  setSelectedUserId("");
                  onMessageUser(targetId);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-[#fef3c7] px-3.5 py-2 text-[12.5px] font-bold text-[#1e1d1a] transition hover:bg-[#fde68a]"
              >
                <MessageCircle size={14} /> Message
              </button>
            )}
            <SecondaryButton onClick={() => setSelectedUserId("")}>Close</SecondaryButton>
          </div>
        </footer>
      </section>
    </div>
  );

  if (view === "segments") {
    return <CustomerSegmentsPanel onBack={() => setView("users")} />;
  }

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Users"]}
        title="Users."
        actions={
          <>
            <SecondaryButton onClick={refresh} disabled={refreshing || loading}>
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Refreshing" : "Refresh"}
            </SecondaryButton>
            <SecondaryButton onClick={() => (onOpenSegments ? onOpenSegments() : setView("segments"))}>
              Segments
            </SecondaryButton>
            <SecondaryButton onClick={exportCsv} disabled={loading}>
              <Download size={15} /> Export
            </SecondaryButton>
          </>
        }
      />

      {/* 4 KPI Summary Cards (Matches Screenshot 1) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={Users}
          label="Total users"
          value={stats.total}
          meta={`${stats.active} active now`}
          tone="mint"
        />
        <SummaryStatCard
          icon={Building2}
          label="Business & team"
          value={stats.owners + stats.employees}
          meta={`${stats.owners} owners · ${stats.employees} team`}
          tone="sky"
        />
        <SummaryStatCard
          icon={CreditCard}
          label="Lifetime order value"
          value={formatINR(stats.lifetimeValue)}
          meta="Non-cancelled orders"
          tone="butter"
        />
        <SummaryStatCard
          icon={TrendingUp}
          label="Average user value"
          value={formatINR(stats.avgValue)}
          meta={`${stats.repeat} repeat customers`}
          tone="peach"
        />
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[290px]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users, email, business, city…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>
        }
      >
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by account type"
          className={selectClass}
        >
          <option value="all">All segments</option>
          <option value="business_all">All business users</option>
          <option value="business_owner">Business owners</option>
          <option value="business_employee">Business team members</option>
          <option value="standard">Standard users</option>
          <option value="repeat">Repeat customers</option>
          <option value="admin">Admins</option>
        </select>

        <select
          value={businessFilter}
          onChange={(e) => setBusinessFilter(e.target.value)}
          aria-label="Filter by business"
          className={selectClass}
        >
          <option value="all">All businesses</option>
          <option value="none">Personal (no business)</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.companyName}
            </option>
          ))}
        </select>

        <select
          value={marketingFilter}
          onChange={(e) => setMarketingFilter(e.target.value)}
          aria-label="Filter by marketing subscription"
          className={selectClass}
        >
          <option value="all">All marketing</option>
          <option value="Subscribed">Subscribed</option>
          <option value="Not subscribed">Not subscribed</option>
          <option value="Unsubscribed">Unsubscribed</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by user status"
          className={selectClass}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 border-0 bg-transparent px-2 text-[12.5px] font-semibold text-[#a16207] hover:underline"
          >
            <History size={13} /> Clear
          </button>
        )}
      </FilterToolbar>

      {/* Reusable DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading users" />
        </div>
      ) : (
        <DataTable
          eyebrow="RELATIONSHIPS"
          title="Customer & user list"
          columns={columns}
          rows={filteredUsers}
          rowActions={rowActions}
          initialPageSize={8}
          itemLabel="users"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <Users size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {users.length
                  ? "No matching users for the selected filters."
                  : "Registered users will appear here."}
              </p>
              {hasActiveFilters && (
                <SecondaryButton className="mt-2 py-2 text-[13px]" onClick={clearFilters}>
                  Clear filters
                </SecondaryButton>
              )}
            </div>
          }
        />
      )}

      {userModal}
    </section>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Building2,
  Check,
  CheckCheck,
  CheckCircle2,
  Copy,
  CornerUpLeft,
  Download,
  FileText,
  Info,
  Mail,
  MessageCircle,
  MessageSquarePlus,
  MoreHorizontal,
  Paperclip,
  Phone,
  Pin,
  PinOff,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useChat } from "../../context/ChatContext.jsx";
import {
  confirmAction,
  notifyError,
  notifyInfo,
  notifySuccess,
} from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";
import {
  PageHeader,
  StatusPill,
  formatINR,
} from "../dashboard-shell/index.js";

const CANNED_REPLIES = [
  {
    label: "Greeting",
    text: "Hello! Thanks for reaching out to Blinq Support. How can I help you today?",
  },
  {
    label: "Checking",
    text: "I am checking this for you right now. Please give me a couple of minutes.",
  },
  {
    label: "Order update",
    text: "Your order details are being verified by our fulfillment team. We will update you shortly.",
  },
  {
    label: "Resolved",
    text: "I'm glad we could sort this out! Feel free to message us anytime if you need anything else.",
  },
];

const SUGGESTED_TAGS = ["Order", "Billing", "VIP", "Technical", "Urgent", "Setup"];

const MAX_MESSAGE_CHARS = 2000;
const MAX_ATTACHMENTS = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_CHAT_FILE_ACCEPT =
  ".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv";

function formatFileSize(bytes = 0) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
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

function formatTime(v) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function formatShortDate(v) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return formatTime(v);
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function formatDayDivider(v) {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function prettyRole(accountType = "", role = "") {
  if (role === "superadmin" || role === "admin") return "Support";
  if (accountType === "business_owner") return "Business Owner";
  if (accountType === "business_employee") return "Team Member";
  return "Customer";
}

function AvatarBubble({ peer, online, size = "md" }) {
  const dims = size === "sm" ? "h-9 w-9 text-[12px]" : size === "lg" ? "h-12 w-12 text-[15px]" : "h-10 w-10 text-[12.5px]";
  const isSupport = peer?.accountType === "support" || peer?.role === "superadmin";
  return (
    <div className="relative shrink-0">
      <span
        className={`flex ${dims} items-center justify-center overflow-hidden rounded-[13px] font-extrabold shadow-xs ${
          isSupport
            ? "bg-gradient-to-br from-[#fde047] to-[#eab308] text-[#1e1d1a]"
            : "bg-[#f4e4aa] text-[#3c3214]"
        }`}
      >
        {peer?.profilePhoto ? (
          <img
            src={apiAssetUrl(peer.profilePhoto)}
            alt={peer.name || "User"}
            className="h-full w-full object-cover"
          />
        ) : isSupport ? (
          <Sparkles size={size === "lg" ? 20 : 16} />
        ) : (
          getInitials(peer?.name || "U")
        )}
      </span>
      <span
        title={online ? "Online" : "Offline"}
        className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#fffdf8] ${
          online ? "bg-[#16a34a]" : "bg-[#c7bfb0]"
        }`}
      />
    </div>
  );
}

export default function ChatInboxPanel({
  title = "Messages.",
  breadcrumbs = ["Workspace", "Messages"],
  compact = false,
}) {
  const { session } = useAuth();
  const chat = useChat();
  const token = session?.accessToken || "";
  const currentUserId = String(session?.user?._id || session?.user?.id || "");
  const isAdmin = session?.user?.role === "superadmin";
  const isBusinessOwner = session?.user?.accountType === "business_owner";
  const isBusinessEmployee = session?.user?.accountType === "business_employee";

  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  // Filters & search
  const [listSearch, setListSearch] = useState("");
  const [filterTab, setFilterTab] = useState("all"); // all | unread | open | resolved | pinned
  const [threadSearchOpen, setThreadSearchOpen] = useState(false);
  const [threadSearch, setThreadSearch] = useState("");
  const [showMobileThread, setShowMobileThread] = useState(false);

  // Composer
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [showCanned, setShowCanned] = useState(false);
  const [typingInfo, setTypingInfo] = useState(null); // { name }
  const [pendingFiles, setPendingFiles] = useState([]); // SuperAdmin only: [{ id, file, previewUrl, isImage }]
  const [lightboxImage, setLightboxImage] = useState(null); // { url, name }
  const fileInputRef = useRef(null);

  // Right Info Drawer (Admin)
  const [showInfoDrawer, setShowInfoDrawer] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [customTag, setCustomTag] = useState("");

  // New Chat Modal (Admin / Business Owner)
  const [showNewChat, setShowNewChat] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState("");

  // Scroll helpers
  const scrollContainerRef = useRef(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const typingTimerRef = useRef(null);
  const lastTypingSentRef = useRef(0);
  const textareaRef = useRef(null);
  const activeIdRef = useRef("");

  useEffect(() => {
    activeIdRef.current = activeId;
    chat?.setActiveConversationId?.(activeId);
    return () => {
      chat?.setActiveConversationId?.("");
    };
  }, [activeId, chat]);

  const activeConv = useMemo(
    () => conversations.find((c) => c._id === activeId) || null,
    [conversations, activeId]
  );

  useEffect(() => {
    if (activeConv) {
      setNoteDraft(activeConv.adminNote || "");
    }
  }, [activeConv?._id, activeConv?.adminNote]);

  const isPeerOnline = useCallback(
    (conv) => {
      if (!conv?.peer) return false;
      if (conv.peer.accountType === "support" || (!isAdmin && conv.type === "support")) {
        return Boolean(chat?.supportOnline || conv.peer.online);
      }
      const pid = conv.peer._id;
      if (chat?.onlineMap && Object.prototype.hasOwnProperty.call(chat.onlineMap, pid)) {
        return Boolean(chat.onlineMap[pid]);
      }
      return Boolean(conv.peer.online);
    },
    [chat?.onlineMap, chat?.supportOnline, isAdmin]
  );

  const loadConversations = useCallback(
    async ({ silent = false, selectId = "" } = {}) => {
      if (!token) return [];
      if (!silent) setLoading(true);
      try {
        const res = await apiRequest("/chat/conversations", { token });
        const list = res?.data?.conversations || [];
        const contactList = res?.data?.contacts || [];
        setConversations(list);
        setContacts(contactList);
        chat?.setUnreadTotal?.(Number(res?.data?.unreadTotal || 0));

        setActiveId((prev) => {
          if (selectId && list.some((c) => c._id === selectId)) return selectId;
          if (prev && list.some((c) => c._id === prev)) return prev;
          const supportThread = list.find((c) => c.type === "support");
          return (!isAdmin && supportThread?._id) || list[0]?._id || "";
        });
        if (!isAdmin && list.length === 1) {
          setShowMobileThread(true);
        }
        return list;
      } catch (err) {
        if (!silent && !err.notificationShown) {
          notifyError(err.message || "Could not load conversations.");
        }
        return [];
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [token, chat, isAdmin]
  );

  useEffect(() => {
    void loadConversations();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollToBottom = useCallback((smooth = false) => {
    requestAnimationFrame(() => {
      const el = scrollContainerRef.current;
      if (!el) return;
      el.scrollTo({
        top: el.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
      setShowScrollBottom(false);
    });
  }, []);

  const markAsRead = useCallback(
    async (convId) => {
      if (!convId || !token) return;
      setConversations((prev) =>
        prev.map((c) => (c._id === convId ? { ...c, unreadCount: 0 } : c))
      );
      if (chat?.socket?.connected) {
        chat.socket.emit("chat:read", { conversationId: convId });
      } else {
        try {
          await apiRequest(`/chat/conversations/${convId}/read`, {
            method: "PATCH",
            token,
          });
        } catch {
          // non-blocking
        }
      }
      void chat?.refreshUnread?.();
    },
    [token, chat, isAdmin]
  );

  const loadMessages = useCallback(
    async (convId, { q = "", before = "", appendOlder = false } = {}) => {
      if (!convId || !token) return;
      if (appendOlder) setLoadingOlder(true);
      else setLoadingMessages(true);
      try {
        const params = new URLSearchParams({ limit: "40" });
        if (before) params.set("before", before);
        if (q.trim()) params.set("q", q.trim());
        const res = await apiRequest(
          `/chat/conversations/${convId}/messages?${params.toString()}`,
          { token }
        );
        const list = res?.data?.messages || [];
        setHasMore(Boolean(res?.data?.hasMore));
        if (appendOlder) {
          setMessages((prev) => [...list, ...prev]);
        } else {
          setMessages(list);
          scrollToBottom(false);
        }
      } catch (err) {
        if (!err.notificationShown) {
          notifyError(err.message || "Could not load messages.");
        }
      } finally {
        if (appendOlder) setLoadingOlder(false);
        else setLoadingMessages(false);
      }
    },
    [token, scrollToBottom]
  );

  const clearPendingFiles = useCallback(() => {
    setPendingFiles((prev) => {
      for (const item of prev) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
      return [];
    });
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      setHasMore(false);
      return;
    }
    setReplyTo(null);
    setTypingInfo(null);
    clearPendingFiles();
    void loadMessages(activeId, { q: threadSearch });
    if (!threadSearch.trim()) {
      void markAsRead(activeId);
    }
  }, [activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced thread search
  useEffect(() => {
    if (!activeId || !threadSearchOpen) return undefined;
    const t = setTimeout(() => {
      void loadMessages(activeId, { q: threadSearch });
    }, 260);
    return () => clearTimeout(t);
  }, [threadSearch, threadSearchOpen, activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const startChatWithContact = useCallback(
    async (type, targetUserId = "") => {
      try {
        const res = await apiRequest("/chat/conversations/start", {
          method: "POST",
          token,
          body: { type, targetUserId },
        });
        const created = res?.data?.conversation;
        if (created?._id) {
          setConversations((prev) => {
            const exists = prev.some((c) => c._id === created._id);
            if (exists) {
              return prev.map((c) => (c._id === created._id ? created : c));
            }
            return [created, ...prev];
          });
          setActiveId(created._id);
          setShowMobileThread(true);
          setShowNewChat(false);
          setNewChatSearch("");
        }
      } catch (err) {
        if (!err.notificationShown) {
          notifyError(err.message || "Could not start chat.");
        }
      }
    },
    [token]
  );

  // Open pending chat target from UsersPanel ("Message user" shortcut)
  useEffect(() => {
    if (!chat?.pendingTargetUserId || loading || !isAdmin) return;
    const targetId = chat.consumePendingTargetUserId();
    if (targetId) {
      void startChatWithContact("support", targetId);
    }
  }, [chat, loading, isAdmin, startChatWithContact]);

  // Real-time Socket listeners
  useEffect(() => {
    const s = chat?.socket;
    if (!s) return undefined;

    const onMessage = (payload) => {
      const convId = payload?.conversationId;
      const msg = payload?.message;
      if (!convId || !msg) return;

      const isMine = String(msg.senderId) === currentUserId;
      const isViewing = convId === activeIdRef.current;

      setConversations((prev) => {
        const found = prev.some((c) => c._id === convId);
        if (!found) {
          void loadConversations({ silent: true });
          return prev;
        }
        const updated = prev.map((c) => {
          if (c._id !== convId) return c;
          return {
            ...c,
            status: payload.status || c.status,
            lastMessageText: payload.lastMessageText || msg.text,
            lastMessageAt: payload.lastMessageAt || msg.createdAt,
            lastSenderId: payload.lastSenderId || msg.senderId,
            unreadCount: isViewing || isMine ? 0 : Number(c.unreadCount || 0) + 1,
          };
        });
        updated.sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime();
        });
        return updated;
      });

      if (isViewing) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
        setTypingInfo(null);
        const el = scrollContainerRef.current;
        const nearBottom = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 140;
        if (isMine || nearBottom) {
          scrollToBottom(true);
        } else {
          setShowScrollBottom(true);
        }
        if (!isMine) {
          void markAsRead(convId);
        }
      }
    };

    const onTyping = (payload) => {
      if (payload?.conversationId !== activeIdRef.current) return;
      if (String(payload?.userId) === currentUserId) return;
      if (payload?.isTyping) {
        setTypingInfo({ name: payload.name || "Typing" });
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => setTypingInfo(null), 3500);
      } else {
        setTypingInfo(null);
      }
    };

    const onRead = (payload) => {
      if (payload?.conversationId !== activeIdRef.current) return;
      const readerKey = payload?.readBy;
      if (!readerKey) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.readBy?.includes(readerKey)
            ? m
            : { ...m, readBy: [...(m.readBy || []), readerKey] }
        )
      );
    };

    const onStatus = (payload) => {
      if (!payload?.conversationId) return;
      setConversations((prev) =>
        prev.map((c) =>
          c._id === payload.conversationId ? { ...c, status: payload.status } : c
        )
      );
    };

    const onMessageDeleted = (payload) => {
      if (payload?.conversationId !== activeIdRef.current) return;
      setMessages((prev) =>
        prev.map((m) =>
          m._id === payload.messageId
            ? { ...m, isDeleted: true, text: "This message was deleted." }
            : m
        )
      );
    };

    const onConvDeleted = (payload) => {
      if (!payload?.conversationId) return;
      setConversations((prev) => prev.filter((c) => c._id !== payload.conversationId));
      if (activeIdRef.current === payload.conversationId) {
        setActiveId("");
        setMessages([]);
      }
    };

    s.on("chat:message", onMessage);
    s.on("chat:typing", onTyping);
    s.on("chat:read", onRead);
    s.on("chat:status", onStatus);
    s.on("chat:message-deleted", onMessageDeleted);
    s.on("chat:conversation-deleted", onConvDeleted);

    return () => {
      s.off("chat:message", onMessage);
      s.off("chat:typing", onTyping);
      s.off("chat:read", onRead);
      s.off("chat:status", onStatus);
      s.off("chat:message-deleted", onMessageDeleted);
      s.off("chat:conversation-deleted", onConvDeleted);
      clearTimeout(typingTimerRef.current);
    };
  }, [chat?.socket, currentUserId, loadConversations, markAsRead, scrollToBottom]);

  const emitTyping = (isTyping) => {
    const s = chat?.socket;
    if (!s?.connected || !activeId) return;
    const now = Date.now();
    if (isTyping && now - lastTypingSentRef.current < 1500) return;
    lastTypingSentRef.current = now;
    s.emit("chat:typing", { conversationId: activeId, isTyping });
  };

  const handleSelectFiles = (e) => {
    if (!isAdmin) return;
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selected.length) return;

    const remaining = MAX_ATTACHMENTS - pendingFiles.length;
    if (remaining <= 0) {
      notifyError(`You can attach up to ${MAX_ATTACHMENTS} files per message.`);
      return;
    }

    const nextItems = [];
    for (const file of selected.slice(0, remaining)) {
      if (file.size > MAX_FILE_BYTES) {
        notifyError(`"${file.name}" is larger than 10 MB.`);
        continue;
      }
      const isImage = file.type.startsWith("image/") && !file.type.includes("svg");
      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        isImage,
        previewUrl: isImage ? URL.createObjectURL(file) : "",
      });
    }
    if (nextItems.length) {
      setPendingFiles((prev) => [...prev, ...nextItems]);
    }
  };

  const removePendingFile = (id) => {
    setPendingFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSend = async () => {
    const text = draft.trim();
    const hasFiles = isAdmin && pendingFiles.length > 0;
    if ((!text && !hasFiles) || !activeId || sending) return;
    if (text.length > MAX_MESSAGE_CHARS) {
      notifyError(`Message cannot exceed ${MAX_MESSAGE_CHARS} characters.`);
      return;
    }

    setSending(true);
    emitTyping(false);
    const replyToId = replyTo?._id || "";

    try {
      if (hasFiles) {
        const formData = new FormData();
        formData.append("text", text);
        if (replyToId) formData.append("replyToId", replyToId);
        for (const item of pendingFiles) {
          formData.append("files", item.file);
        }
        const res = await apiRequest(`/chat/conversations/${activeId}/attachments`, {
          method: "POST",
          token,
          body: formData,
        });
        const msg = res?.data?.message;
        if (msg) {
          setMessages((prev) =>
            prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
          );
          scrollToBottom(true);
        }
        clearPendingFiles();
      } else if (chat?.socket?.connected) {
        const res = await new Promise((resolve) => {
          chat.socket.timeout(7000).emit(
            "chat:send",
            { conversationId: activeId, text, replyToId },
            (err, ack) => {
              if (err) resolve({ ok: false, message: "Request timed out." });
              else resolve(ack || { ok: false, message: "Could not send message." });
            }
          );
        });
        if (!res?.ok) throw new Error(res?.message || "Could not send message.");
        if (res.message) {
          setMessages((prev) =>
            prev.some((m) => m._id === res.message._id) ? prev : [...prev, res.message]
          );
          scrollToBottom(true);
        }
      } else {
        const res = await apiRequest(`/chat/conversations/${activeId}/messages`, {
          method: "POST",
          token,
          body: { text, replyToId },
        });
        const msg = res?.data?.message;
        if (msg) {
          setMessages((prev) =>
            prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
          );
          scrollToBottom(true);
        }
      }
      setDraft("");
      setReplyTo(null);
      setShowCanned(false);
      textareaRef.current?.focus();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not send message.");
      }
    } finally {
      setSending(false);
    }
  };

  const updateMeta = async (patch, successMsg = "") => {
    if (!activeConv) return;
    try {
      const res = await apiRequest(`/chat/conversations/${activeConv._id}/meta`, {
        method: "PATCH",
        token,
        body: patch,
      });
      const updated = res?.data;
      if (updated) {
        setConversations((prev) => {
          const next = prev.map((c) =>
            c._id === activeConv._id
              ? {
                  ...c,
                  status: updated.status,
                  pinned: updated.pinned,
                  adminNote: isAdmin ? updated.adminNote : c.adminNote,
                  tags: isAdmin ? updated.tags : c.tags,
                }
              : c
          );
          next.sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            return new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime();
          });
          return next;
        });
      }
      if (successMsg) notifySuccess(successMsg);
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not update conversation.");
      }
    }
  };

  const handleSaveNote = async () => {
    setSavingNote(true);
    await updateMeta({ adminNote: noteDraft }, "Internal note saved.");
    setSavingNote(false);
  };

  const handleToggleTag = async (tag) => {
    if (!activeConv) return;
    const current = Array.isArray(activeConv.tags) ? activeConv.tags : [];
    const next = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag].slice(0, 6);
    await updateMeta({ tags: next });
  };

  const handleAddCustomTag = async (e) => {
    e.preventDefault();
    const cleaned = customTag.trim().slice(0, 24);
    if (!cleaned) return;
    await handleToggleTag(cleaned);
    setCustomTag("");
  };

  const handleDeleteMessage = async (msg) => {
    const confirmed = await confirmAction({
      heading: "Delete message",
      title: "Delete this message?",
      message: "This will replace the message text with 'This message was deleted.' for everyone.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await apiRequest(`/chat/conversations/${activeId}/messages/${msg._id}`, {
        method: "DELETE",
        token,
      });
      setMessages((prev) =>
        prev.map((m) =>
          m._id === msg._id
            ? { ...m, isDeleted: true, text: "This message was deleted." }
            : m
        )
      );
      notifySuccess("Message deleted.");
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not delete message.");
      }
    }
  };

  const handleDeleteConversation = async () => {
    if (!activeConv || !isAdmin) return;
    const confirmed = await confirmAction({
      heading: "Delete conversation",
      title: `Delete chat with ${activeConv.peer?.name || "this user"}?`,
      message: "All messages in this conversation will be permanently removed.",
      confirmLabel: "Delete chat",
      cancelLabel: "Cancel",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await apiRequest(`/chat/conversations/${activeConv._id}`, {
        method: "DELETE",
        token,
      });
      setConversations((prev) => prev.filter((c) => c._id !== activeConv._id));
      setActiveId("");
      setMessages([]);
      setShowInfoDrawer(false);
      notifySuccess("Conversation deleted.");
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not delete conversation.");
      }
    }
  };

  const copyMessageText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      notifySuccess("Message copied.");
    } catch {
      notifyInfo("Could not copy message.");
    }
  };

  const filteredConversations = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filterTab === "unread" && !(c.unreadCount > 0)) return false;
      if (filterTab === "open" && c.status !== "open") return false;
      if (filterTab === "resolved" && c.status !== "resolved") return false;
      if (filterTab === "pinned" && !c.pinned) return false;
      if (!q) return true;
      return [
        c.peer?.name,
        c.peer?.email,
        c.peer?.companyName,
        c.lastMessageText,
        ...(c.tags || []),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [conversations, filterTab, listSearch]);

  const supportConvs = useMemo(
    () => filteredConversations.filter((c) => c.type === "support"),
    [filteredConversations]
  );
  const teamConvs = useMemo(
    () => filteredConversations.filter((c) => c.type === "company_team"),
    [filteredConversations]
  );

  // Contacts who don't already have an open conversation yet (for Business Owner/Employee quick start)
  const unstartedTeamContacts = useMemo(() => {
    if (isAdmin) return [];
    const existingPeerIds = new Set(
      conversations
        .filter((c) => c.type === "company_team")
        .map((c) => String(c.peer?._id || ""))
    );
    const q = listSearch.trim().toLowerCase();
    return contacts.filter((u) => {
      if (existingPeerIds.has(String(u._id))) return false;
      if (!q) return true;
      return `${u.name} ${u.email}`.toLowerCase().includes(q);
    });
  }, [contacts, conversations, isAdmin, listSearch]);

  // All users without an active support thread yet (visible ONLY to SuperAdmin in left sidebar)
  const unstartedAdminUsers = useMemo(() => {
    if (!isAdmin || filterTab !== "all") return [];
    const existingPeerIds = new Set(
      conversations
        .filter((c) => c.type === "support")
        .map((c) => String(c.peer?._id || c.customerUserId || ""))
    );
    const q = listSearch.trim().toLowerCase();
    return contacts.filter((u) => {
      if (existingPeerIds.has(String(u._id))) return false;
      if (!q) return true;
      return `${u.name} ${u.email} ${u.companyName || ""}`.toLowerCase().includes(q);
    });
  }, [contacts, conversations, isAdmin, filterTab, listSearch]);

  const filteredNewChatContacts = useMemo(() => {
    const q = newChatSearch.trim().toLowerCase();
    return contacts.filter((u) => {
      if (!q) return true;
      return `${u.name} ${u.email} ${u.companyName}`.toLowerCase().includes(q);
    });
  }, [contacts, newChatSearch]);

  const unreadCountTotal = useMemo(
    () => conversations.reduce((sum, c) => sum + Number(c.unreadCount || 0), 0),
    [conversations]
  );

  const isReadByPeer = (msg) => {
    if (!activeConv || !msg?.readBy) return false;
    if (isAdmin) {
      return msg.readBy.some((r) => r !== "superadmin");
    }
    if (activeConv.type === "support") {
      return msg.readBy.includes("superadmin");
    }
    return msg.readBy.some((r) => r !== currentUserId);
  };

  const renderConversationRow = (conv) => {
    const active = conv._id === activeId;
    const online = isPeerOnline(conv);
    return (
      <button
        key={conv._id}
        type="button"
        onClick={() => {
          setActiveId(conv._id);
          setShowMobileThread(true);
        }}
        className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 px-3 py-2.5 text-left outline-none transition ${
          active
            ? "bg-gradient-to-r from-[#fef2c2] to-[#faecc0] shadow-[inset_0_0_0_1px_rgba(234,179,8,0.38)]"
            : "bg-transparent hover:bg-[#f5efe0]/85"
        }`}
      >
        <AvatarBubble peer={conv.peer} online={online} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <strong className="truncate text-[13px] font-bold text-[#1e1d1a]">
                {conv.peer?.name || "User"}
              </strong>
              {conv.pinned && (
                <Pin size={11} className="shrink-0 text-[#b45309]" />
              )}
            </div>
            <span className="shrink-0 text-[10.5px] font-medium text-[#8a8272]">
              {formatShortDate(conv.lastMessageAt)}
            </span>
          </div>

          <div className="mt-0.5 flex items-center justify-between gap-2">
            <p className="m-0 truncate text-[12px] text-[#6d675b]">
              {conv.lastMessageText || "Start a conversation…"}
            </p>
            {conv.unreadCount > 0 ? (
              <span className="flex h-[19px] min-w-[19px] shrink-0 items-center justify-center rounded-full bg-[#eab308] px-1.5 text-[10.5px] font-extrabold text-[#1e1d1a]">
                {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
              </span>
            ) : conv.status === "resolved" && isAdmin ? (
              <CheckCircle2 size={13} className="shrink-0 text-[#15803d]" />
            ) : null}
          </div>

          {isAdmin && (conv.tags?.length > 0 || conv.peer?.companyName) && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {conv.peer?.companyName && (
                <span className="inline-flex max-w-[120px] items-center gap-1 truncate rounded-md bg-[#e0f2fe] px-1.5 py-0.5 text-[9.5px] font-bold text-[#0369a1]">
                  <Building2 size={9} />
                  {conv.peer.companyName}
                </span>
              )}
              {(conv.tags || []).slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#f1ead8] px-1.5 py-0.5 text-[9.5px] font-bold text-[#6c6042]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </button>
    );
  };

  if (loading) {
    return (
      <div className="bq-bento px-8 py-12">
        <Loader variant="compact" label="Loading messages" />
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      {!compact && (
        <PageHeader
          breadcrumbs={breadcrumbs}
          title={title}
          subtitle={
            isAdmin
              ? `${conversations.length} conversations · ${unreadCountTotal} unread`
              : isBusinessOwner
                ? "Chat live with Blinq Support or your company team members."
                : isBusinessEmployee
                  ? "Chat live with Blinq Support or your business owner."
                  : "Direct real-time chat with Blinq Support."
          }
          actions={
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold ${
                  chat?.connected
                    ? "border-[#ccead9] bg-[#eefaf3] text-[#0f6f52]"
                    : "border-[#ebe2cc] bg-[#fffdf8] text-[#7a7364]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    chat?.connected ? "bg-[#16a34a]" : "bg-[#b8af9c]"
                  }`}
                />
                {chat?.connected ? "Live connected" : "Connecting…"}
              </span>
              {(isAdmin || isBusinessOwner) && (
                <button
                  type="button"
                  onClick={() => setShowNewChat(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[13px] border-0 bg-gradient-to-b from-[#fde047] to-[#eab308] px-3.5 py-2 text-[12.5px] font-bold text-[#1e1d1a] shadow-[0_8px_18px_-8px_rgba(234,179,8,0.65)] transition hover:brightness-[1.03]"
                >
                  <MessageSquarePlus size={15} />
                  {isAdmin ? "New chat" : "Message team"}
                </button>
              )}
            </div>
          }
        />
      )}

      {/* Main Split Chat Container */}
      <div
        className="bq-bento flex overflow-hidden rounded-[24px] p-0"
        style={{ height: compact ? "600px" : "calc(100vh - 210px)", minHeight: "540px", maxHeight: "760px" }}
      >
        {/* LEFT PANE: Conversations & Contacts */}
        <aside
          className={`${
            showMobileThread ? "hidden md:flex" : "flex"
          } w-full shrink-0 flex-col border-0 border-r border-solid border-[#ebe3d0] bg-[#fbf7ec] md:w-[300px] lg:w-[324px]`}
        >
          {/* Left Header */}
          <div className="flex flex-col gap-2.5 border-0 border-b border-solid border-[#ebe3d0] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-extrabold text-[#1e1d1a]">
                  {isAdmin ? "Support Inbox" : "Conversations"}
                </span>
                {unreadCountTotal > 0 && (
                  <span className="rounded-full bg-[#fef08a] px-2 py-0.5 text-[10.5px] font-extrabold text-[#713f12]">
                    {unreadCountTotal} new
                  </span>
                )}
              </div>
              <button
                type="button"
                title="Refresh"
                onClick={() => void loadConversations({ silent: true })}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[#6f6a5f] hover:bg-[#efe7d4] hover:text-[#1e1d1a]"
              >
                <RotateCcw size={13} />
              </button>
            </div>

            {(isAdmin || isBusinessOwner || conversations.length > 2) && (
              <div className="flex h-9 items-center gap-2 rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-2.5 focus-within:border-[#eab308]">
                <Search size={14} className="shrink-0 text-[#8a8272]" />
                <input
                  type="search"
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  placeholder={isAdmin ? "Search user, email, message…" : "Search chats…"}
                  className="w-full border-0 bg-transparent text-[12.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
                />
              </div>
            )}

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-1">
                {[
                  { id: "all", label: "All" },
                  { id: "unread", label: "Unread" },
                  { id: "open", label: "Open" },
                  { id: "resolved", label: "Resolved" },
                  { id: "pinned", label: "Pinned" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`cursor-pointer rounded-full border-0 px-2.5 py-1 text-[11px] font-bold transition ${
                      filterTab === tab.id
                        ? "bg-[#1e1d1a] text-[#fffdf8]"
                        : "bg-[#efe8d7] text-[#5e5645] hover:bg-[#e7ddc5]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Left Scroll List */}
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-2.5">
            {isAdmin ? (
              <>
                {filteredConversations.length > 0 && (
                  <>
                    <p className="m-0 px-2 pt-1 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#8d8576]">
                      Active chats ({filteredConversations.length})
                    </p>
                    {filteredConversations.map(renderConversationRow)}
                  </>
                )}

                {unstartedAdminUsers.length > 0 && (
                  <>
                    <p className="m-0 mt-3 flex items-center gap-1.5 px-2 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#8d8576]">
                      <Users size={11} />
                      All users ({unstartedAdminUsers.length})
                    </p>
                    {unstartedAdminUsers.map((person) => (
                      <button
                        key={person._id}
                        type="button"
                        onClick={() => void startChatWithContact("support", person._id)}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2 text-left outline-none transition hover:bg-[#f5efe0]/85"
                      >
                        <AvatarBubble
                          peer={person}
                          online={Boolean(chat?.onlineMap?.[person._id] ?? person.online)}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <strong className="truncate text-[12.5px] font-bold text-[#1e1d1a]">
                              {person.name}
                            </strong>
                            {person.role === "admin" && (
                              <span className="shrink-0 rounded-md bg-[#ede9fe] px-1.5 py-0.5 text-[9px] font-bold text-[#6d28d9]">
                                Admin
                              </span>
                            )}
                            {person.isActive === false && (
                              <span className="shrink-0 rounded-md bg-[#fee2e2] px-1.5 py-0.5 text-[9px] font-bold text-[#b91c1c]">
                                Inactive
                              </span>
                            )}
                          </div>
                          <span className="block truncate text-[11px] text-[#8a8272]">
                            {person.email || "Tap to start chat"}
                          </span>
                        </div>
                      </button>
                    ))}
                  </>
                )}

                {filteredConversations.length === 0 && unstartedAdminUsers.length === 0 && (
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                    <MessageCircle size={26} className="text-[#b5ab98]" />
                    <p className="m-0 text-[12.5px] font-medium text-[#7a7364]">
                      No matching conversations or users.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowNewChat(true)}
                      className="cursor-pointer rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-1.5 text-[12px] font-bold text-[#1e1d1a] hover:bg-white"
                    >
                      Start new chat
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="m-0 px-2 pt-1 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#8d8576]">
                  Official Support
                </p>
                {supportConvs.map(renderConversationRow)}

                {(isBusinessOwner || isBusinessEmployee) && (
                  <>
                    <p className="m-0 mt-3 flex items-center gap-1.5 px-2 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#8d8576]">
                      <Users size={11} />
                      {isBusinessOwner ? "Company Team" : "Business Owner"}
                    </p>
                    {teamConvs.map(renderConversationRow)}
                    {unstartedTeamContacts.map((person) => (
                      <button
                        key={person._id}
                        type="button"
                        onClick={() => void startChatWithContact("company_team", person._id)}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2 text-left outline-none transition hover:bg-[#f5efe0]/85"
                      >
                        <AvatarBubble
                          peer={person}
                          online={Boolean(chat?.onlineMap?.[person._id] ?? person.online)}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <strong className="block truncate text-[12.5px] font-bold text-[#1e1d1a]">
                            {person.name}
                          </strong>
                          <span className="block truncate text-[11px] text-[#8a8272]">
                            Tap to start chatting
                          </span>
                        </div>
                      </button>
                    ))}
                    {teamConvs.length === 0 && unstartedTeamContacts.length === 0 && (
                      <p className="m-0 px-3 py-2 text-[11.5px] text-[#8d8576]">
                        {isBusinessOwner
                          ? "Add team members in the Team tab to chat with them here."
                          : "No business owner linked."}
                      </p>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </aside>

        {/* CENTER PANE: Active Thread */}
        <main
          className={`${
            showMobileThread ? "flex" : "hidden md:flex"
          } relative min-w-0 flex-1 flex-col bg-[#fffdf8]`}
        >
          {activeConv ? (
            <>
              {/* Thread Header */}
              <header className="flex shrink-0 items-center justify-between gap-3 border-0 border-b border-solid border-[#ebe3d0] bg-[#fffdf8] px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    aria-label="Back to conversations"
                    onClick={() => setShowMobileThread(false)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 bg-[#f5efe0] text-[#1e1d1a] md:hidden"
                  >
                    <X size={15} />
                  </button>
                  <AvatarBubble peer={activeConv.peer} online={isPeerOnline(activeConv)} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="truncate text-[14.5px] font-extrabold text-[#1e1d1a]">
                        {activeConv.peer?.name || "Conversation"}
                      </strong>
                      {isAdmin && (
                        <StatusPill
                          tone={activeConv.status === "resolved" ? "mint" : "butter"}
                          dot={false}
                        >
                          {activeConv.status === "resolved" ? "Resolved" : "Open"}
                        </StatusPill>
                      )}
                    </div>
                    <span className="block truncate text-[11.5px] font-medium text-[#7a7364]">
                      {typingInfo ? (
                        <span className="font-semibold text-[#15803d]">
                          {typingInfo.name} is typing…
                        </span>
                      ) : isPeerOnline(activeConv) ? (
                        <span className="text-[#15803d]">Online</span>
                      ) : (
                        "Offline"
                      )}
                      {" · "}
                      {activeConv.peer?.companyName ||
                        prettyRole(activeConv.peer?.accountType, activeConv.peer?.role)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    title="Search in chat"
                    onClick={() => {
                      setThreadSearchOpen((v) => !v);
                      if (threadSearchOpen) {
                        setThreadSearch("");
                        void loadMessages(activeConv._id, { q: "" });
                      }
                    }}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 transition ${
                      threadSearchOpen
                        ? "bg-[#fef08a] text-[#1e1d1a]"
                        : "bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0] hover:text-[#1e1d1a]"
                    }`}
                  >
                    <Search size={15} />
                  </button>
                  <button
                    type="button"
                    title={activeConv.pinned ? "Unpin chat" : "Pin chat"}
                    onClick={() =>
                      void updateMeta(
                        { pinned: !activeConv.pinned },
                        activeConv.pinned ? "Unpinned." : "Chat pinned."
                      )
                    }
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 transition ${
                      activeConv.pinned
                        ? "bg-[#fef08a] text-[#92400e]"
                        : "bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0] hover:text-[#1e1d1a]"
                    }`}
                  >
                    {activeConv.pinned ? <PinOff size={15} /> : <Pin size={15} />}
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        title={
                          activeConv.status === "resolved"
                            ? "Reopen conversation"
                            : "Mark as resolved"
                        }
                        onClick={() =>
                          void updateMeta(
                            {
                              status:
                                activeConv.status === "resolved" ? "open" : "resolved",
                            },
                            activeConv.status === "resolved"
                              ? "Conversation reopened."
                              : "Marked as resolved."
                          )
                        }
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 transition ${
                          activeConv.status === "resolved"
                            ? "bg-[#dcfce7] text-[#15803d]"
                            : "bg-transparent text-[#6f6a5f] hover:bg-[#dcfce7] hover:text-[#15803d]"
                        }`}
                      >
                        <CheckCircle2 size={15} />
                      </button>
                      <button
                        type="button"
                        title="Customer details & notes"
                        onClick={() => setShowInfoDrawer((v) => !v)}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 transition ${
                          showInfoDrawer
                            ? "bg-[#fef08a] text-[#1e1d1a]"
                            : "bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0] hover:text-[#1e1d1a]"
                        }`}
                      >
                        <Info size={15} />
                      </button>
                      <button
                        type="button"
                        title="Delete conversation"
                        onClick={() => void handleDeleteConversation()}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-[#8a8272] transition hover:bg-[#fee2e2] hover:text-[#b91c1c]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </header>

              {/* In-Thread Search Bar */}
              {threadSearchOpen && (
                <div className="flex shrink-0 items-center gap-2 border-0 border-b border-solid border-[#ebe3d0] bg-[#fbf7ec] px-4 py-2">
                  <Search size={14} className="text-[#8a8272]" />
                  <input
                    type="search"
                    autoFocus
                    value={threadSearch}
                    onChange={(e) => setThreadSearch(e.target.value)}
                    placeholder="Search messages in this chat…"
                    className="w-full border-0 bg-transparent text-[12.5px] font-medium text-[#1e1d1a] outline-none"
                  />
                  {threadSearch && (
                    <button
                      type="button"
                      onClick={() => setThreadSearch("")}
                      className="cursor-pointer border-0 bg-transparent text-[11.5px] font-bold text-[#a16207]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}

              {/* Message Feed */}
              <div
                ref={scrollContainerRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
                  setShowScrollBottom(dist > 220);
                }}
                className="relative flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4 sm:px-5"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(214,200,168,0.28) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              >
                {hasMore && (
                  <div className="mb-2 flex justify-center">
                    <button
                      type="button"
                      disabled={loadingOlder}
                      onClick={() => {
                        const first = messages[0];
                        if (first?.createdAt) {
                          void loadMessages(activeConv._id, {
                            before: first.createdAt,
                            q: threadSearch,
                            appendOlder: true,
                          });
                        }
                      }}
                      className="cursor-pointer rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] px-3.5 py-1 text-[11.5px] font-semibold text-[#5e5645] shadow-xs hover:bg-white disabled:opacity-50"
                    >
                      {loadingOlder ? "Loading…" : "Load older messages"}
                    </button>
                  </div>
                )}

                {loadingMessages ? (
                  <div className="flex flex-1 items-center justify-center">
                    <Loader variant="compact" label="Loading chat" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#a16207]">
                      <MessageCircle size={22} />
                    </div>
                    <strong className="text-[14px] font-extrabold text-[#1e1d1a]">
                      {threadSearch
                        ? "No matching messages"
                        : `Start chatting with ${activeConv.peer?.name || "Support"}`}
                    </strong>
                    <p className="m-0 max-w-[300px] text-[12px] text-[#7a7364]">
                      {threadSearch
                        ? "Try a different keyword."
                        : "Send a text message below. Messages deliver in real time."}
                    </p>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMine = isAdmin
                      ? msg.senderRole === "superadmin"
                      : String(msg.senderId) === currentUserId;
                    const prev = messages[idx - 1];
                    const showDay =
                      !prev ||
                      new Date(prev.createdAt).toDateString() !==
                        new Date(msg.createdAt).toDateString();

                    return (
                      <div key={msg._id} className="flex flex-col">
                        {showDay && (
                          <div className="my-3 flex justify-center">
                            <span className="rounded-full border border-solid border-[#ebe3d0] bg-[#fbf7ec] px-3 py-0.5 text-[10.5px] font-bold text-[#7a7364]">
                              {formatDayDivider(msg.createdAt)}
                            </span>
                          </div>
                        )}
                        <div
                          className={`group flex items-end gap-1.5 ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          {/* Hover Actions (left side for sent) */}
                          {isMine && !msg.isDeleted && (
                            <div className="mb-1 hidden items-center gap-0.5 rounded-lg border border-solid border-[#ebe3d0] bg-[#fffdf8] p-0.5 shadow-xs group-hover:flex">
                              <button
                                type="button"
                                title="Reply"
                                onClick={() => setReplyTo(msg)}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0]"
                              >
                                <CornerUpLeft size={12} />
                              </button>
                              <button
                                type="button"
                                title="Copy"
                                onClick={() => void copyMessageText(msg.text)}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0]"
                              >
                                <Copy size={12} />
                              </button>
                              <button
                                type="button"
                                title="Delete"
                                onClick={() => void handleDeleteMessage(msg)}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#b91c1c] hover:bg-[#fee2e2]"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          )}

                          <div
                            className={`max-w-[78%] rounded-[18px] px-3.5 py-2.5 shadow-[0_2px_6px_rgba(30,29,26,0.04)] sm:max-w-[68%] ${
                              msg.isDeleted
                                ? "border border-dashed border-[#d8cfb9] bg-[#f7f3e8] italic text-[#8a8272]"
                                : isMine
                                  ? "rounded-br-[6px] border border-solid border-[#f1d97a] bg-gradient-to-br from-[#fef3c7] to-[#fde68a] text-[#1e1d1a]"
                                  : "rounded-bl-[6px] border border-solid border-[#ebe3d0] bg-white text-[#1e1d1a]"
                            }`}
                          >
                            {msg.replyTo && (
                              <div className="mb-1.5 rounded-xl border-0 border-l-[3px] border-solid border-[#d97706] bg-black/[0.04] px-2.5 py-1 text-[11px]">
                                <strong className="block text-[#92400e]">
                                  {msg.replyTo.senderName}
                                </strong>
                                <span className="line-clamp-1 text-[#5e584d]">
                                  {msg.replyTo.text}
                                </span>
                              </div>
                            )}

                            {!isMine && isAdmin && (
                              <span className="mb-0.5 block text-[10.5px] font-bold text-[#926100]">
                                {msg.senderName}
                              </span>
                            )}

                            {!msg.isDeleted && Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                              <div className="mb-1.5 flex flex-col gap-1.5">
                                {msg.attachments.map((att, attIdx) => {
                                  const fileUrl = apiAssetUrl(att.url);
                                  if (att.kind === "image") {
                                    return (
                                      <button
                                        key={`${att.url}-${attIdx}`}
                                        type="button"
                                        onClick={() =>
                                          setLightboxImage({ url: fileUrl, name: att.name })
                                        }
                                        className="block cursor-pointer overflow-hidden rounded-xl border border-solid border-black/10 bg-black/5 p-0 text-left"
                                      >
                                        <img
                                          src={fileUrl}
                                          alt={att.name || "Chat image"}
                                          loading="lazy"
                                          className="block max-h-[240px] w-full max-w-[260px] object-cover transition hover:opacity-95"
                                        />
                                      </button>
                                    );
                                  }
                                  return (
                                    <a
                                      key={`${att.url}-${attIdx}`}
                                      href={fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      download={att.name || "document"}
                                      className="flex min-w-[190px] max-w-[260px] items-center gap-2.5 rounded-xl border border-solid border-black/10 bg-white/75 px-3 py-2 text-[#1e1d1a] no-underline transition hover:bg-white"
                                    >
                                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fef08a] text-[#92400e]">
                                        <FileText size={16} />
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <strong className="block truncate text-[12px] font-bold">
                                          {att.name || "Document"}
                                        </strong>
                                        <span className="block text-[10.5px] text-[#7a7364]">
                                          {formatFileSize(att.size)}
                                        </span>
                                      </span>
                                      <Download size={14} className="shrink-0 text-[#6f6a5f]" />
                                    </a>
                                  );
                                })}
                              </div>
                            )}

                            {msg.text && (
                              <p className="m-0 whitespace-pre-wrap break-words text-[13.5px] leading-[1.45]">
                                {msg.text}
                              </p>
                            )}

                            <div
                              className={`mt-1 flex items-center gap-1 text-[10px] font-semibold ${
                                isMine ? "justify-end text-[#7c651c]" : "justify-end text-[#9a9282]"
                              }`}
                            >
                              <span>{formatTime(msg.createdAt)}</span>
                              {isMine && !msg.isDeleted && (
                                isReadByPeer(msg) ? (
                                  <CheckCheck size={12} className="text-[#0f766e]" />
                                ) : (
                                  <Check size={12} />
                                )
                              )}
                            </div>
                          </div>

                          {/* Hover Actions (right side for received) */}
                          {!isMine && !msg.isDeleted && (
                            <div className="mb-1 hidden items-center gap-0.5 rounded-lg border border-solid border-[#ebe3d0] bg-[#fffdf8] p-0.5 shadow-xs group-hover:flex">
                              <button
                                type="button"
                                title="Reply"
                                onClick={() => setReplyTo(msg)}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0]"
                              >
                                <CornerUpLeft size={12} />
                              </button>
                              <button
                                type="button"
                                title="Copy"
                                onClick={() => void copyMessageText(msg.text)}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0]"
                              >
                                <Copy size={12} />
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  title="Delete"
                                  onClick={() => void handleDeleteMessage(msg)}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#b91c1c] hover:bg-[#fee2e2]"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {typingInfo && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-1.5 rounded-2xl border border-solid border-[#ebe3d0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#6f6a5f] shadow-xs">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#eab308]" />
                      <span
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#eab308]"
                        style={{ animationDelay: "120ms" }}
                      />
                      <span
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#eab308]"
                        style={{ animationDelay: "240ms" }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {showScrollBottom && (
                <button
                  type="button"
                  onClick={() => scrollToBottom(true)}
                  aria-label="Scroll to latest message"
                  className="absolute bottom-[94px] right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] text-[#1e1d1a] shadow-md hover:bg-[#fef3c7]"
                >
                  <ArrowDown size={16} />
                </button>
              )}

              {/* Quick Canned Replies (SuperAdmin) */}
              {isAdmin && showCanned && (
                <div className="flex shrink-0 flex-wrap gap-1.5 border-0 border-t border-solid border-[#ebe3d0] bg-[#fbf7ec] px-4 py-2">
                  {CANNED_REPLIES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setDraft(item.text);
                        setShowCanned(false);
                        textareaRef.current?.focus();
                      }}
                      className="cursor-pointer rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-1 text-[11.5px] font-semibold text-[#3c382f] transition hover:border-[#eab308] hover:bg-[#fef9c3]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Reply-To Preview Bar */}
              {replyTo && (
                <div className="flex shrink-0 items-center justify-between gap-2 border-0 border-t border-solid border-[#ebe3d0] bg-[#fbf7ec] px-4 py-2">
                  <div className="min-w-0 border-0 border-l-[3px] border-solid border-[#eab308] pl-2.5 text-[12px]">
                    <strong className="block text-[#92400e]">
                      Replying to {replyTo.senderName}
                    </strong>
                    <span className="line-clamp-1 text-[#5e584d]">{replyTo.text}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Cancel reply"
                    onClick={() => setReplyTo(null)}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#6f6a5f] hover:bg-[#efe7d4]"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Pending Attachment Previews (SuperAdmin ONLY) */}
              {isAdmin && pendingFiles.length > 0 && (
                <div className="flex shrink-0 flex-wrap gap-2 border-0 border-t border-solid border-[#ebe3d0] bg-[#fbf7ec] px-4 py-2.5">
                  {pendingFiles.map((item) => (
                    <div
                      key={item.id}
                      className="relative flex items-center gap-2 rounded-xl border border-solid border-[#e3dac6] bg-white p-1.5 pr-7 shadow-2xs"
                    >
                      {item.isImage && item.previewUrl ? (
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#fef08a] text-[#92400e]">
                          <FileText size={16} />
                        </span>
                      )}
                      <div className="max-w-[140px] leading-tight">
                        <strong className="block truncate text-[11.5px] font-bold text-[#1e1d1a]">
                          {item.file.name}
                        </strong>
                        <span className="text-[10px] text-[#8a8272]">
                          {formatFileSize(item.file.size)}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.file.name}`}
                        onClick={() => removePendingFile(item.id)}
                        className="absolute right-1 top-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border-0 bg-[#f5efe0] text-[#5e5645] hover:bg-[#fee2e2] hover:text-[#b91c1c]"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Composer (Attachments strictly SuperAdmin ONLY; all other users text-only) */}
              <div className="shrink-0 border-0 border-t border-solid border-[#ebe3d0] bg-[#fffdf8] px-3.5 py-3">
                <div className="flex items-end gap-1.5 rounded-2xl border border-solid border-[#e3dac6] bg-[#fbf8f1] p-1.5 pl-3 focus-within:border-[#eab308] focus-within:bg-white">
                  {isAdmin && (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept={ALLOWED_CHAT_FILE_ACCEPT}
                        onChange={handleSelectFiles}
                        className="hidden"
                      />
                      <button
                        type="button"
                        title="Attach image or document (SuperAdmin only)"
                        onClick={() => fileInputRef.current?.click()}
                        className="mb-0.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-[#6f6a5f] transition hover:bg-[#fef08a] hover:text-[#1e1d1a]"
                      >
                        <Paperclip size={16} />
                      </button>
                      <button
                        type="button"
                        title="Quick replies"
                        onClick={() => setShowCanned((v) => !v)}
                        className={`mb-0.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 transition ${
                          showCanned
                            ? "bg-[#fef08a] text-[#1e1d1a]"
                            : "bg-transparent text-[#6f6a5f] hover:bg-[#efe8d7]"
                        }`}
                      >
                        <MoreHorizontal size={16} />
                      </button>
                    </>
                  )}
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    maxLength={MAX_MESSAGE_CHARS}
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      emitTyping(e.target.value.trim().length > 0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                    placeholder={
                      activeConv.peer?.name
                        ? `Write a message to ${activeConv.peer.name}…`
                        : "Write a message…"
                    }
                    className="max-h-28 min-h-[36px] flex-1 resize-none border-0 bg-transparent py-2 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
                  />
                  {draft.length > 1600 && (
                    <span className="mb-2 text-[10.5px] font-semibold text-[#b45309]">
                      {draft.length}/{MAX_MESSAGE_CHARS}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={(!draft.trim() && !(isAdmin && pendingFiles.length > 0)) || sending}
                    onClick={() => void handleSend()}
                    aria-label="Send message"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#1e1d1a] shadow-[0_6px_14px_-6px_rgba(234,179,8,0.7)] transition hover:brightness-[1.03] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Send size={15} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#a16207]">
                <MessageCircle size={26} />
              </div>
              <strong className="text-[16px] font-extrabold text-[#1e1d1a]">
                Select a conversation
              </strong>
              <p className="m-0 max-w-[320px] text-[13px] text-[#7a7364]">
                {isAdmin
                  ? "Pick a customer from the inbox or start a new support conversation."
                  : "Choose Blinq Support or a team member on the left to start chatting."}
              </p>
            </div>
          )}
        </main>

        {/* RIGHT PANE: SuperAdmin Customer Info & Internal Notes Drawer */}
        {isAdmin && showInfoDrawer && activeConv && (
          <aside className="hidden w-[290px] shrink-0 flex-col gap-4 overflow-y-auto border-0 border-l border-solid border-[#ebe3d0] bg-[#fbf7ec] p-4 xl:flex">
            <div className="flex items-center justify-between">
              <strong className="text-[13px] font-extrabold text-[#1e1d1a]">
                Customer details
              </strong>
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setShowInfoDrawer(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[#6f6a5f] hover:bg-[#efe7d4]"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-[#ebe3d0] bg-[#fffdf8] p-4 text-center">
              <AvatarBubble
                peer={activeConv.peer}
                online={isPeerOnline(activeConv)}
                size="lg"
              />
              <div>
                <strong className="block text-[14.5px] font-extrabold text-[#1e1d1a]">
                  {activeConv.peer?.name || "User"}
                </strong>
                <span className="mt-0.5 block text-[11.5px] text-[#7a7364]">
                  {prettyRole(activeConv.peer?.accountType, activeConv.peer?.role)}
                </span>
              </div>
              <StatusPill
                tone={activeConv.status === "resolved" ? "mint" : "butter"}
                dot={false}
              >
                {activeConv.status === "resolved" ? "Resolved" : "Open ticket"}
              </StatusPill>
            </div>

            {/* Contact & Orders */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-solid border-[#ebe3d0] bg-[#fffdf8] p-3.5 text-[12px]">
              <div className="flex items-center gap-2 text-[#4f4b42]">
                <Mail size={13} className="shrink-0 text-[#926100]" />
                <span className="truncate">{activeConv.peer?.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-[#4f4b42]">
                <Phone size={13} className="shrink-0 text-[#926100]" />
                <span>{activeConv.peer?.phone || "—"}</span>
              </div>
              {activeConv.peer?.companyName && (
                <div className="flex items-center gap-2 text-[#4f4b42]">
                  <Building2 size={13} className="shrink-0 text-[#926100]" />
                  <span className="truncate font-semibold">{activeConv.peer.companyName}</span>
                </div>
              )}
              <div className="mt-1 grid grid-cols-2 gap-2 border-0 border-t border-solid border-[#f0e8d6] pt-2.5">
                <div>
                  <span className="block text-[10.5px] font-semibold text-[#8d8576]">
                    Orders
                  </span>
                  <strong className="flex items-center gap-1 text-[13.5px] font-extrabold text-[#1e1d1a]">
                    <ShoppingBag size={12} className="text-[#926100]" />
                    {activeConv.peer?.ordersCount || 0}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10.5px] font-semibold text-[#8d8576]">
                    Total spent
                  </span>
                  <strong className="text-[13.5px] font-extrabold text-[#1e1d1a]">
                    {formatINR(activeConv.peer?.totalSpent || 0)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Conversation Tags */}
            <div className="flex flex-col gap-2 rounded-2xl border border-solid border-[#ebe3d0] bg-[#fffdf8] p-3.5">
              <strong className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#1e1d1a]">
                <Tag size={13} className="text-[#926100]" /> Tags
              </strong>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_TAGS.map((tag) => {
                  const selected = (activeConv.tags || []).includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => void handleToggleTag(tag)}
                      className={`cursor-pointer rounded-full border-0 px-2.5 py-0.5 text-[11px] font-bold transition ${
                        selected
                          ? "bg-[#eab308] text-[#1e1d1a]"
                          : "bg-[#f2ebda] text-[#5e5645] hover:bg-[#e8dec7]"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <form onSubmit={handleAddCustomTag} className="mt-1 flex gap-1.5">
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder="Add custom tag…"
                  className="min-w-0 flex-1 rounded-lg border border-solid border-[#e3dac6] bg-[#fbf8f1] px-2.5 py-1 text-[11.5px] outline-none focus:border-[#eab308]"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg border-0 bg-[#1e1d1a] px-2.5 py-1 text-[11px] font-bold text-[#fffdf8]"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Private Internal Note */}
            <div className="flex flex-col gap-2 rounded-2xl border border-solid border-[#ebe3d0] bg-[#fffdf8] p-3.5">
              <strong className="text-[12px] font-extrabold text-[#1e1d1a]">
                Internal admin note
              </strong>
              <span className="text-[10.5px] text-[#8d8576]">
                Private — only visible to admins.
              </span>
              <textarea
                rows={4}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write a follow-up note…"
                className="w-full resize-none rounded-xl border border-solid border-[#e3dac6] bg-[#fbf8f1] p-2.5 text-[12px] text-[#1e1d1a] outline-none focus:border-[#eab308]"
              />
              <button
                type="button"
                disabled={savingNote}
                onClick={() => void handleSaveNote()}
                className="cursor-pointer rounded-xl border-0 bg-[#1e1d1a] px-3 py-1.5 text-[12px] font-bold text-[#fffdf8] disabled:opacity-50"
              >
                {savingNote ? "Saving…" : "Save note"}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* New Chat Modal (SuperAdmin / Business Owner) */}
      {showNewChat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowNewChat(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex max-h-[82vh] w-full max-w-[460px] flex-col overflow-hidden rounded-[24px] border border-solid border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between border-0 border-b border-solid border-[#ede5d4] px-5 py-3.5">
              <h2 className="m-0 text-[16.5px] font-extrabold text-[#1e1d1a]">
                {isAdmin ? "Start chat with a user" : "Message a team member"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowNewChat(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-[#6f6a5f] hover:bg-[#efe7d4]"
              >
                <X size={16} />
              </button>
            </header>
            <div className="p-4">
              <div className="mb-3 flex h-10 items-center gap-2 rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308]">
                <Search size={15} className="text-[#8a8272]" />
                <input
                  type="search"
                  autoFocus
                  value={newChatSearch}
                  onChange={(e) => setNewChatSearch(e.target.value)}
                  placeholder="Search by name, email or company…"
                  className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] outline-none"
                />
              </div>
              <div className="flex max-h-[340px] flex-col gap-1 overflow-y-auto">
                {filteredNewChatContacts.length > 0 ? (
                  filteredNewChatContacts.map((person) => (
                    <button
                      key={person._id}
                      type="button"
                      onClick={() =>
                        void startChatWithContact(
                          isAdmin ? "support" : "company_team",
                          person._id
                        )
                      }
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 py-2 text-left transition hover:bg-[#f2ebda]"
                    >
                      <AvatarBubble
                        peer={person}
                        online={Boolean(chat?.onlineMap?.[person._id] ?? person.online)}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <strong className="truncate text-[13px] font-bold text-[#1e1d1a]">
                            {person.name}
                          </strong>
                          {person.role === "admin" && (
                            <span className="shrink-0 rounded-md bg-[#ede9fe] px-1.5 py-0.5 text-[9.5px] font-bold text-[#6d28d9]">
                              Admin
                            </span>
                          )}
                          {person.isActive === false && (
                            <span className="shrink-0 rounded-md bg-[#fee2e2] px-1.5 py-0.5 text-[9.5px] font-bold text-[#b91c1c]">
                              Inactive
                            </span>
                          )}
                        </div>
                        <span className="block truncate text-[11.5px] text-[#7a7364]">
                          {person.email}
                          {person.companyName ? ` · ${person.companyName}` : ""}
                        </span>
                      </div>
                      <UserRound size={14} className="shrink-0 text-[#9a9282]" />
                    </button>
                  ))
                ) : (
                  <p className="py-8 text-center text-[12.5px] text-[#7a7364]">
                    No matching users found.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
      {/* Image Lightbox Preview */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1e1d1a]/80 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setLightboxImage(null);
          }}
        >
          <div className="relative flex max-h-[90vh] max-w-[92vw] flex-col overflow-hidden rounded-2xl bg-[#fbf8f1] shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-0 border-b border-solid border-[#ebe3d0] px-4 py-2.5">
              <strong className="truncate text-[13px] font-bold text-[#1e1d1a]">
                {lightboxImage.name || "Image"}
              </strong>
              <div className="flex items-center gap-1.5">
                <a
                  href={lightboxImage.url}
                  download={lightboxImage.name || "image"}
                  className="inline-flex items-center gap-1 rounded-lg border border-solid border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#1e1d1a] no-underline hover:bg-[#fef3c7]"
                >
                  <Download size={13} /> Download
                </a>
                <button
                  type="button"
                  aria-label="Close image preview"
                  onClick={() => setLightboxImage(null)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[#6f6a5f] hover:bg-[#efe7d4]"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.name || "Chat image"}
              className="max-h-[80vh] w-auto object-contain bg-[#1e1d1a]/5"
            />
          </div>
        </div>
      )}
    </section>
  );
}

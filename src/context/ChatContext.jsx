import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";

const ChatContext = createContext(null);

function resolveSocketOrigin() {
  const configured = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1")
    .trim()
    .replace(/\/+$/, "");
  try {
    return new URL(configured, window.location.origin).origin;
  } catch {
    return window.location.origin;
  }
}

export function ChatProvider({ children }) {
  const { session } = useAuth();
  const token = session?.accessToken || "";
  const userId = session?.user?._id || session?.user?.id || "";

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [supportOnline, setSupportOnline] = useState(false);
  const [onlineMap, setOnlineMap] = useState({});
  const [pendingTargetUserId, setPendingTargetUserId] = useState("");
  const activeConversationIdRef = useRef("");

  const refreshUnread = useCallback(async () => {
    if (!token) {
      setUnreadTotal(0);
      return;
    }
    try {
      const res = await apiRequest("/chat/unread-count", { token });
      setUnreadTotal(Number(res?.data?.unreadCount || 0));
    } catch {
      // Non-blocking badge fetch
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setConnected(false);
      setSocket(null);
      setUnreadTotal(0);
      setOnlineMap({});
      return undefined;
    }

    const origin = resolveSocketOrigin();
    const s = io(origin, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 12,
      reconnectionDelay: 1500,
    });

    setSocket(s);

    s.on("connect", () => {
      setConnected(true);
      void refreshUnread();
    });
    s.on("disconnect", () => {
      setConnected(false);
    });
    s.on("chat:support-presence", (payload) => {
      setSupportOnline(Boolean(payload?.online));
    });
    s.on("chat:presence", (payload) => {
      if (!payload?.userId) return;
      setOnlineMap((prev) => ({
        ...prev,
        [payload.userId]: Boolean(payload.online),
      }));
    });
    s.on("chat:message", (payload) => {
      const senderId = String(payload?.lastSenderId || payload?.message?.senderId || "");
      const convId = String(payload?.conversationId || "");
      if (senderId && senderId !== String(userId) && convId !== activeConversationIdRef.current) {
        setUnreadTotal((prev) => prev + 1);
      }
    });
    s.on("chat:read", () => {
      void refreshUnread();
    });
    s.on("chat:conversation-deleted", () => {
      void refreshUnread();
    });

    void refreshUnread();

    return () => {
      s.removeAllListeners();
      s.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [token, userId, refreshUnread]);

  const setActiveConversationId = useCallback((id) => {
    activeConversationIdRef.current = String(id || "");
  }, []);

  const requestOpenChatWithUser = useCallback((targetId) => {
    setPendingTargetUserId(String(targetId || ""));
  }, []);

  const consumePendingTargetUserId = useCallback(() => {
    const id = pendingTargetUserId;
    setPendingTargetUserId("");
    return id;
  }, [pendingTargetUserId]);

  const value = useMemo(
    () => ({
      socket,
      connected,
      unreadTotal,
      setUnreadTotal,
      refreshUnread,
      supportOnline,
      onlineMap,
      setActiveConversationId,
      pendingTargetUserId,
      requestOpenChatWithUser,
      consumePendingTargetUserId,
    }),
    [
      socket,
      connected,
      unreadTotal,
      refreshUnread,
      supportOnline,
      onlineMap,
      setActiveConversationId,
      pendingTargetUserId,
      requestOpenChatWithUser,
      consumePendingTargetUserId,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  return useContext(ChatContext);
}

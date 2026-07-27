// lib/socketContext.js
"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export function SocketProvider({ children, userId }) {
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [newMessageIds, setNewMessageIds] = useState(new Set());
  const activeChatUserIdRef = useRef(null); // ✅ new

  const setActiveChatUserId = (id) => {
    activeChatUserIdRef.current = id;
  };

  useEffect(() => {
    if (!userId) return;

    const newSocket = io("https://websockets-so33.onrender.com", {
      reconnection: true,
      reconnectionDelay: 1000,
      transports: ["websocket"],
      withCredentials: true,
    });

    newSocket.on("connect", () => console.log("Connected:", newSocket.id));

    newSocket.on("new_message_notification", (data) => {
      setConversations(prev =>
        prev.map(c => c.roomId === data.room ? { ...c, unreadCount: (c.unreadCount || 0) + 1 } : c)
      );

      // ✅ skip flagging if this sender's chat is the one currently open
      if (data.from === activeChatUserIdRef.current) return;

      setNewMessageIds(prev => new Set(prev).add(data.from));
    });

    setSocket(newSocket);
    return () => newSocket.disconnect();
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    fetch("/api/chats/unread", { credentials: "include" })
      .then(res => res.json())
      .then(({ newMessageSenderIds }) => setNewMessageIds(new Set(newMessageSenderIds || [])));
  }, [userId]);

  return (
    <SocketContext.Provider value={{
      socket, conversations, setConversations,
      newMessageIds, setNewMessageIds,
      setActiveChatUserId // ✅ expose this
    }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
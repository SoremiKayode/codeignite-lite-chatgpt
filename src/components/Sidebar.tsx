import React, { useEffect, useState } from "react";
import { Chat } from "../types";
import { createChat, deleteChat, listChats } from "../db";

interface Props {
  activeChatId: string | null;
  onSelect: (id: string | null) => void;
  onNewChat: (id: string) => void;
}

const Sidebar: React.FC<Props> = ({ activeChatId, onSelect, onNewChat }) => {
  const [chats, setChats] = useState<Chat[]>([]);

  const refresh = async () => {
    setChats(await listChats());
  };

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 2000);
    return () => clearInterval(t);
  }, []);

  const startNew = async () => {
    const chat = await createChat("New Chat");
    await refresh();
    onNewChat(chat.id);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this chat?")) return;
    await deleteChat(id);
    await refresh();
    if (activeChatId === id) onSelect(null);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <button className="new-btn" onClick={startNew}>+ New Chat</button>
      </div>

      <div className="chat-list">
        {chats.map((c) => (
          <div
            key={c.id}
            className={`chat-item ${activeChatId === c.id ? "active" : ""}`}
            onClick={() => onSelect(c.id)}
            title={new Date(c.updated_at).toLocaleString()}
          >
            <div className="title">{c.title || "Untitled"}</div>
            <button
              className="del-btn"
              onClick={(e) => {
                e.stopPropagation();
                void remove(c.id);
              }}
            >
              ✕
            </button>
          </div>
        ))}
        {chats.length === 0 && <div className="empty-list">No chats yet</div>}
      </div>
    </div>
  );
};

export default Sidebar;

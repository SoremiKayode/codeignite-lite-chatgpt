import React, { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import { sendToAPI } from "../api";
import { addMessage, createChat, getMessages, updateChatTitle } from "../db";

interface Props {
  activeChatId: string | null;
  onCreateFirstChat: (chatId: string) => void;
}

const ChatWindow: React.FC<Props> = ({ activeChatId, onCreateFirstChat }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      if (!activeChatId) {
        setMessages([]);
        return;
      }
      const rows = await getMessages(activeChatId);
      setMessages(rows);
      scrollToBottom();
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChatId]);

  const scrollToBottom = () => {
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }));
  };

const handleSend = async () => {
  console.log("[handleSend] start", { input, busy });
  if (!input.trim() || busy) {
    console.log("[handleSend] blocked: empty or busy");
    return;
  }
  setBusy(true);
  try {
    let chatId = activeChatId;

    if (!chatId) {
      const title = input.trim().slice(0, 60);
      const chat = await createChat(title || "New Chat");
      chatId = chat.id;
      onCreateFirstChat(chatId);
      console.log("[handleSend] created chat", chatId);
    } else if (messages.length === 0) {
      const title = input.trim().slice(0, 60) || "New Chat";
      await updateChatTitle(chatId, title);
      console.log("[handleSend] set title for existing empty chat");
    }

    await addMessage(chatId!, "user", input.trim());
    const nextMsgs = [...messages, { role: "user", content: input.trim() }];
    setMessages(nextMsgs);
    setInput("");
    console.log("[handleSend] calling sendToAPI with", nextMsgs);

    const apiReply = await sendToAPI(
      nextMsgs.map(m => ({ role: m.role as "user" | "assistant" | "system", content: m.content }))
    );

    await addMessage(chatId!, "assistant", apiReply);
    setMessages([...nextMsgs, { role: "assistant", content: apiReply }]);
    console.log("[handleSend] success");
  } catch (err: any) {
    console.error("[handleSend] failed", err);
    alert(err.message || String(err));
  } finally {
    setBusy(false);
  }
};

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.length === 0 && (
          <div className="empty">
            <h2>Codeignite-Lite</h2>
            <p>Start a new chat or type your question below.</p>
          </div>
        )}
        {messages.map((m, idx) => (
          <MessageBubble key={idx} role={m.role} content={m.content} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="composer">
        <textarea
          placeholder="Message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
        />
        <button onClick={handleSend} disabled={busy || !input.trim()}>
          {busy ? "…" : "Send"}
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;

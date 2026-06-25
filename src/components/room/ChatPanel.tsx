"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Send, Smile, Image as ImageIcon, Reply, Trash2, X } from "lucide-react";
import { getSocket } from "@/lib/socket";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { ChatMessageDTO } from "@/types";

const QUICK_EMOJIS = ["❤️", "😂", "😍", "🔥", "😭", "🥰", "👏", "🎶"];

export function ChatPanel({
  roomCode,
  coupleId,
  roomId,
  userId,
}: {
  roomCode: string;
  coupleId: string;
  roomId: string;
  userId: string;
}) {
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [text, setText] = useState("");
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessageDTO | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGifs, setShowGifs] = useState(false);
  const [gifResults, setGifResults] = useState<{ id: string; url: string }[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    fetch("/api/messages")
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []));

    const socket = getSocket();
    function onMessage(msg: any) {
      setMessages((prev) => [...prev, { ...msg, reactions: [], readBy: [] }]);
    }
    function onTyping(payload: { userId: string; isTyping: boolean }) {
      if (payload.userId !== userId) setPartnerTyping(payload.isTyping);
    }
    function onReaction(payload: { messageId: string; userId: string; emoji: string }) {
      setMessages((prev) =>
        prev.map((m) => (m.id === payload.messageId ? { ...m, reactions: [...m.reactions, payload] } : m))
      );
    }
    function onDelete(payload: { messageId: string }) {
      setMessages((prev) => prev.filter((m) => m.id !== payload.messageId));
    }

    socket.on("chat:message", onMessage);
    socket.on("chat:typing", onTyping);
    socket.on("chat:reaction", onReaction);
    socket.on("chat:delete", onDelete);
    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:typing", onTyping);
      socket.off("chat:reaction", onReaction);
      socket.off("chat:delete", onDelete);
    };
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function notifyTyping(isTyping: boolean) {
    getSocket().emit("chat:typing", { roomCode, userId, isTyping });
  }

  function handleTextChange(value: string) {
    setText(value);
    notifyTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => notifyTyping(false), 1500);
  }

  function send(content: string, gifUrl?: string) {
    if (!content.trim() && !gifUrl) return;
    getSocket().emit("chat:message", {
      coupleId,
      roomId,
      senderId: userId,
      content: content.trim(),
      gifUrl,
      replyToId: replyTo?.id,
    });
    setText("");
    setReplyTo(null);
    setShowGifs(false);
    notifyTyping(false);
  }

  async function searchGifs(q: string) {
    const res = await fetch(`/api/gifs/search?q=${encodeURIComponent(q || "love")}`);
    const data = await res.json();
    setGifResults(data.results || []);
  }

  function react(messageId: string, emoji: string) {
    getSocket().emit("chat:reaction", { messageId, userId, emoji, roomCode });
  }

  function remove(messageId: string) {
    getSocket().emit("chat:delete", { messageId, roomCode });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((m) => {
          const mine = m.senderId === userId;
          return (
            <div key={m.id} className={cn("group flex flex-col", mine ? "items-end" : "items-start")}>
              {m.replyToId && <p className="mb-0.5 text-[11px] text-muted">↪ replying</p>}
              <div
                className={cn(
                  "max-w-[75%] rounded-xl2 px-3.5 py-2 text-sm",
                  mine ? "bg-couple-gradient text-white" : "glass text-white"
                )}
              >
                {m.gifUrl ? (
                  <Image src={m.gifUrl} alt="gif" width={160} height={120} className="rounded-lg" unoptimized />
                ) : (
                  m.content
                )}
              </div>
              <div className="mt-1 flex items-center gap-2 text-[10px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
                <span>{formatRelativeTime(m.createdAt)}</span>
                <button onClick={() => setReplyTo(m)} aria-label="Reply">
                  <Reply className="h-3 w-3" />
                </button>
                {mine && (
                  <button onClick={() => remove(m.id)} aria-label="Delete">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
                {QUICK_EMOJIS.slice(0, 3).map((e) => (
                  <button key={e} onClick={() => react(m.id, e)} className="hover:scale-125">
                    {e}
                  </button>
                ))}
              </div>
              {m.reactions.length > 0 && (
                <div className="mt-0.5 flex gap-1 text-xs">
                  {m.reactions.map((r, i) => (
                    <span key={i}>{r.emoji}</span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {partnerTyping && <p className="text-xs italic text-muted">Partner is typing…</p>}
        <div ref={bottomRef} />
      </div>

      {replyTo && (
        <div className="flex items-center justify-between border-t border-white/10 px-3 py-1.5 text-xs text-muted">
          Replying to: {replyTo.content.slice(0, 40)}
          <button onClick={() => setReplyTo(null)}>
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {showEmoji && (
        <div className="flex gap-2 border-t border-white/10 px-3 py-2 text-xl">
          {QUICK_EMOJIS.map((e) => (
            <button key={e} onClick={() => send(text + e)}>
              {e}
            </button>
          ))}
        </div>
      )}

      {showGifs && (
        <div className="grid max-h-40 grid-cols-4 gap-1.5 overflow-y-auto border-t border-white/10 p-2">
          {gifResults.map((g) => (
            <button key={g.id} onClick={() => send("", g.url)} className="overflow-hidden rounded-lg">
              <Image src={g.url} alt="gif" width={80} height={60} className="h-16 w-full object-cover" unoptimized />
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="flex items-center gap-2 border-t border-white/10 p-3"
      >
        <button type="button" onClick={() => setShowEmoji((s) => !s)} className="text-white/60 hover:text-white">
          <Smile className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setShowGifs((s) => !s);
            if (!showGifs) searchGifs("love");
          }}
          className="text-white/60 hover:text-white"
        >
          <ImageIcon className="h-5 w-5" />
        </button>
        <Input value={text} onChange={(e) => handleTextChange(e.target.value)} placeholder="Message your partner…" className="h-10" />
        <Button type="submit" size="icon" className="h-10 w-10">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

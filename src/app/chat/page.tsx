"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  Bot,
  Check,
  Edit3,
  Loader2,
  MessageSquare,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AiConsentBox } from "@/components/shared/consent-box";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { useAuth } from "@/components/providers/auth-provider";
import { cn, formatDateTimeVi } from "@/lib/utils";
import type { Conversation, Message, SuggestedQuestion } from "@/types/database";

const NEAR_BOTTOM_THRESHOLD_PX = 96;

export default function ChatPage() {
  const { profile, refreshProfile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState<SuggestedQuestion[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  // Desktop collapsible sidebar & mobile slide-over drawer
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);

  // Inner-container-only scroll management (NEVER uses scrollIntoView)
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const shouldScrollOnLoadRef = useRef(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  useEffect(() => {
    if (profile?.ai_consent_accepted) {
      setConsentChecked(true);
    }
  }, [profile?.ai_consent_accepted]);

  /**
   * Scrolls ONLY the inner message viewport container — never scrolls
   * the browser window or document body.
   */
  const scrollMessagesToBottom = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const container = messagesContainerRef.current;
      if (!container) return;
      container.scrollTo({
        top: container.scrollHeight,
        behavior,
      });
    },
    []
  );

  const handleMessagesScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom = distanceFromBottom <= NEAR_BOTTOM_THRESHOLD_PX;

    isNearBottomRef.current = nearBottom;
    setShowScrollToBottom(!nearBottom && container.scrollHeight > container.clientHeight + 40);
  }, []);

  const loadConversations = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể tải danh sách hội thoại.");
        return;
      }
      setConversations(data.conversations ?? []);
      setSuggestedQuestions(data.suggestedQuestions ?? []);
      if (data.conversations?.length > 0) {
        setActiveId((prev) => prev ?? data.conversations[0].id);
      }
    } catch {
      toast.error("Lỗi kết nối khi tải danh sách hội thoại.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadMessages = useCallback(async (conversationId: string) => {
    setLoadingMessages(true);
    shouldScrollOnLoadRef.current = true;
    isNearBottomRef.current = true;
    setShowScrollToBottom(false);

    try {
      const res = await fetch(`/api/conversations/${conversationId}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể tải lịch sử tin nhắn.");
        return;
      }
      setMessages(data.messages ?? []);
    } catch {
      toast.error("Lỗi kết nối khi tải tin nhắn.");
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (activeId) {
      loadMessages(activeId);
    } else {
      setMessages([]);
      setShowScrollToBottom(false);
    }
  }, [activeId, loadMessages]);

  // Auto-scroll ONLY the inner message container when near bottom or switching threads
  useEffect(() => {
    if (loadingMessages) return;

    if (shouldScrollOnLoadRef.current) {
      shouldScrollOnLoadRef.current = false;
      requestAnimationFrame(() => {
        scrollMessagesToBottom("auto");
      });
      return;
    }

    if (isNearBottomRef.current) {
      requestAnimationFrame(() => {
        scrollMessagesToBottom("smooth");
      });
    }
  }, [messages, sending, loadingMessages, scrollMessagesToBottom]);

  const handleCreateConversation = async (): Promise<string | null> => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Cuộc trò chuyện mới" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể tạo cuộc trò chuyện mới.");
        return null;
      }
      const created: Conversation = data.conversation;
      setConversations((prev) => [created, ...prev]);
      setActiveId(created.id);
      setMessages([]);
      setShowScrollToBottom(false);
      isNearBottomRef.current = true;
      setMobileDrawerOpen(false);
      return created.id;
    } catch {
      toast.error("Lỗi kết nối khi tạo cuộc trò chuyện.");
      return null;
    }
  };

  const handleRenameConversation = async (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể đổi tên cuộc hội thoại.");
        return;
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, title: data.conversation.title } : c
        )
      );
      toast.success("Đã cập nhật tên cuộc hội thoại.");
    } catch {
      toast.error("Lỗi kết nối khi đổi tên.");
    } finally {
      setEditingId(null);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Không thể xóa cuộc hội thoại.");
        return;
      }
      const remaining = conversations.filter((c) => c.id !== id);
      setConversations(remaining);
      if (activeId === id) {
        setActiveId(remaining[0]?.id ?? null);
      }
      toast.success("Đã xóa cuộc hội thoại.");
    } catch {
      toast.error("Lỗi kết nối khi xóa cuộc hội thoại.");
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || sending) return;

    if (!profile?.ai_consent_accepted && !consentChecked) {
      toast.error(
        "Vui lòng đánh dấu xác nhận đồng ý gửi thông tin đến dịch vụ trí tuệ nhân tạo trước khi đặt câu hỏi."
      );
      return;
    }

    let targetConversationId = activeId;
    if (!targetConversationId) {
      targetConversationId = await handleCreateConversation();
      if (!targetConversationId) return;
    }

    // Re-enable sticky bottom follow explicitly when the user sends a new prompt
    isNearBottomRef.current = true;
    setShowScrollToBottom(false);

    const optimisticUserMsg: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: targetConversationId,
      user_id: profile?.id ?? "",
      role: "user",
      content: text,
      urgency_flag: false,
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    if (!customText) setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: targetConversationId,
          content: text,
          consentAccepted: consentChecked,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) =>
          prev.filter((m) => m.id !== optimisticUserMsg.id)
        );
        toast.error(data.error || "Không thể nhận phản hồi từ trợ lý AI.");
        return;
      }

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUserMsg.id),
        data.userMessage,
        data.assistantMessage,
      ]);

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConversationId
            ? {
                ...c,
                title: data.conversationTitle || c.title,
                last_message_at: new Date().toISOString(),
              }
            : c
        )
      );

      if (!profile?.ai_consent_accepted && consentChecked) {
        refreshProfile();
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUserMsg.id));
      toast.error("Có lỗi kết nối trong quá trình tư vấn.");
    } finally {
      setSending(false);
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeId);

  const renderSidebarContent = () => (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-sky-100/90 p-3.5">
        <Button
          className="w-full justify-center"
          onClick={handleCreateConversation}
        >
          <MessageSquarePlus className="h-4 w-4" />
          Cuộc trò chuyện mới
        </Button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2.5 space-y-1">
        {loadingList ? (
          <div className="space-y-2 p-1">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="m-1 rounded-xl border border-dashed border-sky-200 bg-sky-50/30 p-5 text-center text-xs leading-relaxed text-slate-500">
            Chưa có cuộc hội thoại nào. Hãy bắt đầu câu hỏi đầu tiên của bạn.
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeId;
            const isEditing = editingId === conv.id;
            return (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer",
                  isActive
                    ? "bg-sky-50 text-sky-900 font-semibold ring-1 ring-sky-200/80"
                    : "text-slate-700 hover:bg-slate-50"
                )}
                onClick={() => {
                  if (!isEditing) {
                    setActiveId(conv.id);
                    setMobileDrawerOpen(false);
                  }
                }}
              >
                {isEditing ? (
                  <div
                    className="flex flex-1 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameConversation(conv.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      className="h-8 text-xs"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameConversation(conv.id)}
                      className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-md"
                      aria-label="Lưu tên mới"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1 text-slate-400 hover:bg-slate-100 rounded-md"
                      aria-label="Hủy đổi tên"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <MessageSquare
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0",
                          isActive ? "text-sky-600" : "text-slate-400"
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm leading-snug">
                          {conv.title}
                        </p>
                        <p className="mt-0.5 text-[11px] font-normal text-slate-400">
                          {formatDateTimeVi(conv.last_message_at)}
                        </p>
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-0.5 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(conv.id);
                          setEditTitle(conv.title);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-sky-700"
                        aria-label="Đổi tên cuộc hội thoại"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteConversation(conv.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-rose-600"
                        aria-label="Xóa cuộc hội thoại"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="container flex h-[calc(100dvh-84px)] min-h-0 flex-col py-2 sm:py-3 overflow-hidden">
      {/* Main ChatGPT-Style Workspace Frame */}
      <div className="relative flex flex-1 min-h-0 gap-4 overflow-hidden">
        {/* Desktop Left Sidebar (Independent Scroll Container) */}
        {desktopSidebarOpen && (
          <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 min-h-0 flex-col overflow-hidden rounded-2xl border border-sky-100/90 bg-white/95 card-elevated">
            {renderSidebarContent()}
          </aside>
        )}

        {/* Mobile / Tablet Slide-Over Conversation Drawer */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileDrawerOpen(false)}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-sky-100 px-4 py-3">
                  <span className="text-sm font-bold text-slate-900">
                    Lịch sử hội thoại
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    aria-label="Đóng danh sách hội thoại"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">{renderSidebarContent()}</div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Chat Panel (Flexbox Column with min-h-0) */}
        <section className="relative flex flex-1 min-w-0 min-h-0 flex-col overflow-hidden rounded-2xl border border-sky-100/90 bg-white/95 card-elevated">
          {/* Compact Top Chat Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-sky-100/90 bg-gradient-to-r from-sky-50/60 via-white to-teal-50/40 px-4 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Desktop sidebar toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="hidden lg:inline-flex h-8 w-8 shrink-0"
                onClick={() => setDesktopSidebarOpen((prev) => !prev)}
                aria-label={
                  desktopSidebarOpen ? "Ẩn lịch sử hội thoại" : "Hiện lịch sử hội thoại"
                }
              >
                {desktopSidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </Button>

              {/* Mobile drawer toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="inline-flex lg:hidden h-8 w-8 shrink-0"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Mở lịch sử hội thoại"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </Button>

              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-slate-900">
                  {activeConversation?.title || "Trợ lý tư vấn nha khoa DentalCare AI"}
                </h1>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Tư vấn chăm sóc răng miệng theo chuẩn 3 phần
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCreateConversation}
              className="shrink-0 h-8 px-3 text-xs"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Hội thoại mới</span>
            </Button>
          </div>

          {/* Dedicated Inner Scrollable Message Area (ONLY scrollable region for chat) */}
          <div
            ref={messagesContainerRef}
            onScroll={handleMessagesScroll}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
          >
            <div className="mx-auto max-w-3xl space-y-5">
              {!profile?.ai_consent_accepted && (
                <AiConsentBox
                  id="chat-consent"
                  checked={consentChecked}
                  onCheckedChange={setConsentChecked}
                />
              )}

              {loadingMessages ? (
                <div className="space-y-4">
                  <Skeleton className="h-16 w-2/3" />
                  <Skeleton className="h-24 w-4/5 ml-auto" />
                  <Skeleton className="h-20 w-3/4" />
                </div>
              ) : messages.length === 0 ? (
                <div className="py-6 sm:py-10 space-y-7">
                  <div className="mx-auto max-w-xl text-center space-y-3">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-dental-gradient text-white shadow-glow">
                      <Sparkles className="h-7 w-7" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                      Xin chào, tôi là DentalCare AI
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600">
                      Bạn có thể đặt câu hỏi bằng tiếng Việt về cách đánh răng,
                      chảy máu nướu, răng ê buốt, chăm sóc khi niềng răng, chăm
                      sóc răng trẻ em hoặc các dấu hiệu cần đến nha sĩ.
                    </p>
                  </div>

                  {suggestedQuestions.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400">
                        Câu hỏi gợi ý nhanh
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {suggestedQuestions.slice(0, 6).map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => handleSendMessage(q.question)}
                            disabled={sending}
                            className="rounded-2xl border border-sky-100 bg-sky-50/40 p-3.5 text-left text-sm text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 transition-all"
                          >
                            <Badge variant="outline" className="mb-1.5 text-[10px]">
                              {q.category}
                            </Badge>
                            <p className="line-clamp-2 font-medium leading-snug">
                              {q.question}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex items-start gap-3",
                        isUser ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm",
                          isUser
                            ? "bg-slate-800 text-white"
                            : "bg-dental-gradient text-white"
                        )}
                      >
                        {isUser ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>

                      <div
                        className={cn(
                          "max-w-[85%] sm:max-w-[80%] rounded-2xl px-4 py-3.5 text-sm shadow-sm",
                          isUser
                            ? "rounded-tr-md bg-dental-gradient text-white"
                            : "rounded-tl-md border border-sky-100/90 bg-slate-50/85 text-slate-800"
                        )}
                      >
                        {!isUser && msg.urgency_flag && (
                          <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900 font-medium">
                            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                            <span>
                              Nội dung này có nhắc tới dấu hiệu cảnh báo quan
                              trọng. Hãy ưu tiên thăm khám cơ sở y tế ngay nếu
                              bạn đang gặp triệu chứng nguy hiểm.
                            </span>
                          </div>
                        )}

                        {isUser ? (
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {msg.content}
                          </p>
                        ) : (
                          <MarkdownRenderer
                            content={msg.content}
                            className="prose-sm"
                          />
                        )}

                        <p
                          className={cn(
                            "mt-2 text-[11px]",
                            isUser ? "text-sky-100/90" : "text-slate-400"
                          )}
                        >
                          {formatDateTimeVi(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}

              {sending && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-dental-gradient text-white shadow-sm">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md border border-sky-100 bg-sky-50/75 px-4 py-3 text-sm text-sky-900 flex items-center gap-2.5">
                    <Loader2 className="h-4 w-4 animate-spin text-sky-600 shrink-0" />
                    <span>DentalCare AI đang phân tích và soạn hướng dẫn...</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating "Scroll to Latest Message" Pill */}
          <AnimatePresence>
            {showScrollToBottom && messages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.16 }}
                className="pointer-events-none absolute bottom-[108px] inset-x-0 z-20 flex justify-center px-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    isNearBottomRef.current = true;
                    setShowScrollToBottom(false);
                    scrollMessagesToBottom("smooth");
                  }}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-sky-800 shadow-[0_8px_24px_-6px_rgba(2,132,199,0.28)] backdrop-blur-md hover:bg-sky-50 transition-colors"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  Tin nhắn mới nhất
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pinned Bottom Input Composer (shrink-0, zero layout shift) */}
          <div className="shrink-0 border-t border-sky-100/90 bg-white/95 px-4 py-3 sm:px-6">
            <div className="mx-auto max-w-3xl space-y-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end gap-2.5"
              >
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Nhập câu hỏi về chăm sóc răng miệng (Enter để gửi, Shift + Enter xuống dòng)..."
                  className="min-h-[48px] max-h-32 resize-none rounded-2xl border-sky-200/90 bg-slate-50/50 focus-visible:bg-white"
                  disabled={sending}
                />
                <Button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="h-12 px-5 rounded-2xl shrink-0"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">Gửi</span>
                </Button>
              </form>

              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                <span>
                  DentalCare AI chỉ cung cấp kiến thức chăm sóc dự phòng, không
                  thay thế thăm khám và chẩn đoán trực tiếp của bác sĩ nha khoa.
                </span>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

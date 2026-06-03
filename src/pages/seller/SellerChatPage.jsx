import { useState, useEffect, useRef } from "react";
import api from "../../services/api";

export default function SellerChatPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(selectedConv.id);
      pollRef.current = setInterval(() => fetchMessages(selectedConv.id), 3000);
    }
    return () => clearInterval(pollRef.current);
  }, [selectedConv?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const res = await api.get("/seller/messages");
      console.log("chat response:", res.data);
      setConversations(res.data.data || []);
    } catch (e) {
      console.error("chat error:", e.response?.status, e.response?.data);
    }
    setLoading(false);
  };

  const fetchMessages = async (id) => {
    try {
      const res = await api.get(`/seller/messages/${id}`);
      setMessages(res.data.data || []);
      fetchConversations();
    } catch {
      /* silent */
    }
  };

  const sendReply = async () => {
    if (!reply.trim() || !selectedConv) return;
    setSending(true);
    try {
      await api.post(`/seller/messages/${selectedConv.id}/reply`, {
        message: reply,
      });
      setReply("");
      fetchMessages(selectedConv.id);
    } catch {
      /* silent */
    }
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendReply();
    }
  };

  const formatTime = (dt) => {
    if (!dt) return "";
    return new Date(dt).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return "Hari ini";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Pesan Masuk</h1>

      <div
        className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100"
        style={{ height: "65vh" }}
      >
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-80 border-r flex flex-col flex-shrink-0">
            <div className="p-4 border-b flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">Percakapan</p>
              {conversations.filter((c) => c.unread > 0).length > 0 && (
                <span className="text-xs bg-purple-600 text-white px-2 py-0.5 rounded-full">
                  {conversations.filter((c) => c.unread > 0).length} belum
                  dibaca
                </span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-16 bg-gray-100 rounded-lg animate-pulse"
                    />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">
                  <div className="text-3xl mb-2">💬</div>
                  <p>Belum ada pesan masuk</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConv(conv)}
                    className={`p-4 cursor-pointer border-b hover:bg-gray-50 ${selectedConv?.id === conv.id ? "bg-purple-50 border-l-2 border-l-purple-500" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                        {conv.buyer?.name?.[0]?.toUpperCase() || "👤"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-sm text-gray-800 truncate">
                            {conv.buyer?.name}
                          </p>
                          <span className="text-xs text-gray-400 flex-shrink-0">
                            {formatDate(conv.last_message_at)}
                          </span>
                        </div>
                        {conv.product && (
                          <p className="text-xs text-purple-500 truncate">
                            re: {conv.product.name}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {conv.last_message}
                        </p>
                      </div>
                      {conv.unread > 0 && (
                        <span className="w-5 h-5 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Area Chat */}
          <div className="flex-1 flex flex-col">
            {!selectedConv ? (
              <div className="flex-1 flex items-center justify-center text-center text-gray-400">
                <div>
                  <div className="text-5xl mb-3">💬</div>
                  <p className="font-medium">Pilih percakapan</p>
                  <p className="text-sm mt-1">Balas pesan dari pembeli</p>
                </div>
              </div>
            ) : (
              <>
                <div className="p-4 border-b flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                    {selectedConv.buyer?.name?.[0]?.toUpperCase() || "👤"}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">
                      {selectedConv.buyer?.name}
                    </p>
                    {selectedConv.product && (
                      <p className="text-xs text-gray-500">
                        re: {selectedConv.product.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg, idx) => {
                    const prevMsg = messages[idx - 1];
                    const showDate =
                      !prevMsg ||
                      new Date(msg.created_at).toDateString() !==
                        new Date(prevMsg.created_at).toDateString();
                    return (
                      <div key={msg.id}>
                        {showDate && (
                          <div className="text-center text-xs text-gray-400 my-2">
                            {formatDate(msg.created_at)}
                          </div>
                        )}
                        <div
                          className={`flex ${msg.is_mine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-3 py-2 rounded-2xl text-sm ${
                              msg.is_mine
                                ? "bg-purple-600 text-white rounded-br-sm"
                                : "bg-gray-100 text-gray-800 rounded-bl-sm"
                            }`}
                          >
                            {!msg.is_mine && (
                              <p className="text-xs font-semibold mb-1 opacity-70">
                                {msg.sender}
                              </p>
                            )}
                            <p className="leading-relaxed">{msg.message}</p>
                            <p
                              className={`text-xs mt-1 ${msg.is_mine ? "text-purple-200" : "text-gray-400"} text-right`}
                            >
                              {formatTime(msg.created_at)}
                              {msg.is_mine && msg.is_read && (
                                <span className="ml-1">✓✓</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={1}
                      placeholder="Balas pesan... (Enter untuk kirim)"
                      className="flex-1 border rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                      style={{ maxHeight: "100px" }}
                    />
                    <button
                      onClick={sendReply}
                      disabled={!reply.trim() || sending}
                      className="bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    >
                      <svg
                        className="w-4 h-4 rotate-90"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'
import { Send, MessageCircle, ChevronRight, Package } from 'lucide-react'

const formatTime = (dt) => {
  if (!dt) return ''
  const d   = new Date(dt)
  const now = new Date()
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  const diff = Math.floor((now - d) / 86400000)
  if (diff === 1) return 'Kemarin'
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

const formatDateLabel = (dt) => {
  if (!dt) return ''
  const d   = new Date(dt)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) return 'Hari ini'
  const diff = Math.floor((now - d) / 86400000)
  if (diff === 1) return 'Kemarin'
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
}

// ── Empty state buyer chat ────────────────────────────────────────────────
const EmptyChat = () => (
  <div className="flex flex-col items-center justify-center h-full text-center px-8">
    <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
      style={{background:'var(--c-brown-100)'}}>
      <MessageCircle size={32} style={{color:'var(--c-brown-400)'}}/>
    </div>
    <h3 className="font-display text-xl font-semibold mb-2" style={{color:'var(--c-brown-700)'}}>
      Pilih Percakapan
    </h3>
    <p className="text-sm leading-relaxed" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
      Pilih percakapan di sebelah kiri, atau mulai chat langsung dari halaman produk yang kamu minati.
    </p>
  </div>
)

// ── No conversations state ─────────────────────────────────────────────────
const NoConversations = () => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
      style={{background:'var(--c-brown-100)'}}>
      <MessageCircle size={26} style={{color:'var(--c-brown-300)'}}/>
    </div>
    <p className="font-semibold text-sm mb-1" style={{color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
      Belum ada percakapan
    </p>
    <p className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
      Mulai chat dari halaman produk atau toko pilihanmu
    </p>
  </div>
)

// ══════════════════════════════════════════════════════════════════════════
export default function BuyerChatPage() {
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState([])
  const [selectedConv,  setSelectedConv]  = useState(null)
  const [messages,      setMessages]      = useState([])
  const [convDetail,    setConvDetail]    = useState(null)
  const [reply,         setReply]         = useState('')
  const [loading,       setLoading]       = useState(true)
  const [sending,       setSending]       = useState(false)
  const messagesEndRef = useRef(null)
  const pollRef        = useRef(null)
  const textareaRef    = useRef(null)

  useEffect(() => { fetchConversations() }, [])

  useEffect(() => {
    clearInterval(pollRef.current)
    if (selectedConv) {
      fetchMessages(selectedConv.id)
      pollRef.current = setInterval(() => fetchMessages(selectedConv.id), 3000)
    }
    return () => clearInterval(pollRef.current)
  }, [selectedConv?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchConversations = async () => {
    setLoading(true)
    try {
      const res = await api.get('/buyer/conversations')
      setConversations(res.data.data || [])
    } catch { /* silent */ }
    setLoading(false)
  }

  const fetchMessages = async (id) => {
    try {
      const res = await api.get(`/buyer/conversations/${id}/messages`)
      setMessages(res.data.data || [])
      setConvDetail(res.data.conversation)
    } catch { /* silent */ }
  }

  const sendReply = async () => {
    if (!reply.trim() || !selectedConv || sending) return
    setSending(true)
    try {
      await api.post(`/buyer/conversations/${selectedConv.id}/reply`, { message: reply })
      setReply('')
      fetchMessages(selectedConv.id)
      fetchConversations()
    } catch { /* silent */ }
    setSending(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply() }
  }

  // Group messages by date
  const groupedMsgs = messages.reduce((acc, msg) => {
    const dateKey = new Date(msg.created_at).toDateString()
    if (!acc[dateKey]) acc[dateKey] = []
    acc[dateKey].push(msg)
    return acc
  }, {})

  return (
    <div style={{height:'calc(100vh - 120px)', minHeight:'500px'}}>
      <div className="flex h-full rounded-2xl overflow-hidden"
        style={{background:'white', boxShadow:'var(--shadow-warm-lg)', border:'1px solid var(--c-sand-200)'}}>

        {/* ── Sidebar ─────────────────────────────────────────── */}
        <div className="flex flex-col flex-shrink-0"
          style={{width:'300px', borderRight:'1px solid var(--c-sand-200)'}}>

          {/* Sidebar header */}
          <div className="px-5 py-4" style={{borderBottom:'1px solid var(--c-sand-200)'}}>
            <h2 className="font-display text-lg font-semibold" style={{color:'var(--c-brown-800)'}}>
              Chat
            </h2>
            <p className="text-xs mt-0.5" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
              {conversations.length} percakapan aktif
            </p>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className="flex gap-3 p-3">
                    <div className="skeleton w-10 h-10 rounded-full flex-shrink-0"/>
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-3/4 rounded"/>
                      <div className="skeleton h-3 w-full rounded"/>
                    </div>
                  </div>
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <NoConversations/>
            ) : (
              conversations.map(conv => {
                const isActive = selectedConv?.id === conv.id
                return (
                  <div key={conv.id} onClick={() => setSelectedConv(conv)}
                    className="flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-all"
                    style={{
                      background: isActive ? 'var(--c-brown-100)' : 'transparent',
                      borderLeft: isActive ? '3px solid var(--c-brown-700)' : '3px solid transparent',
                    }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--c-sand-100)' }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}>

                    {/* Avatar toko */}
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{
                        background: isActive ? 'var(--c-brown-200)' : 'var(--c-sand-200)',
                        color: 'var(--c-brown-600)',
                        fontFamily: 'var(--font-body)',
                      }}>
                      {conv.shop?.name?.[0]?.toUpperCase() || '🏪'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-sm font-semibold truncate"
                          style={{color: isActive ? 'var(--c-brown-900)' : 'var(--c-brown-700)', fontFamily:'var(--font-body)'}}>
                          {conv.shop?.name}
                        </p>
                        <span className="text-xs flex-shrink-0 ml-1"
                          style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                          {formatTime(conv.last_message_at)}
                        </span>
                      </div>
                      {conv.product && (
                        <p className="text-xs truncate flex items-center gap-1 mb-0.5"
                          style={{color:'var(--c-gold-400)', fontFamily:'var(--font-body)'}}>
                          <Package size={9}/>
                          {conv.product.name}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <p className="text-xs truncate"
                          style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                          {conv.last_message || 'Mulai percakapan...'}
                        </p>
                        {conv.buyer_unread > 0 && (
                          <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ml-1"
                            style={{background:'var(--c-brown-700)', color:'white', fontFamily:'var(--font-body)'}}>
                            {conv.buyer_unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* ── Area Chat ────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          {!selectedConv ? (
            <EmptyChat/>
          ) : (
            <>
              {/* Chat header */}
              <div className="flex items-center gap-3 px-5 py-4 flex-shrink-0"
                style={{borderBottom:'1px solid var(--c-sand-200)', background:'white'}}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{background:'var(--c-sand-200)', color:'var(--c-brown-600)', fontFamily:'var(--font-body)'}}>
                  {convDetail?.shop?.name?.[0]?.toUpperCase() || selectedConv.shop?.name?.[0]?.toUpperCase() || '🏪'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{color:'var(--c-brown-800)', fontFamily:'var(--font-body)'}}>
                    {convDetail?.shop?.name || selectedConv.shop?.name}
                  </p>
                  {(convDetail?.product || selectedConv.product) && (
                    <p className="text-xs truncate flex items-center gap-1"
                      style={{color:'var(--c-brown-400)', fontFamily:'var(--font-body)'}}>
                      <Package size={10}/>
                      {convDetail?.product?.name || selectedConv.product?.name}
                    </p>
                  )}
                </div>
                {/* Online indicator */}
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{background:'#10B981'}}/>
                  <span className="text-xs" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>Online</span>
                </div>
              </div>

              {/* Pesan */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1">
                {Object.entries(groupedMsgs).map(([dateKey, msgs]) => (
                  <div key={dateKey}>
                    {/* Date label */}
                    <div className="flex items-center justify-center my-4">
                      <span className="text-xs px-3 py-1 rounded-full"
                        style={{
                          background:'var(--c-sand-200)',
                          color:'var(--c-brown-400)',
                          fontFamily:'var(--font-body)',
                        }}>
                        {formatDateLabel(msgs[0].created_at)}
                      </span>
                    </div>
                    {msgs.map((msg, idx) => {
                      const isMine = msg.is_mine
                      return (
                        <div key={msg.id || idx}
                          className={`flex mb-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
                          {/* Avatar lawan bicara */}
                          {!isMine && (
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0 self-end mb-1"
                              style={{background:'var(--c-sand-200)', color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>
                              {(convDetail?.shop?.name || selectedConv.shop?.name)?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <div className="max-w-[70%]">
                            <div className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                              style={{
                                background: isMine
                                  ? 'var(--c-brown-700)'
                                  : 'var(--c-sand-200)',
                                color: isMine ? 'white' : 'var(--c-brown-800)',
                                fontFamily:'var(--font-body)',
                                borderRadius: isMine
                                  ? '18px 18px 4px 18px'
                                  : '18px 18px 18px 4px',
                              }}>
                              {msg.message}
                            </div>
                            <p className={`text-xs mt-1 ${isMine ? 'text-right' : 'text-left'}`}
                              style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                              {formatTime(msg.created_at)}
                              {isMine && msg.is_read && (
                                <span className="ml-1" style={{color:'var(--c-gold-400)'}}>✓✓</span>
                              )}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ))}

                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                    <span style={{fontSize:'32px', marginBottom:'12px'}}>💬</span>
                    <p className="text-sm font-semibold" style={{color:'var(--c-brown-500)', fontFamily:'var(--font-body)'}}>
                      Belum ada pesan
                    </p>
                    <p className="text-xs mt-1" style={{color:'var(--c-brown-300)', fontFamily:'var(--font-body)'}}>
                      Mulai percakapan dengan mengetik di bawah
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef}/>
              </div>

              {/* Input area */}
              <div className="px-4 py-4 flex-shrink-0"
                style={{borderTop:'1px solid var(--c-sand-200)', background:'white'}}>
                <div className="flex items-end gap-2">
                  <div className="flex-1 relative">
                    <textarea
                      ref={textareaRef}
                      value={reply}
                      onChange={e => setReply(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={1}
                      placeholder="Ketik pesan... (Enter untuk kirim)"
                      className="w-full resize-none outline-none text-sm py-3 px-4 rounded-2xl"
                      style={{
                        background:'var(--c-sand-100)',
                        border:'1.5px solid var(--c-sand-200)',
                        color:'var(--c-brown-800)',
                        fontFamily:'var(--font-body)',
                        maxHeight:'120px',
                        lineHeight:'1.5',
                        transition:'border-color 0.2s',
                      }}
                      onFocus={e => { e.target.style.borderColor = 'var(--c-brown-400)' }}
                      onBlur={e  => { e.target.style.borderColor = 'var(--c-sand-200)' }}
                    />
                  </div>
                  <button onClick={sendReply}
                    disabled={!reply.trim() || sending}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all"
                    style={{
                      background: reply.trim() ? 'var(--c-brown-700)' : 'var(--c-sand-200)',
                      color: reply.trim() ? 'white' : 'var(--c-brown-300)',
                      cursor: reply.trim() ? 'pointer' : 'not-allowed',
                      border: 'none',
                    }}>
                    <Send size={16}/>
                  </button>
                </div>
                <p className="text-xs mt-2 text-center"
                  style={{color:'var(--c-brown-200)', fontFamily:'var(--font-body)'}}>
                  Pesan diperbarui otomatis · Enter untuk kirim
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
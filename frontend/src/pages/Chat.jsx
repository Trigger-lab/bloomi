import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Plus, Send, Users, Search, X,
  UserPlus, Hash, Lock, Shield, GraduationCap, Star,
  User, Menu, ChevronDown, Paperclip, Image as ImageIcon,
  Video as VideoIcon, FileText, Code2, Play, Download,
  Radio, Check, Sparkles, AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getMyRooms, createChatRoom, fetchRoomMessages, postRoomMessage,
  getRoomMembers, addRoomMember, removeRoomMember, searchChatUsers,
  postRoomAttachment, createLiveSession, getLiveSessions
} from '../services/api';
import LiveClassroomModal from '../components/LiveClassroomModal';
import CodePlayground from '../components/CodePlayground';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const imgUrl = (src) => src ? (src.startsWith('http') ? src : `${BASE_URL}${src}`) : null;

const AVATAR_SOLID = {
  violet: 'bg-violet-700',
  cyan:   'bg-sky-700',
  amber:  'bg-amber-600',
  green:  'bg-emerald-700',
  rose:   'bg-rose-600',
  indigo: 'bg-indigo-700',
};

const ROOM_ICON = {
  Group:            Hash,
  Private:          Lock,
  Staff:            Shield,
  StudentGroup:     GraduationCap,
  FacilitatorGroup: Star,
};

const ROOM_LABEL = {
  Group:            'Course Rooms (Auto-Enrolled)',
  Staff:            'Staff',
  Private:          'Direct Messages',
  StudentGroup:     'Student Groups',
  FacilitatorGroup: 'Facilitator Groups',
};

const fmtTime = (ts) => {
  if (!ts) return '';
  const d   = new Date(ts);
  const now = new Date();
  const ms  = now - d;
  if (ms < 60_000)    return 'now';
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m`;
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

// ─── Room Item ────────────────────────────────────────────────────────────────
const RoomItem = ({ room, active, onClick }) => {
  const Icon     = ROOM_ICON[room.room_type] ?? MessageSquare;
  const gradient = AVATAR_SOLID[room.avatar] ?? AVATAR_SOLID.violet;
  const unread   = room.unread_count ?? 0;

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 2 }}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left group ${
        active
          ? 'bg-violet-500/12 border border-violet-500/25'
          : 'hover:bg-black/5 dark:hover:bg-white/6 border border-transparent'
      }`}
    >
      <div className={`w-9 h-9 rounded-xl ${gradient} flex items-center justify-center flex-shrink-0 shadow-sm`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className={`text-sm font-semibold truncate ${active ? 'text-violet-600 dark:text-violet-400' : 'text-main'}`}>
            {room.display_name}
          </p>
          {room.course && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">Class</span>
          )}
        </div>
        {room.last_message && (
          <p className="text-xs text-faint truncate">{room.last_message.text}</p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        {room.last_message && (
          <span className="text-[10px] text-faint">{fmtTime(room.last_message.created_at)}</span>
        )}
        {unread > 0 && (
          <span className="min-w-[18px] h-[18px] bg-violet-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </div>
    </motion.button>
  );
};

// ─── Rich Message Bubble with Media / Attachments ─────────────────────────────
const Bubble = ({ msg, isOwn, onPreviewImage }) => {
  const photo = msg.sender_image ? imgUrl(msg.sender_image) : null;
  const attachmentUrl = msg.attachment_url || (msg.attachment ? imgUrl(msg.attachment) : null);

  return (
    <div className={`flex gap-2.5 ${isOwn ? 'flex-row-reverse' : ''}`}>
      {!isOwn && (
        <div className="w-7 h-7 rounded-full bg-violet-700 flex items-center justify-center flex-shrink-0 mt-1 overflow-hidden shadow-sm">
          {photo
            ? <img src={photo} className="w-full h-full object-cover" alt="" />
            : <User className="w-3.5 h-3.5 text-white" />}
        </div>
      )}
      <div className={`max-w-[75%] sm:max-w-[65%] flex flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && (
          <span className="text-[11px] text-faint ml-1 font-medium">{msg.sender_name}</span>
        )}

        <div className={`p-3.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm ${
          isOwn
            ? 'bg-violet-600 text-white rounded-tr-sm'
            : 'bg-white dark:bg-[#0f172a] border border-black/8 dark:border-white/8 text-main rounded-tl-sm'
        }`}>
          
          {/* Text Message */}
          {msg.message && <p className="whitespace-pre-wrap">{msg.message}</p>}

          {/* Attachment Type: Image */}
          {msg.attachment_type === 'image' && attachmentUrl && (
            <div className="mt-2 rounded-xl overflow-hidden cursor-pointer" onClick={() => onPreviewImage(attachmentUrl)}>
              <img src={attachmentUrl} alt="Shared" className="max-h-64 rounded-xl object-cover hover:scale-102 transition-transform" />
            </div>
          )}

          {/* Attachment Type: Video */}
          {msg.attachment_type === 'video' && attachmentUrl && (
            <div className="mt-2 rounded-xl overflow-hidden bg-black/40">
              <video src={attachmentUrl} controls className="max-h-64 w-full rounded-xl" />
            </div>
          )}

          {/* Attachment Type: Document / PDF */}
          {msg.attachment_type === 'document' && attachmentUrl && (
            <a
              href={attachmentUrl}
              target="_blank"
              rel="noreferrer"
              download
              className={`mt-2 flex items-center gap-2.5 p-2.5 rounded-xl border transition-colors ${
                isOwn ? 'bg-white/10 border-white/20 hover:bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
            >
              <FileText className="w-5 h-5 flex-shrink-0 text-cyan-400" />
              <div className="min-w-0 text-left">
                <div className="text-xs font-bold truncate">{msg.file_name || 'Document Attachment'}</div>
                <div className="text-[10px] opacity-75">{msg.file_size || 'Download file'}</div>
              </div>
              <Download className="w-4 h-4 ml-auto opacity-80" />
            </a>
          )}

          {/* Attachment Type: Code Snippet */}
          {msg.attachment_type === 'code' && (
            <div className="mt-2 p-3 bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl overflow-x-auto border border-slate-800">
              <div className="text-[10px] text-slate-500 mb-1">Code Snippet</div>
              <pre>{msg.message}</pre>
            </div>
          )}

        </div>
        <span className="text-[10px] text-faint mx-1">{fmtTime(msg.created_at)}</span>
      </div>
    </div>
  );
};

// ─── Create Room Modal ────────────────────────────────────────────────────────
const CreateModal = ({ onClose, onCreated, isStaff }) => {
  const [form, setForm]   = useState({ name: '', description: '', room_type: 'StudentGroup', avatar: 'violet' });
  const [busy, setBusy]   = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const { ok, data } = await createChatRoom(form);
    setBusy(false);
    if (ok) { onCreated(data); onClose(); }
    else setError(data?.detail ?? 'Something went wrong');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#0e1628] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-main">Create Discussion Room</h3>
          <button onClick={onClose} className="p-1 text-faint hover:text-main"><X className="w-4 h-4" /></button>
        </div>

        {error && <div className="p-3 mb-4 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-semibold">{error}</div>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5">Room Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Robotics Study Squad"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-main focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5">Description</label>
            <textarea
              rows={2}
              placeholder="What is this room about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-main focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !form.name.trim()}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black shadow-md disabled:opacity-50"
            >
              {busy ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ─── Main Chat Component ──────────────────────────────────────────────────────
const Chat = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  
  // Live Classroom & IDE Modal States
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [showCodeIDE, setShowCodeIDE] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadRooms = async () => {
    setLoadingRooms(true);
    const data = await getMyRooms();
    if (Array.isArray(data)) {
      setRooms(data);
      if (!activeRoom && data.length > 0) {
        setActiveRoom(data[0]);
      }
    }
    setLoadingRooms(false);
  };

  useEffect(() => {
    loadRooms();
  }, []);

  useEffect(() => {
    if (!activeRoom) return;
    let isMounted = true;
    const fetchMsgs = async () => {
      setLoadingMsgs(true);
      const data = await fetchRoomMessages(activeRoom.id);
      if (isMounted && Array.isArray(data)) {
        setMessages(data);
      }
      if (isMounted) setLoadingMsgs(false);
    };
    fetchMsgs();

    const interval = setInterval(async () => {
      if (!activeRoom) return;
      const latest = await fetchRoomMessages(activeRoom.id);
      if (Array.isArray(latest)) setMessages(latest);
    }, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [activeRoom?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingMsgs]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!text.trim() || !activeRoom || sending) return;
    const msgText = text.trim();
    setText('');
    setSending(true);

    const { ok, data } = await postRoomMessage(activeRoom.id, msgText);
    setSending(false);
    if (ok) {
      setMessages(prev => [...prev, data]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeRoom) return;

    setUploadingAttachment(true);
    const formData = new FormData();
    formData.append('attachment', file);
    formData.append('file_name', file.name);
    formData.append('file_size', `${(file.size / 1024).toFixed(1)} KB`);

    let type = 'document';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';
    else if (file.name.endsWith('.py') || file.name.endsWith('.ino') || file.name.endsWith('.js')) type = 'code';

    formData.append('attachment_type', type);
    formData.append('message', `Shared a ${type}: ${file.name}`);

    const { ok, data } = await postRoomAttachment(activeRoom.id, formData);
    setUploadingAttachment(false);
    if (ok) {
      setMessages(prev => [...prev, data]);
    }
  };

  const filteredRooms = rooms.filter(r =>
    r.display_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-4rem)] flex overflow-hidden bg-page text-main font-encode">
      
      {/* ── Left Sidebar (Conversations) ── */}
      <aside className={`w-80 flex-shrink-0 border-r border-black/8 dark:border-white/8 flex flex-col bg-[#f8fafc] dark:bg-[#070b16] transition-all z-20 ${
        mobileSidebar ? 'fixed inset-y-0 left-0 z-50 w-80' : 'hidden md:flex'
      }`}>
        
        {/* Header */}
        <div className="p-4 border-b border-black/8 dark:border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-violet-600" />
            <h2 className="text-sm font-black text-main">Course Classrooms</h2>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="p-1.5 rounded-xl bg-violet-600 text-white hover:bg-violet-500 shadow-sm text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-black/8 dark:border-white/8">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search classes or DMs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-main placeholder-slate-400 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {/* Room List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-none">
          {loadingRooms ? (
            <div className="flex items-center justify-center p-8 text-xs text-slate-400">Loading classrooms...</div>
          ) : filteredRooms.length === 0 ? (
            <div className="text-center p-6 text-xs text-slate-400">No rooms found.</div>
          ) : (
            filteredRooms.map((r) => (
              <RoomItem
                key={r.id}
                room={r}
                active={activeRoom?.id === r.id}
                onClick={() => {
                  setActiveRoom(r);
                  setMobileSidebar(false);
                }}
              />
            ))
          )}
        </div>

      </aside>

      {/* ── Main Chat Area ── */}
      <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#050811]">
        {activeRoom ? (
          <>
            {/* Class Room Top Bar */}
            <div className="h-16 flex items-center justify-between px-5 border-b border-black/8 dark:border-white/8 bg-[#f8fafc] dark:bg-[#070b16] flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => setMobileSidebar(true)}
                  className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className={`w-9 h-9 rounded-xl ${AVATAR_SOLID[activeRoom.avatar] || 'bg-violet-700'} flex items-center justify-center text-white flex-shrink-0 shadow-sm`}>
                  <Hash className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-black text-main truncate leading-none mb-1">{activeRoom.display_name}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{activeRoom.participant_count} Students & Instructors</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Live Class + Code Playground + Roster */}
              <div className="flex items-center gap-2">
                
                {/* Launch Live Video Class */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowLiveModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-extrabold text-xs shadow-md shadow-rose-500/20"
                >
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span className="hidden sm:inline">Live Class</span>
                </motion.button>

                {/* Open In-Browser Code Editor */}
                <button
                  onClick={() => setShowCodeIDE(!showCodeIDE)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-violet-600 hover:text-white text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 text-xs font-bold transition-all"
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-500" />
                  <span className="hidden sm:inline">Code IDE</span>
                </button>

                {/* Toggle Members */}
                <button
                  onClick={() => setShowMembers(!showMembers)}
                  className="p-2 rounded-xl text-slate-400 hover:text-main hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  <Users className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notification Banner */}
            <div className="px-5 py-2 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span>You were automatically added to this Course Class Chat upon verified enrollment.</span>
              </div>
            </div>

            {/* Split: Code IDE or Chat Stream */}
            <div className="flex-1 flex overflow-hidden">
              
              <div className="flex-1 flex flex-col min-w-0">
                
                {/* Optional Top Code Editor Drawer */}
                {showCodeIDE && (
                  <div className="p-4 border-b border-slate-800 bg-slate-950">
                    <CodePlayground onClose={() => setShowCodeIDE(false)} />
                  </div>
                )}

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {loadingMsgs ? (
                    <div className="flex justify-center items-center h-full text-xs text-slate-400">Loading messages...</div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
                      <MessageSquare className="w-10 h-10 mb-2 opacity-30 text-violet-500" />
                      <p className="text-sm font-bold">No messages in this class group yet.</p>
                      <p className="text-xs text-slate-500 mt-1">Ask a question or share learning materials with your classmates.</p>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <Bubble
                        key={m.id}
                        msg={m}
                        isOwn={m.sender === user?.id}
                        onPreviewImage={(url) => setPreviewImageUrl(url)}
                      />
                    ))
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input Bar with Media Attachment Picker */}
                <form
                  onSubmit={handleSend}
                  className="p-3 sm:p-4 border-t border-black/8 dark:border-white/8 bg-[#f8fafc] dark:bg-[#070b16] flex items-center gap-2 flex-shrink-0"
                >
                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {/* Attachment Button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAttachment}
                    title="Share picture, video, or document"
                    className="p-2.5 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-600 dark:text-slate-300 transition-colors flex-shrink-0"
                  >
                    <Paperclip className={`w-4 h-4 ${uploadingAttachment ? 'animate-spin' : ''}`} />
                  </button>

                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={`Message ${activeRoom.display_name}…`}
                    className="flex-1 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-main placeholder-slate-400 focus:outline-none focus:border-violet-500"
                  />

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    disabled={!text.trim() || sending}
                    className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold disabled:opacity-40 transition-opacity flex-shrink-0 shadow-md"
                  >
                    <Send className="w-4 h-4" />
                  </motion.button>
                </form>

              </div>

            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <GraduationCap className="w-16 h-16 text-violet-500/40 mb-4" />
            <h3 className="text-xl font-black text-main mb-2">Select a Class Group</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Connect with your enrolled course instructors and classmates to share code, media, and collaborate in real-time.
            </p>
          </div>
        )}
      </main>

      {/* ── Live Classroom Modal ── */}
      <AnimatePresence>
        {showLiveModal && (
          <LiveClassroomModal
            courseTitle={activeRoom?.display_name || 'BLOOMI Live Class'}
            hostName={user?.full_name || 'Instructor'}
            meetingId={`bloomi-room-${activeRoom?.id || 101}`}
            onClose={() => setShowLiveModal(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Create Room Modal ── */}
      <AnimatePresence>
        {showCreate && (
          <CreateModal
            onClose={() => setShowCreate(false)}
            onCreated={(newRoom) => {
              setRooms(prev => [newRoom, ...prev]);
              setActiveRoom(newRoom);
            }}
            isStaff={user?.is_staff || user?.is_superuser}
          />
        )}
      </AnimatePresence>

      {/* ── Image Lightbox Modal ── */}
      <AnimatePresence>
        {previewImageUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md" onClick={() => setPreviewImageUrl(null)}>
            <div className="relative max-w-4xl max-h-[90vh]">
              <button onClick={() => setPreviewImageUrl(null)} className="absolute -top-10 right-0 text-white">
                <X className="w-6 h-6" />
              </button>
              <img src={previewImageUrl} alt="Preview" className="rounded-2xl max-h-[85vh] object-contain shadow-2xl" />
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Chat;

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, ArrowLeft, BookOpen, Users, Award, CheckCircle, Play,
  Loader2, AlertCircle, X, Send, ChevronDown, ChevronUp, UserCircle2,
  Linkedin, Twitter, Mail, DollarSign, Lock, Video, FileText,
  Download, MessageSquare, Bot, Sparkles, Trash2, UserX,
  LayoutGrid, List, Clock,
} from 'lucide-react';
import {
  getCourseDetail, getCourseRatings, rateCourse, enrollInCourse,
  getEnrollments, getPublicInstructorProfile, getLiveSessions,
  createLiveSession, getMyRooms, fetchRoomMessages, postRoomMessage,
  getFacilitatorStudents, facilitatorMarkStudentComplete,
  facilitatorRemoveStudent, askCourseAI,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import CodePlayground from '../components/CodePlayground';
import LiveClassroomModal from '../components/LiveClassroomModal';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const LEVEL = {
  beginner:     { label: 'Beginner',     cls: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30' },
  intermediate: { label: 'Intermediate', cls: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30' },
  advanced:     { label: 'Advanced',     cls: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30' },
};

const FAKE_LESSONS = [
  { id: 1, title: 'Introduction to the Course', duration: '12 min' },
  { id: 2, title: 'Getting Started & Setup', duration: '18 min' },
  { id: 3, title: 'Core Concepts Explained', duration: '24 min' },
  { id: 4, title: 'Hands-On Practice', duration: '30 min' },
  { id: 5, title: 'Deep Dive: Advanced Techniques', duration: '35 min' },
  { id: 6, title: 'Project Walkthrough', duration: '40 min' },
  { id: 7, title: 'Testing & Debugging', duration: '22 min' },
  { id: 8, title: 'Final Project & Review', duration: '28 min' },
];

const FAKE_MATERIALS = [
  { id: 1, icon: '📄', title: 'Course Slides (Week 1)', type: 'PDF', size: '2.4 MB', date: 'Aug 10, 2025' },
  { id: 2, icon: '🎥', title: 'Supplemental Video: Deep Dive', type: 'Video', size: '180 MB', date: 'Aug 14, 2025' },
  { id: 3, icon: '📊', title: 'Data & Diagrams Pack', type: 'Slides', size: '5.1 MB', date: 'Aug 18, 2025' },
  { id: 4, icon: '📄', title: 'Cheat Sheet Reference', type: 'PDF', size: '0.8 MB', date: 'Aug 22, 2025' },
];

// ─── Star Rating Input ────────────────────────────────────────────────────────
const StarInput = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((s) => (
      <button key={s} type="button" onClick={() => onChange(s)}
        className={`text-2xl transition-transform hover:scale-110 ${s <= value ? 'text-amber-400' : 'text-gray-300 dark:text-white/20'}`}>
        ★
      </button>
    ))}
  </div>
);

// ─── Rating Card ──────────────────────────────────────────────────────────────
const RatingCard = ({ rating }) => (
  <div className="p-5 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl">
    <div className="flex items-start gap-3 mb-3">
      <div className="w-9 h-9 rounded-full bg-violet-700 flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
        {(rating.user_name || '?').charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-gray-900 dark:text-white font-medium text-sm">{rating.user_name}</div>
        <div className="flex gap-0.5 mt-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <span key={s} className={`text-sm ${s <= rating.stars ? 'text-amber-400' : 'text-gray-200 dark:text-white/15'}`}>★</span>
          ))}
        </div>
      </div>
      <span className="text-faint text-xs flex-shrink-0">{new Date(rating.created_at).toLocaleDateString()}</span>
    </div>
    {rating.comment && <p className="text-sub text-sm leading-relaxed">{rating.comment}</p>}
  </div>
);

// ─── Instructor Card ──────────────────────────────────────────────────────────
const InstructorPanel = ({ userId }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!userId) return;
    getPublicInstructorProfile(userId).then(setData).catch(() => {});
  }, [userId]);

  if (!data) return null;

  const { user, profile } = data;
  const photoUrl = user?.profile_picture
    ? (user.profile_picture.startsWith('http') ? user.profile_picture : `${BASE_URL}${user.profile_picture}`)
    : null;

  return (
    <div className="p-6 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl">
      <h3 className="text-sm font-semibold text-sub uppercase tracking-wider mb-4">Instructor</h3>
      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-violet-50 dark:bg-violet-900/30 flex-shrink-0 border border-black/8 dark:border-white/8">
          {photoUrl ? (
            <img src={photoUrl} alt={user.full_name} className="w-full h-full object-cover object-center" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <UserCircle2 className="w-8 h-8 text-gray-300 dark:text-white/20" />
            </div>
          )}
        </div>
        <div>
          <div className="text-gray-900 dark:text-white font-semibold">{user?.full_name || user?.email}</div>
          {user?.facilitator_profession?.name && (
            <div className="text-sub text-sm">{user.facilitator_profession.name}</div>
          )}
        </div>
      </div>

      {profile?.bio && <p className="text-sub text-sm leading-relaxed mb-4">{profile.bio}</p>}

      {user?.facilitator_qualification?.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-medium text-sub uppercase tracking-wider mb-2">Qualifications</div>
          <div className="space-y-1.5">
            {user.facilitator_qualification.map((q) => (
              <div key={q.id} className="flex items-center gap-2 text-sm text-sub">
                <Award className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                <span>{q.name}{q.institution ? `, ${q.institution}` : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(profile?.linkedin_url || profile?.twitter_url || profile?.facebook_url) && (
        <div className="flex gap-2 pt-3 border-t border-black/6 dark:border-white/6">
          {profile.linkedin_url && (
            <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8 flex items-center justify-center text-gray-400 dark:text-white/35 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-500/10 transition-all">
              <Linkedin className="w-3.5 h-3.5" />
            </a>
          )}
          {profile.twitter_url && (
            <a href={profile.twitter_url} target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8 flex items-center justify-center text-gray-400 dark:text-white/35 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-500/10 transition-all">
              <Twitter className="w-3.5 h-3.5" />
            </a>
          )}
          {user.email && (
            <a href={`mailto:${user.email}`}
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8 flex items-center justify-center text-gray-400 dark:text-white/35 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-500/10 transition-all">
              <Mail className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Overview Tab ─────────────────────────────────────────────────────────────
const OverviewTab = ({ course, ratings, enrolled, isAuthenticated, user, hasRated, showRating, setShowRating, handleRate, stars, setStars, comment, setComment, rateLoading, rateMsg, showOutcomes, setShowOutcomes, instructorUserId }) => {
  const avgRating = course.average_rating ?? 0;
  return (
    <div className="grid lg:grid-cols-3 gap-10">
      <div className="lg:col-span-2 space-y-10">
        {course.overview && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Course Overview</h2>
            <p className="text-sub leading-relaxed whitespace-pre-line">{course.overview}</p>
          </section>
        )}

        {course.learning_outcomes?.length > 0 && (
          <section>
            <button onClick={() => setShowOutcomes((p) => !p)}
              className="w-full flex items-center justify-between text-left mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">What You'll Learn</h2>
              {showOutcomes ? <ChevronUp className="w-5 h-5 text-sub" /> : <ChevronDown className="w-5 h-5 text-sub" />}
            </button>
            <AnimatePresence>
              {showOutcomes && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
                  className="overflow-hidden">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {course.learning_outcomes.map((o) => (
                      <div key={o.id} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-black/6 dark:border-white/6">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sub text-sm leading-relaxed">{o.content}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!showOutcomes && (
              <button onClick={() => setShowOutcomes(true)} className="text-violet-600 dark:text-violet-400 text-sm font-medium hover:underline">
                Show {course.learning_outcomes.length} learning outcomes
              </button>
            )}
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Student Reviews</h2>
              <div className="flex items-center gap-2 text-sub text-sm">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} className={s <= Math.round(avgRating) ? 'text-amber-400' : 'text-gray-200 dark:text-white/15'}>★</span>
                  ))}
                </div>
                <span>{parseFloat(avgRating).toFixed(1)} out of 5 ({ratings.length} reviews)</span>
              </div>
            </div>

            {isAuthenticated && enrolled && !hasRated && (
              <button onClick={() => setShowRating((p) => !p)}
                className="btn-ghost text-sm px-4 py-2 flex items-center gap-2">
                <Star className="w-4 h-4" /> Rate this course
              </button>
            )}
          </div>

          <AnimatePresence>
            {showRating && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-6 card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Write a Review</h3>
                  <button onClick={() => setShowRating(false)} className="text-sub hover:text-main"><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleRate} className="space-y-4">
                  <div>
                    <label className="block text-sm text-sub mb-2">Rating</label>
                    <StarInput value={stars} onChange={setStars} />
                  </div>
                  <div>
                    <label className="block text-sm text-sub mb-2">Comment <span className="text-faint">(optional)</span></label>
                    <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3}
                      className="input-field w-full resize-none" placeholder="Share your experience..." />
                  </div>
                  {rateMsg && <p className="text-red-500 dark:text-red-400 text-sm">{rateMsg}</p>}
                  <motion.button type="submit" disabled={rateLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2 disabled:opacity-60">
                    {rateLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Submit Review</>}
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {ratings.length === 0 ? (
            <div className="text-center py-12 text-faint">
              <Star className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No reviews yet. {enrolled ? 'Be the first to review!' : 'Enroll to leave a review.'}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ratings.map((r) => <RatingCard key={r.id} rating={r} />)}
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-6">
        {instructorUserId && <InstructorPanel userId={instructorUserId} />}
      </aside>
    </div>
  );
};

// ─── Lessons Tab ──────────────────────────────────────────────────────────────
const LessonsTab = () => (
  <div className="space-y-3 max-w-2xl">
    <p className="text-sub text-sm mb-4">Access all lessons included in this course.</p>
    {FAKE_LESSONS.map((lesson, i) => (
      <div key={lesson.id}
        className="flex items-center gap-4 p-4 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-xl hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors">
        <div className="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-violet-600 dark:text-violet-400">{String(i + 1).padStart(2, '0')}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-gray-900 dark:text-white text-sm font-medium truncate">{lesson.title}</div>
          <div className="flex items-center gap-1 text-xs text-sub mt-0.5">
            <Clock className="w-3 h-3" /> {lesson.duration}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <Play className="w-4 h-4 text-violet-500 cursor-pointer hover:text-violet-700 transition-colors" />
        </div>
      </div>
    ))}
  </div>
);

// ─── Community Tab ────────────────────────────────────────────────────────────
const CommunityTab = ({ courseId, user }) => {
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      try {
        const rooms = await getMyRooms();
        const found = Array.isArray(rooms)
          ? rooms.find((r) => String(r.course) === String(courseId) || String(r.course_id) === String(courseId))
          : null;
        setRoom(found || null);
        if (found) {
          const msgs = await fetchRoomMessages(found.id);
          setMessages(Array.isArray(msgs) ? msgs : []);
        }
      } catch (_) {}
      finally { setLoading(false); }
    };
    init();
  }, [courseId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !room) return;
    setSending(true);
    try {
      const res = await postRoomMessage(room.id, input.trim());
      if (res.ok) {
        setMessages((prev) => [...prev, res.data]);
        setInput('');
      }
    } catch (_) {}
    finally { setSending(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
    </div>
  );

  if (!room) return (
    <div className="text-center py-16">
      <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-white/15" />
      <p className="text-sub font-medium">Chat room not available yet</p>
      <p className="text-faint text-sm mt-1">Enrollment required or the instructor hasn't set up a chat room.</p>
    </div>
  );

  return (
    <div className="max-w-2xl bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl overflow-hidden flex flex-col" style={{ height: '480px' }}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-black/6 dark:border-white/6">
        <MessageSquare className="w-4 h-4 text-violet-500" />
        <span className="text-sm font-medium text-gray-900 dark:text-white">{room.name || 'Course Chat'}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-faint text-sm text-center py-8">No messages yet. Be the first!</p>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.sender === user?.id || msg.sender_id === user?.id;
          return (
            <div key={msg.id || i} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                {(msg.sender_name || msg.sender_display || '?').charAt(0).toUpperCase()}
              </div>
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
                {!isMe && <span className="text-xs text-faint">{msg.sender_name || msg.sender_display}</span>}
                <div className={`px-3 py-2 rounded-xl text-sm ${isMe ? 'bg-violet-600 text-white' : 'bg-gray-100 dark:bg-white/8 text-gray-900 dark:text-white'}`}>
                  {msg.message || msg.content}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSend} className="p-3 border-t border-black/6 dark:border-white/6 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="input-field flex-1 py-2 text-sm"
        />
        <button type="submit" disabled={sending || !input.trim()}
          className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-50">
          {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        </button>
      </form>
    </div>
  );
};

// ─── Live Tab ─────────────────────────────────────────────────────────────────
const LiveTab = ({ courseId, isTutor }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    getLiveSessions(courseId)
      .then((data) => setSessions(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleStart = async () => {
    setCreating(true);
    try {
      const res = await createLiveSession({ course: courseId, title: 'Live Class Session' });
      if (res.ok && res.data) {
        setSessions((prev) => [res.data, ...prev]);
        setModal(res.data.meeting_id || res.data.id);
      }
    } catch (_) {}
    finally { setCreating(false); }
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-violet-500 animate-spin" /></div>;

  return (
    <div className="space-y-4 max-w-2xl">
      {isTutor && (
        <div className="flex justify-end">
          <motion.button onClick={handleStart} disabled={creating} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2 disabled:opacity-60">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Video className="w-4 h-4" /> Start Live Class</>}
          </motion.button>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="text-center py-16">
          <Video className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-white/15" />
          <p className="text-sub font-medium">No live sessions yet</p>
          <p className="text-faint text-sm mt-1">{isTutor ? 'Start a live class to get started.' : 'Check back when your instructor schedules a class.'}</p>
        </div>
      ) : (
        sessions.map((s) => (
          <div key={s.id} className="flex items-center gap-4 p-5 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl">
            <div className="w-11 h-11 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center flex-shrink-0">
              <Video className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-gray-900 dark:text-white font-medium text-sm">{s.title || 'Live Session'}</div>
              <div className="text-faint text-xs mt-0.5">
                {s.is_active ? <span className="text-emerald-500 font-medium">● Live Now</span> : 'Scheduled'}
              </div>
            </div>
            <button onClick={() => setModal(s.meeting_id || s.id)}
              className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5" /> Join
            </button>
          </div>
        ))
      )}

      {modal && (
        <LiveClassroomModal
          meetingId={modal}
          onClose={() => setModal(null)}
          isHost={isTutor}
        />
      )}
    </div>
  );
};

// ─── Materials Tab ────────────────────────────────────────────────────────────
const MaterialsTab = () => (
  <div className="max-w-2xl space-y-4">
    <div className="p-4 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-500/20 text-sm text-violet-700 dark:text-violet-300">
      Materials will be available once uploaded by your instructor.
    </div>
    {FAKE_MATERIALS.map((m) => (
      <div key={m.id} className="flex items-center gap-4 p-4 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-xl">
        <div className="text-2xl flex-shrink-0">{m.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="text-gray-900 dark:text-white text-sm font-medium truncate">{m.title}</div>
          <div className="text-faint text-xs mt-0.5">{m.type} · {m.size} · {m.date}</div>
        </div>
        <button className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-200 text-sm font-medium transition-colors">
          <Download className="w-4 h-4" /> Download
        </button>
      </div>
    ))}
  </div>
);

// ─── AI Tab ──────────────────────────────────────────────────────────────────
const AITab = ({ courseId }) => {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    const q = question.trim();
    setQuestion('');
    setLoading(true);
    setHistory((prev) => [...prev, { q, a: null }]);
    try {
      const res = await askCourseAI(courseId, q);
      setHistory((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { q, a: res.answer || res.response || JSON.stringify(res) };
        return updated;
      });
    } catch (_) {
      setHistory((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { q, a: 'Failed to get a response. Please try again.' };
        return updated;
      });
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="p-4 rounded-xl bg-gradient-to-r from-violet-50 to-cyan-50 dark:from-violet-900/20 dark:to-cyan-900/20 border border-violet-200/50 dark:border-violet-500/20">
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <span className="text-sm font-semibold text-gray-900 dark:text-white">Course AI Assistant</span>
        </div>
        <p className="text-xs text-sub">Ask about concepts, get explanations, request examples, or get help with exercises specific to this course.</p>
      </div>

      {history.length > 0 && (
        <div className="space-y-4 max-h-80 overflow-y-auto">
          {history.map((item, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-end">
                <div className="bg-violet-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-md text-sm max-w-[80%]">{item.q}</div>
              </div>
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-gray-100 dark:bg-white/8 px-4 py-2.5 rounded-2xl rounded-tl-md text-sm text-gray-900 dark:text-white max-w-[80%]">
                  {item.a === null ? <Loader2 className="w-4 h-4 animate-spin text-violet-500" /> : item.a}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about this course..."
          className="input-field flex-1 text-sm"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !question.trim()}
          className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-50">
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> Ask</>}
        </button>
      </form>
    </div>
  );
};

// ─── Students Tab (Tutor) ─────────────────────────────────────────────────────
const StudentsTab = ({ courseId }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    getFacilitatorStudents()
      .then((data) => {
        const all = Array.isArray(data) ? data : [];
        setStudents(all.filter((en) =>
          String(en.course?.id || en.course) === String(courseId)
        ));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleComplete = async (enrollmentId) => {
    setActionLoading(enrollmentId + '-complete');
    try {
      const res = await facilitatorMarkStudentComplete(enrollmentId);
      if (res.ok) {
        setStudents((prev) => prev.map((s) => s.id === enrollmentId ? { ...s, has_completed: true } : s));
      }
    } catch (_) {}
    finally { setActionLoading(null); }
  };

  const handleRemove = async (enrollmentId) => {
    setActionLoading(enrollmentId + '-remove');
    try {
      const res = await facilitatorRemoveStudent(enrollmentId);
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => s.id !== enrollmentId));
      }
    } catch (_) {}
    finally { setActionLoading(null); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-violet-500 animate-spin" /></div>;

  if (students.length === 0) return (
    <div className="text-center py-16">
      <Users className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-white/15" />
      <p className="text-sub font-medium">No students enrolled yet</p>
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-black/6 dark:border-white/6">
            <th className="text-left py-3 px-4 text-sub font-medium text-xs uppercase tracking-wider">Student</th>
            <th className="text-left py-3 px-4 text-sub font-medium text-xs uppercase tracking-wider">Email</th>
            <th className="text-left py-3 px-4 text-sub font-medium text-xs uppercase tracking-wider">Enrolled</th>
            <th className="text-left py-3 px-4 text-sub font-medium text-xs uppercase tracking-wider">Status</th>
            <th className="text-right py-3 px-4 text-sub font-medium text-xs uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/4 dark:divide-white/4">
          {students.map((en) => {
            const name = en.student?.full_name || en.student?.email || 'Unknown';
            const email = en.student?.email || '—';
            const date = en.created_at ? new Date(en.created_at).toLocaleDateString() : '—';
            return (
              <tr key={en.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-gray-900 dark:text-white font-medium">{name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sub">{email}</td>
                <td className="py-3 px-4 text-sub">{date}</td>
                <td className="py-3 px-4">
                  {en.has_completed ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                      <CheckCircle className="w-3 h-3" /> Completed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
                      Active
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    {!en.has_completed && (
                      <button onClick={() => handleComplete(en.id)}
                        disabled={actionLoading === en.id + '-complete'}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                        {actionLoading === en.id + '-complete' ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                        Mark Complete
                      </button>
                    )}
                    <button onClick={() => handleRemove(en.id)}
                      disabled={actionLoading === en.id + '-remove'}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors disabled:opacity-50">
                      {actionLoading === en.id + '-remove' ? <Loader2 className="w-3 h-3 animate-spin" /> : <UserX className="w-3 h-3" />}
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────
const CourseDetail = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [course,        setCourse]        = useState(null);
  const [ratings,       setRatings]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [isEnrolled,    setIsEnrolled]    = useState(false);
  const [isTutor,       setIsTutor]       = useState(false);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollMsg,     setEnrollMsg]     = useState('');
  const [hasRated,      setHasRated]      = useState(false);
  const [showRating,    setShowRating]    = useState(false);
  const [stars,         setStars]         = useState(0);
  const [comment,       setComment]       = useState('');
  const [rateLoading,   setRateLoading]   = useState(false);
  const [rateMsg,       setRateMsg]       = useState('');
  const [showOutcomes,  setShowOutcomes]  = useState(false);
  const [activeTab,     setActiveTab]     = useState('Overview');

  useEffect(() => {
    Promise.all([
      getCourseDetail(id).then(setCourse).catch(() => setError('Course not found.')),
      getCourseRatings(id).then(setRatings).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    getEnrollments()
      .then((data) => {
        if (Array.isArray(data)) {
          const e = data.find(
            (en) => String(en.course?.id || en.course) === String(id) || String(en.course_detail?.id) === String(id)
          );
          setIsEnrolled(!!e);
        }
      })
      .catch(() => {});
  }, [isAuthenticated, user, id]);

  useEffect(() => {
    if (course && user) {
      const tutorByType = user.user_type === 'tutor';
      const tutorByCourse = String(course.submitted_by) === String(user.id) ||
        String(course.current_expert?.user) === String(user.id);
      setIsTutor(tutorByType || tutorByCourse);
    }
  }, [course, user]);

  useEffect(() => {
    if (isAuthenticated && user && ratings.length > 0) {
      setHasRated(ratings.some((r) => r.user === user.id));
    }
  }, [ratings, isAuthenticated, user]);

  const handleEnroll = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setEnrollLoading(true);
    const result = await enrollInCourse(id);
    setEnrollLoading(false);
    if (result.ok) {
      setIsEnrolled(true);
      setEnrollMsg('Successfully enrolled!');
    } else {
      setEnrollMsg(result.data?.detail || result.data?.error || 'Enrollment failed.');
    }
    setTimeout(() => setEnrollMsg(''), 4000);
  };

  const handleRate = async (e) => {
    e.preventDefault();
    if (!stars) { setRateMsg('Please select a star rating.'); return; }
    setRateLoading(true);
    const result = await rateCourse({ course: id, stars, comment });
    setRateLoading(false);
    if (result.id || result.stars) {
      setRatings((prev) => [result, ...prev]);
      setHasRated(true);
      setShowRating(false);
      setStars(0); setComment('');
      setRateMsg('');
    } else {
      setRateMsg(result.detail || result.non_field_errors?.[0] || 'Could not submit rating.');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-white dark:bg-[#050508] flex items-center justify-center pt-20">
      <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
    </div>
  );

  if (error || !course) return (
    <div className="min-h-screen bg-white dark:bg-[#050508] flex flex-col items-center justify-center gap-4 pt-20">
      <AlertCircle className="w-12 h-12 text-red-400" />
      <p className="text-sub">{error || 'Course not found.'}</p>
      <button onClick={() => navigate('/courses')} className="btn-primary px-6 py-2.5 text-sm">Back to Courses</button>
    </div>
  );

  const lvl      = LEVEL[course.level] || LEVEL.beginner;
  const imageUrl = course.image ? (course.image.startsWith('http') ? course.image : `${BASE_URL}${course.image}`) : null;
  const avgRating = course.average_rating ?? 0;
  const instructorUserId = course.current_expert?.user || null;

  // Tabs definition (Students only shown to tutor)
  const TABS = [
    { id: 'Overview',   label: 'Overview' },
    { id: 'Lessons',    label: 'Lessons' },
    { id: 'Community',  label: 'Community' },
    { id: 'CodeLab',    label: 'CodeLab' },
    { id: 'Live',       label: 'Live' },
    { id: 'Materials',  label: 'Materials' },
    { id: 'AI',         label: 'AI Help' },
    ...(isTutor ? [{ id: 'Students', label: 'Students' }] : []),
  ];

  const showWorkspace = isEnrolled || isTutor;

  return (
    <div className="min-h-screen bg-white dark:bg-[#050508]">
      {/* Hero / header */}
      <section className="bg-gray-50 dark:bg-[#07070f] border-b border-black/6 dark:border-white/6 pt-28 pb-16">
        <div className="container-custom">
          <button onClick={() => navigate('/courses')}
            className="inline-flex items-center gap-2 text-sub hover:text-main text-sm mb-6 group transition-colors">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Courses
          </button>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`text-xs font-medium px-3 py-1 rounded-full border ${lvl.cls}`}>{lvl.label}</span>
                <span className="flex items-center gap-1 text-xs text-sub px-3 py-1 rounded-full bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  {parseFloat(avgRating).toFixed(1)} ({ratings.length} ratings)
                </span>
              </div>

              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">{course.title}</h1>
              <p className="text-sub text-lg mb-6 leading-relaxed">{course.description}</p>

              <div className="flex items-center gap-6 mb-8 text-sm text-sub">
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-violet-400" /> {course.enrollment_count ?? 0} enrolled</span>
                <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-cyan-400" /> {course.learning_outcomes?.length ?? 0} topics</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-gray-900 dark:text-white flex items-center gap-1">
                  <DollarSign className="w-7 h-7" />{parseFloat(course.price).toFixed(2)}
                </span>

                {isEnrolled ? (
                  <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                    <CheckCircle className="w-4 h-4" /> Enrolled
                  </div>
                ) : isTutor ? (
                  <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-100 dark:bg-violet-500/15 border border-violet-300 dark:border-violet-500/30 text-violet-700 dark:text-violet-400 text-sm font-medium">
                    <Award className="w-4 h-4" /> Your Course
                  </div>
                ) : (
                  <motion.button onClick={handleEnroll} disabled={enrollLoading} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="btn-primary px-8 py-3 flex items-center gap-2 disabled:opacity-60">
                    {enrollLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Play className="w-4 h-4" /> Enroll Now</>}
                  </motion.button>
                )}
              </div>

              {enrollMsg && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-sm text-emerald-600 dark:text-emerald-400">{enrollMsg}</motion.p>
              )}
            </motion.div>

            {/* Course image */}
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
              className="relative rounded-3xl overflow-hidden aspect-video bg-violet-50 dark:bg-violet-900/30 border border-black/8 dark:border-white/8 shadow-[0_20px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
              {imageUrl ? (
                <img src={imageUrl} alt={course.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="w-20 h-20 text-gray-300 dark:text-white/15" />
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="container-custom py-12">
        {showWorkspace ? (
          <>
            {/* Tab Bar */}
            <div className="flex gap-1 border-b border-black/8 dark:border-white/8 mb-6 overflow-x-auto">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-violet-600 text-white'
                      : 'text-gray-500 dark:text-white/50 hover:text-gray-800 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'Overview' && (
                  <OverviewTab
                    course={course} ratings={ratings} enrolled={isEnrolled}
                    isAuthenticated={isAuthenticated} user={user}
                    hasRated={hasRated} showRating={showRating} setShowRating={setShowRating}
                    handleRate={handleRate} stars={stars} setStars={setStars}
                    comment={comment} setComment={setComment}
                    rateLoading={rateLoading} rateMsg={rateMsg}
                    showOutcomes={showOutcomes} setShowOutcomes={setShowOutcomes}
                    instructorUserId={instructorUserId}
                  />
                )}
                {activeTab === 'Lessons'   && <LessonsTab />}
                {activeTab === 'Community' && <CommunityTab courseId={id} user={user} />}
                {activeTab === 'CodeLab'   && (
                  <div style={{ height: '600px' }}>
                    <CodePlayground />
                  </div>
                )}
                {activeTab === 'Live'      && <LiveTab courseId={id} isTutor={isTutor} />}
                {activeTab === 'Materials' && <MaterialsTab />}
                {activeTab === 'AI'        && <AITab courseId={id} />}
                {activeTab === 'Students'  && isTutor && <StudentsTab courseId={id} />}
              </motion.div>
            </AnimatePresence>
          </>
        ) : (
          /* Non-enrolled, non-tutor: legacy layout */
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
              {course.overview && (
                <section>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Course Overview</h2>
                  <p className="text-sub leading-relaxed whitespace-pre-line">{course.overview}</p>
                </section>
              )}

              {course.learning_outcomes?.length > 0 && (
                <section>
                  <button onClick={() => setShowOutcomes((p) => !p)}
                    className="w-full flex items-center justify-between text-left mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">What You'll Learn</h2>
                    {showOutcomes ? <ChevronUp className="w-5 h-5 text-sub" /> : <ChevronDown className="w-5 h-5 text-sub" />}
                  </button>
                  <AnimatePresence>
                    {showOutcomes && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
                        className="overflow-hidden">
                        <div className="grid sm:grid-cols-2 gap-3">
                          {course.learning_outcomes.map((o) => (
                            <div key={o.id} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-black/6 dark:border-white/6">
                              <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sub text-sm leading-relaxed">{o.content}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {!showOutcomes && (
                    <button onClick={() => setShowOutcomes(true)} className="text-violet-600 dark:text-violet-400 text-sm font-medium hover:underline">
                      Show {course.learning_outcomes.length} learning outcomes
                    </button>
                  )}
                </section>
              )}

              <section>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Student Reviews</h2>
                    <div className="flex items-center gap-2 text-sub text-sm">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s} className={s <= Math.round(avgRating) ? 'text-amber-400' : 'text-gray-200 dark:text-white/15'}>★</span>
                        ))}
                      </div>
                      <span>{parseFloat(avgRating).toFixed(1)} out of 5 ({ratings.length} reviews)</span>
                    </div>
                  </div>
                </div>
                {ratings.length === 0 ? (
                  <div className="text-center py-12 text-faint">
                    <Star className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>No reviews yet. Enroll to leave a review.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ratings.map((r) => <RatingCard key={r.id} rating={r} />)}
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-6">
              <div className="card p-6 sticky top-24">
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-1">
                  <DollarSign className="w-6 h-6" />{parseFloat(course.price).toFixed(2)}
                </div>
                <div className="flex items-center gap-1.5 text-sub text-sm mb-4">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {parseFloat(avgRating).toFixed(1)} · {course.enrollment_count ?? 0} students
                </div>

                <motion.button onClick={handleEnroll} disabled={enrollLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60">
                  {enrollLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enroll Now'}
                </motion.button>

                {!isAuthenticated && (
                  <p className="text-center text-faint text-xs mt-3">
                    <Link to="/login" className="text-violet-600 dark:text-violet-400 hover:underline">Sign in</Link> to enroll
                  </p>
                )}

                <div className="mt-5 pt-5 border-t border-black/6 dark:border-white/6 space-y-2.5 text-sm text-sub">
                  <div className="flex items-center gap-2"><Award className="w-4 h-4 text-violet-400" /> Certificate of completion</div>
                  <div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-cyan-400" /> Full course access</div>
                  <div className="flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /> Community access</div>
                </div>
              </div>

              {instructorUserId && <InstructorPanel userId={instructorUserId} />}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;

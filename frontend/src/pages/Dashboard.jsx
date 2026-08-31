import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Clock, MessageSquare, Users, Video, Calendar as CalendarIcon,
  Code2, Bot, FileText, Trophy, Bookmark, Settings, Search, Bell,
  Sun, Moon, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2,
  Sparkles, Gift, MoreVertical, LogOut, Play, UserCheck, Check,
  AlertCircle, ExternalLink, Download, Layers, Shield, Zap
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getDashboard, getEnrollments, getNotifications, getUnreadCounts } from '../services/api';
import LiveClassroomModal from '../components/LiveClassroomModal';
import CodePlayground from '../components/CodePlayground';
import courageImg from '../assets/Courage.jpg';

/* ── Static Mock Data Matching Reference Image ── */
const MOCK_COURSES = [
  {
    id: 1,
    title: 'Python Programming',
    instructor: 'Mr. Smith',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    progress: 70,
    status: 'In Progress',
    iconBg: 'bg-blue-50 dark:bg-blue-950/40 text-blue-500',
    iconType: 'python',
    color: '#3B82F6',
  },
  {
    id: 2,
    title: 'JavaScript Basics',
    instructor: 'Mrs. Williams',
    instructorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    progress: 45,
    status: 'In Progress',
    iconBg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-500',
    iconType: 'js',
    color: '#F59E0B',
  },
  {
    id: 3,
    title: 'Networking Fundamentals',
    instructor: 'Mr. Brown',
    instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    progress: 0,
    status: 'Not Started',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500',
    iconType: 'network',
    color: '#10B981',
  },
  {
    id: 4,
    title: 'Web Development',
    instructor: 'Ms. Johnson',
    instructorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    progress: 30,
    status: 'In Progress',
    iconBg: 'bg-orange-50 dark:bg-orange-950/40 text-orange-500',
    iconType: 'html5',
    color: '#F97316',
  },
];

const MOCK_UPCOMING = [
  {
    id: 1,
    type: 'live',
    typeLabel: 'Live Class',
    typeColor: 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-800/50',
    icon: Video,
    title: 'Python Live Session',
    time: 'Tomorrow, 10:00 AM',
    instructor: 'Mr. Smith',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    actionText: 'Join',
    meetingId: 'python-live-session',
  },
  {
    id: 2,
    type: 'assignment',
    typeLabel: 'Assignment Due',
    typeColor: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/50',
    icon: FileText,
    title: 'Loops Exercise',
    time: 'May 24, 2024 · 11:59 PM',
    instructor: 'Mr. Smith',
    actionText: 'View Assignment',
  },
  {
    id: 3,
    type: 'quiz',
    typeLabel: 'Quiz',
    typeColor: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50',
    icon: CheckCircle2,
    title: 'Variables & Data Types',
    time: 'May 25, 2024 · 9:00 AM',
    instructor: 'Mrs. Williams',
    actionText: 'Start Quiz',
  },
  {
    id: 4,
    type: 'live',
    typeLabel: 'Live Class',
    typeColor: 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-800/50',
    icon: Video,
    title: 'Networking Basics',
    time: 'May 26, 2024 · 2:00 PM',
    instructor: 'Mr. Brown',
    instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    actionText: 'Join',
    meetingId: 'networking-basics',
  },
];

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: "You've been added to Python Programming class chat",
    time: '2 minutes ago',
    unread: true,
    icon: MessageSquare,
    iconBg: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400',
    link: '/chat',
  },
  {
    id: 2,
    title: "Mr. Smith uploaded new material \"Functions in Python.pdf\"",
    time: '1 hour ago',
    unread: true,
    icon: FileText,
    iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    link: '/ai-tutor',
  },
  {
    id: 3,
    title: "Live class \"Python Live Session\" starts in 1 hour",
    time: '1 hour ago',
    unread: true,
    icon: Video,
    iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    link: '/live/python-live-session',
  },
  {
    id: 4,
    title: 'Sarah Johnson sent you a message',
    time: '3 hours ago',
    unread: false,
    icon: Users,
    iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
    link: '/chat',
  },
];

/* ─── Mock Calendar Sub-page ─── */
const CalendarSubPage = () => {
  const [selectedDay, setSelectedDay] = useState(22);
  const events = {
    21: [{ title: 'JavaScript basics class', time: '4:00 PM', type: 'class' }],
    22: [
      { title: 'Python Live Session', time: '10:00 AM', type: 'live' },
      { title: 'Loops Exercise due', time: '11:59 PM', type: 'assignment' }
    ],
    24: [{ title: 'Robotics Lab Q&A', time: '2:00 PM', type: 'live' }],
    26: [{ title: 'Variables Quiz', time: '9:00 AM', type: 'quiz' }]
  };

  const dayEvents = events[selectedDay] || [];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">Class Calendar</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400 mb-3">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
            </div>
            <div className="grid grid-cols-7 text-center text-sm gap-y-3 font-semibold">
              {Array.from({ length: 31 }, (_, i) => {
                const day = i + 1;
                const hasEvent = !!events[day];
                const isSelected = selectedDay === day;
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`w-9 h-9 rounded-full flex flex-col items-center justify-center relative transition-all mx-auto ${
                      isSelected
                        ? 'bg-[#6366F1] text-white font-bold shadow-md shadow-indigo-500/30'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{day}</span>
                    {hasEvent && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-500 absolute bottom-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-900/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-3">
              Schedule for May {selectedDay}
            </h3>
            {dayEvents.length === 0 ? (
              <p className="text-xs text-slate-400">No events scheduled for this day.</p>
            ) : (
              <div className="space-y-3">
                {dayEvents.map((evt, idx) => (
                  <div key={idx} className="p-3 bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800 rounded-xl">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      evt.type === 'live' ? 'bg-violet-100 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400' :
                      evt.type === 'assignment' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400' :
                      'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                    }`}>
                      {evt.type}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1.5">{evt.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{evt.time}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Mock Resources Sub-page ─── */
const ResourcesSubPage = () => {
  const [search, setSearch] = useState('');
  const resources = [
    { title: 'Arduino Cheat Sheet', type: 'PDF Guide', size: '1.2 MB', category: 'Robotics' },
    { title: 'Python Basics Reference Sheet', type: 'PDF Book', size: '850 KB', category: 'Programming' },
    { title: 'Introduction to HTML & CSS Layouts', type: 'Video tutorial', size: '42 MB', category: 'Web Design' },
    { title: 'STEM Career Roadmap 2026', type: 'Roadmap PDF', size: '2.8 MB', category: 'Careers' },
    { title: 'Servo motor control guide', type: 'Lab Manual', size: '1.5 MB', category: 'Robotics' },
    { title: 'JavaScript Array Methods ES6', type: 'Cheat Sheet', size: '640 KB', category: 'Programming' }
  ];

  const filtered = resources.filter(res =>
    res.title.toLowerCase().includes(search.toLowerCase()) ||
    res.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Learning Resources</h2>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resources..."
            className="bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700/60 rounded-xl px-4 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-52"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((res, idx) => (
            <div key={idx} className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded-full">{res.category}</span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{res.title}</h3>
                <p className="text-xs text-slate-400">{res.type} · {res.size}</p>
              </div>
              <button className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition-colors">
                Download
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── Mock Achievements Sub-page ─── */
const AchievementsSubPage = () => {
  const badges = [
    { title: 'First Code Run', desc: 'Successfully tested code in CodeLab', xp: '+100 XP', unlocked: true, icon: '🚀' },
    { title: 'AI Dialoguer', desc: 'Asked AI Tutor 5 conceptual questions', xp: '+150 XP', unlocked: true, icon: '💬' },
    { title: 'Live Learner', desc: 'Attended your first live session class', xp: '+200 XP', unlocked: true, icon: '🎥' },
    { title: 'Debugger Legend', desc: 'Solve 3 syntax errors using AI Tutor hints', xp: '+300 XP', unlocked: false, icon: '🛡️', progress: 70 },
    { title: 'Web Maker', desc: 'Complete HTML/CSS final project module', xp: '+500 XP', unlocked: false, icon: '🌐', progress: 0 }
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">Achievements & Gamification</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2">My Badges</h3>
            <div className="space-y-3">
              {badges.map((badge, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex items-center gap-4">
                  <span className="text-2xl">{badge.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{badge.title}</h4>
                      <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold">{badge.xp}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{badge.desc}</p>
                    {!badge.unlocked && (
                      <div className="mt-2">
                        <div className="h-1 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div className="h-full bg-indigo-600" style={{ width: `${badge.progress}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 block">In Progress: {badge.progress}%</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-900/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">Leaderboard Ranking</h3>
            <div className="space-y-4">
              {[
                { rank: 1, name: 'Sarah Jenkins', xp: '2,450 XP', active: false },
                { rank: 2, name: 'Alex Johnson (You)', xp: '1,850 XP', active: true },
                { rank: 3, name: 'Godswill', xp: '1,600 XP', active: false },
                { rank: 4, name: 'Tiri', xp: '1,200 XP', active: false }
              ].map((ldr) => (
                <div key={ldr.rank} className={`flex items-center justify-between p-3 rounded-xl ${ldr.active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' : 'bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800'}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black">{ldr.rank}</span>
                    <span className="text-xs font-bold">{ldr.name}</span>
                  </div>
                  <span className="text-xs font-extrabold">{ldr.xp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Mock Bookmarks Sub-page ─── */
const BookmarksSubPage = () => {
  const [bookmarks, setBookmarks] = useState([
    { id: 1, title: 'Section 3.2: For Loops vs While Loops', category: 'Python Programming', date: 'Saved 2 days ago' },
    { id: 2, title: 'Live Class Recording: CSS Grid & Flexbox layouts', category: 'Web Development', date: 'Saved 4 days ago' },
    { id: 3, title: 'Code Snippet: Arduino Servo Motor Control logic', category: 'Robotics Fundamentals', date: 'Saved 1 week ago' }
  ]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">Bookmarked Materials</h2>
        {bookmarks.length === 0 ? (
          <p className="text-sm text-slate-400 py-6">No bookmarks saved yet.</p>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((bm) => (
              <div key={bm.id} className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/30 px-2 py-0.5 rounded-full">{bm.category}</span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{bm.title}</h3>
                  <span className="text-[10px] text-slate-400 mt-1 block">{bm.date}</span>
                </div>
                <button
                  onClick={() => setBookmarks(prev => prev.filter(item => item.id !== bm.id))}
                  className="text-xs text-red-500 hover:underline font-bold px-3 py-1"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Mock Student Settings Sub-page ─── */
const SettingsSubPage = ({ user }) => {
  const [form, setForm] = useState({
    fullName: user?.full_name || 'Alex Johnson',
    age: 16,
    track: 'Robotics',
    emailNotifications: true,
    chatMentions: true
  });
  const [toast, setToast] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-medium bg-emerald-500 text-white">
            <CheckCircle2 className="w-4 h-4" />
            Profile settings saved successfully!
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm max-w-xl">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">Student Profile Settings</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm(prev => ({ ...prev, fullName: e.target.value }))}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Age (STEM Target 12–22)</label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => setForm(prev => ({ ...prev, age: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Preferred Track</label>
              <select
                value={form.track}
                onChange={(e) => setForm(prev => ({ ...prev, track: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Robotics">Robotics & IoT</option>
                <option value="Programming">Python Coding</option>
                <option value="Web">Full-stack Web</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Notifications</h3>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-slate-300">Email updates on class schedules</span>
              <input
                type="checkbox"
                checked={form.emailNotifications}
                onChange={(e) => setForm(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                className="accent-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-slate-300">Direct mentions and room chats alerts</span>
              <input
                type="checkbox"
                checked={form.chatMentions}
                onChange={(e) => setForm(prev => ({ ...prev, chatMentions: e.target.checked }))}
                className="accent-indigo-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#6366F1] hover:bg-indigo-600 text-white font-extrabold text-xs shadow-md shadow-indigo-500/25 rounded-xl transition-all"
          >
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
};

/* ─── Mock Messages Sub-page ─── */
const MessagesSubPage = () => {
  const [activeRoom, setActiveRoom] = useState(1);
  const [inputText, setInputText] = useState('');
  const [rooms, setRooms] = useState([
    { id: 1, name: 'Python Programming Class', lastMsg: 'Make sure to submit loops assignment today!', unread: 2, iconBg: 'bg-violet-600', msgs: [
      { sender: 'Instructor Smith', text: 'Hello class, today we will dive into advanced loops.' },
      { sender: 'You', text: 'Will this cover while loops as well?' },
      { sender: 'Instructor Smith', text: 'Yes! We will look at while loops and recursion.' }
    ]},
    { id: 2, name: 'Robotics Team Chat', lastMsg: 'Sarah: Let’s meet up in the lab tomorrow.', unread: 0, iconBg: 'bg-emerald-600', msgs: [
      { sender: 'Sarah', text: 'Hey guys, did anyone get the servo control working?' },
      { sender: 'Godswill', text: 'Yes, I finished the testing circuit.' },
      { sender: 'Sarah', text: 'Awesome, let’s meet up in the lab tomorrow to compile.' }
    ]},
    { id: 3, name: 'General STEM Lounge', lastMsg: 'Alex: Check out this OpenCV demo!', unread: 0, iconBg: 'bg-cyan-600', msgs: [
      { sender: 'Alex', text: 'Check out this OpenCV robot vision demo!' },
      { sender: 'Tiri', text: 'Wow, that is fast rendering!' }
    ]}
  ]);

  const activeRoomData = rooms.find(r => r.id === activeRoom) || rooms[0];

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const newMsg = { sender: 'You', text: inputText.trim() };
    setRooms(prev => prev.map(r => r.id === activeRoom ? { ...r, msgs: [...r.msgs, newMsg], lastMsg: 'You: ' + newMsg.text } : r));
    setInputText('');
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-1 flex h-[500px] overflow-hidden shadow-sm">
      <div className="w-64 border-r border-slate-100 dark:border-slate-800 flex flex-col flex-shrink-0">
        <div className="p-4 font-black text-sm text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-800">Chat Groups</div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {rooms.map(r => (
            <button
              key={r.id}
              onClick={() => setActiveRoom(r.id)}
              className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 ${activeRoom === r.id ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'}`}
            >
              <div className={`w-8 h-8 rounded-lg ${r.iconBg} flex items-center justify-center text-white text-xs font-bold`}>
                {r.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate">{r.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{r.lastMsg}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900/10 min-w-0">
        <div className="p-4 font-bold text-xs border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          {activeRoomData.name}
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {activeRoomData.msgs.map((m, idx) => {
            const isMe = m.sender === 'You';
            return (
              <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl text-xs max-w-[80%] ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60 rounded-tl-none'}`}>
                  {!isMe && <div className="font-extrabold text-[9px] text-indigo-500 mb-0.5">{m.sender}</div>}
                  <div className="font-medium">{m.text}</div>
                </div>
              </div>
            );
          })}
        </div>
        <form onSubmit={handleSend} className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#0c1222] flex gap-2">
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-transparent dark:border-slate-850 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
          />
          <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

/* ─── Mock Live Classes Sub-page ─── */
const LiveClassesSubPage = ({ onJoin }) => {
  const lives = [
    { id: 1, title: 'Python Loop Construct Practice', tutor: 'Mr. Smith', status: 'Live Now', meetingId: 'python-live-session', desc: 'Realtime walkthrough of loops and rover controls.' },
    { id: 2, title: 'Robotics Sensors Alignment', tutor: 'Sarah Jenkins', status: 'Scheduled · Today 3:00 PM', meetingId: 'robotics-sensors', desc: 'Syllabus and alignment checks for optical encoders.' }
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">Interactive Live Sessions</h2>
        <div className="space-y-4">
          {lives.map(l => (
            <div key={l.id} className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex items-center justify-between flex-wrap gap-4">
              <div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${l.status.includes('Now') ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>{l.status}</span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{l.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Taught by {l.tutor} · {l.desc}</p>
              </div>
              <button
                onClick={() => onJoin({ title: l.title, instructor: l.tutor, meetingId: l.meetingId })}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                Join Classroom
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── Mock CodeLab Sub-page ─── */
const CodeLabSubPage = () => (
  <div className="space-y-6">
    <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
      <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">CodeLab Sandbox</h2>
      <p className="text-xs text-slate-400 mb-4">Write, run, and simulate Python and web languages safely in-browser.</p>
      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
        <CodePlayground />
      </div>
    </div>
  </div>
);

/* ─── Mock AI Tutor Sub-page ─── */
const AITutorSubPage = () => {
  const [chat, setChat] = useState([
    { role: 'bot', text: 'Hello! I am your AI STEM Tutor. How can I assist you with your Python, Robotics, or Web Design courses today?' }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || typing) return;
    const userMsg = { role: 'user', text: input.trim() };
    setChat(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      let reply = 'That is an excellent question! In coding, always remember that arrays are zero-indexed and lists are mutable.';
      if (userMsg.text.toLowerCase().includes('python')) {
        reply = 'Python lists are mutable sequences. You can add items using `.append(item)` and iterate over them using `for item in list:`.';
      } else if (userMsg.text.toLowerCase().includes('loop')) {
        reply = 'Loops allow repeating blocks. Python has `for` loops (best for iterating a set size) and `while` loops (best for repeating until a condition changes).';
      }
      setChat(prev => [...prev, { role: 'bot', text: reply }]);
      setTyping(false);
    }, 1500);
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 flex flex-col h-[500px] overflow-hidden shadow-sm">
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        <Bot className="w-5 h-5 text-indigo-500" />
        <h2 className="text-sm font-black text-slate-850 dark:text-white">BLOOMI AI Tutor Assistant</h2>
      </div>
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {chat.map((c, idx) => (
          <div key={idx} className={`flex ${c.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${c.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-250 rounded-tl-none border border-slate-200/50 dark:border-slate-700/60'}`}>
              <div className="font-medium">{c.text}</div>
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-2xl rounded-tl-none text-xs">AI Tutor is typing...</div>
          </div>
        )}
      </div>
      <form onSubmit={handleSend} className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-2 flex-shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="flex-1 bg-slate-50 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
        />
        <button type="submit" className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm">
          Ask AI
        </button>
      </form>
    </div>
  );
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [liveClassMeeting, setLiveClassMeeting] = useState(null);
  const [showReferModal, setShowReferModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Student First Name
  const firstName = user?.full_name?.split(' ')[0] || 'Alex';

  // Left Sidebar Nav Items
  const navItems = [
    { name: 'Dashboard',    icon: Layers,        route: '/dashboard' },
    { name: 'My Courses',   icon: BookOpen,      route: '/my-courses' },
    { name: 'Live Classes', icon: Video,         route: '#live' },
    { name: 'Messages',     icon: MessageSquare, route: '#chat', badge: 5 },
    { name: 'Calendar',     icon: CalendarIcon,  route: '#calendar' },
    { name: 'CodeLab',      icon: Code2,         route: '#code' },
    { name: 'AI Tutor',     icon: Bot,           route: '#ai-tutor' },
    { name: 'Resources',    icon: FileText,      route: '#resources' },
    { name: 'Achievements', icon: Trophy,        route: '#achievements' },
    { name: 'Bookmarks',    icon: Bookmark,      route: '#bookmarks' },
    { name: 'Settings',     icon: Settings,      route: '#settings' },
  ];

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(`https://bloomi.org/register?ref=${user?.id || 'alex'}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] dark:bg-[#070b14] text-slate-800 dark:text-slate-100 flex font-encode transition-colors duration-300">
      
      {/* ══════════════════════════════════════════════════════════
          1. LEFT SIDEBAR
      ══════════════════════════════════════════════════════════ */}
      <aside className="w-64 bg-white dark:bg-[#0c1222] border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between p-5 flex-shrink-0 min-h-screen sticky top-0 hidden lg:flex">
        <div>
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 px-2 py-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-400 flex items-center justify-center shadow-md shadow-violet-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              BLOOMI
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.name;
              return (
                <Link
                  key={item.name}
                  to={item.route.startsWith('#') ? undefined : item.route}
                  onClick={() => {
                    setActiveNav(item.name);
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#6366F1] text-white shadow-md shadow-indigo-500/25'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && (
                    <span className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${
                      isActive
                        ? 'bg-white text-indigo-600'
                        : 'bg-indigo-600 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Promo Card & User Profile */}
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
          
          {/* Refer & Earn Purple Promo Card */}
          <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-4 text-white relative overflow-hidden shadow-lg shadow-indigo-500/20">
            {/* Sparkles / Gift Box Decor */}
            <div className="absolute right-1 bottom-1 w-16 h-16 opacity-30 pointer-events-none">
              <Gift className="w-full h-full text-white" />
            </div>

            <div className="relative z-10">
              <div className="text-xs font-black mb-1 flex items-center gap-1.5">
                <span>Refer & Earn</span>
                <span className="text-[10px]">🎁</span>
              </div>
              <p className="text-[11px] text-indigo-100/90 leading-tight mb-3">
                Invite your friends and earn exciting rewards!
              </p>
              <button
                onClick={() => setShowReferModal(true)}
                className="w-full py-2 rounded-xl bg-white text-indigo-700 font-extrabold text-xs shadow-sm hover:bg-indigo-50 transition-colors"
              >
                Invite Now
              </button>
            </div>
          </div>

          {/* Student Profile Pill */}
          <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex-shrink-0">
                <img
                  src={courageImg}
                  alt={user?.full_name || 'Alex Johnson'}
                  className="w-9 h-9 rounded-full object-cover border border-indigo-400"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0c1222]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {user?.full_name || 'Alex Johnson'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  Student (12–22)
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (window.confirm('Do you want to log out of your session?')) {
                  logout();
                  navigate('/login');
                }
              }}
              title="Log out"
              className="p-1.5 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-slate-200/60 dark:hover:bg-white/10 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </aside>

      {/* ══════════════════════════════════════════════════════════
          2. MAIN CONTENT & RIGHT PANEL WRAPPER
      ══════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* ── Top Header Search & Notifications ── */}
        <header className="h-20 bg-white/80 dark:bg-[#0c1222]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-30">
          
          {/* Search Input */}
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for courses, materials, people..."
              className="w-full bg-slate-100/90 dark:bg-slate-800/70 border border-transparent dark:border-slate-700/60 rounded-2xl pl-11 pr-4 py-2.5 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all font-medium"
            />
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* Notification Bell */}
            <Link
              to="#notifications"
              className="relative w-9 h-9 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-sm">
                8
              </span>
            </Link>

            {/* Messages */}
            <button
              onClick={() => setActiveNav('Messages')}
              className="relative w-9 h-9 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-sm">
                3
              </span>
            </button>

            {/* User Avatar */}
            <div className="relative pl-1">
              <img
                src={courageImg}
                alt="User Profile"
                className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0c1222]" />
            </div>
          </div>
        </header>

        {/* ── Scrollable Dashboard Grid or Sub-Page ── */}
        {activeNav === 'Dashboard' ? (
          <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 overflow-y-auto">
          
          {/* ══════════════════════════════════════════════════════════
              CENTER COLUMN: GREETING, METRICS, COURSES, UPCOMING
          ══════════════════════════════════════════════════════════ */}
          <div className="xl:col-span-8 space-y-6">
            
            {/* 1. Good Morning Hero Banner */}
            <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8 relative overflow-hidden shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
              
              <div className="relative z-10 max-w-md">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2 flex items-center gap-2">
                  <span>Good morning, {firstName}!</span>
                  <span className="text-2xl">👋</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  Let&apos;s continue your learning journey.
                </p>
              </div>

              {/* Student Laptop Illustration */}
              <div className="relative w-44 h-32 flex-shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/15 to-cyan-500/15 rounded-full blur-xl" />
                <svg viewBox="0 0 200 150" className="w-full h-full relative z-10 drop-shadow-md">
                  {/* Desk base */}
                  <rect x="20" y="125" width="160" height="8" rx="4" fill="#6366F1" opacity="0.3" />
                  {/* Potted plant */}
                  <path d="M160 110 L165 125 L155 125 Z" fill="#10B981" />
                  <circle cx="160" cy="105" r="8" fill="#34D399" />
                  {/* Coffee mug */}
                  <rect x="35" y="112" width="12" height="13" rx="2" fill="#818CF8" />
                  {/* Laptop */}
                  <rect x="60" y="80" width="80" height="45" rx="4" fill="#312E81" />
                  <rect x="65" y="85" width="70" height="35" rx="2" fill="#6366F1" />
                  <line x1="50" y1="125" x2="150" y2="125" stroke="#4F46E5" strokeWidth="4" strokeLinecap="round" />
                  {/* Person with hoodie */}
                  <circle cx="100" cy="50" r="14" fill="#FBBF24" />
                  <path d="M88 40 Q 100 32 112 40 Q 112 55 100 58 Q 88 55 88 40 Z" fill="#6366F1" />
                  <path d="M82 66 Q 100 60 118 66 L125 100 L75 100 Z" fill="#4F46E5" />
                </svg>
              </div>
            </div>

            {/* 2. 4 Quick Stat Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              
              {/* Card 1: Courses Enrolled */}
              <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-tight">
                    Courses Enrolled
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white my-1">
                  4
                </div>
                <Link
                  to="/courses"
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 mt-1"
                >
                  <span>View all courses</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Card 2: Tasks Completed */}
              <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-tight">
                    Tasks Completed
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white my-1">
                  12
                </div>
                <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                  <span>Keep it up!</span>
                  <span>🎉</span>
                </div>
              </div>

              {/* Card 3: Live Classes */}
              <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <CalendarIcon className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-tight">
                    Live Classes
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white my-1">
                  2
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  This week
                </div>
              </div>

              {/* Card 4: Study Hours */}
              <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 leading-tight">
                    Study Hours
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white my-1">
                  18h 30m
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                  This week
                </div>
              </div>

            </div>

            {/* 3. Continue Learning Grid */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  Continue Learning
                </h2>
                <Link
                  to="/courses"
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>View all</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {MOCK_COURSES.map((course) => (
                  <div
                    key={course.id}
                    className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group"
                  >
                    <div>
                      {/* Course Icon Badge */}
                      <div className={`w-12 h-12 rounded-2xl ${course.iconBg} flex items-center justify-center mb-3 font-mono font-black text-sm`}>
                        {course.iconType === 'python' && (
                          <div className="text-xl font-black text-blue-500">🐍</div>
                        )}
                        {course.iconType === 'js' && (
                          <div className="w-7 h-7 rounded bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center">
                            JS
                          </div>
                        )}
                        {course.iconType === 'network' && (
                          <div className="text-xl text-emerald-500">🌐</div>
                        )}
                        {course.iconType === 'html5' && (
                          <div className="w-7 h-7 rounded bg-orange-500 text-white font-black text-xs flex items-center justify-center">
                            5
                          </div>
                        )}
                      </div>

                      {/* Status Badge */}
                      <div className="mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          course.status === 'In Progress'
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}>
                          {course.status}
                        </span>
                      </div>

                      {/* Title & Instructor */}
                      <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4 font-medium">
                        {course.instructor}
                      </p>
                    </div>

                    {/* Progress Bar & Button */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mr-2">
                          <div
                            className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                        <span>{course.progress}%</span>
                      </div>

                      <button
                        onClick={() => navigate('/code')}
                        className={`w-full py-2 rounded-xl text-xs font-bold transition-all mt-2 ${
                          course.progress > 0
                            ? 'border border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {course.progress > 0 ? 'Continue' : 'Start Course'}
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* 4. Upcoming Section */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  Upcoming
                </h2>
                <Link
                  to="#calendar"
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>View calendar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {MOCK_UPCOMING.map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
                    >
                      <div>
                        {/* Pill Type Badge */}
                        <div className="mb-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${item.typeColor}`}>
                            <ItemIcon className="w-3 h-3" />
                            <span>{item.typeLabel}</span>
                          </span>
                        </div>

                        {/* Title & Time */}
                        <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug mb-1">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 font-medium">
                          {item.time}
                        </p>

                        {/* Instructor Row if available */}
                        {item.instructorAvatar && (
                          <div className="flex items-center gap-2 mb-4">
                            <img
                              src={item.instructorAvatar}
                              alt={item.instructor}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                              {item.instructor}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={() => {
                          if (item.type === 'live') {
                            setLiveClassMeeting(item);
                          } else if (item.type === 'quiz') {
                            setShowQuizModal(true);
                          } else if (item.type === 'assignment') {
                            setShowAssignmentModal(true);
                          }
                        }}
                        className="w-full py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        {item.actionText}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* ══════════════════════════════════════════════════════════
              RIGHT COLUMN: CALENDAR, NOTIFICATIONS, AI TUTOR PROMO
          ══════════════════════════════════════════════════════════ */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* 1. Mini Calendar Widget */}
            <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Calendar
                </h3>
                <button className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                  <span>View full calendar</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Month Selector */}
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 px-1">
                <div className="flex items-center gap-1">
                  <ChevronLeft className="w-4 h-4 cursor-pointer hover:text-indigo-600" />
                  <span>May 2024</span>
                </div>
                <div className="flex items-center gap-2">
                  <ChevronLeft className="w-3.5 h-3.5 cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-white" />
                  <ChevronRight className="w-3.5 h-3.5 cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-white" />
                </div>
              </div>

              {/* Weekday Header */}
              <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-2">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>

              {/* Date Numbers Grid */}
              <div className="grid grid-cols-7 text-center text-xs font-semibold gap-y-2">
                <span className="text-slate-300 dark:text-slate-600">29</span>
                <span className="text-slate-300 dark:text-slate-600">30</span>
                <span className="text-slate-700 dark:text-slate-300">1</span>
                <span className="text-slate-700 dark:text-slate-300">2</span>
                <span className="text-slate-700 dark:text-slate-300">3</span>
                <span className="text-slate-700 dark:text-slate-300">4</span>
                <span className="text-slate-700 dark:text-slate-300">5</span>

                <span className="text-slate-700 dark:text-slate-300">6</span>
                <span className="text-slate-700 dark:text-slate-300">7</span>
                <span className="text-slate-700 dark:text-slate-300">8</span>
                <span className="text-slate-700 dark:text-slate-300">9</span>
                <span className="text-slate-700 dark:text-slate-300">10</span>
                <span className="text-slate-700 dark:text-slate-300">11</span>
                <span className="text-slate-700 dark:text-slate-300">12</span>

                <span className="text-slate-700 dark:text-slate-300">13</span>
                <span className="text-slate-700 dark:text-slate-300">14</span>
                <span className="text-slate-700 dark:text-slate-300">15</span>
                <span className="text-slate-700 dark:text-slate-300">16</span>
                <span className="text-slate-700 dark:text-slate-300">17</span>
                <span className="text-slate-700 dark:text-slate-300">18</span>
                <span className="text-slate-700 dark:text-slate-300">19</span>

                <span className="text-slate-700 dark:text-slate-300">20</span>
                <span className="text-slate-700 dark:text-slate-300">21</span>
                {/* Active Highlight Day 22 */}
                <div className="flex items-center justify-center">
                  <span className="w-7 h-7 rounded-full bg-[#6366F1] text-white font-bold flex items-center justify-center shadow-md shadow-indigo-500/30">
                    22
                  </span>
                </div>
                <span className="text-slate-700 dark:text-slate-300">23</span>
                {/* Day 24 with dot */}
                <div className="flex flex-col items-center">
                  <span className="text-slate-700 dark:text-slate-300">24</span>
                  <span className="w-1 h-1 rounded-full bg-indigo-500" />
                </div>
                <span className="text-slate-700 dark:text-slate-300">25</span>
                {/* Day 26 with dot */}
                <div className="flex flex-col items-center">
                  <span className="text-slate-700 dark:text-slate-300">26</span>
                  <span className="w-1 h-1 rounded-full bg-violet-500" />
                </div>

                <span className="text-slate-700 dark:text-slate-300">27</span>
                <span className="text-slate-700 dark:text-slate-300">28</span>
                <span className="text-slate-700 dark:text-slate-300">29</span>
                <span className="text-slate-700 dark:text-slate-300">30</span>
                <span className="text-slate-700 dark:text-slate-300">31</span>
                <span className="text-slate-300 dark:text-slate-600">1</span>
                <span className="text-slate-300 dark:text-slate-600">2</span>
              </div>
            </div>

            {/* 2. Notifications Widget */}
            <div className="rounded-3xl bg-white dark:bg-[#0c1222] border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Notifications
                </h3>
                <button
                  onClick={() => {
                    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
                  }}
                  className="text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  Mark all as read
                </button>
              </div>

              <div className="space-y-3.5">
                {notifications.map((notif) => {
                  const NotifIcon = notif.icon;
                  return (
                    <div
                      key={notif.id}
                      onClick={() => navigate(notif.link)}
                      className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <div className={`w-8 h-8 rounded-xl ${notif.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <NotifIcon className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-200 leading-snug">
                          {notif.title}
                        </p>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {notif.time}
                        </span>
                      </div>

                      {notif.unread && (
                        <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 flex-shrink-0 mt-2" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                <button className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-center gap-1 mx-auto">
                  <span>View all notifications</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 3. "Need Help? AI Tutor" Card */}
            <div className="rounded-3xl bg-gradient-to-br from-violet-100/90 via-indigo-50/80 to-cyan-100/90 dark:from-[#111936] dark:via-[#0e162e] dark:to-[#0d1e38] border border-indigo-200/60 dark:border-indigo-900/50 p-6 relative overflow-hidden shadow-sm">
              
              <div className="flex items-center justify-between">
                <div className="max-w-[190px] relative z-10">
                  <h3 className="text-base font-black text-slate-900 dark:text-white tracking-tight mb-1">
                    Need help?
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium mb-4">
                    Ask your AI Tutor anything about your courses!
                  </p>
                  <Link to="/ai-tutor">
                    <button className="px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-600 text-white font-extrabold text-xs shadow-md shadow-indigo-500/25 transition-all">
                      Chat with AI Tutor
                    </button>
                  </Link>
                </div>

                {/* 3D Cute AI Robot Avatar */}
                <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                  <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl" />
                  <svg viewBox="0 0 100 100" className="w-full h-full relative z-10 drop-shadow-md">
                    {/* Robot head */}
                    <rect x="25" y="25" width="50" height="38" rx="14" fill="#6366F1" />
                    {/* Screen face */}
                    <rect x="30" y="30" width="40" height="28" rx="10" fill="#0F172A" />
                    {/* Glowing cyan eyes */}
                    <ellipse cx="42" cy="44" rx="4" ry="5" fill="#38BDF8" className="animate-pulse" />
                    <ellipse cx="58" cy="44" rx="4" ry="5" fill="#38BDF8" className="animate-pulse" />
                    {/* Robot Antenna */}
                    <line x1="50" y1="25" x2="50" y2="14" stroke="#818CF8" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="50" cy="12" r="4" fill="#38BDF8" />
                    {/* Robot Body */}
                    <rect x="32" y="66" width="36" height="24" rx="10" fill="#E2E8F0" />
                    <circle cx="50" cy="78" r="4" fill="#6366F1" />
                    {/* Floating hands */}
                    <circle cx="20" cy="74" r="6" fill="#818CF8" />
                    <circle cx="80" cy="74" r="6" fill="#818CF8" />
                  </svg>
                </div>
              </div>

            </div>

          </div>

          </div>
        ) : (
          <div className="p-6 overflow-y-auto flex-1">
            {activeNav === 'Calendar' && <CalendarSubPage />}
            {activeNav === 'Resources' && <ResourcesSubPage />}
            {activeNav === 'Achievements' && <AchievementsSubPage />}
            {activeNav === 'Bookmarks' && <BookmarksSubPage />}
            {activeNav === 'Settings' && <SettingsSubPage user={user} />}
            {activeNav === 'Messages' && <MessagesSubPage />}
            {activeNav === 'Live Classes' && <LiveClassesSubPage onJoin={setLiveClassMeeting} />}
            {activeNav === 'CodeLab' && <CodeLabSubPage />}
            {activeNav === 'AI Tutor' && <AITutorSubPage />}
          </div>
        )}

      </div>

      {/* ══════════════════════════════════════════════════════════
          LIVE CLASSROOM MODAL
      ══════════════════════════════════════════════════════════ */}
      {liveClassMeeting && (
        <LiveClassroomModal
          courseTitle={liveClassMeeting.title}
          hostName={liveClassMeeting.instructor}
          meetingId={liveClassMeeting.meetingId}
          onClose={() => setLiveClassMeeting(null)}
        />
      )}

      {/* ══════════════════════════════════════════════════════════
          REFER & EARN MODAL
      ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showReferModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowReferModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-[#0c1222] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
                <Gift className="w-7 h-7" />
              </div>

              <h2 className="text-xl font-black text-center text-slate-900 dark:text-white mb-1">
                Invite Friends, Earn Rewards!
              </h2>
              <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-6">
                Share your personal link. When a fellow student registers for STEM robotics or coding, you both get 1 month of premium AI Tutor credits!
              </p>

              <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 mb-6">
                <input
                  type="text"
                  readOnly
                  value={`https://bloomi.org/register?ref=${user?.id || 'alex'}`}
                  className="bg-transparent text-xs text-slate-700 dark:text-slate-200 flex-1 px-2 font-mono outline-none"
                />
                <button
                  onClick={handleCopyReferral}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors flex items-center gap-1"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : null}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              <button
                onClick={() => setShowReferModal(false)}
                className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          QUIZ MODAL
      ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showQuizModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowQuizModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-[#0c1222] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 text-xs font-bold">
                  Quick Quiz · Question 1 of 5
                </span>
                <span className="text-xs text-slate-400 font-semibold">10 Mins</span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                Which Python data structure maintains an ordered, mutable sequence of items?
              </h3>

              <div className="space-y-2.5 mb-6">
                {['Tuple ( )', 'List [ ]', 'Dictionary { }', 'Set { }'].map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      alert(idx === 1 ? 'Correct! Lists in Python are ordered and mutable.' : 'Not quite. Lists [ ] are ordered and mutable.');
                      setShowQuizModal(false);
                    }}
                    className="w-full text-left p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-xs font-bold text-slate-800 dark:text-slate-200 transition-all flex items-center justify-between"
                  >
                    <span>{opt}</span>
                    <span className="text-slate-400 text-[10px]">Select →</span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowQuizModal(false)}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          ASSIGNMENT MODAL
      ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showAssignmentModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowAssignmentModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-[#0c1222] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 flex items-center justify-center mb-4">
                <FileText className="w-6 h-6" />
              </div>

              <h2 className="text-lg font-black text-slate-900 dark:text-white mb-1">
                Loops Exercise (Python 3)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-medium">
                Due: May 24, 2024 · 11:59 PM · Assigned by Mr. Smith
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-6 font-medium">
                Implement a `while` loop that simulates an autonomous rover detecting obstacles within 20cm and reversing servo motors until clear. Test your code in the in-browser CodeLab!
              </div>

              <div className="flex gap-2.5">
                <button
                  onClick={() => {
                    setShowAssignmentModal(false);
                    navigate('/code');
                  }}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-500/25 transition-all"
                >
                  Open CodeLab IDE
                </button>
                <button
                  onClick={() => setShowAssignmentModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Users, Video, FileText, BrainCircuit,
  MessageSquare, Settings, LogOut, ChevronRight, Plus, Trash2, Upload,
  Camera, Save, GraduationCap, Briefcase, Link as LinkIcon, X, Moon, Sun,
  CheckCircle, AlertCircle, Loader2, UserCircle2, Play, Clock, BarChart2,
  Star, Eye, Edit2, Bell, Search, Menu, ChevronDown, Award, TrendingUp,
  Radio,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  getMyCourses, getFacilitatorStudents, getDashboard,
  getLiveSessions, createLiveSession, endLiveSession,
  getCourseKnowledge, uploadCourseKnowledge, deleteCourseKnowledge,
  getMyInstructorProfile, updateMyInstructorProfile,
  addProfession, addQualification, deleteQualification,
  getNotifications, markNotificationRead,
} from '../services/api';
import LiveClassroomModal from '../components/LiveClassroomModal';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ─── Shared helpers ───────────────────────────────────────────────────────────
const ic = 'w-full bg-gray-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-violet-500 transition-all placeholder-gray-400 dark:placeholder-white/30';

const imgUrl = (path) => {
  if (!path) return null;
  return path.startsWith('http') ? path : `${BASE_URL}${path}`;
};

const Toast = ({ msg, type }) => (
  <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
    className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-medium ${
      type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
    }`}>
    {type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
    {msg}
  </motion.div>
);

const StatCard = ({ icon: Icon, label, value, sub, color = 'violet' }) => {
  const colors = {
    violet: 'bg-violet-100 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400',
    cyan:   'bg-cyan-100 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
    emerald:'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    amber:  'bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
  };
  return (
    <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{value ?? '—'}</div>
        <div className="text-sm font-medium text-gray-900 dark:text-white">{label}</div>
        {sub && <div className="text-xs text-gray-500 dark:text-white/40 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'courses',   icon: BookOpen,        label: 'My Courses' },
  { id: 'students',  icon: Users,           label: 'Students' },
  { id: 'live',      icon: Video,           label: 'Live Classes' },
  { id: 'materials', icon: FileText,        label: 'Materials' },
  { id: 'ai',        icon: BrainCircuit,    label: 'AI Knowledge Base' },
  { id: 'messages',  icon: MessageSquare,   label: 'Messages', link: '/chat' },
  { id: 'settings',  icon: Settings,        label: 'Profile Settings' },
];

const Sidebar = ({ active, setActive, user, onLogout, dark, toggle }) => (
  <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 dark:bg-[#0f0f17] border-r border-white/8 flex flex-col z-40">
    {/* Logo */}
    <div className="p-5 border-b border-white/8">
      <Link to="/" className="text-2xl font-black bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
        BLOOMI
      </Link>
      <div className="text-xs text-white/40 mt-0.5 font-medium">Tutor Workspace</div>
    </div>

    {/* Nav */}
    <nav className="flex-1 overflow-y-auto p-3 space-y-1">
      {NAV.map(({ id, icon: Icon, label, link }) => (
        link ? (
          <Link key={id} to={link}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/50 hover:text-white hover:bg-white/8 transition-all">
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ) : (
          <button key={id} onClick={() => setActive(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active === id
                ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                : 'text-white/50 hover:text-white hover:bg-white/8'
            }`}>
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        )
      ))}
    </nav>

    {/* Profile card */}
    <div className="p-4 border-t border-white/8">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {(user?.full_name || user?.email || 'T').charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white truncate">{user?.full_name || 'Tutor'}</div>
          <div className="text-xs text-white/40 truncate">{user?.email}</div>
        </div>
        <button onClick={toggle} className="text-white/40 hover:text-white transition-colors">
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
      <button onClick={onLogout}
        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-colors">
        <LogOut className="w-3.5 h-3.5" /> Sign Out
      </button>
    </div>
  </aside>
);

// ─── Dashboard Tab ─────────────────────────────────────────────────────────────
const DashboardTab = ({ courses, students, liveSessions, onStartLive }) => {
  // enrollment records use student_detail / course_detail from serializer
  const totalStudents = students.length;
  const uniqueCourses = courses.length;
  const activeLive = liveSessions.filter(s => s.is_active).length;
  const recentStudents = [...students].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
  const getStudent = (enr) => enr.student_detail || enr.student || {};
  const getCourse  = (enr) => enr.course_detail  || enr.course  || {};

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen}    label="My Courses"    value={uniqueCourses} sub="active courses"   color="violet" />
        <StatCard icon={Users}       label="Total Students" value={totalStudents} sub="enrolled across all" color="cyan" />
        <StatCard icon={Video}       label="Live Classes"   value={activeLive}   sub="currently active"  color="emerald" />
        <StatCard icon={FileText}    label="Study Materials" value="—"           sub="documents uploaded" color="amber" />
      </div>

      {/* Recent students */}
      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-5">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-violet-500" /> Recent Enrollments
        </h3>
        {recentStudents.length === 0 ? (
          <div className="text-center py-8 text-gray-400 dark:text-white/30 text-sm">No students enrolled yet</div>
        ) : (
          <div className="space-y-3">
            {recentStudents.map(enr => {
              const st = getStudent(enr); const co = getCourse(enr);
              return (
              <div key={enr.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-white/[0.03] rounded-xl">
                <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {(st.full_name || st.email || '?').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {st.full_name || st.email}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-white/40 truncate">{co.title}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  enr.has_completed
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                    : 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400'
                }`}>
                  {enr.has_completed ? 'Completed' : 'Active'}
                </span>
              </div>
            );})}
          </div>
        )}
      </div>

      {/* My courses quick view */}
      {courses.length > 0 && (
        <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-5">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-500" /> Your Courses
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {courses.slice(0, 4).map(c => {
              const enrolled = students.filter(s => (s.course_detail?.id || s.course) === c.id).length;
              return (
                <Link key={c.id} to={`/courses/${c.id}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-white/[0.03] rounded-xl hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">{c.title}</div>
                    <div className="text-xs text-gray-500 dark:text-white/40">{enrolled} student{enrolled !== 1 ? 's' : ''}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 dark:text-white/20 group-hover:text-violet-500 transition-colors" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── My Courses Tab ────────────────────────────────────────────────────────────
const CoursesTab = ({ courses, students, onStartLive, navigate }) => {
  const [search, setSearch] = useState('');
  const filtered = courses.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses…"
            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-violet-500 text-gray-900 dark:text-white" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-gray-300 dark:text-white/20 mx-auto mb-3" />
          <p className="text-gray-400 dark:text-white/40 text-sm">No courses found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(course => {
            const enrolled = students.filter(s => (s.course_detail?.id || s.course) === course.id).length;
            const photo = imgUrl(course.image);
            return (
              <motion.div key={course.id} layout
                className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl overflow-hidden hover:shadow-lg transition-all group">
                {/* Thumbnail */}
                <div className="h-40 bg-gradient-to-br from-violet-600 to-cyan-500 relative overflow-hidden">
                  {photo ? (
                    <img src={photo} alt={course.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-12 h-12 text-white/50" />
                    </div>
                  )}
                  <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                    course.status === 'approved' ? 'bg-emerald-500 text-white' :
                    course.status === 'pending'  ? 'bg-amber-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}>{course.status}</span>
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1 line-clamp-2">{course.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-white/40 mb-3">
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {enrolled} students</span>
                    <span className="capitalize">{course.level}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/courses/${course.id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors">
                      <Eye className="w-3.5 h-3.5" /> View
                    </Link>
                    <button onClick={() => onStartLive(course)}
                      className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
                      <Radio className="w-3.5 h-3.5" /> Live
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Students Tab ──────────────────────────────────────────────────────────────
const StudentsTab = ({ students, courses }) => {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');

  const filtered = students.filter(s => {
    const st = s.student_detail || s.student || {};
    const co = s.course_detail  || s.course  || {};
    const name = (st.full_name || st.email || '').toLowerCase();
    const matchesSearch = name.includes(search.toLowerCase());
    const matchesCourse = courseFilter === 'all' || String(co.id) === courseFilter;
    return matchesSearch && matchesCourse;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students…"
            className="pl-9 pr-4 py-2.5 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-violet-500 text-gray-900 dark:text-white w-52" />
        </div>
        <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}
          className="py-2.5 px-3 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none text-gray-900 dark:text-white">
          <option value="all">All Courses</option>
          {courses.map(c => <option key={c.id} value={String(c.id)}>{c.title}</option>)}
        </select>
        <span className="text-sm text-gray-500 dark:text-white/40">{filtered.length} student{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-12 h-12 text-gray-300 dark:text-white/20 mx-auto mb-3" />
            <p className="text-gray-400 dark:text-white/40 text-sm">No students found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-black/8 dark:border-white/8">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-white/40 uppercase tracking-wider">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-white/40 uppercase tracking-wider">Course</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-white/40 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-white/40 uppercase tracking-wider">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/4 dark:divide-white/4">
              {filtered.map(enr => {
                const st = enr.student_detail || enr.student || {};
                const co = enr.course_detail  || enr.course  || {};
                return (
                <tr key={enr.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {(st.full_name || st.email || '?').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{st.full_name || '—'}</div>
                        <div className="text-xs text-gray-500 dark:text-white/40">{st.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-700 dark:text-white/70 truncate max-w-[180px]">{co.title || '—'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      enr.has_completed
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : enr.is_active
                          ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400'
                          : 'bg-gray-100 text-gray-500 dark:bg-white/8 dark:text-white/40'
                    }`}>
                      {enr.has_completed ? 'Completed' : enr.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-white/40 text-xs">
                    {enr.created_at ? new Date(enr.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
                );})}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// ─── Live Tab ──────────────────────────────────────────────────────────────────
const LiveTab = ({ courses, liveSessions, onStart, onEnd }) => {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [title, setTitle] = useState('');
  const [starting, setStarting] = useState(false);
  const [liveModal, setLiveModal] = useState(null);

  const handleStart = async () => {
    if (!selectedCourse) return;
    setStarting(true);
    const meeting_id = `bloomi-${selectedCourse}-${Date.now()}`;
    const res = await onStart({ course_id: selectedCourse, title: title || 'Live Class', meeting_id });
    if (res?.data?.meeting_id) setLiveModal(res.data.meeting_id);
    setStarting(false);
  };

  const active = liveSessions.filter(s => s.is_active);
  const past   = liveSessions.filter(s => !s.is_active);

  return (
    <div className="space-y-6">
      {/* Start new session */}
      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Radio className="w-4 h-4 text-emerald-500" /> Start a Live Session
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-white/40 mb-1.5">Course</label>
            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}
              className="w-full py-2.5 px-3 bg-gray-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-violet-500 text-gray-900 dark:text-white">
              <option value="">Select a course…</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-white/40 mb-1.5">Session Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Week 3 — Variables & Functions"
              className="w-full py-2.5 px-3 bg-gray-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-violet-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30" />
          </div>
        </div>
        <button onClick={handleStart} disabled={!selectedCourse || starting}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40">
          {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Radio className="w-4 h-4" />}
          {starting ? 'Starting…' : 'Start Live Class'}
        </button>
      </div>

      {/* Active sessions */}
      {active.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Active Sessions
          </h4>
          <div className="space-y-3">
            {active.map(s => (
              <div key={s.id} className="bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 flex items-center justify-center">
                  <Radio className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white">{s.title}</div>
                  <div className="text-xs text-gray-500 dark:text-white/40">{s.course?.title} • Started {new Date(s.started_at).toLocaleTimeString()}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setLiveModal(s.meeting_id)}
                    className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors">
                    Rejoin
                  </button>
                  <button onClick={() => onEnd(s.meeting_id)}
                    className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors">
                    End
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past sessions */}
      {past.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400 dark:text-white/30" /> Past Sessions
          </h4>
          <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl divide-y divide-black/4 dark:divide-white/4">
            {past.slice(0, 8).map(s => (
              <div key={s.id} className="p-4 flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/8 flex items-center justify-center">
                  <Video className="w-4 h-4 text-gray-400 dark:text-white/30" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{s.title}</div>
                  <div className="text-xs text-gray-500 dark:text-white/40">{s.course?.title} • {new Date(s.started_at).toLocaleDateString()}</div>
                </div>
                <span className="text-xs text-gray-400 dark:text-white/30 bg-gray-100 dark:bg-white/8 px-2 py-0.5 rounded-full">Ended</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {active.length === 0 && past.length === 0 && (
        <div className="text-center py-12 text-gray-400 dark:text-white/30 text-sm">
          <Video className="w-10 h-10 mx-auto mb-2 opacity-40" />
          No sessions yet. Start your first live class above!
        </div>
      )}

      {/* Live modal */}
      <AnimatePresence>
        {liveModal && <LiveClassroomModal meetingId={liveModal} onClose={() => setLiveModal(null)} />}
      </AnimatePresence>
    </div>
  );
};

// ─── Materials Tab ─────────────────────────────────────────────────────────────
const MaterialsTab = ({ courses }) => {
  const [selectedCourse, setSelectedCourse] = useState(courses[0]?.id || '');
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async (cid) => {
    if (!cid) return;
    setLoading(true);
    try {
      const data = await getCourseKnowledge(cid);
      setDocs(Array.isArray(data) ? data : []);
    } catch { setDocs([]); } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (selectedCourse) load(selectedCourse); }, [selectedCourse, load]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCourse) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name.replace(/\.[^.]+$/, ''));
    fd.append('course', selectedCourse);
    const res = await uploadCourseKnowledge(fd);
    if (res.ok) { showToast('File uploaded!'); load(selectedCourse); }
    else showToast('Upload failed', 'error');
    setUploading(false);
    e.target.value = '';
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    await deleteCourseKnowledge(id);
    showToast('Deleted');
    load(selectedCourse);
  };

  const typeIcon = (title = '') => {
    if (title.match(/\.(pdf)$/i)) return '📄';
    if (title.match(/\.(mp4|mov|avi)$/i)) return '🎬';
    if (title.match(/\.(ppt|pptx)$/i)) return '📊';
    if (title.match(/\.(doc|docx)$/i)) return '📝';
    return '📎';
  };

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </AnimatePresence>

      <div className="flex items-center gap-3">
        <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}
          className="py-2.5 px-3 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-violet-500 text-gray-900 dark:text-white">
          <option value="">Select course…</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <input ref={fileRef} type="file" className="hidden" onChange={handleUpload}
          accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.mov,.png,.jpg,.zip" />
        <button onClick={() => fileRef.current?.click()} disabled={!selectedCourse || uploading}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading…' : 'Upload Material'}
        </button>
      </div>

      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-violet-500" /></div>
        ) : docs.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-10 h-10 text-gray-300 dark:text-white/20 mx-auto mb-3" />
            <p className="text-gray-400 dark:text-white/40 text-sm">No materials uploaded yet</p>
            <p className="text-gray-300 dark:text-white/20 text-xs mt-1">Upload PDFs, videos, presentations, and more</p>
          </div>
        ) : (
          <div className="divide-y divide-black/4 dark:divide-white/4">
            {docs.map(doc => (
              <div key={doc.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                <span className="text-2xl flex-shrink-0">{typeIcon(doc.title)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-gray-900 dark:text-white truncate">{doc.title}</div>
                  <div className="text-xs text-gray-500 dark:text-white/40">{new Date(doc.created_at).toLocaleDateString()}</div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  doc.status === 'indexed'     ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' :
                  doc.status === 'processing'  ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400' :
                                                 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                }`}>{doc.status}</span>
                <button onClick={() => handleDelete(doc.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── AI Knowledge Base Tab ─────────────────────────────────────────────────────
const AITab = ({ courses }) => (
  <div className="space-y-5">
    <div className="bg-gradient-to-br from-violet-600/10 to-cyan-600/10 border border-violet-500/20 rounded-2xl p-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-violet-600 flex items-center justify-center flex-shrink-0">
          <BrainCircuit className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">AI Knowledge Base</h3>
          <p className="text-sm text-gray-500 dark:text-white/50 leading-relaxed">
            Upload course materials to the AI Knowledge Base and your students will get smarter, context-aware answers from the AI Tutor. Each course has its own isolated AI knowledge store.
          </p>
        </div>
      </div>
    </div>
    <div className="grid gap-4">
      {courses.map(c => (
        <div key={c.id} className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="flex-1">
            <div className="font-medium text-gray-900 dark:text-white text-sm">{c.title}</div>
            <div className="text-xs text-gray-500 dark:text-white/40 mt-0.5">Course AI knowledge base</div>
          </div>
          <Link to={`/ai-tutor?course=${c.id}`}
            className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white text-xs font-medium rounded-lg hover:bg-violet-700 transition-colors">
            <BrainCircuit className="w-3.5 h-3.5" /> Manage KB
          </Link>
        </div>
      ))}
      {courses.length === 0 && (
        <div className="text-center py-12 text-gray-400 dark:text-white/30 text-sm">
          No courses yet. Create a course first.
        </div>
      )}
    </div>
  </div>
);

// ─── Profile Settings Tab ──────────────────────────────────────────────────────
const SettingsTab = ({ profile, onSave }) => {
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    full_name: profile?.user?.full_name || '',
    phone_number: profile?.user?.phone_number || '',
    bio: profile?.profile?.bio || '',
    linkedin_url: profile?.profile?.linkedin_url || '',
    twitter_url: profile?.profile?.twitter_url || '',
    facebook_url: profile?.profile?.facebook_url || '',
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [profession, setProfession] = useState('');
  const [profSaving, setProfSaving] = useState(false);
  const [qualForm, setQualForm] = useState({ name: '', institution: '', year_obtained: '' });
  const [qualSaving, setQualSaving] = useState(false);
  const [qualifications, setQualifications] = useState(profile?.user?.facilitator_qualification || []);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  };

  const handleSave = async () => {
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
    if (photoFile) fd.append('profile_picture', photoFile);
    const res = await updateMyInstructorProfile(fd);
    if (res.ok) showToast('Profile saved!');
    else showToast('Save failed', 'error');
    setSaving(false);
  };

  const handleAddProfession = async () => {
    if (!profession.trim()) return;
    setProfSaving(true);
    const res = await addProfession(profession.trim());
    if (res.ok) showToast('Profession updated!');
    else showToast('Failed to update profession', 'error');
    setProfSaving(false);
  };

  const handleAddQual = async () => {
    if (!qualForm.name.trim()) return;
    setQualSaving(true);
    const res = await addQualification(qualForm);
    if (res.ok) {
      showToast('Qualification added!');
      setQualifications(prev => [...prev, res.data]);
      setQualForm({ name: '', institution: '', year_obtained: '' });
    } else showToast('Failed to add qualification', 'error');
    setQualSaving(false);
  };

  const handleDeleteQual = async (id) => {
    await deleteQualification(id);
    setQualifications(prev => prev.filter(q => q.id !== id));
    showToast('Qualification removed');
  };

  const photoUrl = photoPreview || imgUrl(profile?.user?.profile_picture);

  return (
    <div className="space-y-6 max-w-2xl">
      <AnimatePresence>{toast && <Toast msg={toast.msg} type={toast.type} />}</AnimatePresence>

      {/* Avatar */}
      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-white/70 uppercase tracking-wider mb-4">Profile Photo</h3>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-violet-100 dark:bg-violet-900/30 border border-black/8 dark:border-white/8 flex-shrink-0 relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
            {photoUrl ? <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" /> :
              <div className="w-full h-full flex items-center justify-center"><UserCircle2 className="w-10 h-10 text-gray-300 dark:text-white/20" /></div>}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
          <button onClick={() => fileRef.current?.click()} className="px-4 py-2 border border-black/10 dark:border-white/10 rounded-xl text-sm text-gray-700 dark:text-white/70 hover:border-violet-400 transition-colors">
            Change Photo
          </button>
        </div>
      </div>

      {/* Basic info */}
      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-white/70 uppercase tracking-wider mb-4">Basic Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-500 dark:text-white/40 mb-1.5">Full Name</label>
            <input className={ic} value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-white/40 mb-1.5">Phone</label>
            <input className={ic} value={form.phone_number} onChange={e => setForm(f => ({ ...f, phone_number: e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-gray-500 dark:text-white/40 mb-1.5">Bio</label>
            <textarea className={ic + ' resize-none'} rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-white/40 mb-1.5">LinkedIn URL</label>
            <input className={ic} value={form.linkedin_url} onChange={e => setForm(f => ({ ...f, linkedin_url: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-white/40 mb-1.5">Twitter URL</label>
            <input className={ic} value={form.twitter_url} onChange={e => setForm(f => ({ ...f, twitter_url: e.target.value }))} />
          </div>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      {/* Profession */}
      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-white/70 uppercase tracking-wider mb-4">Profession</h3>
        <div className="flex gap-3">
          <input className={ic + ' flex-1'} placeholder="e.g. Software Engineer, Data Scientist" value={profession} onChange={e => setProfession(e.target.value)} />
          <button onClick={handleAddProfession} disabled={profSaving}
            className="px-4 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
            {profSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </button>
        </div>
      </div>

      {/* Qualifications */}
      <div className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-white/70 uppercase tracking-wider mb-4">Qualifications</h3>
        {qualifications.length > 0 && (
          <div className="space-y-2 mb-4">
            {qualifications.map(q => (
              <div key={q.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-white/[0.03] rounded-xl">
                <GraduationCap className="w-4 h-4 text-violet-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{q.name}</span>
                  {q.institution && <span className="text-xs text-gray-500 dark:text-white/40 ml-2">— {q.institution}</span>}
                  {q.year_obtained && <span className="text-xs text-gray-400 dark:text-white/30 ml-2">({q.year_obtained})</span>}
                </div>
                <button onClick={() => handleDeleteQual(q.id)} className="text-red-400 hover:text-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 gap-3">
          <input className={ic} placeholder="Qualification name" value={qualForm.name} onChange={e => setQualForm(f => ({ ...f, name: e.target.value }))} />
          <input className={ic} placeholder="Institution" value={qualForm.institution} onChange={e => setQualForm(f => ({ ...f, institution: e.target.value }))} />
          <div className="flex gap-2">
            <input className={ic + ' flex-1'} placeholder="Year" type="number" value={qualForm.year_obtained} onChange={e => setQualForm(f => ({ ...f, year_obtained: e.target.value }))} />
            <button onClick={handleAddQual} disabled={qualSaving}
              className="px-3 py-2.5 bg-violet-600 text-white rounded-xl text-sm hover:bg-violet-700 transition-colors disabled:opacity-40">
              {qualSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
export default function InstructorProfile() {
  const { user, isAuthenticated, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [courses, setCourses]       = useState([]);
  const [students, setStudents]     = useState([]);
  const [liveSessions, setLive]     = useState([]);
  const [profile, setProfile]       = useState(null);
  const [notifications, setNotifs]  = useState([]);
  const [loading, setLoading]       = useState(true);
  const [toast, setToast]           = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Auth guard
  useEffect(() => {
    if (!isAuthenticated && !loading) navigate('/login');
  }, [isAuthenticated, loading, navigate]);

  // Load all data
  useEffect(() => {
    if (!isAuthenticated) return;
    const load = async () => {
      setLoading(true);
      try {
        const [c, s, l, p, n] = await Promise.allSettled([
          getMyCourses(),
          getFacilitatorStudents(),
          getLiveSessions(),
          getMyInstructorProfile(),
          getNotifications(),
        ]);
        if (c.status === 'fulfilled') setCourses(Array.isArray(c.value) ? c.value : []);
        if (s.status === 'fulfilled') setStudents(Array.isArray(s.value) ? s.value : []);
        if (l.status === 'fulfilled') setLive(Array.isArray(l.value) ? l.value : []);
        if (p.status === 'fulfilled') setProfile(p.value);
        if (n.status === 'fulfilled') setNotifs(Array.isArray(n.value) ? n.value : []);
      } finally { setLoading(false); }
    };
    load();
  }, [isAuthenticated]);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const handleStartLive = async (data) => {
    const res = await createLiveSession(data);
    if (res.ok) {
      setLive(prev => [res.data, ...prev]);
      showToast('Live session started!');
    } else showToast('Failed to start session', 'error');
    return res;
  };

  const handleEndLive = async (meetingId) => {
    await endLiveSession(meetingId);
    setLive(prev => prev.map(s => s.meeting_id === meetingId ? { ...s, is_active: false } : s));
    showToast('Session ended');
  };

  const unreadNotifs = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab courses={courses} students={students} liveSessions={liveSessions} onStartLive={handleStartLive} />;
      case 'courses':   return <CoursesTab courses={courses} students={students} onStartLive={(c) => { setActiveTab('live'); }} navigate={navigate} />;
      case 'students':  return <StudentsTab students={students} courses={courses} />;
      case 'live':      return <LiveTab courses={courses} liveSessions={liveSessions} onStart={handleStartLive} onEnd={handleEndLive} />;
      case 'materials': return <MaterialsTab courses={courses} />;
      case 'ai':        return <AITab courses={courses} />;
      case 'settings':  return <SettingsTab profile={profile} onSave={showToast} />;
      default:          return null;
    }
  };

  const currentNav = NAV.find(n => n.id === activeTab);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] flex">
      <AnimatePresence>{toast && <Toast msg={toast.msg} type={toast.type} />}</AnimatePresence>

      {/* Sidebar */}
      <Sidebar active={activeTab} setActive={(id) => { setActiveTab(id); setSidebarOpen(false); }} user={user} onLogout={handleLogout} dark={dark} toggle={toggle} />

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-black/8 dark:border-white/8 px-6 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              {currentNav?.label || 'Dashboard'}
            </h1>
            <p className="text-xs text-gray-500 dark:text-white/40">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.full_name?.split(' ')[0] || 'Tutor'} 👋</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-white/8 text-gray-500 dark:text-white/50 hover:bg-gray-200 dark:hover:bg-white/12 transition-colors">
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadNotifs > 9 ? '9+' : unreadNotifs}
                </span>
              )}
            </button>
            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {(user?.full_name || user?.email || 'T').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            {renderContent()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Layers, Video, MessageSquare, Code2, Bot,
  LogOut, Search, Sun, Moon, Sparkles, LayoutGrid, List,
  CheckCircle, ArrowRight, Loader2, AlertCircle, Play,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getEnrollments } from '../services/api';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const LEVEL = {
  beginner:     { label: 'Beginner',     cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
  intermediate: { label: 'Intermediate', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400' },
  advanced:     { label: 'Advanced',     cls: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400' },
};

const NAV_ITEMS = [
  { name: 'Dashboard',    icon: Layers,         route: '/dashboard' },
  { name: 'My Courses',   icon: BookOpen,       route: '/my-courses' },
  { name: 'Live Classes', icon: Video,          route: '/live' },
  { name: 'Messages',     icon: MessageSquare,  route: '/chat' },
  { name: 'CodeLab',      icon: Code2,          route: '/code' },
  { name: 'AI Tutor',     icon: Bot,            route: '/ai-tutor' },
];

const GRADIENT_PLACEHOLDERS = [
  'from-violet-500 to-indigo-600',
  'from-cyan-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
  'from-purple-500 to-violet-600',
];

export default function MyCourses() {
  const { user, logout, isAuthenticated } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const [enrollments,  setEnrollments]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [search,       setSearch]       = useState('');
  const [filter,       setFilter]       = useState('All');   // All | In Progress | Completed
  const [viewMode,     setViewMode]     = useState('grid');  // grid | list

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    getEnrollments()
      .then((data) => setEnrollments(Array.isArray(data) ? data : []))
      .catch(() => setError('Failed to load your courses.'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Filtered list
  const filtered = enrollments.filter((en) => {
    const title = en.course?.title || '';
    const matchSearch = title.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'All' ? true :
      filter === 'Completed' ? en.has_completed :
      !en.has_completed; // In Progress
    return matchSearch && matchFilter;
  });

  const progressPct = (en) => en.has_completed ? 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] flex">

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 dark:bg-[#0f0f17] border-r border-white/8 flex flex-col z-30">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 px-6 py-5 border-b border-white/8 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-black text-white tracking-tight">BLOOMI</span>
        </Link>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.route === '/my-courses';
            return (
              <Link
                key={item.name}
                to={item.route}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                    : 'text-white/50 hover:text-white hover:bg-white/8'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-white/40'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: User + Logout */}
        <div className="px-3 py-4 border-t border-white/8 space-y-2 flex-shrink-0">
          {user && (
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-white text-xs font-medium truncate">{user.full_name || 'User'}</div>
                <div className="text-white/40 text-xs truncate">{user.email}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/50 hover:text-white hover:bg-white/8 transition-all"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        </div>
      </aside>

      {/* ── Main Area ────────────────────────────────────────────────────────── */}
      <div className="flex-1 ml-64 min-h-screen flex flex-col">

        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-md border-b border-black/8 dark:border-white/8 px-8 py-4 flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">My Courses</h1>
            <p className="text-xs text-sub mt-0.5">{enrollments.length} course{enrollments.length !== 1 ? 's' : ''} enrolled</p>
          </div>

          <div className="flex-1" />

          {/* Search */}
          <div className="relative w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="input-field pl-9 py-2 text-sm w-full"
            />
          </div>

          {/* Theme toggle */}
          <button onClick={toggle}
            className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-white/8 border border-black/8 dark:border-white/8 flex items-center justify-center text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white transition-colors">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 px-8 py-6">

          {/* Filter + View Toggle Row */}
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8 rounded-xl p-1">
              {['All', 'In Progress', 'Completed'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    filter === f
                      ? 'bg-white dark:bg-white/15 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-500 dark:text-white/50 hover:text-gray-800 dark:hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button onClick={() => setViewMode('grid')}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-white bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8'}`}>
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode('list')}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-gray-700 dark:hover:text-white bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/8'}`}>
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-sub text-sm">{error}</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && enrollments.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-24 gap-4 text-center">
              <div className="w-20 h-20 rounded-2xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-500/20 flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-violet-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No courses yet</h3>
                <p className="text-sub text-sm">Browse available courses to get started</p>
              </div>
              <Link to="/courses"
                className="inline-flex items-center gap-2 btn-primary px-6 py-2.5 text-sm">
                Browse Courses <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          )}

          {/* No results for filter/search */}
          {!loading && !error && enrollments.length > 0 && filtered.length === 0 && (
            <div className="text-center py-16 text-sub">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No courses match your filter.</p>
            </div>
          )}

          {/* Grid View */}
          {!loading && !error && filtered.length > 0 && viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((en, idx) => {
                const course = en.course || {};
                const imageUrl = course.image
                  ? (course.image.startsWith('http') ? course.image : `${BASE_URL}${course.image}`)
                  : null;
                const lvl = LEVEL[course.level] || LEVEL.beginner;
                const pct = progressPct(en);
                const gradClass = GRADIENT_PLACEHOLDERS[idx % GRADIENT_PLACEHOLDERS.length];

                return (
                  <motion.div
                    key={en.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl overflow-hidden flex flex-col hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30 transition-shadow group"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-video overflow-hidden flex-shrink-0">
                      {imageUrl ? (
                        <img src={imageUrl} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${gradClass} flex items-center justify-center`}>
                          <BookOpen className="w-10 h-10 text-white/50" />
                        </div>
                      )}
                      {/* Level badge */}
                      <span className={`absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full ${lvl.cls}`}>
                        {lvl.label}
                      </span>
                      {/* Completed badge */}
                      {en.has_completed && (
                        <span className="absolute top-2 left-2 flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                          <CheckCircle className="w-3 h-3" /> Completed
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="text-gray-900 dark:text-white font-semibold text-sm leading-snug mb-1 line-clamp-2">
                        {course.title || 'Untitled Course'}
                      </h3>
                      {course.description && (
                        <p className="text-sub text-xs leading-relaxed mb-3 line-clamp-2">{course.description}</p>
                      )}

                      {/* Progress */}
                      <div className="mt-auto">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-sub">Progress</span>
                          <span className="text-xs font-medium text-gray-900 dark:text-white">{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-100 dark:bg-white/8 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <Link
                          to={`/courses/${course.id}`}
                          className="mt-3 flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-sm font-medium bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 border border-violet-200/60 dark:border-violet-500/20 hover:bg-violet-100 dark:hover:bg-violet-900/40 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5" /> Continue
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* List View */}
          {!loading && !error && filtered.length > 0 && viewMode === 'list' && (
            <div className="space-y-3">
              {filtered.map((en, idx) => {
                const course = en.course || {};
                const imageUrl = course.image
                  ? (course.image.startsWith('http') ? course.image : `${BASE_URL}${course.image}`)
                  : null;
                const lvl = LEVEL[course.level] || LEVEL.beginner;
                const pct = progressPct(en);
                const gradClass = GRADIENT_PLACEHOLDERS[idx % GRADIENT_PLACEHOLDERS.length];

                return (
                  <motion.div
                    key={en.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8 rounded-2xl p-4 flex items-center gap-4 hover:shadow-md dark:hover:shadow-black/20 transition-shadow"
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                      {imageUrl ? (
                        <img src={imageUrl} alt={course.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${gradClass} flex items-center justify-center`}>
                          <BookOpen className="w-6 h-6 text-white/50" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h3 className="text-gray-900 dark:text-white font-semibold text-sm truncate">{course.title || 'Untitled'}</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${lvl.cls}`}>{lvl.label}</span>
                        {en.has_completed && (
                          <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                            <CheckCircle className="w-3 h-3" /> Completed
                          </span>
                        )}
                      </div>
                      {course.description && (
                        <p className="text-sub text-xs line-clamp-1 mb-2">{course.description}</p>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 rounded-full bg-gray-100 dark:bg-white/8 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-600 dark:text-white/60 flex-shrink-0">{pct}%</span>
                      </div>
                    </div>

                    {/* Action */}
                    <Link
                      to={`/courses/${course.id}`}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-violet-600 text-white hover:bg-violet-700 transition-colors flex-shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" /> Continue
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

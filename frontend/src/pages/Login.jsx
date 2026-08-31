import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye, EyeOff, Loader2, ArrowRight, Sun, Moon,
  GraduationCap, BookOpen, ShieldCheck, Sparkles, User, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const LOGIN_ROLES = [
  {
    id: 'student',
    title: 'Student',
    subtitle: 'Ages 12–22 STEM Track',
    desc: 'Access your courses, interactive code playground, class group chat, and live video sessions.',
    icon: GraduationCap,
    gradient: 'from-emerald-500 to-cyan-500',
    accentColor: 'text-emerald-500 dark:text-emerald-400',
    borderColor: 'border-emerald-500/40',
    bgBadge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    placeholder: 'student@example.com',
  },
  {
    id: 'tutor',
    title: 'Tutor / Teacher',
    subtitle: 'Course Facilitator',
    desc: 'Manage enrolled students, upload notes to auto-train the AI Tutor, and launch live classrooms.',
    icon: BookOpen,
    gradient: 'from-violet-600 to-indigo-600',
    accentColor: 'text-violet-600 dark:text-violet-400',
    borderColor: 'border-violet-500/40',
    bgBadge: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    placeholder: 'tutor@example.com',
  },
  {
    id: 'admin',
    title: 'Administrator',
    subtitle: 'Platform Staff & Oversight',
    desc: 'Verify student & tutor registrations, manage staff roles, approve courses, and view analytics.',
    icon: ShieldCheck,
    gradient: 'from-amber-500 to-rose-500',
    accentColor: 'text-amber-600 dark:text-amber-400',
    borderColor: 'border-amber-500/40',
    bgBadge: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    placeholder: 'admin@bloomi.org',
  },
];

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const activeRoleObj = LOGIN_ROLES.find((r) => r.id === selectedRole) || LOGIN_ROLES[0];
  const IconComponent = activeRoleObj.icon;

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(form.email, form.password);
    setLoading(false);

    if (result.ok) {
      const userData = result.data?.user;

      // Smart Redirect based on user actual backend role & selected portal
      if (userData?.is_superuser || userData?.is_staff || userData?.user_type === 'admin' || selectedRole === 'admin') {
        navigate('/admin');
      } else if (userData?.user_type === 'tutor' || selectedRole === 'tutor') {
        navigate('/instructor/profile');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(
        result.data?.detail ||
        result.data?.error ||
        result.data?.non_field_errors?.[0] ||
        'Invalid credentials. Please verify your email and password.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#050508] flex items-center justify-center px-4 py-12 relative overflow-hidden font-encode">
      
      {/* Theme toggle */}
      <button
        onClick={toggle}
        className="absolute top-6 right-6 w-10 h-10 rounded-2xl flex items-center justify-center text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 border border-black/8 dark:border-white/10 shadow-sm transition-all z-20"
      >
        {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
      </button>

      {/* Background Ambience */}
      <div className="absolute inset-0 grid-bg opacity-35 dark:opacity-60 pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-violet-600/10 dark:bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-600/10 dark:bg-cyan-600/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-xl relative z-10"
      >
        {/* Main Card */}
        <div className="bg-white/95 dark:bg-[#0a0f1d]/95 backdrop-blur-2xl border border-black/10 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
          
          {/* Top Heading */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr ${activeRoleObj.gradient} shadow-lg mb-3`}>
              <IconComponent className="w-7 h-7 text-white" />
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Sign In as <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-cyan-500">{activeRoleObj.title}</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-1">
              Select your portal below to continue
            </p>
          </div>

          {/* ── 3 Role Selector Tabs ── */}
          <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-gray-100 dark:bg-[#050914] border border-black/6 dark:border-slate-800 mb-6">
            {LOGIN_ROLES.map((role) => {
              const RoleIcon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(role.id);
                    setError('');
                  }}
                  className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-all relative ${
                    isSelected
                      ? 'bg-white dark:bg-[#131c31] text-gray-900 dark:text-white shadow-md border border-black/8 dark:border-slate-700'
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5'
                  }`}
                >
                  <RoleIcon className={`w-5 h-5 mb-1 ${isSelected ? role.accentColor : ''}`} />
                  <span className="text-xs font-bold leading-tight">{role.title.split('/')[0].trim()}</span>
                  <span className="text-[9px] opacity-70 hidden sm:inline">{role.id === 'student' ? '12–22 Yrs' : role.id === 'tutor' ? 'Instructor' : 'Staff'}</span>
                </button>
              );
            })}
          </div>

          {/* Role Description Pill */}
          <div className={`p-3.5 rounded-2xl border mb-6 text-xs flex items-start gap-2.5 ${activeRoleObj.bgBadge} ${activeRoleObj.borderColor}`}>
            <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">
              <strong>{activeRoleObj.title} Access:</strong> {activeRoleObj.desc}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                {activeRoleObj.title} Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handle}
                required
                placeholder={activeRoleObj.placeholder}
                className="w-full bg-gray-50 dark:bg-[#050914] border border-black/10 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-all font-medium"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300">
                  Password
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert("Please contact your administrator or instructor to reset your credentials."); }} className="text-[11px] text-violet-600 dark:text-violet-400 hover:underline">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handle}
                  required
                  placeholder="••••••••"
                  className="w-full bg-gray-50 dark:bg-[#050914] border border-black/10 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-all font-medium pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full py-3.5 rounded-xl font-black text-white text-sm bg-gradient-to-r ${activeRoleObj.gradient} shadow-lg shadow-violet-600/20 flex items-center justify-center gap-2 disabled:opacity-60 transition-all mt-2`}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Sign In as {activeRoleObj.title.split('/')[0].trim()}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Registration Redirect */}
          <div className="mt-6 text-center border-t border-black/6 dark:border-slate-800/80 pt-4">
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="text-violet-600 dark:text-violet-400 hover:text-violet-500 font-bold transition-colors"
              >
                Register as Student or Tutor →
              </Link>
            </p>
          </div>

        </div>

        {/* Back Link */}
        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 transition-colors">
            ← Back to home
          </Link>
        </div>

      </motion.div>
    </div>
  );
};

export default Login;

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Eye, EyeOff, Loader2, Sparkles, Check, ArrowRight, Sun, Moon,
  GraduationCap, BookOpen, ShieldCheck, AlertCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const Register = () => {
  const [userType, setUserType] = useState('student');
  const [form, setForm] = useState({ full_name: '', email: '', phone_number: '', password: '', password2: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Full name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.phone_number.trim()) errs.phone_number = 'Phone number is required';
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.password2) errs.password2 = 'Passwords do not match';
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setErrors({});

    const data = await register({
      full_name: form.full_name,
      email: form.email,
      phone_number: form.phone_number,
      password: form.password,
      password2: form.password2,
      user_type: userType,
    });
    setLoading(false);

    if (data.email && Array.isArray(data.email)) {
      setErrors({ email: data.email[0] });
    } else if (data.password) {
      setErrors({ password: Array.isArray(data.password) ? data.password[0] : data.password });
    } else if (data.id || data.email === form.email || data.message) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } else {
      setErrors({ general: data.detail || 'Registration failed. Please try again.' });
    }
  };

  const inputClass = (name) =>
    `w-full bg-gray-50 dark:bg-[#050914] border ${
      errors[name] ? 'border-rose-500' : 'border-black/10 dark:border-slate-800'
    } rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-all font-medium`;

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#050508] flex items-center justify-center px-4 font-encode">
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md bg-white dark:bg-[#0a0f1d] p-8 rounded-3xl border border-black/10 dark:border-slate-800 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/20">
            <Check className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
            {userType === 'tutor' ? 'Tutor Registration Submitted!' : 'Student Account Created!'}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 leading-relaxed mb-4">
            {userType === 'tutor'
              ? 'Your teacher account has been submitted to the administrator queue for verification. Redirecting you to sign in…'
              : 'Welcome to BLOOMI! Redirecting you to the student login portal…'}
          </p>
          <div className="inline-flex items-center gap-2 text-xs text-violet-600 dark:text-violet-400 font-bold">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Redirecting to login…</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#050508] flex items-center justify-center px-4 py-12 relative overflow-hidden font-encode">
      
      {/* Theme toggle */}
      <button
        onClick={toggle}
        className="absolute top-6 right-6 w-10 h-10 rounded-2xl flex items-center justify-center text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 border border-black/8 dark:border-white/10 shadow-sm transition-all z-20"
      >
        {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
      </button>

      {/* Ambient background */}
      <div className="absolute inset-0 grid-bg opacity-35 dark:opacity-60 pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-600/10 dark:bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-violet-600/10 dark:bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-xl relative z-10">
        <div className="bg-white/95 dark:bg-[#0a0f1d]/95 backdrop-blur-2xl border border-black/10 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
          
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-violet-600 shadow-lg shadow-violet-600/20 mb-3">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-600">BLOOMI</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-1">
              Select your account type to register
            </p>
          </div>

          {/* Account Type Selector Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-gray-100 dark:bg-[#050914] border border-black/6 dark:border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => setUserType('student')}
              className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-bold text-xs transition-all ${
                userType === 'student'
                  ? 'bg-white dark:bg-[#131c31] text-emerald-600 dark:text-emerald-400 shadow-md border border-black/8 dark:border-slate-700'
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Student (12–22 STEM)</span>
            </button>

            <button
              type="button"
              onClick={() => setUserType('tutor')}
              className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-bold text-xs transition-all ${
                userType === 'tutor'
                  ? 'bg-white dark:bg-[#131c31] text-violet-600 dark:text-violet-400 shadow-md border border-black/8 dark:border-slate-700'
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Tutor / Teacher</span>
            </button>
          </div>

          {/* Account Role notice */}
          <div className={`p-3.5 rounded-2xl border mb-6 text-xs flex items-start gap-2.5 ${
            userType === 'student'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-violet-500/10 border-violet-500/30 text-violet-700 dark:text-violet-300'
          }`}>
            <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">
              {userType === 'student' ? (
                <span><strong>Student Track:</strong> Instant access to interactive Python/Arduino coding IDE, enrolled course chat rooms, and AI Tutor assistance.</span>
              ) : (
                <span><strong>Tutor Track:</strong> Instructors can upload course syllabi for automatic AI mentor training and start Zoom-like live classes with students. Requires admin verification.</span>
              )}
            </div>
          </div>

          {errors.general && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errors.general}</span>
            </motion.div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">Full Name</label>
              <input type="text" name="full_name" value={form.full_name} onChange={handle} placeholder="e.g. Johnathan Doe" className={inputClass('full_name')} />
              {errors.full_name && <p className="mt-1 text-xs text-rose-500">{errors.full_name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input type="email" name="email" value={form.email} onChange={handle} placeholder="you@example.com" className={inputClass('email')} />
                {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">Phone Number</label>
                <input type="tel" name="phone_number" value={form.phone_number} onChange={handle} placeholder="+263 78 709 6488" className={inputClass('phone_number')} />
                {errors.phone_number && <p className="mt-1 text-xs text-rose-500">{errors.phone_number}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handle} placeholder="Min. 8 characters"
                    className={inputClass('password') + ' pr-10'} />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-white">
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">Confirm Password</label>
                <input type="password" name="password2" value={form.password2} onChange={handle} placeholder="Re-enter password" className={inputClass('password2')} />
                {errors.password2 && <p className="mt-1 text-xs text-rose-500">{errors.password2}</p>}
              </div>
            </div>

            <div className="pt-2">
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-3.5 rounded-xl font-black text-white text-sm bg-gradient-to-r ${
                  userType === 'student'
                    ? 'from-emerald-500 via-teal-500 to-cyan-500 shadow-emerald-500/20'
                    : 'from-violet-600 via-indigo-600 to-purple-600 shadow-violet-600/20'
                } shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 transition-all`}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create {userType === 'student' ? 'Student' : 'Tutor'} Account <ArrowRight className="w-4 h-4" /></>}
              </motion.button>
            </div>
          </form>

          <div className="mt-6 text-center border-t border-black/6 dark:border-slate-800/80 pt-4">
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-violet-600 dark:text-violet-400 hover:text-violet-500 font-bold transition-colors">
                Sign in here →
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 transition-colors">← Back to home</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;

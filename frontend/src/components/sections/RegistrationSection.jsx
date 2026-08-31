import { forwardRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Sparkles, Check, Clock, Gift } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../services/api';
import bgImg from '../../assets/entrepreneurship.jpg';

const DEADLINE = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);

const useCountdown = () => {
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, DEADLINE - Date.now());
      setT({
        days:    Math.floor(diff / 86400000),
        hours:   Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
};

const TimeBox = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <div className="w-16 h-16 rounded-2xl bg-white dark:bg-white/10 backdrop-blur-md border border-gray-200 dark:border-white/15 flex items-center justify-center mb-1 shadow-md dark:shadow-lg dark:shadow-violet-950/30">
      <span className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
    </div>
    <span className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wider font-medium">{label}</span>
  </div>
);

const RegistrationSection = forwardRef((props, ref) => {
  const time = useCountdown();
  const [form, setForm] = useState({ full_name: '', email: '', phone_number: '', password: '', password2: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) { setError('Passwords do not match'); return; }
    setLoading(true); setError('');
    const data = await register(form);
    setLoading(false);
    if (data.id || data.email === form.email || data.message) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } else {
      setError(data.detail || data.email?.[0] || data.password?.[0] || 'Registration failed. Please try again.');
    }
  };

  const perks = [
    'Free AI tutor access for 30 days',
    'Access to all beginner courses',
    'Community forum membership',
    'Certificate upon completion',
  ];

  return (
    <section ref={ref} className="relative py-28 mesh-bg transition-colors duration-300 overflow-hidden">
      {/* Background imagery with deep gradient overlays */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 dark:opacity-20 mix-blend-luminosity scale-105 pointer-events-none"
        style={{ backgroundImage: `url('${bgImg}')` }}
      />
      <div className="absolute inset-0 grid-bg opacity-30 dark:opacity-40 pointer-events-none" />
      <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-sky-400/10 dark:bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — CTA copy */}
          <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold uppercase tracking-widest mb-6">
              <Gift className="w-3.5 h-3.5" />
              Limited Time Offer
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
              Start Learning{' '}
              <span className="text-gradient">For Free</span>
            </h2>
            <p className="text-gray-600 dark:text-white/70 text-lg mb-8 leading-relaxed">
              Register today and get instant access to our AI tutor, beginner courses, and the BLOOMI community, completely free for 30 days.
            </p>

            <ul className="space-y-3.5 mb-10">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-3 text-gray-700 dark:text-white/80 text-sm font-medium">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  {p}
                </li>
              ))}
            </ul>

            <div>
              <div className="flex items-center gap-2 text-gray-500 dark:text-white/50 text-sm mb-4">
                <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                Offer expires in:
              </div>
              <div className="flex items-center gap-3">
                <TimeBox value={time.days}    label="Days" />
                <span className="text-gray-300 dark:text-white/30 text-2xl font-bold mb-5">:</span>
                <TimeBox value={time.hours}   label="Hours" />
                <span className="text-gray-300 dark:text-white/30 text-2xl font-bold mb-5">:</span>
                <TimeBox value={time.minutes} label="Min" />
                <span className="text-gray-300 dark:text-white/30 text-2xl font-bold mb-5">:</span>
                <TimeBox value={time.seconds} label="Sec" />
              </div>
            </div>
          </motion.div>

          {/* Right — Form */}
          <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.15 }}>
            {success ? (
              <div className="p-10 text-center rounded-2xl bg-white/90 dark:bg-white/[0.07] backdrop-blur-2xl border border-black/10 dark:border-white/15 shadow-xl dark:shadow-2xl">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Account Created!</h3>
                <p className="text-gray-600 dark:text-white/60 text-sm">Redirecting to login…</p>
              </div>
            ) : (
              <div className="p-8 relative rounded-2xl bg-white/90 dark:bg-white/[0.07] backdrop-blur-2xl border border-black/10 dark:border-white/15 shadow-xl dark:shadow-2xl">
                <div className="flex items-center gap-3 mb-7">
                  <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center shadow-md">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg leading-none mb-1">Create Your Account</h3>
                    <p className="text-gray-400 dark:text-white/40 text-xs">Free · No credit card required</p>
                  </div>
                </div>

                {error && (
                  <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-300 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                  {[
                    { name: 'full_name',    label: 'Full Name',    type: 'text',  ph: 'Your full name' },
                    { name: 'email',        label: 'Email',        type: 'email', ph: 'you@example.com' },
                    { name: 'phone_number', label: 'Phone Number', type: 'tel',   ph: '+263 78 709 6488' },
                  ].map(({ name, label, type, ph }) => (
                    <div key={name}>
                      <label className="block text-xs font-medium text-gray-700 dark:text-white/70 mb-1.5">{label}</label>
                      <input type={type} name={name} value={form[name]} onChange={handle} required placeholder={ph}
                        className="input-field w-full bg-white dark:bg-white/[0.05] border-gray-300 dark:border-white/15 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:border-violet-600"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-white/70 mb-1.5">Password</label>
                    <div className="relative">
                      <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handle} required placeholder="Min. 8 characters"
                        className="input-field w-full pr-11 bg-white dark:bg-white/[0.05] border-gray-300 dark:border-white/15 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:border-violet-600"
                      />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/40 hover:text-gray-700 dark:hover:text-white transition-colors">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-white/70 mb-1.5">Confirm Password</label>
                    <input type="password" name="password2" value={form.password2} onChange={handle} required placeholder="Re-enter password"
                      className="input-field w-full bg-white dark:bg-white/[0.05] border-gray-300 dark:border-white/15 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:border-violet-600"
                    />
                  </div>

                  <motion.button
                    type="submit" disabled={loading}
                    whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                    className="btn-gradient w-full py-4 flex items-center justify-center gap-2 disabled:opacity-60 mt-2 rounded-xl text-base font-bold"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Get Free Access <ArrowRight className="w-4 h-4" /></>}
                  </motion.button>
                </form>

                <p className="text-center text-gray-500 dark:text-white/40 text-xs mt-4">
                  Already have an account?{' '}
                  <Link to="/login" className="text-violet-600 dark:text-violet-400 hover:text-violet-500 dark:hover:text-violet-300 transition-colors font-medium">Sign in</Link>
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
});

RegistrationSection.displayName = 'RegistrationSection';
export default RegistrationSection;


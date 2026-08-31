import { forwardRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Zap, Users, BookOpen, TrendingUp, Play, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import techFutureBg from '../../assets/Index-High-Tech-Future.webp';
import OrbBackground from '../OrbBackground';

const ROTATING_VARIABLES = [
  'AI Mentorship',
  'Robotics Engineering',
  'Full-Stack Coding',
  'Modern Entrepreneurship',
  'Future Tech Innovation'
];

const STATS = [
  { icon: Users,      target: 1000, suffix: '+', label: 'Students' },
  { icon: BookOpen,   target: 50,   suffix: '+', label: 'Courses' },
  { icon: TrendingUp, target: 95,   suffix: '%', label: 'Success Rate' },
];

const TRUST_ITEMS = ['Zimbabwe 🇿🇼', 'South Africa 🇿🇦', 'Kenya 🇰🇪', 'Nigeria 🇳🇬', 'United Kingdom 🇬🇧'];

const AnimatedCounter = ({ target, suffix }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const steps = 2000 / 20;
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else { setCount(Math.floor(start)); }
    }, 20);
    return () => clearInterval(timer);
  }, [target]);
  return <span className="tabular-nums font-black font-encode">{count.toLocaleString()}{suffix}</span>;
};

const HeroSection = forwardRef((props, ref) => {
  const [variableIndex, setVariableIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setVariableIndex((p) => (p + 1) % ROTATING_VARIABLES.length), 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <section ref={ref} className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#e4effa] dark:bg-[#030306] transition-colors duration-300 font-encode">
      {/* Background photo */}
      <div className="absolute inset-0 bg-cover bg-center transition-opacity duration-500 opacity-80 dark:opacity-20 contrast-[1.05]"
        style={{ backgroundImage: `url('${techFutureBg}')` }} />
      
      {/* Dark mode overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#e4effa]/35 via-white/15 to-[#e4effa]/50 dark:bg-gradient-to-b dark:from-[#030306]/92 dark:via-[#05050a]/88 dark:to-[#070810]/95 transition-colors duration-300 pointer-events-none" />
      
      <OrbBackground />
      <div className="absolute inset-0 grid-bg opacity-20 dark:opacity-35 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#edf4fc] dark:from-[#0f121c] to-transparent pointer-events-none z-10" />

      <div className="container-custom relative z-10 py-32 flex-1 flex items-center">
        <div className="max-w-3xl mx-auto text-center w-full space-y-7">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full mx-auto w-fit bg-white/85 dark:bg-violet-950/60 border border-violet-300/60 dark:border-violet-500/40 shadow-lg shadow-violet-500/10 backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm tracking-wider uppercase">
              AI-Powered Learning Platform
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.08] tracking-tight text-slate-900 dark:text-white"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            Welcome to <span className="text-gradient drop-shadow-sm">BLOOMI</span>
          </motion.h1>

          {/* Dynamic Rotating Variable */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="h-12 sm:h-14 flex items-center justify-center overflow-hidden"
          >
            <span className="text-slate-800 dark:text-slate-200 font-semibold text-base sm:text-xl mr-2.5">
              Mastering
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={variableIndex}
                initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="inline-block px-4 py-1.5 rounded-xl bg-violet-600/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-300/60 dark:border-violet-500/40 font-bold text-base sm:text-xl tracking-tight backdrop-blur-md shadow-sm"
              >
                {ROTATING_VARIABLES[variableIndex]}
              </motion.span>
            </AnimatePresence>
          </motion.div>

          {/* Description */}
          <motion.p
            className="text-base sm:text-lg lg:text-xl text-white dark:text-slate-200 font-medium leading-relaxed max-w-2xl mx-auto text-balance drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
          >
            Experience cutting-edge education with personalized AI tutoring, hands-on robotics, and entrepreneurship training — built for the next generation of innovators.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-3.5 justify-center pt-2"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
          >
            <Link to="/courses">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="btn-gradient text-sm sm:text-base px-8 py-4 rounded-2xl group font-bold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 cursor-pointer w-full sm:w-auto"
              >
                <Zap className="w-4 h-4" />
                Explore Courses
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
            <Link to="/about">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2.5 text-sm sm:text-base px-8 py-4 rounded-2xl font-bold bg-white/80 dark:bg-white/[0.06] backdrop-blur-md border border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-white/90 hover:bg-white dark:hover:bg-white/15 shadow-sm transition-all duration-200 cursor-pointer w-full sm:w-auto"
              >
                <div className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center">
                  <Play className="w-3 h-3 text-violet-600 dark:text-violet-400 ml-0.5" />
                </div>
                Watch Demo
              </motion.button>
            </Link>
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-ghost text-sm sm:text-base px-7 py-4 rounded-2xl font-bold bg-white/70 dark:bg-white/[0.04] backdrop-blur-md border-slate-300/70 dark:border-white/10 text-slate-700 dark:text-white/80 cursor-pointer w-full sm:w-auto"
              >
                Start for Free
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            className="grid grid-cols-3 gap-3.5 max-w-lg mx-auto pt-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
          >
            {STATS.map(({ icon: Icon, target, suffix, label }) => (
              <div
                key={label}
                className="text-center p-4 rounded-2xl glass-panel hover:border-violet-400/50 transition-all duration-300 cursor-default"
              >
                <Icon className="w-4 h-4 text-violet-600 dark:text-violet-400 mx-auto mb-2" />
                <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-none mb-1">
                  <AnimatedCounter target={target} suffix={suffix} />
                </div>
                <div className="text-slate-500 dark:text-slate-400 text-xs font-semibold">{label}</div>
              </div>
            ))}
          </motion.div>

          {/* Trust Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="flex flex-col items-center gap-3 pt-2"
          >
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <Globe className="w-3.5 h-3.5 text-violet-500" />
              <span>Trusted by learners across</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {TRUST_ITEMS.map((item) => (
                <span
                  key={item}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/[0.06] backdrop-blur-sm border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 shadow-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>

        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      >
        <span className="text-slate-500 dark:text-white/30 text-[10px] tracking-widest uppercase font-bold">Scroll</span>
        <div className="w-5 h-8 rounded-full border border-slate-400/60 dark:border-white/20 flex justify-center pt-1.5 backdrop-blur-sm">
          <motion.div
            className="w-1 h-2 rounded-full bg-violet-600 dark:bg-violet-400"
            animate={{ y: [0, 10, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
        </div>
      </motion.div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';
export default HeroSection;

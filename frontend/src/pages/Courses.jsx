import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Award, ArrowRight, ChevronDown, Loader2, AlertCircle, X,
  Clock, BookOpen, Heart, CheckCircle2, Box, Bot, Shield, Users,
  Sparkles, Wrench, Globe, Terminal, Code, Cpu, Rocket, BarChart3
} from 'lucide-react';
import { getCourses, enrollInCourse } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Image assets
import roboticsImg from '../assets/robotics.jpg';
import artificialImg from '../assets/artificial.jpg';
import webImg from '../assets/Web.jpg';
import entrepreneurshipImg from '../assets/entrepreneurship.jpg';
import showcaseImg2 from '../assets/platform-showcase-2.jpeg';
import oneImg from '../assets/one.jpg';

// Instructor portraits
import bravoImg from '../assets/Bravo.jpg';
import courageImg from '../assets/Courage.jpg';
import godswillImg from '../assets/Godswill.jpg';
import tiriImg from '../assets/tiri.jpg';

const COURSES_DATA = [
  {
    id: 1,
    title: 'Robotics & Embedded Systems',
    description: 'Master Arduino programming, sensor integration, motor controllers, and autonomous robotics from scratch.',
    price: '80',
    level: 'Beginner',
    category: 'Robotics',
    duration: '8 Weeks',
    lessons: '24 Labs',
    rating: '4.9',
    instructor: { name: 'Bravo M.', role: 'Robotics Lead', avatar: bravoImg },
    image: roboticsImg,
    tag: 'Robotics',
    tagColor: 'bg-[#00D284] text-white',
    badge: 'Hardware Kit Included',
    levelBorder: 'border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30',
    btnColor: 'bg-[#00D284] hover:bg-[#00be77] text-white shadow-emerald-500/20'
  },
  {
    id: 2,
    title: 'Artificial Intelligence & Neural Networks',
    description: 'Build predictive machine learning models, computer vision systems, and interact with deep learning architectures.',
    price: '95',
    level: 'Advanced',
    category: 'AI & ML',
    duration: '10 Weeks',
    lessons: '30 Labs',
    rating: '4.9',
    instructor: { name: 'Courage T.', role: 'AI Researcher', avatar: courageImg },
    image: artificialImg,
    tag: 'AI & ML',
    tagColor: 'bg-[#8B5CF6] text-white',
    badge: '24/7 AI Mentor',
    levelBorder: 'border-violet-400 text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30',
    btnColor: 'bg-[#8B5CF6] hover:bg-[#7c3aed] text-white shadow-violet-500/20'
  },
  {
    id: 3,
    title: 'Full-Stack Web & Cloud Architecture',
    description: 'Develop modern responsive web applications with React, Node.js, Tailwind CSS, REST APIs, and cloud deployments.',
    price: '80',
    level: 'Intermediate',
    category: 'Web Dev',
    duration: '8 Weeks',
    lessons: '26 Labs',
    rating: '4.8',
    instructor: { name: 'Godswill K.', role: 'Full-Stack Architect', avatar: godswillImg },
    image: webImg,
    tag: 'Web Dev',
    tagColor: 'bg-[#3B82F6] text-white',
    badge: 'Real Production App',
    levelBorder: 'border-blue-400 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30',
    btnColor: 'bg-[#3B82F6] hover:bg-[#2563eb] text-white shadow-blue-500/20'
  },
  {
    id: 4,
    title: 'Technology Entrepreneurship & Venture Scaling',
    description: 'Transform technical ideas into viable commercial startups: business models, MVP validation, pitch decks, and funding.',
    price: '75',
    level: 'Beginner',
    category: 'Business',
    duration: '6 Weeks',
    lessons: '18 Labs',
    rating: '4.9',
    instructor: { name: 'Tirivashe N.', role: 'Incubation Director', avatar: tiriImg },
    image: entrepreneurshipImg,
    tag: 'Business',
    tagColor: 'bg-[#F97316] text-white',
    badge: 'Incubation Support',
    levelBorder: 'border-amber-400 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30',
    btnColor: 'bg-[#F97316] hover:bg-[#ea580c] text-white shadow-orange-500/20'
  },
  {
    id: 5,
    title: 'Rocketry, Avionics & Space Technology',
    description: 'Explore aerodynamics, telemetry tracking, sensor payloads, solid motor fundamentals, and atmospheric physics.',
    price: '90',
    level: 'Intermediate',
    category: 'Aerospace',
    duration: '8 Weeks',
    lessons: '22 Labs',
    rating: '5.0',
    instructor: { name: 'Bravo M.', role: 'Hardware Lead', avatar: bravoImg },
    image: showcaseImg2,
    tag: 'Aerospace',
    tagColor: 'bg-[#EF4444] text-white',
    badge: 'Flight Simulation Kit',
    levelBorder: 'border-rose-400 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30',
    btnColor: 'bg-[#EF4444] hover:bg-[#dc2626] text-white shadow-red-500/20'
  },
  {
    id: 6,
    title: 'Python for Data Science & Automation',
    description: 'From syntax fundamentals to Pandas, automated data pipelines, web scrapers, and numerical algorithms.',
    price: '70',
    level: 'Beginner',
    category: 'Programming',
    duration: '6 Weeks',
    lessons: '20 Labs',
    rating: '4.8',
    instructor: { name: 'Godswill K.', role: 'Senior Developer', avatar: godswillImg },
    image: oneImg,
    tag: 'Programming',
    tagColor: 'bg-[#10B981] text-white',
    badge: 'Certificate Included',
    levelBorder: 'border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30',
    btnColor: 'bg-[#10B981] hover:bg-[#059669] text-white shadow-emerald-500/20'
  }
];

const CATEGORIES = ['All Tracks', 'Robotics', 'AI & ML', 'Web Dev', 'Business', 'Aerospace', 'Programming'];
const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

const EnrollModal = ({ course, onClose, onEnroll, loading }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md font-encode"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 25 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#0d1022] border border-slate-200 dark:border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden relative text-slate-900 dark:text-white"
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#00D284] mb-1 block">
              Enrollment Confirmation
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
              {course.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-50 dark:bg-white/[0.04] rounded-2xl p-5 mb-6 border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">Full Course Tuition</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              ${course.price}.00
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80 dark:border-white/10 text-xs">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00D284]" />
              <span className="text-slate-600 dark:text-slate-300 font-semibold">{course.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-500" />
              <span className="text-slate-600 dark:text-slate-300 font-semibold">Verified Certificate</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-6 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00D284] flex-shrink-0" />
            <span>24/7 AI tutor mentor and code assistant access</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00D284] flex-shrink-0" />
            <span>Physical lab simulation & portfolio capstone review</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3.5 rounded-xl border border-slate-200 dark:border-white/12 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-bold transition-all"
          >
            Cancel
          </button>
          <motion.button
            onClick={onEnroll}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 py-3.5 rounded-xl ${course.btnColor} text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg`}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Confirm & Enroll <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Courses = () => {
  const [courses, setCourses] = useState(COURSES_DATA);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Tracks');
  const [selectedLevel, setSelectedLevel] = useState('All Levels');
  const [sortBy, setSortBy] = useState('default');
  const [priceFilter, setPriceFilter] = useState('all');
  const [favorites, setFavorites] = useState({});
  const [enrollTarget, setEnrollTarget] = useState(null);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const data = await getCourses();
        if (Array.isArray(data) && data.length > 0) {
          const merged = COURSES_DATA.map((c, idx) => {
            const apiItem = data[idx] || {};
            return {
              ...c,
              ...apiItem,
              price: apiItem.price ? parseFloat(apiItem.price).toFixed(0) : c.price,
              image: c.image
            };
          });
          setCourses(merged);
        }
      } catch (err) {
        // use fallback
      }
    })();
  }, []);

  const toggleFavorite = (id, e) => {
    e.stopPropagation();
    setFavorites(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEnrollClick = (course) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setEnrollTarget(course);
    setEnrollMsg('');
  };

  const handleEnroll = async () => {
    if (!enrollTarget) return;
    setEnrollLoading(true);
    const result = await enrollInCourse(enrollTarget.id);
    setEnrollLoading(false);
    if (result.ok) {
      setEnrollMsg('success');
      setTimeout(() => {
        setEnrollTarget(null);
        setEnrollMsg('');
      }, 1800);
    } else {
      setEnrollMsg(result.data?.detail || result.data?.non_field_errors?.[0] || 'Already enrolled or enrollment failed.');
    }
  };

  const filtered = courses
    .filter((c) => {
      const matchCat =
        selectedCategory === 'All Tracks' ||
        c.category.toLowerCase() === selectedCategory.toLowerCase() ||
        (selectedCategory === 'AI & ML' && c.category.includes('AI'));

      const matchLvl =
        selectedLevel === 'All Levels' ||
        c.level.toLowerCase() === selectedLevel.toLowerCase();

      const matchPrice =
        priceFilter === 'all' ||
        (priceFilter === 'under80' && parseFloat(c.price) < 80) ||
        (priceFilter === '80plus' && parseFloat(c.price) >= 80);

      return matchCat && matchLvl && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return parseFloat(a.price) - parseFloat(b.price);
      if (sortBy === 'price-high') return parseFloat(b.price) - parseFloat(a.price);
      if (sortBy === 'rating') return parseFloat(b.rating) - parseFloat(a.rating);
      return 0;
    });

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#030712] text-slate-900 dark:text-slate-100 font-encode overflow-hidden transition-colors duration-300">
      
      {/* ══════════════════════════════════════════
          HERO SECTION (Light / Dark Adaptive Layout)
      ══════════════════════════════════════════ */}
      <section className="relative pt-32 pb-16 lg:pb-24 bg-gradient-to-b from-slate-100 via-white to-[#f8fafc] dark:from-[#020617] dark:via-[#040d21] dark:to-[#030712] overflow-hidden border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300">
        
        {/* Subtle Ambient Glowing Grids */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.12),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/10 dark:bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none" />
        
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Column (Heading + Badges) */}
            <div className="lg:col-span-7 xl:col-span-7">
              
              {/* Green Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-[#052e16]/80 border border-emerald-300 dark:border-[#00D284]/40 text-emerald-700 dark:text-[#00D284] text-xs font-bold mb-6 backdrop-blur-md shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#00D284] animate-pulse" />
                <span>Explore Curriculum · 6 Active Tracks</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[4.2rem] font-black tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-5">
                Master the Skills of<br />
                <span className="text-emerald-600 dark:text-[#00E599] font-black">Tomorrow</span>
              </h1>

              {/* Subtitle */}
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base lg:text-lg max-w-xl leading-relaxed mb-8 font-normal">
                Industry-standard courses in robotics engineering, AI systems, full-stack programming, and tech entrepreneurship with hands-on deliverables.
              </p>

              {/* 4 Feature Badges Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
                {[
                  { icon: Box, title: 'Physical Kits', sub: 'Included' },
                  { icon: Bot, title: '24/7 AI Tutor', sub: 'Assistants' },
                  { icon: Shield, title: 'Accredited', sub: 'Certificates' },
                  { icon: Users, title: '1,000+', sub: 'Global Community' }
                ].map(({ icon: Icon, title, sub }) => (
                  <div
                    key={title}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/90 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.08] backdrop-blur-md shadow-sm hover:border-[#00D284]/50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-[#00D284]/15 border border-emerald-300 dark:border-[#00D284]/30 flex items-center justify-center text-emerald-600 dark:text-[#00D284] flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-[11px] leading-tight">
                      <div className="font-bold text-slate-900 dark:text-white">{title}</div>
                      <div className="text-slate-500 dark:text-slate-400">{sub}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            {/* Right Column (Holographic Tech Cap + Floating Widgets Illustration) */}
            <div className="lg:col-span-5 xl:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-[480px] aspect-[4/3] flex items-center justify-center">
                
                {/* Glowing Base Platform */}
                <div className="absolute bottom-4 w-72 h-20 bg-gradient-to-r from-[#00E599]/20 via-cyan-500/30 to-blue-600/20 dark:from-[#00E599]/30 dark:via-cyan-500/40 dark:to-blue-600/30 rounded-[100%] blur-xl" />
                <div className="absolute bottom-8 w-64 h-12 rounded-[100%] border border-cyan-500/40 bg-white/40 dark:bg-cyan-950/40 shadow-[0_0_30px_rgba(6,182,212,0.3)] flex items-center justify-center">
                  <div className="w-48 h-8 rounded-[100%] border border-[#00E599]/60" />
                </div>

                {/* Central Holographic Graduation Cap SVG */}
                <motion.div
                  animate={{ y: [-6, 6, -6] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-b from-cyan-500/15 to-emerald-500/10 dark:from-cyan-500/20 dark:to-transparent border border-cyan-400/50 p-5 flex items-center justify-center shadow-[0_0_50px_rgba(0,229,153,0.2)] backdrop-blur-md">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-24 h-24 text-cyan-600 dark:text-cyan-300 drop-shadow-[0_0_15px_#00E599]">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                      <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                    </svg>
                  </div>
                </motion.div>

                {/* Floating Widget 1: Live Code IDE (Top-Left) */}
                <motion.div
                  animate={{ y: [4, -4, 4] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-2 left-2 sm:left-0 p-3 rounded-2xl bg-white/95 dark:bg-[#090d1f]/90 border border-slate-200 dark:border-cyan-500/30 shadow-xl backdrop-blur-md text-[10px] w-36 font-mono text-cyan-700 dark:text-cyan-300 hidden sm:block"
                >
                  <div className="flex items-center gap-1 mb-1.5 pb-1 border-b border-slate-200 dark:border-white/10">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[8px] text-slate-500 dark:text-slate-400 ml-1">robotics.ino</span>
                  </div>
                  <div>analogWrite(PWM, 180);</div>
                  <div className="text-emerald-600 dark:text-emerald-400">neural_net.fit();</div>
                </motion.div>

                {/* Floating Widget 2: Analytics Performance (Bottom-Left) */}
                <motion.div
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute bottom-8 left-2 sm:left-4 p-3 rounded-2xl bg-white/95 dark:bg-[#090d1f]/90 border border-slate-200 dark:border-[#00D284]/30 shadow-xl backdrop-blur-md w-36 hidden sm:block"
                >
                  <div className="text-[10px] font-bold text-slate-900 dark:text-white flex items-center justify-between mb-1">
                    <span>Performance</span>
                    <span className="text-emerald-600 dark:text-[#00D284]">+98%</span>
                  </div>
                  <div className="flex items-end gap-1 h-7">
                    {[40, 65, 50, 85, 70, 95].map((h, idx) => (
                      <div key={idx} style={{ height: `${h}%` }} className="flex-1 bg-gradient-to-t from-[#00D284] to-cyan-500 rounded-t-sm" />
                    ))}
                  </div>
                </motion.div>

                {/* Floating Widget 3: Robotic Hardware Track (Top-Right) */}
                <motion.div
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-4 right-2 sm:right-0 p-3 rounded-2xl bg-white/95 dark:bg-[#090d1f]/90 border border-slate-200 dark:border-violet-500/30 shadow-xl backdrop-blur-md w-36 text-right hidden sm:block"
                >
                  <div className="flex items-center gap-1.5 justify-end text-[10px] font-bold text-violet-600 dark:text-violet-300 mb-1">
                    <span>Hardware Lab</span>
                    <Cpu className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-[9px] text-slate-500 dark:text-slate-400">Sensors Calibrated</div>
                  <div className="text-[10px] font-black text-emerald-600 dark:text-[#00E599]">Active · 120 FPS</div>
                </motion.div>

                {/* Floating Widget 4: Space Trajectory (Bottom-Right) */}
                <motion.div
                  animate={{ y: [5, -5, 5] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute bottom-8 right-2 sm:right-4 p-2.5 rounded-2xl bg-white/95 dark:bg-[#090d1f]/90 border border-slate-200 dark:border-rose-500/30 shadow-xl backdrop-blur-md flex items-center gap-2 hidden sm:flex"
                >
                  <div className="w-7 h-7 rounded-xl bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
                    <Rocket className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-[10px] leading-tight">
                    <div className="font-bold text-slate-900 dark:text-white">Avionics</div>
                    <div className="text-slate-500 dark:text-slate-400 text-[9px]">Mach 2.4 Orbit</div>
                  </div>
                </motion.div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FILTER BAR (Matching Image Layout)
      ══════════════════════════════════════════ */}
      <section className="sticky top-16 z-30 bg-white/95 dark:bg-[#070b18]/95 backdrop-blur-2xl border-y border-slate-200/90 dark:border-white/10 py-3.5 shadow-sm transition-colors duration-300">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
            
            {/* Left: Category Track Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-[#00D284] text-white shadow-md shadow-emerald-500/20'
                        : 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Middle: Difficulty Level Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
              {LEVELS.map((lvl) => {
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-[#00D284] text-white shadow-md shadow-emerald-500/20'
                        : 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            {/* Right: Dropdowns */}
            <div className="flex items-center gap-2.5 ml-auto">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 pr-8 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="default">Sort: Default</option>
                  <option value="rating">Top Rated ⭐</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  className="appearance-none bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 pr-8 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="all">Price: All</option>
                  <option value="under80">Under $80</option>
                  <option value="80plus">$80 and above</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SUBHEADER STATUS ROW
      ══════════════════════════════════════════ */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/80 dark:border-white/[0.06] pb-4">
          <div>
            Showing <strong className="text-slate-900 dark:text-white font-extrabold">{filtered.length} courses</strong>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00E599]" />
              <span>Interactive previews</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>Hands-on labs</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>Real-world projects</span>
            </span>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          COURSES CARDS (3 ON TOP, 3 BELOW OTHERS)
      ══════════════════════════════════════════ */}
      <section className="py-8 pb-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {filtered.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-3xl p-8 max-w-md mx-auto shadow-sm">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No courses found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Try clearing filters to see all available tracks.</p>
              <button
                onClick={() => { setSelectedCategory('All Tracks'); setSelectedLevel('All Levels'); setPriceFilter('all'); }}
                className="px-5 py-2 rounded-xl bg-[#00D284] text-white text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            /* 3 Cards on Top, 3 Below (Grid 3 cols on lg screens) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((course) => {
                const isFav = !!favorites[course.id];

                return (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    whileHover={{ y: -6 }}
                    className="group rounded-3xl bg-white dark:bg-[#090d1f] border border-slate-200/90 dark:border-white/10 overflow-hidden shadow-md hover:shadow-2xl dark:shadow-none dark:hover:shadow-[0_0_35px_rgba(0,0,0,0.5)] transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Course Image Header with Overlay Badges */}
                      <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                        <img
                          src={course.image}
                          alt={course.title}
                          className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-500 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />

                        {/* Top-Right Heart Bookmark */}
                        <button
                          onClick={(e) => toggleFavorite(course.id, e)}
                          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:scale-110 transition-transform"
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
                        </button>

                        {/* Bottom-Left Pill Badges */}
                        <div className="absolute bottom-3.5 left-3.5 flex items-center gap-2 max-w-[90%]">
                          <span className={`px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider ${course.tagColor} shadow-sm`}>
                            {course.tag}
                          </span>
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-black/70 backdrop-blur-md text-white border border-white/20 truncate">
                            {course.badge}
                          </span>
                        </div>
                      </div>

                      {/* Card Content Body */}
                      <div className="p-6">
                        
                        {/* Difficulty Level Badge */}
                        <div className="mb-3">
                          <span className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold border ${course.levelBorder}`}>
                            {course.level}
                          </span>
                        </div>

                        {/* Meta: Duration, Labs, Rating */}
                        <div className="flex items-center gap-3 text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {course.duration}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                            {course.lessons}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {course.rating}
                          </span>
                        </div>

                        {/* Course Title */}
                        <h3 className="font-extrabold text-slate-900 dark:text-white text-lg sm:text-xl leading-snug mb-2.5 group-hover:text-[#00D284] transition-colors">
                          {course.title}
                        </h3>

                        {/* Course Description */}
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 mb-4 font-normal">
                          {course.description}
                        </p>

                      </div>
                    </div>

                    {/* Footer Section: Instructor + Price + Button */}
                    <div className="p-6 pt-0">
                      
                      {/* Instructor & Price Row */}
                      <div className="flex items-center justify-between pb-4 mb-4 border-t border-slate-100 dark:border-white/10 pt-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={course.instructor.avatar}
                            alt={course.instructor.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-white/20"
                          />
                          <div className="text-xs leading-tight">
                            <div className="font-bold text-slate-900 dark:text-white">{course.instructor.name}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{course.instructor.role}</div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xl font-black text-slate-900 dark:text-white leading-none">
                            ${course.price}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">full course</div>
                        </div>
                      </div>

                      {/* Matching Full-Width Enroll Button */}
                      <button
                        onClick={() => handleEnrollClick(course)}
                        className={`w-full py-3 rounded-xl ${course.btnColor} text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-98`}
                      >
                        <span>Enroll</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                    </div>

                  </motion.div>
                );
              })}
            </div>
          )}

        </div>
      </section>

      {/* Enroll Modal */}
      <AnimatePresence>
        {enrollTarget && (
          <EnrollModal
            course={enrollTarget}
            onClose={() => setEnrollTarget(null)}
            onEnroll={handleEnroll}
            loading={enrollLoading}
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {enrollMsg && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3.5 rounded-2xl text-sm font-bold shadow-2xl z-50 flex items-center gap-2 ${
              enrollMsg === 'success'
                ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                : 'bg-rose-600 text-white shadow-rose-600/30'
            }`}
          >
            {enrollMsg === 'success' ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Successfully enrolled in course!</span>
              </>
            ) : (
              <span>{enrollMsg}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Courses;

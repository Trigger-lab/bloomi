import { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ArrowRight, BookOpen, X, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { enrollInCourse } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import HexGrid from './HexGrid';
import ParticleFieldCanvas from '../ParticleFieldCanvas';
import courseBg from '../../assets/images.jpg';

const LEVEL = {
  beginner:     { label: 'Beginner',     cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  intermediate: { label: 'Intermediate', cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' },
  advanced:     { label: 'Advanced',     cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20' },
};

const CourseModal = ({ course, onClose, onEnroll, loading, msg }) => {
  const img = course._img || course.image || course.img;
  const lvl = LEVEL[course.level?.toLowerCase()] || LEVEL.beginner;
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#12131e] border border-black/10 dark:border-white/15 rounded-2xl overflow-hidden shadow-2xl transition-colors"
      >
        <div className="relative h-44 bg-gray-100 dark:bg-white/5 overflow-hidden">
          {img && <img src={img} alt={course.title} className="w-full h-full object-cover" />}
          <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-white/80 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
          <div className={`absolute bottom-3 left-4 text-xs font-medium px-2.5 py-1 rounded-full border ${lvl.cls}`}>{lvl.label}</div>
        </div>

        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{course.title}</h3>
          <p className="text-gray-600 dark:text-white/60 text-sm mb-5">{course.desc || course.description}</p>

          <div className="flex items-center justify-between mb-5">
            <div className="text-3xl font-bold text-gray-900 dark:text-white">${parseFloat(course.price || 80).toFixed(0)}</div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-white/40">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-amber-500 dark:text-amber-400 font-medium">4.8</span>
              <span>rating</span>
            </div>
          </div>

          {msg && msg !== 'ok' && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs">{msg}</div>
          )}

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-gray-700 dark:text-white/60 hover:text-gray-900 dark:hover:text-white text-sm transition-all">
              Cancel
            </button>
            <motion.button onClick={onEnroll} disabled={loading || msg === 'ok'}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : msg === 'ok' ? '✓ Enrolled!' : <>Enroll <ArrowRight className="w-3.5 h-3.5" /></>}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const CoursesSection = forwardRef((props, ref) => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const openModal = (course) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setSelectedCourse(course);
    setEnrollMsg('');
  };

  const handleEnroll = async () => {
    if (!selectedCourse) return;
    setEnrollLoading(true);
    const result = await enrollInCourse(selectedCourse.id);
    setEnrollLoading(false);
    if (result.ok) {
      setEnrollMsg('ok');
      setTimeout(() => setSelectedCourse(null), 1500);
    } else {
      setEnrollMsg(result.data?.detail || result.data?.non_field_errors?.[0] || 'Enrollment failed.');
    }
  };

  return (
    <section ref={ref} className="relative py-28 bg-[#f0f5fc] dark:bg-[#090b14] transition-colors duration-300 overflow-hidden">
      {/* Immersive background image — zoomed out, crisp and clear */}
      <div
        className="absolute inset-0 bg-cover sm:bg-[length:100%_auto] bg-center bg-no-repeat opacity-85 dark:opacity-55 contrast-[1.05] transition-opacity duration-500 pointer-events-none"
        style={{ backgroundImage: `url('${courseBg}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#edf4fc]/30 via-white/15 to-[#edf4fc]/35 dark:from-[#0f121c]/70 dark:via-[#090b14]/65 dark:to-[#070814]/75 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-sky-400/10 dark:bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Interactive Neural Particle Field Background */}
      <ParticleFieldCanvas />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <div>
            <div className="section-label mb-4 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" />
              Featured Courses
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
              Learn what the{' '}
              <span className="text-gradient">future demands</span>
            </h2>
            <p className="text-slate-600 dark:text-white/60 text-xs mt-2 flex items-center gap-2 font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
              Interactive Particle Field · Move mouse to interact · Click to burst
            </p>
          </div>
          <Link to="/courses">
            <button className="flex-shrink-0 px-6 py-2.5 rounded-xl border border-slate-300 dark:border-white/20 bg-white/90 dark:bg-white/10 text-slate-900 dark:text-white font-bold hover:bg-white dark:hover:bg-white/20 text-sm flex items-center gap-2 transition-all backdrop-blur-md shadow-sm">
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>
      </div>

      {/* ── Hexagonal grid — full-width ── */}
      <HexGrid onEnrollCourse={openModal} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center mt-12"
        >
          <Link to="/courses" className="inline-block">
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="px-9 py-4 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-base tracking-wide shadow-xl shadow-violet-600/30 border border-violet-400/40 flex items-center gap-3 mx-auto transition-all backdrop-blur-md cursor-pointer"
            >
              Explore All Courses <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedCourse && (
          <CourseModal
            course={selectedCourse}
            onClose={() => setSelectedCourse(null)}
            onEnroll={handleEnroll}
            loading={enrollLoading}
            msg={enrollMsg}
          />
        )}
      </AnimatePresence>
    </section>
  );
});

CoursesSection.displayName = 'CoursesSection';
export default CoursesSection;

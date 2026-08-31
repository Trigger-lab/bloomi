import { motion } from 'framer-motion';
import { ArrowRight, Cpu, Sparkles, CheckCircle2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import showcaseImg from '../../assets/platform-showcase.jpeg';

const PlatformOverviewSection = () => {
  return (
    <section className="relative py-24 bg-[#f8fafc] dark:bg-[#070814] transition-colors duration-300 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/2 -left-24 w-[450px] h-[450px] bg-violet-500/10 dark:bg-violet-600/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-[450px] h-[450px] bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 grid-bg opacity-15 dark:opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* ── Left Column: Platform Description ── */}
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="section-label w-fit flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Learning Ecosystem</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Bridging the gap between <span className="text-gradient">ideas and reality</span>
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              BLOOMI is designed to empower modern creators, developers, and tech pioneers. We bring together
              interactive AI learning, robotics prototyping, and full-stack software development into a unified,
              hands-on educational journey.
            </p>

            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
              Whether you are programming autonomous microcontrollers, exploring neural network architectures, or building
              scalable cloud platforms, BLOOMI provides the tools, guided mentorship, and real projects to turn ambition into mastery.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link to="/courses">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-gradient px-7 py-3.5 rounded-xl font-bold flex items-center gap-2 text-sm sm:text-base shadow-lg shadow-violet-600/25 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  Explore All Programs
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <Link to="/ai-tutor">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-ghost px-6 py-3.5 rounded-xl font-bold text-sm sm:text-base bg-white dark:bg-white/[0.05] border-slate-300 dark:border-white/12 text-slate-700 dark:text-white/90 cursor-pointer"
                >
                  Try AI Tutor Free
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* ── Right Column: Interactive Showcase Image ── */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            {/* Multi-layer glowing container */}
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              
              {/* Outer decorative gradient frame */}
              <div className="absolute -inset-2 bg-gradient-to-tr from-violet-600/30 via-cyan-500/20 to-purple-600/30 rounded-3xl blur-xl opacity-75 dark:opacity-60 group-hover:opacity-100 transition-opacity" />

              {/* Main image card */}
              <div className="relative rounded-2xl lg:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-white dark:bg-[#0c0d1e] shadow-2xl shadow-violet-950/20">
                <img
                  src={showcaseImg}
                  alt="BLOOMI Platform in Action"
                  className="w-full h-auto object-cover object-center transform hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Subtle dark gradient overlay on bottom of image */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

                {/* Caption overlay */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white pointer-events-none">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs sm:text-sm font-bold drop-shadow-md">Interactive Project Labs</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20">
                    Live Demonstrations
                  </span>
                </div>
              </div>

              {/* Floating Stat Badge 1: Top Left */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -10 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="absolute -top-5 -left-4 sm:-left-6 glass-panel rounded-2xl p-3 sm:p-4 flex items-center gap-3 shadow-xl border border-violet-300/40 dark:border-white/15"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-md">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">100% Practical</div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Project-Based Learning</div>
                </div>
              </motion.div>

              {/* Floating Stat Badge 2: Bottom Right */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.45 }}
                className="absolute -bottom-5 -right-4 sm:-right-6 glass-panel rounded-2xl p-3 sm:p-4 flex items-center gap-3 shadow-xl border border-emerald-300/40 dark:border-white/15"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">Verified Skills</div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Global Recognition</div>
                </div>
              </motion.div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default PlatformOverviewSection;

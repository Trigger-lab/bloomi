import { motion } from 'framer-motion';
import { ArrowRight, Wrench, Sparkles, Rocket, Users2, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import showcaseImg2 from '../../assets/platform-showcase-2.jpeg';

const PlatformHandsOnSection = () => {
  return (
    <section className="relative py-24 bg-white dark:bg-[#05060e] transition-colors duration-300 overflow-hidden">
      {/* Ambient lighting glows */}
      <div className="absolute top-1/3 -right-20 w-[450px] h-[450px] bg-cyan-500/10 dark:bg-cyan-600/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-violet-500/10 dark:bg-violet-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 grid-bg opacity-15 dark:opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* ── Left Column: Showcase Image ── */}
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="lg:col-span-6 relative order-2 lg:order-1"
          >
            {/* Multi-layer glowing container */}
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              
              {/* Outer decorative gradient frame */}
              <div className="absolute -inset-2 bg-gradient-to-tr from-cyan-500/30 via-violet-600/20 to-blue-600/30 rounded-3xl blur-xl opacity-75 dark:opacity-60 group-hover:opacity-100 transition-opacity" />

              {/* Main image card */}
              <div className="relative rounded-2xl lg:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 bg-white dark:bg-[#0c0d1e] shadow-2xl shadow-cyan-950/20">
                <img
                  src={showcaseImg2}
                  alt="BLOOMI Hands-On Innovation and Labs"
                  className="w-full h-auto object-cover object-center transform hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Subtle dark gradient overlay on bottom of image */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

                {/* Caption overlay */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white pointer-events-none">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-xs sm:text-sm font-bold drop-shadow-md">Hands-On Prototyping</span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20">
                    Real-World Experience
                  </span>
                </div>
              </div>

              {/* Floating Stat Badge 1: Top Right */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -10 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="absolute -top-5 -right-4 sm:-right-6 glass-panel rounded-2xl p-3 sm:p-4 flex items-center gap-3 shadow-xl border border-cyan-300/40 dark:border-white/15"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-600 flex items-center justify-center text-white shadow-md">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">Applied Engineering</div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Hardware & Software Integration</div>
                </div>
              </motion.div>

              {/* Floating Stat Badge 2: Bottom Left */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.45 }}
                className="absolute -bottom-5 -left-4 sm:-left-6 glass-panel rounded-2xl p-3 sm:p-4 flex items-center gap-3 shadow-xl border border-violet-300/40 dark:border-white/15"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-md">
                  <Users2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">Expert Mentorship</div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Collaborative Peer Community</div>
                </div>
              </motion.div>

            </div>
          </motion.div>

          {/* ── Right Column: Explanatory Text ── */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
            className="lg:col-span-6 space-y-6 order-1 lg:order-2"
          >
            <div className="section-label w-fit flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Experiential Learning in Action</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Learn by doing, <span className="text-gradient">build what matters</span>
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              At BLOOMI, we replace passive lectures with immersive prototyping. Every learner gains access to
              practical project kits, real-world case studies, and tailored mentorship designed to build confidence
              from your very first line of code or circuit connection.
            </p>

            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
              From building autonomous robotic rovers to architecting intelligent web applications, you develop a
              high-impact portfolio that proves your capabilities to industry leaders and investors worldwide.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-gradient px-7 py-3.5 rounded-xl font-bold flex items-center gap-2 text-sm sm:text-base shadow-lg shadow-cyan-600/25 cursor-pointer"
                >
                  <Rocket className="w-4 h-4" />
                  Get Started Today
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <Link to="/courses">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-ghost px-6 py-3.5 rounded-xl font-bold text-sm sm:text-base bg-white dark:bg-white/[0.05] border-slate-300 dark:border-white/12 text-slate-700 dark:text-white/90 cursor-pointer flex items-center gap-2"
                >
                  <Layers className="w-4 h-4" />
                  View Curriculum
                </motion.button>
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default PlatformHandsOnSection;

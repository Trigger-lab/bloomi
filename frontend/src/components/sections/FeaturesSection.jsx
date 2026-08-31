import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Bot, Laptop, Cpu, Users, Award, Sparkles, ArrowUpRight } from 'lucide-react';
import TentaclesCanvas from '../TentaclesCanvas';

// Image assets
import qualityEducationImg from '../../assets/quality-education.jpg';
import aiImg from '../../assets/ai-tutor-feature.jpg';
import webImg from '../../assets/online-courses-feature.jpg';
import showcaseImg from '../../assets/platform-showcase.jpeg';
import communityImg from '../../assets/community-feature.jpg';
import techImg from '../../assets/certification-feature.jpg';

const BentoCard = ({
  title,
  desc,
  stat,
  statLabel,
  icon: Icon,
  image,
  badgeColor,
  iconBg,
  className = '',
  imageClassName = 'h-48',
  aspectRatio = 'aspect-[16/9]'
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className={`group relative overflow-hidden rounded-3xl bg-white/85 dark:bg-[#0c0f1d]/85 border border-slate-200/80 dark:border-white/12 backdrop-blur-xl shadow-lg dark:shadow-2xl hover:border-violet-400/50 dark:hover:border-cyan-400/50 transition-all duration-300 flex flex-col justify-between ${className}`}
    >
      {/* Visual Image Header - 100% Clear with No Gradient Overlay */}
      <div className={`relative w-full overflow-hidden ${aspectRatio}`}>
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover object-center transform group-hover:scale-106 transition-transform duration-700 ease-out contrast-[1.02] brightness-[1.02]"
        />
        
        {/* Floating Stat Pill on top-right of image */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-black/80 backdrop-blur-md border border-black/8 dark:border-white/20 shadow-lg">
          <span className={`text-sm font-extrabold ${badgeColor}`}>{stat}</span>
          <span className="text-[11px] font-semibold text-slate-600 dark:text-white/70">{statLabel}</span>
        </div>

        {/* Floating Category Icon on top-left */}
        <div className={`absolute top-3.5 left-3.5 w-10 h-10 rounded-2xl ${iconBg} backdrop-blur-md flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Card Body Content */}
      <div className="p-6 pt-2 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-cyan-300 transition-colors">
              {title}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-white/30 group-hover:text-violet-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {desc}
          </p>
        </div>

        {/* Ambient bottom glow line */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/8 flex items-center justify-between text-xs text-slate-400 dark:text-white/40 font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Active Module
          </span>
          <span>Verified Platform Feature</span>
        </div>
      </div>
    </motion.div>
  );
};

const FeaturesSection = forwardRef((props, ref) => (
  <section ref={ref} className="relative py-28 bg-[#edf4fc] dark:bg-[#070913] transition-colors duration-300 overflow-hidden">
    {/* Interactive Animated Tentacles Canvas Background */}
    <TentaclesCanvas />

    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pointer-events-auto">
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center mb-16"
      >
        <div className="section-label mb-5 mx-auto w-fit flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          Why BLOOMI
        </div>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight leading-tight">
          Everything you need to <span className="text-gradient">succeed</span>
        </h2>
        <p className="text-slate-600 dark:text-white/70 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
          Combining world-class content, AI mentorship, and hands-on experience for transformative learning.
        </p>
      </motion.div>

      {/* ── Unique Bento Grid Layout ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        
        {/* 1. Quality Education (Standard Bento) */}
        <BentoCard
          title="Quality Education"
          desc="Expert-led courses with rigorous curriculum, physical lab exercises, and industry-standard projects."
          stat="50+"
          statLabel="Courses"
          icon={GraduationCap}
          image={qualityEducationImg}
          badgeColor="text-violet-600 dark:text-violet-400"
          iconBg="bg-violet-600"
          aspectRatio="aspect-[16/10]"
        />

        {/* 2. AI Tutoring (Hero Bento with wider visual focus) */}
        <BentoCard
          title="AI Tutoring"
          desc="Personalised AI tutor available 24/7 to solve coding blockers, explain complex theorems, and guide your journey."
          stat="24/7"
          statLabel="Available"
          icon={Bot}
          image={aiImg}
          badgeColor="text-cyan-600 dark:text-cyan-400"
          iconBg="bg-cyan-600"
          aspectRatio="aspect-[16/10]"
        />

        {/* 3. Online Courses (Standard Bento) */}
        <BentoCard
          title="Online Courses"
          desc="Learn from anywhere with our fully remote, high-performance interactive web and simulation platform."
          stat="100%"
          statLabel="Remote"
          icon={Laptop}
          image={webImg}
          badgeColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-600"
          aspectRatio="aspect-[16/10]"
        />

        {/* 4. Smart Learning (Interactive Prototyping Showcase) */}
        <BentoCard
          title="Smart Learning"
          desc="Adaptive algorithms that adjust difficulty, suggest optimized exercises, and accelerate retention based on progress."
          stat="3x"
          statLabel="Faster"
          icon={Cpu}
          image={showcaseImg}
          badgeColor="text-amber-600 dark:text-amber-400"
          iconBg="bg-amber-600"
          aspectRatio="aspect-[16/10]"
        />

        {/* 5. Community (Collaborative Hub) */}
        <BentoCard
          title="Community"
          desc="Join a vibrant global community of learners, startup founders, hackathon teams, and elite tech mentors."
          stat="1K+"
          statLabel="Members"
          icon={Users}
          image={communityImg}
          badgeColor="text-rose-600 dark:text-rose-400"
          iconBg="bg-rose-600"
          aspectRatio="aspect-[16/10]"
        />

        {/* 6. Certification (Accredited Credentials) */}
        <BentoCard
          title="Certification"
          desc="Industry-recognised certificates to boost your career prospects, portfolio authority, and employment readiness."
          stat="95%"
          statLabel="Success"
          icon={Award}
          image={techImg}
          badgeColor="text-purple-600 dark:text-purple-400"
          iconBg="bg-purple-600"
          aspectRatio="aspect-[16/10]"
        />

      </div>

    </div>
  </section>
));

FeaturesSection.displayName = 'FeaturesSection';
export default FeaturesSection;

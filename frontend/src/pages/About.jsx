import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Play, Users, Award, Target, Lightbulb, Rocket, Globe, Star,
  ArrowRight, Brain, Cpu, Zap, ChevronRight, CheckCircle2,
  Sparkles, Compass, ShieldCheck, HeartHandshake, BookOpen,
  Wind, Mountain, Flag
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Image assets
import modernWhiteTechBg from '../assets/modern-white-tech-bg.jpg';
import qualityEduImg from '../assets/quality-education.jpg';
import showcaseImg from '../assets/platform-showcase.jpeg';
import showcaseImg2 from '../assets/platform-showcase-2.jpeg';
import aiImg from '../assets/ai-tutor-feature.jpg';
import entrepreneurshipImg from '../assets/entrepreneurship.jpg';
import communityImg from '../assets/community-feature.jpg';
import onlineCoursesImg from '../assets/online-courses-feature.jpg';
import certificationImg from '../assets/certification-feature.jpg';

// Instructor/Team assets
import bravoImg from '../assets/Bravo.jpg';
import courageImg from '../assets/Courage.jpg';
import godswillImg from '../assets/Godswill.jpg';
import tiriImg from '../assets/tiri.jpg';

const About = () => {
  const timelineRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (timelineRef.current) {
      gsap.utils.toArray('.timeline-item').forEach((item, index) => {
        gsap.fromTo(
          item,
          { opacity: 0, x: index % 2 === 0 ? -40 : 40 },
          {
            opacity: 1,
            x: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 82%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });
    }

    gsap.utils.toArray('.stat-number').forEach((stat) => {
      const endValue = parseInt(stat.textContent, 10);
      gsap.fromTo(
        stat,
        { textContent: 0 },
        {
          textContent: endValue,
          duration: 2,
          ease: 'power2.out',
          snap: { textContent: 1 },
          scrollTrigger: {
            trigger: stat,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });
  }, []);

  const stats = [
    { number: 1000, label: 'Active Students', icon: Users, suffix: '+', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-100 dark:bg-violet-500/20' },
    { number: 50,   label: 'Specialized Courses', icon: BookOpen, suffix: '+', color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-100 dark:bg-cyan-500/20' },
    { number: 95,   label: 'Graduate Success Rate', icon: Target, suffix: '%', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-500/20' },
    { number: 24,   label: 'Industry Mentors', icon: Award, suffix: '+', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20' },
  ];

  const corePillars = [
    {
      icon: Brain,
      title: 'Adaptive AI Tutoring',
      desc: 'Real-time code debugging, theorem breakdowns, and 24/7 intelligent tutoring tailored to each student’s pace.',
      image: aiImg,
      badge: '24/7 Intelligence',
      badgeColor: 'bg-cyan-500 text-white',
      border: 'border-t-cyan-500'
    },
    {
      icon: Cpu,
      title: 'Hands-On Robotics & IoT',
      desc: 'Physical Arduino kits, sensor arrays, and microcontroller projects bridging computer science with tangible engineering.',
      image: showcaseImg2,
      badge: 'Hardware Prototyping',
      badgeColor: 'bg-violet-600 text-white',
      border: 'border-t-violet-500'
    },
    {
      icon: Rocket,
      title: 'Startup Incubation & Business',
      desc: 'Equipping tech creators with market validation, agile product management, and venture pitching essentials.',
      image: entrepreneurshipImg,
      badge: 'Commercial Readiness',
      badgeColor: 'bg-emerald-600 text-white',
      border: 'border-t-emerald-500'
    }
  ];

const WindBlownFlag = ({ color, label, icon: Icon, isSummit = false }) => {
  return (
    <div className="relative flex items-end select-none">
      {/* Metallic Flagpole */}
      <div className="w-1.5 h-20 sm:h-24 bg-gradient-to-b from-amber-200 via-slate-300 to-slate-600 dark:from-amber-300 dark:via-slate-400 dark:to-slate-700 rounded-t-sm shadow-md relative flex flex-col items-center flex-shrink-0 z-10">
        {/* Shiny Finial Ball on Top */}
        <div className={`w-3.5 h-3.5 rounded-full ${isSummit ? 'bg-amber-400 shadow-lg shadow-amber-400/80 animate-pulse' : 'bg-amber-300'} border border-amber-500 -mt-2 shadow-sm`} />
      </div>

      {/* Fluttering Wind-Blown Cloth with realistic wave */}
      <motion.div
        animate={{
          skewY: [0, 8, -6, 7, 0],
          scaleX: [1, 0.94, 1.04, 0.96, 1],
          rotateZ: [0, 2.5, -2, 2.5, 0],
        }}
        transition={{
          duration: isSummit ? 1.8 : 2.4,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        style={{ transformOrigin: 'left center' }}
        className={`relative -ml-0.5 mb-8 sm:mb-10 px-3.5 py-2 rounded-r-xl rounded-tl-sm bg-gradient-to-r ${color} text-white shadow-xl shadow-black/20 flex items-center gap-2 border-y border-r border-white/30 backdrop-blur-sm cursor-pointer group`}
      >
        {/* Wind ripple gradient overlay */}
        <motion.div
          animate={{ x: [-40, 100] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 w-8 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-12 pointer-events-none"
        />

        {Icon && <Icon className="w-4 h-4 text-white flex-shrink-0 drop-shadow" />}
        <span className="text-xs sm:text-sm font-black tracking-wider uppercase drop-shadow whitespace-nowrap">
          {label}
        </span>
        
        {/* Triangular pennant tail shading */}
        <div className="absolute top-0 right-0 bottom-0 w-2.5 bg-gradient-to-l from-black/15 to-transparent pointer-events-none" />
      </motion.div>
    </div>
  );
};

const mountainStages = [
  {
    year: 'Feb 2025',
    title: 'Foundation & Vision',
    camp: 'Base Camp · Stage 1',
    altitude: '1,200m Elevation',
    description: 'BLOOMI Project was established with a mission to bridge the digital skills gap through hands-on technical training.',
    icon: Lightbulb,
    flagColor: 'from-blue-600 via-blue-500 to-cyan-400',
    badgeColor: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
    accentBorder: 'border-blue-500',
    accentText: 'text-blue-600 dark:text-blue-400',
    milestoneTag: '🌱 Base Camp Launch'
  },
  {
    year: 'May 2025',
    title: 'First Cohort & AI Launch',
    camp: 'Ridge Ascent · Stage 2',
    altitude: '2,800m Elevation',
    description: 'Unveiled our first adaptive AI mentor alongside hands-on robotics workshops across partner high schools and colleges.',
    icon: Rocket,
    flagColor: 'from-emerald-600 via-emerald-500 to-teal-400',
    badgeColor: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
    accentBorder: 'border-emerald-500',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    milestoneTag: '⚡ AI Tutoring Live'
  },
  {
    year: 'Oct 2025',
    title: 'Pan-African & Global Expansion',
    camp: 'High Plateau · Stage 3',
    altitude: '4,500m Elevation',
    description: 'Expanded across Zimbabwe, South Africa, Kenya, and Nigeria with hundreds of certified alumni in tech disciplines.',
    icon: Globe,
    flagColor: 'from-violet-600 via-violet-500 to-purple-400',
    badgeColor: 'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30',
    accentBorder: 'border-violet-500',
    accentText: 'text-violet-600 dark:text-violet-400',
    milestoneTag: '🌍 Continental Reach'
  },
  {
    year: 'Jan 2026',
    title: 'Next-Gen Interactive Platform',
    camp: 'Pinnacle Summit · Stage 4',
    altitude: '6,000m Peak Summit',
    description: 'Rolled out fully integrated virtual simulation labs, hardware kit delivery, and accredited career certification tracks.',
    icon: Award,
    flagColor: 'from-amber-500 via-orange-500 to-rose-500',
    badgeColor: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
    accentBorder: 'border-amber-500',
    accentText: 'text-amber-600 dark:text-amber-400',
    milestoneTag: '🏆 Global Summit Achieved',
    isSummit: true
  }
];

  const leadershipTeam = [
    { name: 'Bravo M.', role: 'Head of Robotics & Hardware', image: bravoImg, specialty: 'Embedded Systems & Arduino Labs' },
    { name: 'Courage T.', role: 'Lead AI Engineer & Mentor', image: courageImg, specialty: 'Machine Learning & Neural Nets' },
    { name: 'Godswill K.', role: 'Full-Stack Curriculum Lead', image: godswillImg, specialty: 'React, Python & Cloud Architecture' },
    { name: 'Tirivashe N.', role: 'Director of Education & Innovation', image: tiriImg, specialty: 'STEM Pedagogy & Incubation' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#04050a] text-slate-900 dark:text-white font-encode overflow-hidden">
      
      {/* ── 1. Hero Section ── */}
      <section className="relative pt-36 pb-24 overflow-hidden mesh-bg">
        {/* Animated Background modern white technology wallpaper with dynamic circular orbital movement */}
        <motion.div
          animate={{
            x: [0, 42, 0, -42, 0],
            y: [0, -32, 0, 32, 0],
            rotate: [0, 3.5, 0, -3.5, 0],
            scale: [1.18, 1.25, 1.18, 1.25, 1.18]
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="absolute -inset-16 bg-cover bg-center opacity-90 dark:opacity-65 contrast-[1.08] brightness-[1.02] transition-opacity duration-500 pointer-events-none"
          style={{ backgroundImage: `url('${modernWhiteTechBg}')` }}
        />

        {/* Ambient Orbital Tech Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[750px] h-[600px] sm:h-[750px] pointer-events-none opacity-25 dark:opacity-35">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="w-full h-full rounded-full border border-dashed border-violet-500/50"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-12 rounded-full border border-cyan-500/40"
          />
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.4, 0.75, 0.4] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-28 rounded-full border border-violet-400/30"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white/45 dark:bg-gradient-to-b dark:from-[#04050a]/65 dark:via-[#070814]/40 dark:to-[#04050a]/75 transition-colors duration-300 pointer-events-none" />
        <div className="absolute inset-0 grid-bg opacity-20 dark:opacity-40 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-violet-500/10 dark:bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="container-custom relative z-10 text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="section-label mb-6 mx-auto w-fit flex items-center gap-2"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Discover BLOOMI</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-[1.08] text-slate-900 dark:text-white mb-6"
          >
            Empowering the Next Generation of <span className="text-gradient">Innovators</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="text-lg sm:text-xl lg:text-2xl text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto mb-10 text-balance"
          >
            We merge cutting-edge AI mentorship, practical robotics hardware, and entrepreneurship training to build transformative learning experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link to="/courses">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="btn-gradient px-8 py-4 rounded-2xl font-bold text-base flex items-center gap-2 shadow-lg shadow-violet-600/25"
              >
                Explore Courses <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
            <Link to="/contact">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-ghost px-8 py-4 rounded-2xl font-bold text-base bg-white/80 dark:bg-white/[0.05] border-slate-300 dark:border-white/12 text-slate-700 dark:text-white/90"
              >
                Contact Our Team
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── 2. Story & Experiential Mission with Dual Images ── */}
      <section className="py-24 bg-[#f8fafc] dark:bg-[#070814] transition-colors duration-300 relative overflow-visible">
        <div className="container-custom">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Column: Image Showcase (Framed naturally with no clipping) */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6 relative pb-8 pr-4 sm:pr-8"
            >
              <div className="relative w-full max-w-lg lg:max-w-none mx-auto">
                {/* Main Workshop Photo */}
                <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/15 shadow-2xl shadow-violet-950/20 group bg-slate-100 dark:bg-slate-900">
                  <img
                    src={qualityEduImg}
                    alt="BLOOMI Student Workshop"
                    className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-sm sm:text-base font-bold">Interactive Classroom Labs</span>
                    </div>
                    <p className="text-xs text-white/80">Hands-on student engagement in hardware & coding</p>
                  </div>
                </div>

                {/* Floating Inset Picture Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="absolute -bottom-6 -right-2 sm:-right-6 w-44 sm:w-56 rounded-2xl overflow-hidden border-2 border-white dark:border-[#1a1c30] shadow-2xl bg-slate-900 z-20"
                >
                  <img
                    src={showcaseImg}
                    alt="Prototyping Lab"
                    className="w-full h-28 sm:h-32 object-cover object-center"
                  />
                  <div className="p-2.5 bg-white/95 dark:bg-[#0d1022]/95 backdrop-blur-md">
                    <div className="text-xs font-black text-slate-900 dark:text-white">Prototyping Labs</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Real-world kit assemblies</div>
                  </div>
                </motion.div>

                {/* Floating Rating Pill */}
                <div className="absolute -top-3 -left-2 sm:-top-4 sm:-left-4 glass-panel rounded-2xl p-2.5 sm:p-3.5 flex items-center gap-2.5 shadow-xl border border-violet-300/40 dark:border-white/15 z-20">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-md">
                    <Star className="w-4 h-4 text-white fill-white" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">4.9 / 5.0 Rating</div>
                    <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">1,000+ Verified Learners</div>
                  </div>
                </div>

              </div>
            </motion.div>

            {/* Right Column: Narrative & Ratios */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-6 space-y-6 pt-4 lg:pt-0"
            >
              <div className="section-label w-fit flex items-center gap-2">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Our Story & Mission</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.12]">
                Transforming theoretical learning into <span className="text-gradient">tangible creation</span>
              </h2>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                At BLOOMI, we believe that world-class education shouldn&apos;t be confined to static textbooks. We bridge theoretical computer science with real-world electrical engineering, robotics hardware, and modern full-stack development.
              </p>

              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
                Every curriculum module is structured around project deliverables — from wiring sensors to deploying neural networks — ensuring students graduate with an undeniable portfolio of skills.
              </p>

              {/* 70/30 Practical/Theory Split */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="glass-panel rounded-2xl p-5 border-l-4 border-violet-500">
                  <div className="text-3xl font-black text-violet-600 dark:text-violet-400 mb-1">70%</div>
                  <div className="text-slate-900 dark:text-white font-bold text-sm">Hands-On Labs</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Physical kits & live coding</div>
                </div>

                <div className="glass-panel rounded-2xl p-5 border-l-4 border-cyan-500">
                  <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400 mb-1">30%</div>
                  <div className="text-slate-900 dark:text-white font-bold text-sm">Deep Theory</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Core principles & algorithms</div>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/courses">
                  <motion.button
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-gradient px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 shadow-md shadow-violet-600/20"
                  >
                    View Our Courses <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Link>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── 3. Animated Impact Statistics ── */}
      <section className="py-20 bg-white dark:bg-[#04050a] relative">
        <div className="container-custom">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="glass-panel rounded-3xl p-6 sm:p-8 text-center border border-slate-200/80 dark:border-white/10 hover:border-violet-400/50 transition-all shadow-sm"
                >
                  <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <Icon className={`w-7 h-7 ${stat.color}`} />
                  </div>
                  <div className="flex items-center justify-center leading-none mb-1">
                    <span className={`stat-number text-3xl sm:text-4xl font-black ${stat.color}`}>
                      {stat.number}
                    </span>
                    <span className={`text-2xl sm:text-3xl font-black ${stat.color}`}>
                      {stat.suffix}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mt-2">
                    {stat.label}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 4. Core Pillars with Pictures ── */}
      <section className="py-24 bg-[#f8fafc] dark:bg-[#070814] relative overflow-hidden">
        <div className="container-custom relative z-10">
          
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 max-w-2xl mx-auto"
          >
            <div className="section-label mb-4 mx-auto w-fit flex items-center gap-2">
              <Zap className="w-3.5 h-3.5" />
              <span>Core Pillars</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              What Powers the <span className="text-gradient">BLOOMI Experience</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3">
              Three foundational cornerstones that make our graduates exceptionally capable and career-ready.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {corePillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55, delay: index * 0.15 }}
                  whileHover={{ y: -8 }}
                  className={`group relative overflow-hidden rounded-3xl bg-white dark:bg-[#0d1022] border border-slate-200/80 dark:border-white/12 shadow-xl hover:border-violet-400/50 dark:hover:border-cyan-400/50 transition-all flex flex-col justify-between`}
                >
                  {/* Visual Image Header */}
                  <div className="relative h-52 w-full overflow-hidden">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    
                    {/* Floating Pill Tag */}
                    <div className="absolute top-3.5 right-3.5">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-md ${pillar.badgeColor}`}>
                        {pillar.badge}
                      </span>
                    </div>

                    {/* Icon Bubble */}
                    <div className="absolute bottom-3.5 left-3.5 w-11 h-11 rounded-2xl bg-white/90 dark:bg-black/70 backdrop-blur-md flex items-center justify-center shadow-lg text-violet-600 dark:text-cyan-400">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Body Copy */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2 group-hover:text-violet-600 dark:group-hover:text-cyan-300 transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-white/8 flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-cyan-400 group-hover:gap-2.5 transition-all">
                      <span>Explore Pillar</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ── 5. Mountain Trail: Our Journey & Elevation Stages ── */}
      <section ref={timelineRef} className="py-28 bg-white dark:bg-[#04050a] relative overflow-hidden">
        
        {/* Background Mountain Silhouette SVG & Ambient Glow */}
        <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-25 overflow-hidden">
          <svg viewBox="0 0 1440 600" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full object-cover">
            <path d="M0 600L220 380L460 480L760 220L1020 340L1260 120L1440 280V600H0Z" fill="url(#mountainGrad)" />
            <path d="M200 600L480 320L720 440L980 180L1200 310L1440 100V600H200Z" fill="url(#mountainGrad2)" opacity="0.6" />
            <defs>
              <linearGradient id="mountainGrad" x1="720" y1="120" x2="720" y2="600" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8b5cf6" stopOpacity="0.4"/>
                <stop offset="1" stopColor="#06b6d4" stopOpacity="0.05"/>
              </linearGradient>
              <linearGradient id="mountainGrad2" x1="720" y1="100" x2="720" y2="600" gradientUnits="userSpaceOnUse">
                <stop stopColor="#06b6d4" stopOpacity="0.3"/>
                <stop offset="1" stopColor="#3b82f6" stopOpacity="0.02"/>
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="container-custom relative z-10">
          
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20 max-w-2xl mx-auto"
          >
            <div className="section-label mb-4 mx-auto w-fit flex items-center gap-2">
              <Mountain className="w-3.5 h-3.5 text-violet-500" />
              <span>Expedition Milestones</span>
              <Wind className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Our Journey to <span className="text-gradient">The Summit</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
              Ascending from a grassroots robotics initiative into an internationally recognized education ecosystem.
            </p>
          </motion.div>

          {/* Mountain Ascent Checkpoints */}
          <div className="relative max-w-5xl mx-auto">
            
            {/* Mountain Ascent Trail Path (Glowing Connector) */}
            <div className="absolute left-8 md:left-1/2 md:-translate-x-1/2 top-10 bottom-10 w-1 bg-gradient-to-b from-blue-500 via-emerald-500 via-violet-500 to-amber-500 rounded-full opacity-40 dark:opacity-60 hidden sm:block" />

            <div className="space-y-16 sm:space-y-24">
              {mountainStages.map((stage, index) => {
                const Icon = stage.icon;
                const isEven = index % 2 === 0;

                return (
                  <div
                    key={stage.year}
                    className={`timeline-item relative flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-10 ${
                      isEven ? 'sm:flex-row' : 'sm:flex-row-reverse'
                    }`}
                  >
                    
                    {/* Stage Card */}
                    <div className="w-full sm:w-1/2">
                      <motion.div
                        whileHover={{ y: -6, scale: 1.01 }}
                        transition={{ duration: 0.25 }}
                        className={`glass-panel rounded-3xl p-6 sm:p-8 border-l-4 ${stage.accentBorder} shadow-xl hover:shadow-2xl transition-all relative overflow-hidden group`}
                      >
                        {/* Background subtle gradient glow */}
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stage.flagColor} opacity-5 rounded-full blur-2xl group-hover:opacity-15 transition-opacity`} />

                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${stage.badgeColor}`}>
                            {stage.camp}
                          </span>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Mountain className="w-3 h-3 text-violet-500" />
                            {stage.altitude}
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5 mb-3">
                          <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${stage.flagColor} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <span className={`text-xs font-black uppercase tracking-widest ${stage.accentText}`}>
                              {stage.year}
                            </span>
                            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                              {stage.title}
                            </h3>
                          </div>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {stage.description}
                        </p>

                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/8 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            {stage.milestoneTag}
                          </span>
                          {stage.isSummit && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 font-extrabold uppercase text-[10px] animate-pulse">
                              ★ Peak Achievement
                            </span>
                          )}
                        </div>
                      </motion.div>
                    </div>

                    {/* Wind-Blown Mountain Flag Checkpoint Station */}
                    <div className="flex items-center justify-center sm:w-1/2">
                      <div className="flex flex-col items-center">
                        <WindBlownFlag
                          color={stage.flagColor}
                          label={`${stage.year} · ${stage.title}`}
                          icon={Icon}
                          isSummit={stage.isSummit}
                        />
                        <div className="mt-1 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-[11px] font-extrabold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/15 shadow-sm">
                          <Flag className="w-3 h-3 text-violet-500" />
                          <span>{stage.altitude}</span>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

        </div>
      </section>

      {/* ── 6. Mentors & Leadership Showcase ── */}
      <section className="py-24 bg-[#f8fafc] dark:bg-[#070814] relative">
        <div className="container-custom">
          
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 max-w-2xl mx-auto"
          >
            <div className="section-label mb-4 mx-auto w-fit flex items-center gap-2">
              <Users className="w-3.5 h-3.5" />
              <span>Instructors & Mentors</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Guided by <span className="text-gradient">Industry Practitioners</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3">
              Learn directly from experienced engineers, AI researchers, and startup builders.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {leadershipTeam.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-[#0d1022] border border-slate-200/80 dark:border-white/10 shadow-lg hover:border-violet-400/40 transition-all text-center flex flex-col justify-between"
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover object-top group-hover:scale-106 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="px-2.5 py-1 rounded-full bg-violet-600/90 backdrop-blur-sm text-[10px] font-extrabold uppercase tracking-wider">
                      Verified Instructor
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-0.5">
                    {member.name}
                  </h3>
                  <div className="text-xs font-bold text-violet-600 dark:text-cyan-400 mb-2">
                    {member.role}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {member.specialty}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* ── 7. Global Campus & Community Gallery ── */}
      <section className="py-24 bg-white dark:bg-[#04050a] relative">
        <div className="container-custom">
          
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 max-w-2xl mx-auto"
          >
            <div className="section-label mb-4 mx-auto w-fit flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              <span>Campus & Community</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              A Worldwide Community of <span className="text-gradient">Builders</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3">
              From collaborative hackathons to peer mentoring, our community spans continents.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            
            {/* Community Gallery Item 1 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="group rounded-3xl overflow-hidden relative shadow-xl border border-slate-200/80 dark:border-white/10 h-72"
            >
              <img
                src={communityImg}
                alt="Hackathon Collaboration"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="text-base font-black">Global Peer Network</div>
                <div className="text-xs text-white/80">Connect with innovators across 10+ countries</div>
              </div>
            </motion.div>

            {/* Community Gallery Item 2 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="group rounded-3xl overflow-hidden relative shadow-xl border border-slate-200/80 dark:border-white/10 h-72"
            >
              <img
                src={onlineCoursesImg}
                alt="Remote Learning Sessions"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="text-base font-black">Interactive Virtual Labs</div>
                <div className="text-xs text-white/80">Collaborative code reviews & simulated testbeds</div>
              </div>
            </motion.div>

            {/* Community Gallery Item 3 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="group rounded-3xl overflow-hidden relative shadow-xl border border-slate-200/80 dark:border-white/10 h-72"
            >
              <img
                src={certificationImg}
                alt="Graduate Success & Credentials"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="text-base font-black">Accredited Milestones</div>
                <div className="text-xs text-white/80">Recognized credentials unlocking tech careers</div>
              </div>
            </motion.div>

          </div>

        </div>
      </section>

      {/* ── 8. Bottom CTA ── */}
      <section className="py-24 mesh-bg relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30 dark:opacity-50 pointer-events-none" />
        <div className="container-custom relative z-10 text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            <div className="section-label mb-2 mx-auto w-fit flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Join the Movement</span>
            </div>

            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              Ready to Build Your <span className="text-gradient">Tech Future?</span>
            </h2>

            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              Join thousands of aspiring engineers, developers, and founders mastering hands-on robotics and artificial intelligence.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-gradient px-9 py-4 rounded-2xl font-bold text-base flex items-center gap-2 shadow-xl shadow-violet-600/25"
                >
                  Start for Free <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <Link to="/courses">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-ghost px-8 py-4 rounded-2xl font-bold text-base bg-white dark:bg-white/[0.05] border-slate-300 dark:border-white/12 text-slate-700 dark:text-white/90"
                >
                  Browse Courses
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default About;

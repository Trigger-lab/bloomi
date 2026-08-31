import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Calendar, Clock, ArrowRight, Grid, List, ChevronDown, X, BookOpen, Eye, Tag, TrendingUp, Star, User } from "lucide-react";
import robotics from "../assets/robotics.jpg";
import entrepreneurship from "../assets/entrepreneurship.jpg";
import ai from "../assets/artificial.jpg";
import python from "../assets/one.jpg";
import webdev from "../assets/Web.jpg";

/* ─── High-Clarity Adaptive Projector Particle Engine ─── */
const ProjectorBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || 520);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || 520;
    };
    window.addEventListener("resize", handleResize);

    const range = (min, max) => min + (max - min) * Math.random();

    const particles = [];
    const particleCount = 180;

    for (let i = 0; i < particleCount; i++) {
      const isLarge = i < 12;
      const isMedium = i >= 12 && i < 55;

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        initX: Math.random() * width,
        initY: Math.random() * height,
        targetX: Math.random() * width,
        targetY: Math.random() * height,
        ballwidth: isLarge ? 22 : isMedium ? 7 : 3,
        fill: isLarge || isMedium,
        speed: range(0.002, 0.007),
        progress: Math.random(),
        scale: range(0.6, 1.15),
        type: isLarge ? 'large' : isMedium ? 'medium' : 'small'
      });
    }

    const lights = [
      { ellipseWidth: 460, ellipseHeight: 180, offsetX: 0, offsetY: -20, phase: 0, speed: 0.0009 },
      { ellipseWidth: 380, ellipseHeight: 280, offsetX: -70, offsetY: 30, phase: Math.PI / 2, speed: 0.0007 },
      { ellipseWidth: 180, ellipseHeight: 130, offsetX: 100, offsetY: -40, phase: Math.PI, speed: 0.0011 }
    ];

    let time = 0;

    const render = () => {
      time += 1;
      const isDark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, width, height);

      // 1. Ambient Background Lights (High Clarity in Light & Dark Mode)
      lights.forEach((light) => {
        const currentPhase = time * light.speed + light.phase;
        const scaleX = 1 + Math.sin(currentPhase) * 0.25;
        const scaleY = 1 + Math.cos(currentPhase) * 0.2;
        const cx = width / 2 + light.offsetX + Math.sin(currentPhase * 0.7) * 45;
        const cy = height / 2 + light.offsetY + Math.cos(currentPhase * 0.7) * 30;

        const rx = (light.ellipseWidth / 2) * scaleX;
        const ry = (light.ellipseHeight / 2) * scaleY;

        ctx.save();
        ctx.globalCompositeOperation = isDark ? "screen" : "source-over";
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));

        if (isDark) {
          gradient.addColorStop(0, "rgba(106, 198, 232, 0.38)");
          gradient.addColorStop(0.5, "rgba(84, 213, 232, 0.18)");
          gradient.addColorStop(1, "rgba(42, 232, 216, 0)");
        } else {
          // Vivid Sky/Cyan ambient light for Light Theme
          gradient.addColorStop(0, "rgba(6, 182, 212, 0.28)");
          gradient.addColorStop(0.5, "rgba(14, 165, 233, 0.15)");
          gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 2. Animated Particles (High Contrast & Sharp Rendering)
      ctx.save();
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      particles.forEach((p) => {
        p.progress += p.speed;
        if (p.progress >= 1) {
          p.progress = 0;
          p.initX = p.targetX;
          p.initY = p.targetY;
          p.targetX = range(p.initX - 90, p.initX + 90);
          p.targetY = range(p.initY - 90, p.initY + 90);
          if (p.targetX < 0) p.targetX = width;
          if (p.targetX > width) p.targetX = 0;
          if (p.targetY < 0) p.targetY = height;
          if (p.targetY > height) p.targetY = 0;
        }

        const t = p.progress;
        const ease = t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
        p.x = p.initX + (p.targetX - p.initX) * ease;
        p.y = p.initY + (p.targetY - p.initY) * ease;

        // Clear alpha calculation
        const alphaMultiplier = isDark
          ? (p.type === 'large' ? 0.35 : p.type === 'medium' ? 0.55 : 0.7)
          : (p.type === 'large' ? 0.55 : p.type === 'medium' ? 0.75 : 0.85);

        const currentAlpha = Math.sin(p.progress * Math.PI) * alphaMultiplier;
        ctx.globalAlpha = Math.max(0, Math.min(1, currentAlpha));

        // High contrast colors
        const particleColor = isDark
          ? p.type === 'large' ? '#93e9f3' : p.type === 'medium' ? '#6fd2f3' : '#0cdbf3'
          : p.type === 'large' ? '#0284c7' : p.type === 'medium' ? '#0096c7' : '#0891b2';

        if (p.fill) {
          ctx.fillStyle = particleColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.ballwidth * p.scale, 0, Math.PI * 2);
          ctx.fill();

          // Outer halo for medium & large particles
          if (p.ballwidth > 5) {
            ctx.fillStyle = particleColor;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.ballwidth * p.scale * 1.6, 0, Math.PI * 2);
            ctx.globalAlpha = currentAlpha * (isDark ? 0.25 : 0.35);
            ctx.fill();
          }
        } else {
          ctx.strokeStyle = particleColor;
          ctx.lineWidth = isDark ? 1 : 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.ballwidth * p.scale, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      id="projector"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-90 dark:opacity-90 transition-opacity duration-300"
    />
  );
};

const POSTS = [
  { id: 1, title: "The Future of AI in Education: Transforming Learning Experiences", excerpt: "Explore how artificial intelligence is revolutionizing the way we learn and teach, creating personalized educational experiences for every student.", author: "Dr. Sarah Johnson", publishDate: "2024-01-15", readTime: "5 min read", category: "AI/ML",        tags: ["AI", "Education", "Technology"], image: ai,              views: 1250, isFeatured: true  },
  { id: 2, title: "Building Your First Robot: A Beginner Guide to Robotics",          excerpt: "Learn the fundamentals of robotics and build your first robot from scratch using Arduino and basic sensors in hands-on lab sessions.",        author: "Michael Chen",    publishDate: "2024-01-12", readTime: "8 min read", category: "Robotics",     tags: ["Robotics", "Arduino", "Beginner"], image: robotics,         views: 980,  isFeatured: false },
  { id: 3, title: "Python for Data Science: Essential Libraries and Tools",            excerpt: "Discover the essential Python libraries for data science and learn how to analyze, visualize, and model data effectively.",                    author: "Emily Rodriguez", publishDate: "2024-01-10", readTime: "6 min read", category: "Programming", tags: ["Python", "Data Science"],          image: python,           views: 1100, isFeatured: true  },
  { id: 4, title: "Entrepreneurship in the Digital Age: Key Strategies for Success",  excerpt: "Learn essential strategies for building a successful business in today's digital landscape with modern tools and agile methodologies.",       author: "David Kim",       publishDate: "2024-01-08", readTime: "7 min read", category: "Business",     tags: ["Entrepreneurship", "Business"],    image: entrepreneurship, views: 850,  isFeatured: false },
  { id: 5, title: "Web Development Trends 2024: What to Expect",                      excerpt: "Stay ahead of the curve with the latest web development trends and technologies that are shaping the modern digital experience.",              author: "Lisa Wang",       publishDate: "2024-01-05", readTime: "4 min read", category: "Technology",   tags: ["Web Development", "Trends"],       image: webdev,           views: 920,  isFeatured: false },
  { id: 6, title: "The Science Behind Rocket Propulsion: Understanding Space Travel", excerpt: "Dive deep into the physics and engineering principles that make space travel possible, from solid propellants to orbital mechanics.",          author: "Dr. Alex Thompson", publishDate: "2024-01-03", readTime: "10 min read", category: "Technology", tags: ["Rocketry", "Physics", "Space"],   image: webdev,           views: 750,  isFeatured: false },
];

const CATEGORIES = ["All", "Technology", "Education", "Robotics", "AI/ML", "Programming", "Business"];

const Blog = () => {
  const [searchTerm, setSearchTerm]           = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy]                   = useState("latest");
  const [viewMode, setViewMode]               = useState("grid");

  const filtered = POSTS.filter(p => {
    const s = searchTerm.toLowerCase();
    const matchSearch = p.title.toLowerCase().includes(s) || p.excerpt.toLowerCase().includes(s) || p.author.toLowerCase().includes(s) || p.tags.some(t => t.toLowerCase().includes(s));
    const matchCat    = selectedCategory === "All" || p.category === selectedCategory;
    return matchSearch && matchCat;
  }).sort((a, b) => {
    if (sortBy === "popular") return b.views - a.views;
    return new Date(b.publishDate) - new Date(a.publishDate);
  });

  const featured = filtered.filter(p => p.isFeatured);
  const regular  = filtered.filter(p => !p.isFeatured);

  const catColors = {
    "AI/ML": "bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30",
    Robotics: "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30",
    Programming: "bg-cyan-100 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30",
    Business: "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
    Technology: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
    Education: "bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30"
  };
  const catCls = (cat) => catColors[cat] || "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-200";

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#04050a] text-slate-900 dark:text-white font-encode overflow-x-hidden transition-colors duration-300">

      {/* ── HERO with Adaptive Projector Particle Engine Background ── */}
      <section className="relative pt-36 pb-20 overflow-hidden bg-gradient-to-b from-sky-100 via-cyan-50 to-[#f8fafc] dark:from-[#0d1218] dark:via-[#090d16] dark:to-[#04050a] border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300">
        
        {/* Projector Canvas Background Animation */}
        <ProjectorBackground />

        {/* Ambient Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-cyan-500/15 dark:bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none z-0" />

        <div className="container-custom relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            
            {/* Section Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-100/90 dark:bg-cyan-950/80 border border-cyan-400/60 dark:border-cyan-400/40 text-cyan-900 dark:text-cyan-300 text-xs font-bold mb-6 backdrop-blur-md shadow-sm">
              <BookOpen className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>BLOOMI Insights</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight mb-5 leading-tight text-slate-900 dark:text-white">
              The BLOOMI <span className="text-cyan-600 dark:text-[#0cdbf3]">Knowledge Hub</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
              Deep dives, tutorials, and thought leadership on robotics, AI, programming, and the future of tech education.
            </p>

            {/* ── BIG PROMINENT SEARCH BAR ── */}
            <div className="relative max-w-2xl mx-auto mb-10">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-600 dark:text-cyan-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search articles, topics, authors, or tags…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white/95 dark:bg-[#0d1726]/90 backdrop-blur-xl border-2 border-cyan-400/60 dark:border-cyan-500/40 focus:border-cyan-600 dark:focus:border-[#0cdbf3] rounded-2xl pl-14 pr-14 py-4 sm:py-5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-all text-sm sm:text-base font-semibold shadow-xl shadow-cyan-500/10"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm("")} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* 3 Stat Badges */}
            <div className="flex flex-wrap gap-3 justify-center">
              {[
                { icon: BookOpen, text: POSTS.length + " Articles" },
                { icon: Tag, text: "5 Categories" },
                { icon: TrendingUp, text: "Weekly Updates" }
              ].map(({ icon: Icon, text }) => (
                <span key={text} className="px-4 py-2 rounded-full text-xs font-bold bg-white/90 dark:bg-[#0d1726]/80 backdrop-blur-md border border-slate-200 dark:border-cyan-500/30 text-slate-700 dark:text-cyan-200 flex items-center gap-1.5 shadow-sm">
                  <Icon className="w-3.5 h-3.5 text-cyan-600 dark:text-[#0cdbf3]" /> {text}
                </span>
              ))}
            </div>

          </motion.div>
        </div>
      </section>

      {/* ── STICKY FILTER BAR ── */}
      <section className="sticky top-16 z-30 bg-white/95 dark:bg-[#070814]/95 backdrop-blur-2xl border-y border-slate-200/90 dark:border-white/10 py-4 shadow-sm transition-colors duration-300">
        <div className="container-custom">
          <div className="flex flex-col lg:flex-row gap-3 items-center justify-between">
            {/* Category pills */}
            <div className="flex gap-1.5 overflow-x-auto w-full lg:w-auto py-1 scrollbar-none">
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={"px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all " + (selectedCategory === cat ? "bg-cyan-600 dark:bg-[#0891b2] text-white shadow-md shadow-cyan-500/25" : "bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10")}>
                  {cat === "All" ? "All Topics" : cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 w-full lg:w-auto justify-end">
              <div className="relative">
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                  className="appearance-none bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 pr-8 text-xs font-bold text-slate-800 dark:text-white/80 focus:outline-none cursor-pointer">
                  <option value="latest">Latest First</option>
                  <option value="popular">Most Popular</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              <div className="flex bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 rounded-xl p-1">
                {[["grid", Grid], ["list", List]].map(([mode, Icon]) => (
                  <button key={mode} onClick={() => setViewMode(mode)}
                    className={"p-2 rounded-lg transition-all " + (viewMode === mode ? "bg-white dark:bg-[#0891b2] text-cyan-700 dark:text-white shadow-sm" : "text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white")}>
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap hidden sm:block">
                {filtered.length} article{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED ARTICLES ── */}
      {featured.length > 0 && (
        <section className="py-16 bg-white dark:bg-[#04050a] transition-colors duration-300">
          <div className="container-custom">
            <div className="flex items-center gap-3 mb-10">
              <div className="section-label w-fit flex items-center gap-2"><Star className="w-3.5 h-3.5 text-amber-500" /> Featured Articles</div>
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/8" />
            </div>
            <div className="grid lg:grid-cols-2 gap-8">
              {featured.slice(0, 2).map((post, idx) => (
                <motion.article key={post.id}
                  initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: idx * 0.1 }}
                  whileHover={{ y: -6 }}
                  className="group cursor-pointer bg-white dark:bg-[#090d1f] border border-slate-200/90 dark:border-white/10 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl hover:border-cyan-400/40 transition-all">
                  <div className="relative h-64 overflow-hidden">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-orange-500 text-white shadow-lg">★ Featured</span>
                      <span className={"px-3 py-1 rounded-full text-xs font-extrabold border " + catCls(post.category)}>{post.category}</span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 text-white/90 text-xs font-semibold">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(post.publishDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime}</span>
                      <span className="flex items-center gap-1 ml-auto"><Eye className="w-3.5 h-3.5" />{post.views.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="p-7">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-3 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors leading-snug">{post.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5 line-clamp-2">{post.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black">{post.author[0]}</div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{post.author}</span>
                      </div>
                      <button className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 hover:gap-2 transition-all">
                        Read Article <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-slate-100 dark:border-white/8">
                      {post.tags.map(tag => <span key={tag} className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-slate-100 dark:bg-white/8 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10">#{tag}</span>)}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ALL ARTICLES ── */}
      <section className="py-16 pb-28 bg-slate-50 dark:bg-[#070814] transition-colors duration-300">
        <div className="container-custom">
          <div className="flex items-center gap-3 mb-10">
            <div className="section-label w-fit">All Articles</div>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/8" />
            <span className="text-sm font-extrabold text-cyan-600 dark:text-cyan-400">{regular.length} posts</span>
          </div>

          {filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-3xl p-10 max-w-md mx-auto shadow-sm">
              <BookOpen className="w-16 h-16 text-slate-300 dark:text-white/20 mx-auto mb-4" />
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">No articles found</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Try a different search term or topic filter.</p>
              <button onClick={() => { setSearchTerm(""); setSelectedCategory("All"); }} className="px-6 py-2.5 rounded-xl font-bold text-sm bg-cyan-600 text-white shadow-md">Clear Filters</button>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={viewMode + searchTerm + selectedCategory + sortBy}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                className={viewMode === "grid" ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-7" : "space-y-5"}>
                {regular.map((post, idx) => (
                  <motion.article key={post.id}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: idx * 0.05 }}
                    whileHover={{ y: -5 }}
                    className={"group cursor-pointer bg-white dark:bg-[#090d1f] border border-slate-200/90 dark:border-white/10 rounded-3xl overflow-hidden shadow-md hover:shadow-xl hover:border-cyan-400/40 transition-all " + (viewMode === "list" ? "flex flex-col sm:flex-row" : "flex flex-col")}>
                    <div className={"relative overflow-hidden " + (viewMode === "list" ? "w-full sm:w-64 h-52 sm:h-auto flex-shrink-0" : "h-52 w-full")}>
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute top-3.5 left-3.5">
                        <span className={"px-2.5 py-1 rounded-full text-xs font-extrabold border " + catCls(post.category)}>{post.category}</span>
                      </div>
                      <div className="absolute bottom-3.5 right-3.5">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/60 text-white backdrop-blur-sm">{post.readTime}</span>
                      </div>
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2.5">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(post.publishDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.views.toLocaleString()}</span>
                        </div>
                        <h3 className="font-extrabold text-slate-900 dark:text-white mb-2 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors leading-snug line-clamp-2">{post.title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4">{post.excerpt}</p>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black">{post.author[0]}</div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{post.author}</span>
                          </div>
                          <button className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 hover:gap-2 transition-all">
                            Read <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-white/8">
                          {post.tags.slice(0, 3).map(tag => <span key={tag} className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-100 dark:bg-white/8 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10">#{tag}</span>)}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

    </div>
  );
};

export default Blog;

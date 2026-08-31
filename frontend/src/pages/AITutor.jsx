import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Target, Users, Play, ArrowRight, MessageCircle,
  BookOpen, BarChart3, CheckCircle2, Star, Bot, Lightbulb,
  Rocket, Send, Sparkles, Zap, Clock, Shield, ChevronRight,
  Cpu, Globe, Award, RotateCcw, ChevronLeft, PieChart, Puzzle,
  Layers, HelpCircle, User
} from 'lucide-react';
import { Link } from 'react-router-dom';
import courageImg from '../assets/Courage.jpg';
import { useAuth } from '../context/AuthContext';
import {
  getCourseKnowledge, uploadCourseKnowledge, deleteCourseKnowledge,
  askCourseAI, getCourses
} from '../services/api';


/* ─── Animated Neural & Particle Mesh Canvas ─── */
const NeuralBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = [];
    const count = Math.min(Math.floor((width * height) / 22000), 55);

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2 + 1.2,
        color: i % 3 === 0 ? 'rgba(0, 229, 153, ' : i % 3 === 1 ? 'rgba(99, 102, 241, ' : 'rgba(6, 182, 212, '
      });
    }

    const draw = () => {
      const isDark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, width, height);

      // Draw connecting lines (High visibility in both light & dark mode)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * (isDark ? 0.28 : 0.45);
            ctx.strokeStyle = isDark ? `rgba(99, 102, 241, ${alpha})` : `rgba(109, 40, 217, ${alpha})`;
            ctx.lineWidth = isDark ? 0.9 : 1.3;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particles (Rich vivid colors in light mode)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const particleFill = isDark
          ? p.color + '0.85)'
          : (i % 3 === 0 ? 'rgba(5, 150, 105, 0.95)' : i % 3 === 1 ? 'rgba(109, 40, 217, 0.95)' : 'rgba(2, 132, 199, 0.95)');

        ctx.fillStyle = particleFill;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (isDark ? 1 : 1.2), 0, Math.PI * 2);
        ctx.fill();

        // Glow ring
        ctx.fillStyle = isDark ? p.color + '0.2)' : 'rgba(14, 165, 233, 0.25)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0 opacity-85 dark:opacity-75 transition-opacity duration-300"
    />
  );
};

const CHAT_HISTORY = [
  {
    id: 1,
    role: 'bot',
    text: "Hi! I am your BLOOMI AI Tutor.\nWhat would you like to learn today?"
  },
  {
    id: 2,
    role: 'user',
    text: "How do I set PWM on Arduino?"
  },
  {
    id: 3,
    role: 'bot',
    text: "Great question! PWM lets you simulate analog output using digital pins. The duty cycle is the fraction of time the signal stays HIGH. 50% duty cycle equals half the voltage."
  },
  {
    id: 4,
    role: 'user',
    text: "How do I set this in code?"
  },
  {
    id: 5,
    role: 'bot',
    text: "Use analogWrite(pin, value) where value is 0-255. analogWrite(9, 128) gives you 50% duty cycle on pin 9. Ready to try a hands-on lab? 🚀"
  }
];

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Computer Science Student',
    text: 'The AI tutor helped me understand machine learning in ways my textbook never could. It is like having a personal tutor 24/7!',
    initial: 'S',
    color: 'bg-violet-600'
  },
  {
    id: 2,
    name: 'Michael Chen',
    role: 'Engineering Student',
    text: 'I built my first autonomous robot in 3 weeks thanks to BLOOMI. The AI guidance through every wiring step was incredible.',
    initial: 'M',
    color: 'bg-blue-600'
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Business Student',
    text: 'The personalized learning paths and instant feedback helped me grasp entrepreneurship concepts so much faster.',
    initial: 'E',
    color: 'bg-emerald-600'
  }
];

// ─── Tutor Knowledge Base Upload Modal ─────────────────────────────────────────
const KnowledgeBaseModal = ({ courses, onClose, onUploaded }) => {
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setLoading(true); setError('');
    const fd = new FormData();
    fd.append('course', courseId);
    fd.append('title', title.trim());
    fd.append('file', file);

    const { ok, data } = await uploadCourseKnowledge(fd);
    setLoading(false);
    if (ok) {
      onUploaded(data);
      onClose();
    } else {
      setError(data?.detail || 'Failed to process document into AI knowledge base.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.93 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.93 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-[#0d1322] border border-slate-200 dark:border-slate-800 rounded-3xl p-7 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Auto-Train AI Tutor</h3>
              <p className="text-xs text-slate-500">Upload notes to ground the AI in your curriculum</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">✕</button>
        </div>

        {error && <div className="p-3 mb-4 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-semibold">{error}</div>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Target Course Track</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
            >
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Document Title / Topic</label>
            <input
              type="text"
              required
              placeholder="e.g. Chapter 4: Arduino PWM & Sensor Pinout Guide"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Upload Notes File (PDF, DOCX, TXT)</label>
            <input
              type="file"
              required
              accept=".pdf,.docx,.txt,.md"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-violet-600 file:text-white hover:file:bg-violet-500 file:cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-600 dark:text-cyan-400">
            ⚡ <strong>Instant Auto-Training:</strong> The file text is automatically extracted, tokenized, and embedded so student queries will immediately reference this material.
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim() || !file}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs font-black shadow-lg disabled:opacity-50"
            >
              {loading ? 'Processing Document...' : 'Train AI Knowledge Base'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default function AITutor() {
  const { user } = useAuth();
  const [messages, setMessages] = useState(CHAT_HISTORY);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadToast, setUploadToast] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    getCourses().then(data => {
      if (Array.isArray(data) && data.length > 0) {
        setCourses(data);
        setSelectedCourse(data[0]);
      }
    }).catch(() => {});
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const text = inputValue.trim();
    if (!text) return;

    const userMsg = { id: Date.now(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      if (selectedCourse?.id) {
        const res = await askCourseAI(selectedCourse.id, text);
        if (res && res.answer) {
          setMessages(prev => [
            ...prev,
            {
              id: Date.now() + 1,
              role: 'bot',
              text: res.answer,
              sources: res.sources || []
            }
          ]);
          setIsTyping(false);
          return;
        }
      }
    } catch (_) {
      // fallback to smart simulated tutor reply
    }

    setTimeout(() => {
      let reply = "Great question! In our interactive lab sandbox, you can simulate this circuit and test code in real time with automated mentor review.";
      const lower = text.toLowerCase();
      if (lower.includes('servo') || lower.includes('motor')) {
        reply = "To control a servo, include `<Servo.h>`, attach to a PWM pin with `myServo.attach(9)`, and command angles with `myServo.write(90)`.";
      } else if (lower.includes('python') || lower.includes('list')) {
        reply = "In Python, lists are mutable while tuples are immutable. Use lists for dynamic datasets and tuples for fixed constant collections.";
      }
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'bot', text: reply }]);
      setIsTyping(false);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#030712] text-slate-900 dark:text-slate-100 font-encode overflow-x-hidden transition-colors duration-300 relative">

      
      {/* ══════════════════════════════════════════
          1. HERO SECTION with Animated Backgrounds
      ══════════════════════════════════════════ */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-gradient-to-b from-slate-100 via-white to-[#f8fafc] dark:from-[#020617] dark:via-[#040d21] dark:to-[#030712] border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300">
        
        {/* Interactive Neural Canvas Animation */}
        <NeuralBackground />

        {/* Floating Glowing Animated Gradient Orbs */}
        <motion.div
          animate={{
            x: [-20, 30, -20],
            y: [-30, 20, -30],
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/6 left-1/4 w-[450px] h-[450px] bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 rounded-full blur-[140px] pointer-events-none z-0"
        />

        <motion.div
          animate={{
            x: [30, -20, 30],
            y: [20, -30, 20],
            scale: [1.1, 0.95, 1.1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-gradient-to-r from-violet-600/15 to-indigo-600/15 rounded-full blur-[150px] pointer-events-none z-0"
        />

        {/* Ambient Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.12),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))] pointer-events-none z-0" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Heading + Value Prop */}
            <div className="lg:col-span-6 xl:col-span-6">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-[#052e16]/80 border border-emerald-300 dark:border-[#00D284]/40 text-emerald-700 dark:text-[#00D284] text-xs font-bold mb-6 backdrop-blur-md shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00D284] animate-pulse" />
                <span>AI-Powered Education</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[4.2rem] font-black tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-5">
                Your Personal<br />
                <span className="text-emerald-600 dark:text-[#00E599]">AI </span>
                <span className="text-violet-600 dark:text-[#8B5CF6]">Tutor </span>
                <span>Is Here.</span>
              </h1>

              {/* Subtitle */}
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base lg:text-lg max-w-xl leading-relaxed mb-8 font-normal">
                Meet the intelligent learning companion that adapts to your pace, answers every question instantly, and guides you from curiosity to mastery.
              </p>

              {/* 3 Stats Row */}
              <div className="grid grid-cols-3 gap-3.5 max-w-lg mb-8">
                {/* 10K+ */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/[0.08] shadow-sm backdrop-blur-md hover:border-cyan-400/40 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-cyan-100 dark:bg-cyan-500/15 border border-cyan-300 dark:border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 flex-shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">10K+</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Questions Answered</div>
                  </div>
                </div>

                {/* 95% */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/[0.08] shadow-sm backdrop-blur-md hover:border-blue-400/40 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-500/15 border border-blue-300 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">95%</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Accuracy Rate</div>
                  </div>
                </div>

                {/* 24/7 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/[0.08] shadow-sm backdrop-blur-md hover:border-emerald-400/40 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">24/7</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Always Available</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5">
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="px-7 py-3.5 rounded-xl font-extrabold text-white text-sm bg-gradient-to-r from-[#00D284] via-emerald-500 to-[#6366F1] shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                  >
                    <span>Start Learning Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Link>
                <button
                  className="px-6 py-3.5 rounded-xl font-bold text-slate-700 dark:text-slate-200 text-sm bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/10 shadow-sm transition-colors flex items-center gap-2"
                >
                  <Play className="w-4 h-4 text-violet-600 dark:text-slate-300 fill-current" />
                  <span>Watch Demo</span>
                </button>
              </div>

            </div>

            {/* Right Column: Chat Window (Adaptive in Light/Dark) */}
            <div className="lg:col-span-6 xl:col-span-6">
              <div className="relative">
                
                {/* Outer Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-600/15 to-cyan-500/15 dark:from-violet-600/25 dark:to-cyan-500/25 rounded-3xl blur-2xl scale-105" />

                {/* Chat Box */}
                <div className="relative bg-white/95 dark:bg-[#070d1e]/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/60 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[500px]">
                  
                  {/* Top Bar with Course Selector & Tutor Upload Button */}
                  <div className="px-5 py-3 border-b border-slate-100 dark:border-white/10 bg-slate-50/90 dark:bg-[#0a1128]/80 backdrop-blur-md flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">BLOOMI Grounded AI Tutor</div>
                          <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Auto-Trained with Teacher Notes</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-sm transition-all"
                        >
                          <Brain className="w-3 h-3" />
                          <span>+ Train Notes</span>
                        </button>

                        <button
                          onClick={() => setMessages(CHAT_HISTORY)}
                          title="Reset"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Course Knowledge Base Switcher */}
                    {courses.length > 0 && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Syllabus:</span>
                        <select
                          value={selectedCourse?.id || ''}
                          onChange={(e) => {
                            const found = courses.find(c => String(c.id) === e.target.value);
                            if (found) setSelectedCourse(found);
                          }}
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:border-violet-500"
                        >
                          {courses.map(c => (
                            <option key={c.id} value={c.id}>{c.title}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Messages Scroll Area */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-3.5 scrollbar-none bg-slate-50/50 dark:bg-[#050a18]/60">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-2.5 items-end ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        {msg.role === 'bot' && (
                          <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0 mb-1">
                            <Bot className="w-3.5 h-3.5" />
                          </div>
                        )}

                        <div
                          className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed font-medium whitespace-pre-line ${
                            msg.role === 'user'
                              ? 'bg-violet-600 dark:bg-[#4338ca] text-white rounded-br-sm shadow-md'
                              : 'bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/60 rounded-bl-sm shadow-sm'
                          }`}
                        >
                          {msg.text}

                          {/* Grounded Source Citations */}
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-700/60 text-[10px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-cyan-600 dark:text-cyan-400">📚 Source Reference:</span>
                              {msg.sources.map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 font-semibold">
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {msg.role === 'user' && (
                          <img
                            src={courageImg}
                            alt="User"
                            className="w-6 h-6 rounded-full object-cover border border-violet-300 dark:border-indigo-400/40 flex-shrink-0 mb-1"
                          />
                        )}
                      </div>
                    ))}

                    {isTyping && (
                      <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                        <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex gap-1 bg-white dark:bg-[#0f172a] px-3 py-2 rounded-2xl border border-slate-200 dark:border-slate-700/60">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Bar */}
                  <form
                    onSubmit={handleSendMessage}
                    className="p-3 border-t border-slate-100 dark:border-white/10 bg-white dark:bg-[#0a1128]/80 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Ask anything..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="flex-1 bg-slate-100 dark:bg-[#050a18] border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#00D284] transition-all font-medium"
                    />
                    <button
                      type="submit"
                      disabled={!inputValue.trim()}
                      className="w-9 h-9 rounded-full bg-[#00D284] hover:bg-emerald-500 disabled:opacity-50 text-slate-950 flex items-center justify-center shadow-md transition-all flex-shrink-0 font-bold"
                    >
                      <Send className="w-4 h-4 ml-0.5" />
                    </button>
                  </form>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          2. CORE CAPABILITIES (4 CARDS WITH MINI CHARTS)
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-[#030712] border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300 relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center mb-14">
            <div className="text-[11px] font-black uppercase tracking-widest text-emerald-600 dark:text-cyan-400 mb-2">
              CORE CAPABILITIES
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
              Powered by Cutting-Edge AI
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
              Everything you need to learn faster, deeper, and smarter.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Card 1: Adaptive Learning */}
            <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#070d1e]/80 border border-emerald-300/80 dark:border-emerald-500/30 p-6 flex flex-col justify-between hover:border-emerald-500 transition-all shadow-sm hover:shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-full bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
                  <Brain className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Adaptive Learning</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  AI adjusts to your individual pace, style, and knowledge gaps in real time.
                </p>
              </div>

              <div className="mt-8 flex items-end justify-between">
                <div>
                  <div className="text-xl font-black text-emerald-600 dark:text-[#00E599]">95%</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Accuracy</div>
                </div>
                {/* Mini Wave Graph */}
                <svg className="w-20 h-8 text-emerald-500 dark:text-emerald-400 stroke-current" fill="none" viewBox="0 0 80 30">
                  <path d="M0 25 Q 20 5, 40 20 T 80 5" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Card 2: 24/7 Instant Support */}
            <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#070d1e]/80 border border-blue-300/80 dark:border-blue-500/30 p-6 flex flex-col justify-between hover:border-blue-500 transition-all shadow-sm hover:shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-500/15 border border-blue-300 dark:border-blue-500/40 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">24/7 Instant Support</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  Ask any question, anytime. Our AI responds in under 2 seconds with precise answers.
                </p>
              </div>

              <div className="mt-8 flex items-end justify-between">
                <div>
                  <div className="text-xl font-black text-blue-600 dark:text-cyan-400">&lt;2s</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Response Time</div>
                </div>
                {/* Mini Wave Graph */}
                <svg className="w-20 h-8 text-blue-500 dark:text-cyan-400 stroke-current" fill="none" viewBox="0 0 80 30">
                  <path d="M0 20 Q 25 30, 50 10 T 80 5" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Card 3: Personalized Content */}
            <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#070d1e]/80 border border-violet-300/80 dark:border-violet-500/30 p-6 flex flex-col justify-between hover:border-violet-500 transition-all shadow-sm hover:shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-full bg-violet-100 dark:bg-violet-500/15 border border-violet-300 dark:border-violet-500/40 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Personalized Content</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  Over 1,000 resources curated for you from video labs to reading modules and quizzes.
                </p>
              </div>

              <div className="mt-8 flex items-end justify-between">
                <div>
                  <div className="text-xl font-black text-violet-600 dark:text-violet-400">1000+</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Resources</div>
                </div>
                {/* Mini Bar Chart */}
                <div className="flex items-end gap-1 h-7">
                  {[40, 65, 50, 85, 75, 100].map((h, i) => (
                    <div key={i} style={{ height: `${h}%` }} className="w-2 bg-violet-600 dark:bg-violet-500 rounded-t-sm" />
                  ))}
                </div>
              </div>
            </div>

            {/* Card 4: Progress Analytics */}
            <div className="rounded-2xl bg-[#f8fafc] dark:bg-[#070d1e]/80 border border-amber-300/80 dark:border-amber-500/30 p-6 flex flex-col justify-between hover:border-amber-500 transition-all shadow-sm hover:shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-full bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
                  <PieChart className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Progress Analytics</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  Track your mastery, strengths and gaps with real-time dashboards and weekly reports.
                </p>
              </div>

              <div className="mt-8 flex items-end justify-between">
                <div>
                  <div className="text-xl font-black text-amber-600 dark:text-amber-400">Live</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Dashboard</div>
                </div>
                {/* Mini Wave Line */}
                <svg className="w-20 h-8 text-amber-500 dark:text-amber-400 stroke-current" fill="none" viewBox="0 0 80 30">
                  <path d="M0 25 Q 30 5, 55 18 T 80 8" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════
          3. WHAT IT CAN DO (4 HORIZONTAL CARDS)
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-slate-50 dark:bg-[#020617] border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300 relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center mb-14">
            <div className="text-[11px] font-black uppercase tracking-widest text-emerald-600 dark:text-cyan-400 mb-2">
              WHAT IT CAN DO
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Your AI Tutor Does It All
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Card 1: Concept Explanation */}
            <div className="rounded-2xl bg-white dark:bg-[#070d1e]/90 border border-slate-200/90 dark:border-slate-700/60 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 border border-cyan-300 dark:border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Concept Explanation</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-5">
                  Break down any complex topic into clear, digestible explanations with examples.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                {['Physics formulas', 'Programming logic', 'Circuit theory'].map(pill => (
                  <span key={pill} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Card 2: Problem Solving */}
            <div className="rounded-2xl bg-white dark:bg-[#070d1e]/90 border border-slate-200/90 dark:border-slate-700/60 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-300 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                  <Puzzle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Problem Solving</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-5">
                  Walk through challenging problems step-by-step with guided solution strategies.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                {['Coding challenges', 'Engineering design', 'Math proofs'].map(pill => (
                  <span key={pill} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30">
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Card 3: Project Guidance */}
            <div className="rounded-2xl bg-white dark:bg-[#070d1e]/90 border border-slate-200/90 dark:border-slate-700/60 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-500/10 border border-violet-300 dark:border-violet-500/30 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Project Guidance</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-5">
                  Get live mentorship during hands-on hardware builds, coding, or data projects.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                {['Robotics builds', 'Web apps', 'Data pipelines'].map(pill => (
                  <span key={pill} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-500/30">
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Card 4: Collaborative Study */}
            <div className="rounded-2xl bg-white dark:bg-[#070d1e]/90 border border-slate-200/90 dark:border-slate-700/60 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Collaborative Study</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-5">
                  Connect with your peers through AI-moderated group sessions and shared boards.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                {['Study groups', 'Peer reviews', 'Knowledge sharing'].map(pill => (
                  <span key={pill} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
                    {pill}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════
          4. UNIFIED ANALYTICS DASHBOARD (3 COLUMNS)
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-[#030712] border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300 relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="rounded-3xl bg-[#f8fafc] dark:bg-[#070d1e]/90 border border-slate-200 dark:border-slate-700/60 p-8 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Col 1: 4 Circular Ring Gauges */}
              <div className="lg:col-span-4 pr-0 lg:pr-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 pb-8 lg:pb-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Learning Performance</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Real-time analytics dashboard</p>

                <div className="grid grid-cols-4 gap-3 text-center">
                  {[
                    { label: 'Understanding', pct: '92%', color: 'border-emerald-500 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400' },
                    { label: 'Retention', pct: '87%', color: 'border-blue-500 dark:border-blue-400 text-blue-600 dark:text-blue-400' },
                    { label: 'Engagement', pct: '95%', color: 'border-violet-500 dark:border-violet-400 text-violet-600 dark:text-violet-400' },
                    { label: 'Completion', pct: '78%', color: 'border-amber-500 dark:border-amber-400 text-amber-600 dark:text-amber-400' }
                  ].map(g => (
                    <div key={g.label} className="flex flex-col items-center">
                      <div className={`w-14 h-14 rounded-full border-4 ${g.color} flex items-center justify-center font-black text-xs mb-2 shadow-sm bg-white dark:bg-transparent`}>
                        {g.pct}
                      </div>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold">{g.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Col 2: Global Learners Map */}
              <div className="lg:col-span-4 px-0 lg:px-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 pb-8 lg:pb-0 text-center">
                
                {/* World Map Holographic Illustration */}
                <div className="relative h-28 w-full flex items-center justify-center opacity-90 mb-3">
                  <svg viewBox="0 0 400 180" className="w-full h-full text-cyan-600/30 dark:text-cyan-500/40 fill-current">
                    <circle cx="90" cy="50" r="3" className="fill-cyan-500 animate-ping" />
                    <circle cx="90" cy="50" r="3" className="fill-cyan-500" />
                    <circle cx="180" cy="40" r="3" className="fill-emerald-500" />
                    <circle cx="210" cy="70" r="3" className="fill-violet-500 animate-ping" />
                    <circle cx="210" cy="70" r="3" className="fill-violet-500" />
                    <circle cx="290" cy="80" r="3" className="fill-amber-500" />
                    <circle cx="340" cy="130" r="3" className="fill-emerald-500" />
                    {/* Abstract continent shapes */}
                    <path d="M40 30 Q 80 10 120 40 T 140 100 T 80 130 Z" opacity="0.3" />
                    <path d="M170 30 Q 240 15 280 50 T 260 110 T 200 120 Z" opacity="0.3" />
                    <path d="M300 70 Q 360 60 380 100 T 320 150 Z" opacity="0.3" />
                  </svg>
                </div>

                <div className="text-sm font-black text-slate-900 dark:text-white mb-0.5">
                  <span className="text-emerald-600 dark:text-[#00E599]">1,247 </span>
                  <span>students active</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">Learning right now across 14 countries</div>

                {/* Country flags */}
                <div className="flex items-center justify-center gap-1.5 text-base">
                  <span>🇺🇸</span>
                  <span>🇬🇧</span>
                  <span>🇨🇦</span>
                  <span>🇳🇬</span>
                  <span>🇮🇳</span>
                  <span>🇿🇦</span>
                  <span>🇦🇪</span>
                </div>
              </div>

              {/* Col 3: Weekly Sessions Graph */}
              <div className="lg:col-span-4 pl-0 lg:pl-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Weekly Sessions</h3>
                
                {/* Days Headers */}
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-bold mb-3 mt-4">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, idx) => (
                    <span key={idx} className={idx === 3 ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 px-1.5 py-0.5 rounded-full' : ''}>
                      {d}
                    </span>
                  ))}
                </div>

                {/* Climbing Line Graph */}
                <div className="relative h-20 w-full flex items-end">
                  <svg viewBox="0 0 200 70" className="w-full h-full stroke-emerald-500 dark:stroke-emerald-400" fill="none">
                    <path
                      d="M0 50 Q 30 65, 60 40 T 120 45 T 160 30 T 200 10"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="200" cy="10" r="4" className="fill-emerald-500 dark:fill-[#00E599]" />
                  </svg>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════
          5. STUDENT REVIEWS / STUDENTS LOVE IT
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-slate-50 dark:bg-[#020617] border-b border-slate-200/80 dark:border-white/[0.06] transition-colors duration-300 relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center mb-14">
            <div className="text-[11px] font-black uppercase tracking-widest text-emerald-600 dark:text-cyan-400 mb-2">
              STUDENT REVIEWS
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Students Love It
            </h2>
          </div>

          <div className="relative max-w-6xl mx-auto flex items-center gap-4">
            
            {/* Left Nav Arrow */}
            <button
              onClick={() => setCurrentTestimonial(prev => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1))}
              className="w-10 h-10 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 shadow-sm transition-all flex-shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* 3 Review Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-white dark:bg-[#070d1e]/90 border border-slate-200/90 dark:border-slate-700/60 p-6 flex flex-col justify-between shadow-md"
                >
                  <div>
                    <div className="flex gap-1 text-amber-400 mb-3 text-sm">
                      ★★★★★
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal mb-5">
                      "{t.text}"
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                    <div className={`w-8 h-8 rounded-full ${t.color} text-white font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-sm`}>
                      {t.initial}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Nav Arrow */}
            <button
              onClick={() => setCurrentTestimonial(prev => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1))}
              className="w-10 h-10 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 shadow-sm transition-all flex-shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════
          6. BOTTOM CALL TO ACTION BANNER
      ══════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-[#030712] transition-colors duration-300 relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-700 to-cyan-600 dark:from-[#070d1e] dark:via-[#09153a] dark:to-[#081b2e] border border-slate-200/50 dark:border-slate-700/60 p-10 sm:p-14 relative overflow-hidden shadow-2xl">
            
            <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
              
              {/* Left text */}
              <div className="lg:col-span-8">
                <div className="text-[11px] font-black uppercase tracking-widest text-cyan-200 dark:text-cyan-400 mb-2">
                  START YOUR JOURNEY TODAY
                </div>
                <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                  Ready to Learn with AI?
                </h2>
                <p className="text-white/85 dark:text-slate-300 text-sm sm:text-base mb-8 max-w-xl font-normal">
                  Join over 1,000 students already mastering tech with BLOOMI. <span className="text-white dark:text-[#00E599] font-bold underline">Free to start</span>, transformative from day one.
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <Link to="/register">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="px-7 py-3.5 rounded-xl font-extrabold text-violet-700 dark:text-white text-sm bg-white dark:bg-gradient-to-r dark:from-[#00D284] dark:via-emerald-500 dark:to-[#6366F1] shadow-lg shadow-black/10 dark:shadow-emerald-500/20 flex items-center gap-2"
                    >
                      <span>Start Learning Free</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </Link>
                  <Link to="/courses">
                    <button className="px-6 py-3.5 rounded-xl font-bold text-white text-sm bg-white/10 dark:bg-white/[0.04] border border-white/25 dark:border-white/15 hover:bg-white/20 dark:hover:bg-white/10 transition-colors">
                      View Courses
                    </button>
                  </Link>
                </div>
              </div>

              {/* Right: 3D Hologram Graduation Cap on Books */}
              <div className="lg:col-span-4 flex items-center justify-center">
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <div className="absolute inset-0 bg-cyan-400/20 dark:bg-cyan-500/20 rounded-full blur-2xl" />
                  <div className="relative z-10 flex flex-col items-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-28 h-28 text-white dark:text-cyan-300 drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] dark:drop-shadow-[0_0_20px_#00E599]">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                      <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                    </svg>
                    {/* Glowing Platform Base */}
                    <div className="w-36 h-4 bg-white/30 dark:bg-cyan-500/30 rounded-full blur-xs border border-white/40 dark:border-cyan-400/40 -mt-2" />
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ── Tutor Auto-Train Knowledge Base Modal ── */}
      <AnimatePresence>
        {showUploadModal && (
          <KnowledgeBaseModal
            courses={courses}
            onClose={() => setShowUploadModal(false)}
            onUploaded={(doc) => {
              setMessages(prev => [
                ...prev,
                {
                  id: Date.now(),
                  role: 'bot',
                  text: `⚡ Knowledge Base updated with **${doc.title}**! The AI Tutor is now auto-trained on this material and ready for student questions.`
                }
              ]);
            }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}


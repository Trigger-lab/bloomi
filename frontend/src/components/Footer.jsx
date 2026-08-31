import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram, ArrowRight, Zap, Send, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from '../assets/minilogo.png';

const FooterCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let h = (canvas.height = canvas.parentElement?.clientHeight || 450);
    let animationId;
    let isVisible = true;

    const isDark = () => document.documentElement.classList.contains('dark');

    const particles = [];
    const count = 35;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.8,
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    const draw = () => {
      if (!isVisible) {
        animationId = null;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      const dark = isDark();

      ctx.fillStyle = dark ? '#a78bfa' : '#6d28d9';
      ctx.strokeStyle = dark ? 'rgba(167, 139, 250, 0.12)' : 'rgba(109, 40, 217, 0.08)';

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.globalAlpha = dark ? p.alpha : p.alpha * 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        // Connect nearby particles
        for (let j = i + 1; j < count; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 100) {
            ctx.globalAlpha = (1 - dist / 100) * (dark ? 0.15 : 0.08);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(draw);
    };

    const handleResize = () => {
      if (!canvas.parentElement) return;
      w = canvas.width = canvas.parentElement.clientWidth || window.innerWidth;
      h = canvas.height = canvas.parentElement.clientHeight || 450;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !animationId) {
          animationId = requestAnimationFrame(draw);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', handleResize, { passive: true });
    animationId = requestAnimationFrame(draw);

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

const Footer = () => {
  const links = {
    Platform: [
      { name: 'Courses', href: '/courses' },
      { name: 'AI Tutor', href: '/ai-tutor' },
      { name: 'Blog', href: '/blog' },
      { name: 'About', href: '/about' }
    ],
    Resources: [
      { name: 'Arduino Kits', href: '/courses' },
      { name: 'Rocketry Kits', href: '/courses' },
      { name: 'Incubation', href: '/about' },
      { name: 'Training', href: '/courses' }
    ],
    Legal: [
      { name: 'Terms of Service', href: '/about' },
      { name: 'Privacy Policy', href: '/about' },
      { name: 'Cookie Policy', href: '/about' },
      { name: 'Help Center', href: '/contact' }
    ]
  };

  const socials = [
    { Icon: Facebook,  href: '#', label: 'Facebook',  color: 'hover:bg-blue-600' },
    { Icon: Twitter,   href: '#', label: 'Twitter',   color: 'hover:bg-sky-500' },
    { Icon: Linkedin,  href: '#', label: 'LinkedIn',  color: 'hover:bg-blue-700' },
    { Icon: Instagram, href: '#', label: 'Instagram', color: 'hover:bg-pink-600' }
  ];

  return (
    <footer className="relative bg-[#f8fafc] dark:bg-[#04050a] transition-colors duration-300 overflow-hidden pt-16 pb-10">
      {/* Background Animated Stardust Canvas */}
      <FooterCanvas />

      {/* Ambient background glows */}
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[250px] bg-violet-600/10 dark:bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[250px] bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 pb-14">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <img src={logo} alt="BLOOMI" className="w-6 h-6 object-contain" />
              </div>
              <span className="font-extrabold text-gradient text-2xl tracking-tight">BLOOMI</span>
            </Link>

            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed max-w-sm">
              Empowering the next generation of innovators with intelligent AI mentorship, hands-on robotics hardware, and cutting-edge digital education.
            </p>

            <div className="space-y-3 pt-2">
              {[
                { Icon: Mail, text: 'hello@bloomiproject.co.zw', href: 'mailto:hello@bloomiproject.co.zw' },
                { Icon: Phone, text: '+263 78 709 6488', href: 'tel:+263787096488' },
                { Icon: MapPin, text: 'Harare, Zimbabwe', href: null }
              ].map(({ Icon, text, href }) => (
                <div key={text} className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
                  <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center text-violet-600 dark:text-violet-400 flex-shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  {href ? (
                    <a href={href} className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors">
                      {text}
                    </a>
                  ) : (
                    <span>{text}</span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              {socials.map(({ Icon, href, label, color }) => (
                <motion.a
                  key={label}
                  href={href}
                  aria-label={label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`w-9 h-9 rounded-xl bg-white dark:bg-white/[0.06] border border-black/6 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400 ${color} hover:text-white hover:border-transparent transition-all shadow-sm`}
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title} className="space-y-4">
              <h4 className="text-slate-900 dark:text-white font-bold text-sm tracking-wide uppercase">
                {title}
              </h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className="text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-cyan-300 text-sm transition-colors flex items-center gap-1.5 group"
                    >
                      <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-violet-500 transition-all duration-200" />
                      <span>{item.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Newsletter Section */}
        <div className="py-8 my-6 rounded-3xl bg-white/70 dark:bg-white/[0.03] border border-black/5 dark:border-white/[0.06] backdrop-blur-xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Send className="w-3.5 h-3.5" />
                <span>Stay In The Loop</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                Get updates on new courses, AI features, and events.
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
                No spam, unsubscribe anytime with one click.
              </p>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2.5 w-full lg:w-auto">
              <input
                type="email"
                placeholder="Enter your email address"
                className="input-field w-full sm:w-72 py-3 px-4 text-sm bg-white dark:bg-white/[0.06] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-white/30 rounded-xl focus:border-violet-500"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="btn-gradient px-6 py-3 text-sm font-bold rounded-xl whitespace-nowrap shadow-lg shadow-violet-600/25 flex items-center gap-2"
              >
                <Zap className="w-3.5 h-3.5" /> Subscribe
              </motion.button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} BLOOMI Platform. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> by AREIC Technologies · Powered by AI
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;

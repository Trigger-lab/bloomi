import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogOut, User, Zap, Bell, Shield, Sun, Moon, LayoutDashboard, MessageSquare } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getUnreadCounts } from '../services/api';
import logo from '../assets/minilogo.png';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const { dark, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const pollRef = useRef(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setUnread(0); return; }
    const fetch = () => getUnreadCounts().then((d) => setUnread(d?.total ?? 0)).catch(() => {});
    fetch();
    pollRef.current = setInterval(fetch, 30_000);
    return () => clearInterval(pollRef.current);
  }, [isAuthenticated]);

  useEffect(() => { setIsOpen(false); }, [location.pathname]);

  const navItems = [
    { name: 'Home',     href: '/' },
    { name: 'About',    href: '/about' },
    { name: 'Courses',  href: '/courses' },
    { name: 'AI Tutor', href: '/ai-tutor' },
    { name: 'Code IDE', href: '/code' },
    { name: 'Blog',     href: '/blog' },
    { name: 'Contact',  href: '/contact' },
  ];

  const isActive = (href) => location.pathname === href;

  const handleLogout = async () => { await logout(); navigate('/'); };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/92 dark:bg-[#030306]/90 backdrop-blur-2xl border-b border-black/5 dark:border-transparent shadow-lg shadow-black/5 dark:shadow-none'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/">
            <motion.div whileHover={{ scale: 1.04 }} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center shadow-md">
                <img src={logo} alt="BLOOMI" className="w-6 h-6 object-contain" />
              </div>
              <span className={`font-bold text-lg hidden sm:block tracking-tight transition-all duration-300 ${scrolled ? 'text-gradient' : 'text-main'}`}>
                BLOOMI
              </span>
            </motion.div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navItems.map((item) => (
              <Link key={item.name} to={item.href}>
                <motion.span
                  whileHover={{ y: -1 }}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 block ${
                    isActive(item.href)
                      ? 'text-violet-600 dark:text-violet-400'
                      : 'text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  {isActive(item.href) && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 bg-violet-50 dark:bg-violet-500/10 rounded-lg border border-violet-200 dark:border-violet-500/20"
                    />
                  )}
                  <span className="relative z-10">{item.name}</span>
                </motion.span>
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2">
            {/* Theme toggle */}
            <motion.button
              onClick={toggle}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-sub hover:text-main hover:bg-black/6 dark:hover:bg-white/8 border border-transparent hover:border-black/8 dark:hover:border-white/10 transition-all duration-200"
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.button>

            {isAuthenticated ? (
              <>
                {(user?.is_staff || user?.is_superuser) && (
                  <Link to="/admin">
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 transition-all"
                      title="Admin Panel"
                    >
                      <Shield className="w-4 h-4" />
                    </motion.button>
                  </Link>
                )}
                {/* Dashboard */}
                <Link to="/dashboard">
                  <motion.button
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8 border border-transparent hover:border-black/8 dark:hover:border-white/10 transition-all"
                    title="Dashboard"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                  </motion.button>
                </Link>

                {/* Chat with unread badge */}
                <Link to="/chat">
                  <motion.button
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className="relative w-9 h-9 rounded-xl flex items-center justify-center text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8 border border-transparent hover:border-black/8 dark:hover:border-white/10 transition-all"
                    title="Chat"
                  >
                    <MessageSquare className="w-4 h-4" />
                    {unread > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] bg-violet-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </motion.button>
                </Link>

                {/* Instructor profile link */}
                {!user?.is_superuser && (
                  <Link to="/instructor/profile">
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 transition-all"
                      title="My Profile"
                    >
                      <User className="w-4 h-4" />
                    </motion.button>
                  </Link>
                )}
                <button className="w-9 h-9 rounded-xl flex items-center justify-center text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8 transition-all">
                  <Bell className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 pl-2 border-l border-black/8 dark:border-white/8">
                  <div className="w-7 h-7 rounded-full bg-violet-700 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm text-main font-medium">{user?.full_name?.split(' ')[0] || 'User'}</span>
                </div>
                <motion.button
                  onClick={handleLogout}
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="ml-1 px-3.5 py-2 rounded-xl text-sm font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border border-transparent hover:border-red-200 dark:hover:border-red-500/20 transition-all flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </motion.button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <button className="px-4 py-2 rounded-xl text-sm font-medium text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8 transition-all">
                    Sign In
                  </button>
                </Link>
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="btn-primary text-sm px-5 py-2"
                  >
                    <Zap className="w-3.5 h-3.5" /> Get Started
                  </motion.button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile: theme + hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8 transition-all"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsOpen(!isOpen)}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8 transition-all"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden overflow-hidden bg-white/95 dark:bg-black/90 backdrop-blur-xl border-t border-black/8 dark:border-white/8"
          >
            <div className="px-4 py-5 space-y-1">
              {navItems.map((item, i) => (
                <motion.div key={item.name} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                  <Link to={item.href}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive(item.href)
                        ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20'
                        : 'text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/8'
                    }`}
                  >
                    {item.name}
                  </Link>
                </motion.div>
              ))}

              <div className="pt-3 border-t border-black/8 dark:border-white/8 space-y-2">
                {isAuthenticated ? (
                  <>
                    {(user?.is_staff || user?.is_superuser) && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                        <Shield className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/6 transition-all">
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <Link to="/chat" className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium text-sub hover:text-main hover:bg-black/5 dark:hover:bg-white/6 transition-all">
                      <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Chat</span>
                      {unread > 0 && (
                        <span className="min-w-[20px] h-5 bg-violet-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                          {unread > 9 ? '9+' : unread}
                        </span>
                      )}
                    </Link>
                    <button onClick={handleLogout}
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-left"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block text-center px-4 py-2.5 rounded-xl text-sm font-medium text-sub border border-black/10 dark:border-white/10 hover:bg-black/4 dark:hover:bg-white/5 transition-all">
                      Sign In
                    </Link>
                    <Link to="/register" className="block text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-700">
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;

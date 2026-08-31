import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import About from './pages/About';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import AITutor from './pages/AITutor';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';
import InstructorProfile from './pages/InstructorProfile';
import Dashboard from './pages/Dashboard';
import MyCourses from './pages/MyCourses';
import Chat from './pages/Chat';
import CodeLab from './pages/CodeLab';
import LiveMeeting from './pages/LiveMeeting';

gsap.registerPlugin(ScrollTrigger);

const AUTH_ROUTES = ['/login', '/register'];
const NO_LAYOUT_ROUTES = ['/login', '/register', '/admin', '/instructor/profile', '/live', '/dashboard', '/my-courses'];

const AppContent = () => {
  const location = useLocation();
  const hideLayout = NO_LAYOUT_ROUTES.some(p => location.pathname.startsWith(p));
  const hideFooter = hideLayout || location.pathname.startsWith('/chat') || location.pathname.startsWith('/live');

  useEffect(() => {
    gsap.utils.toArray('.animate-on-scroll').forEach((el) => {
      gsap.fromTo(el,
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 0.8,
          scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' }
        }
      );
    });
  }, [location.pathname]);

  return (
    <div className="App min-h-screen bg-page">
      {!hideLayout && <Navbar />}

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/ai-tutor" element={<AITutor />} />
            <Route path="/code" element={<CodeLab />} />
            <Route path="/live" element={<LiveMeeting />} />
            <Route path="/live/:meetingId" element={<LiveMeeting />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/instructor/profile" element={<InstructorProfile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/my-courses" element={<MyCourses />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/chat/:roomId" element={<Chat />} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      {!hideFooter && <Footer />}
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

import { forwardRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Linkedin, Twitter, Mail, Star, Users, UserCircle2 } from 'lucide-react';
import { getInstructors } from '../../services/api';
import bgWeb from '../../assets/Web.jpg';

const BASE_URL = 'http://localhost:8000';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = {
  hidden: { opacity: 0, y: 40 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

const ExpertsSection = forwardRef((props, ref) => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInstructors()
      .then((data) => setInstructors(Array.isArray(data) ? data : []))
      .catch(() => setInstructors([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section ref={ref} className="relative py-28 bg-[#edf4fc] dark:bg-[#070812] transition-colors duration-300 overflow-hidden">
      {/* Background imagery with gradient overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 dark:opacity-20 mix-blend-luminosity scale-105 pointer-events-none"
        style={{ backgroundImage: `url('${bgWeb}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#eaf1fb]/90 via-[#edf4fc]/95 to-[#eaf1fb]/90 dark:from-[#070814] dark:via-[#080918]/90 dark:to-[#05060b] pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-sky-400/10 dark:bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-10 left-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }} transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="section-label mb-5 mx-auto w-fit flex items-center gap-2">
            <Users className="w-3.5 h-3.5" />
            Our Instructors
          </div>
          <h2 className="text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
            Learn from the{' '}
            <span className="text-gradient">best in the field</span>
          </h2>
          <p className="text-gray-600 dark:text-white/70 text-lg max-w-2xl mx-auto mb-6">
            Our instructors are industry practitioners who bring real-world expertise into every lesson.
          </p>
          <div className="flex items-center justify-center gap-8 text-sm text-gray-500 dark:text-white/40">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium">All Verified Experts</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse animation-delay-200" />
              <span className="font-medium">Industry Practitioners</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse animation-delay-400" />
              <span className="font-medium">Globally Recognized</span>
            </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-white/[0.05] border border-black/8 dark:border-white/10 rounded-2xl overflow-hidden animate-pulse">
                <div className="h-64 bg-gray-100 dark:bg-white/10" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-1/2" />
                  <div className="flex gap-2">
                    <div className="h-5 w-16 bg-gray-200 dark:bg-white/10 rounded-full" />
                    <div className="h-5 w-14 bg-gray-200 dark:bg-white/10 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : instructors.length === 0 ? (
          <div className="text-center py-20 text-gray-400 dark:text-white/50">
            <UserCircle2 className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p>No instructors added yet.</p>
          </div>
        ) : (
          <motion.div
            variants={container} initial="hidden" whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {instructors.map((instructor) => (
              <InstructorCard key={instructor.id} instructor={instructor} />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
});

const InstructorCard = ({ instructor }) => {
  const { name, role, photo, tags_list, rating, students_count, linkedin_url, twitter_url, email } = instructor;
  const photoUrl = photo ? (photo.startsWith('http') ? photo : `${BASE_URL}${photo}`) : null;

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group relative bg-white dark:bg-white/[0.06] backdrop-blur-xl border border-black/8 dark:border-white/15 rounded-2xl overflow-hidden hover:border-violet-500/30 dark:hover:border-violet-400/40 hover:bg-white dark:hover:bg-white/[0.10] shadow-md hover:shadow-xl dark:shadow-2xl transition-all duration-300"
    >
      {/* Photo — taller container */}
      <div className="relative h-64 overflow-hidden bg-violet-50 dark:bg-violet-950/40">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <UserCircle2 className="w-20 h-20 text-gray-300 dark:text-white/20" />
          </div>
        )}

        {/* Subtle bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-[#080918] to-transparent pointer-events-none" />

        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur-md border border-black/8 dark:border-white/15 text-xs text-gray-900 dark:text-white">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
          <span className="text-amber-600 dark:text-amber-400 font-semibold">{parseFloat(rating || 5).toFixed(1)}</span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white text-base group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors mb-0.5">
          {name}
        </h3>
        <p className="text-gray-500 dark:text-white/60 text-xs mb-3">{role}</p>

        {tags_list && tags_list.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tags_list.map((t) => (
              <span key={t} className="text-xs px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/25 text-violet-700 dark:text-violet-300 font-medium">
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5 text-gray-400 dark:text-white/40 text-xs mb-4">
          <Users className="w-3 h-3 text-violet-500 dark:text-violet-400" />
          <span>{(students_count || 0).toLocaleString()} students</span>
        </div>

        <div className="flex items-center gap-2 pt-4 border-t border-black/6 dark:border-white/10">
          {linkedin_url && (
            <a href={linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-white/60 hover:text-violet-600 dark:hover:text-white hover:bg-violet-50 dark:hover:bg-violet-600/30 hover:border-violet-200 dark:hover:border-violet-400/40 transition-all duration-200">
              <Linkedin className="w-3.5 h-3.5" />
            </a>
          )}
          {twitter_url && (
            <a href={twitter_url} target="_blank" rel="noopener noreferrer" aria-label="Twitter"
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-white/60 hover:text-violet-600 dark:hover:text-white hover:bg-violet-50 dark:hover:bg-violet-600/30 hover:border-violet-200 dark:hover:border-violet-400/40 transition-all duration-200">
              <Twitter className="w-3.5 h-3.5" />
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} aria-label="Email"
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 border border-black/8 dark:border-white/10 flex items-center justify-center text-gray-500 dark:text-white/60 hover:text-violet-600 dark:hover:text-white hover:bg-violet-50 dark:hover:bg-violet-600/30 hover:border-violet-200 dark:hover:border-violet-400/40 transition-all duration-200">
              <Mail className="w-3.5 h-3.5" />
            </a>
          )}
          {!linkedin_url && !twitter_url && !email && (
            <span className="text-gray-400 dark:text-white/30 text-xs">No socials</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

ExpertsSection.displayName = 'ExpertsSection';
export default ExpertsSection;

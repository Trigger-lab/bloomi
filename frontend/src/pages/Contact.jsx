import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageCircle, User, Facebook, Twitter, Linkedin, Instagram, ChevronDown, Zap, Calendar, Globe } from "lucide-react";

const Contact = () => {
  const [formData, setFormData]   = useState({ firstName: "", lastName: "", email: "", phone: "", subject: "", inquiryType: "General Inquiry", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted]   = useState(false);
  const [openFaq, setOpenFaq]           = useState(null);

  const handleInputChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsSubmitting(false);
    setIsSubmitted(true);
    setTimeout(() => { setIsSubmitted(false); setFormData({ firstName: "", lastName: "", email: "", phone: "", subject: "", inquiryType: "General Inquiry", message: "" }); }, 3000);
  };

  const contactInfo = [
    { icon: Mail,   title: "Email Us",      details: ["hello@bloomiproject.co.zw", "support@bloomiproject.co.zw"], color: "from-blue-500 to-indigo-600",  glow: "shadow-blue-500/20" },
    { icon: Phone,  title: "Call Us",       details: ["+263 71 849 0763", "+263 78 709 6488"],                     color: "from-emerald-500 to-teal-600", glow: "shadow-emerald-500/20" },
    { icon: MapPin, title: "Visit Us",      details: ["123 Education Street", "Harare, Zimbabwe"],                  color: "from-violet-500 to-purple-600",glow: "shadow-violet-500/20" },
    { icon: Clock,  title: "Working Hours", details: ["Mon – Fri: 8:00 – 18:00", "Sat: 9:00 – 16:00"],            color: "from-amber-500 to-orange-600", glow: "shadow-amber-500/20" },
  ];

  const socialLinks = [
    { icon: Facebook,  href: "#", label: "Facebook",  hoverCls: "hover:bg-blue-600 hover:border-blue-600" },
    { icon: Twitter,   href: "#", label: "Twitter",   hoverCls: "hover:bg-sky-500  hover:border-sky-500" },
    { icon: Linkedin,  href: "#", label: "LinkedIn",  hoverCls: "hover:bg-blue-700 hover:border-blue-700" },
    { icon: Instagram, href: "#", label: "Instagram", hoverCls: "hover:bg-pink-600 hover:border-pink-600" },
  ];

  const faqs = [
    { q: "How do I enroll in a course?",              a: "Simply browse our courses, select the one you are interested in, and click the Enroll Now button. You will be guided through the registration process step by step." },
    { q: "Do you offer certificates upon completion?", a: "Yes! All our courses come with industry-recognized certificates that you can proudly add to your resume and LinkedIn profile." },
    { q: "What if I need help during the course?",    a: "Our AI tutor is available 24/7 to help you with any questions. You also have access to our community forum and can reach out to instructors directly." },
    { q: "Can I access courses on mobile devices?",   a: "Absolutely! Our platform is fully responsive and works seamlessly on all devices: desktop, tablet, and mobile." },
    { q: "What payment methods do you accept?",       a: "We accept all major credit cards, PayPal, and various local payment methods depending on your region." },
    { q: "Is there a money-back guarantee?",          a: "Yes, we offer a 30-day money-back guarantee if you are not satisfied with your course experience." },
  ];

  const inputCls = "w-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/12 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-violet-500 dark:focus:border-violet-400 transition-all";

  return (
    <div className="min-h-screen bg-white dark:bg-[#04050a] text-slate-900 dark:text-white font-encode overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative pt-36 pb-20 overflow-hidden mesh-bg">
        <div className="absolute inset-0 grid-bg opacity-25 dark:opacity-40 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-500/10 dark:bg-violet-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="container-custom relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="section-label mb-5 mx-auto w-fit flex items-center gap-2">
              <MessageCircle className="w-3.5 h-3.5" /> Contact · Get In Touch
            </div>
            <h1 className="text-5xl lg:text-7xl font-black tracking-tight mb-5 leading-tight">
              We would Love to <span className="text-gradient">Hear From You</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
              Send us a message and we will get back to you within 24 hours. Our team is always happy to help.
            </p>

            {/* Quick-stat badges */}
            <div className="flex flex-wrap gap-3 justify-center">
              {[{ icon: Zap, text: "24h Response Time" }, { icon: MapPin, text: "Harare, Zimbabwe" }, { icon: Calendar, text: "Support Mon–Sat" }].map(({ icon: Icon, text }) => (
                <span key={text} className="px-4 py-2 rounded-full text-xs font-bold bg-white/80 dark:bg-white/[0.06] backdrop-blur-sm border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 shadow-sm flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-violet-500" /> {text}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CONTACT INFO CARDS ── */}
      <section className="py-16 bg-slate-50 dark:bg-[#070814]">
        <div className="container-custom">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {contactInfo.map((info, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -6, scale: 1.02 }}
                className={"glass-panel rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all group " + info.glow}>
                <div className={"w-14 h-14 rounded-2xl bg-gradient-to-br " + info.color + " flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform"}>
                  <info.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white mb-2">{info.title}</h3>
                {info.details.map((d, j) => <p key={j} className="text-sm text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">{d}</p>)}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FORM + SIDEBAR ── */}
      <section className="py-24 bg-white dark:bg-[#04050a]">
        <div className="container-custom">
          <div className="grid lg:grid-cols-5 gap-10">

            {/* FORM */}
            <motion.div className="lg:col-span-3" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <div className="glass-panel rounded-3xl p-8 sm:p-10 border-l-4 border-violet-500 shadow-xl">
                <div className="mb-8">
                  <div className="section-label mb-3 w-fit flex items-center gap-2"><Send className="w-3.5 h-3.5" /> Send a Message</div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">How Can We Help?</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">Fill out the form below and we will respond within 24 hours.</p>
                </div>

                {isSubmitted ? (
                  <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="text-center py-16">
                    <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Message Sent!</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-semibold">Thank you for reaching out. We will get back to you shortly.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      {[{ name: "firstName", label: "First Name", icon: User, ph: "Your first name" }, { name: "lastName", label: "Last Name", icon: User, ph: "Your last name" }].map(({ name, label, icon: Icon, ph }) => (
                        <div key={name}>
                          <label className="block text-xs font-extrabold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wider">{label}</label>
                          <div className="relative">
                            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            <input type="text" name={name} value={formData[name]} onChange={handleInputChange} className={inputCls + " pl-10"} placeholder={ph} required />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {[{ name: "email", label: "Email Address", icon: Mail, type: "email", ph: "you@example.com" }, { name: "phone", label: "Phone Number", icon: Phone, type: "tel", ph: "+263 78 000 0000" }].map(({ name, label, icon: Icon, type, ph }) => (
                        <div key={name}>
                          <label className="block text-xs font-extrabold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wider">{label}</label>
                          <div className="relative">
                            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            <input type={type} name={name} value={formData[name]} onChange={handleInputChange} className={inputCls + " pl-10"} placeholder={ph} required />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wider">Subject</label>
                      <div className="relative">
                        <MessageCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input type="text" name="subject" value={formData.subject} onChange={handleInputChange} className={inputCls + " pl-10"} placeholder="What is this about?" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wider">Inquiry Type</label>
                      <div className="relative">
                        <select name="inquiryType" value={formData.inquiryType} onChange={handleInputChange} className={inputCls + " appearance-none pr-10 cursor-pointer"}>
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Course Enrollment">Course Enrollment</option>
                          <option value="Technical Support">Technical Support</option>
                          <option value="Partnership">Partnership</option>
                        </select>
                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wider">Message</label>
                      <textarea name="message" value={formData.message} onChange={handleInputChange} rows={6} className={inputCls + " resize-none"} placeholder="Tell us more about your inquiry..." required />
                    </div>
                    <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                      className="btn-gradient w-full py-4 rounded-xl flex items-center justify-center gap-2 font-black text-sm disabled:opacity-60 shadow-lg shadow-violet-600/25">
                      {isSubmitting ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending...</> : <>Send Message <Send className="w-4 h-4" /></>}
                    </motion.button>
                  </form>
                )}
              </div>
            </motion.div>

            {/* SIDEBAR */}
            <motion.div className="lg:col-span-2 space-y-5" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>

              {/* Map Card */}
              <div className="glass-panel rounded-3xl overflow-hidden h-52 relative flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-100 to-cyan-100 dark:from-violet-900/40 dark:to-cyan-900/30" />
                <div className="relative text-center z-10">
                  <motion.div animate={{ y: [-4, 4, -4] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="w-16 h-16 bg-gradient-to-br from-violet-600 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-xl">
                    <MapPin className="w-8 h-8 text-white" />
                  </motion.div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white mb-1">Our Location</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-semibold mb-2">123 Education Street, Harare, ZW</p>
                  <a href="#" className="text-xs font-extrabold text-violet-600 dark:text-violet-400 hover:underline">Get Directions →</a>
                </div>
              </div>

              {/* Why BLOOMI */}
              <div className="glass-panel rounded-3xl p-7 border-l-4 border-emerald-500">
                <h3 className="font-extrabold text-slate-900 dark:text-white mb-5 text-lg">Why Choose BLOOMI?</h3>
                <div className="space-y-3.5">
                  {["Expert instructors with industry experience", "Hands-on learning with real hardware projects", "AI-powered personalized tutoring 24/7", "Globally recognized certifications", "30-day money-back guarantee"].map((f, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-sm text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              <div className="glass-panel rounded-3xl p-7">
                <h3 className="font-extrabold text-slate-900 dark:text-white mb-5 text-lg">Follow Us</h3>
                <div className="grid grid-cols-2 gap-3">
                  {socialLinks.map((s, i) => (
                    <motion.a key={i} href={s.href} aria-label={s.label} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.96 }}
                      className={"flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 transition-all hover:text-white " + s.hoverCls}>
                      <s.icon className="w-4 h-4 flex-shrink-0" />
                      <span className="text-xs font-extrabold">{s.label}</span>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Office Hours */}
              <div className="glass-panel rounded-3xl p-7">
                <h3 className="font-extrabold text-slate-900 dark:text-white mb-5 text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-violet-500" /> Office Hours
                </h3>
                <div className="space-y-3">
                  {[{ day: "Monday – Friday", hours: "8:00 AM – 6:00 PM", active: true }, { day: "Saturday", hours: "9:00 AM – 4:00 PM", active: true }, { day: "Sunday", hours: "Closed", active: false }].map((row, i) => (
                    <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-white/8 last:border-0">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{row.day}</span>
                      <span className={"text-xs font-extrabold px-2.5 py-1 rounded-full " + (row.active ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400" : "bg-slate-100 dark:bg-white/8 text-slate-500")}>{row.hours}</span>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 bg-slate-50 dark:bg-[#070814]">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-14">
            <div className="section-label mb-4 mx-auto w-fit">Frequently Asked Questions</div>
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight">Got <span className="text-gradient">Questions?</span></h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-xl mx-auto font-semibold">Find answers to the most common questions about our platform.</p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05 }}
                className="glass-panel rounded-2xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-violet-50/50 dark:hover:bg-violet-500/5 transition-colors group">
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base pr-4 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">{faq.q}</h3>
                  <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.25 }} className="flex-shrink-0">
                    <ChevronDown className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                  </motion.div>
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: "easeInOut" }}>
                      <div className="px-6 pb-6 text-sm text-slate-600 dark:text-slate-300 font-semibold leading-relaxed border-t border-slate-100 dark:border-white/8 pt-4">{faq.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Contact;

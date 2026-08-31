import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video, VideoOff, Mic, MicOff, ScreenShare, PhoneOff,
  Users, MessageSquare, Send, Settings, Sparkles, Shield,
  Layers, Maximize2, Minimize2, Radio, Check, Copy, Edit3, X
} from 'lucide-react';
import courageImg from '../assets/Courage.jpg';
import bravoImg from '../assets/Bravo.jpg';
import godswillImg from '../assets/Godswill.jpg';

export default function LiveClassroomModal({ courseTitle = 'Robotics & AI Masterclass', hostName = 'Instructor', meetingId = 'bloomi-live-101', onClose }) {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [activeTab, setActiveTab] = useState('video'); // 'video', 'chat', 'whiteboard'
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: hostName, text: 'Welcome everyone! Today we are building the autonomous rover routine.', time: '10:00' },
    { id: 2, sender: 'Alex Chen', text: 'Hi! Ready with the Arduino kit.', time: '10:01' },
  ]);
  const [newMsg, setNewMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  
  const videoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // Start local webcam stream
  useEffect(() => {
    let stream = null;
    async function startCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          mediaStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }
      } catch (err) {
        console.warn('Camera access denied or unavailable in simulation mode:', err);
      }
    }
    startCamera();

    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleToggleVideo = () => {
    if (mediaStreamRef.current) {
      const videoTrack = mediaStreamRef.current.getVideoTracks()[0];
      if (videoTrack) videoTrack.enabled = !isVideoOn;
    }
    setIsVideoOn(!isVideoOn);
  };

  const handleToggleAudio = () => {
    if (mediaStreamRef.current) {
      const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = !isAudioOn;
    }
    setIsAudioOn(!isAudioOn);
  };

  const handleToggleScreenShare = async () => {
    if (!isSharingScreen) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = screenStream;
        }
        setIsSharingScreen(true);
        screenStream.getVideoTracks()[0].onended = () => {
          setIsSharingScreen(false);
        };
      } catch (err) {
        console.warn('Screen sharing cancelled:', err);
      }
    } else {
      setIsSharingScreen(false);
    }
  };

  const handleSendChat = (e) => {
    e?.preventDefault();
    if (!newMsg.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { id: Date.now(), sender: 'You', text: newMsg.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    setNewMsg('');
  };

  const handleCopyMeetingLink = () => {
    navigator.clipboard.writeText(window.location.origin + `/live/${meetingId}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-6xl h-[90vh] bg-[#070b14] border border-slate-700/60 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative"
      >
        
        {/* ── Top Session Header ── */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0d1322] border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-black animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>LIVE CLASSROOM</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-none">{courseTitle}</h2>
              <div className="text-xs text-slate-400 mt-1">Meeting ID: <span className="font-mono text-cyan-400">{meetingId}</span></div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyMeetingLink}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700/60 flex items-center gap-1.5 transition-colors"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Invite Link'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-600/80 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Main Meeting Area (Split between Video Grid & Chat Sidebar) ── */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-[#040711]">
          
          {/* Main Video Viewport (Col 1-9) */}
          <div className="lg:col-span-8 xl:col-span-9 p-4 flex flex-col justify-between overflow-y-auto">
            
            {/* Active Video Screen / Screen Share */}
            <div className="flex-1 relative rounded-2xl bg-[#090e1c] border border-slate-800 overflow-hidden flex items-center justify-center min-h-[340px]">
              
              {isSharingScreen ? (
                <video ref={screenVideoRef} autoPlay playsInline className="w-full h-full object-contain" />
              ) : isVideoOn ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover -scale-x-100" />
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-full bg-violet-600/20 border-2 border-violet-500/40 flex items-center justify-center text-violet-400 text-2xl font-black mb-3">
                    {hostName[0]}
                  </div>
                  <div className="text-base font-bold text-white">{hostName} (Host)</div>
                  <div className="text-xs text-slate-500">Camera is off</div>
                </div>
              )}

              {/* Status Badge in Video Corner */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-bold">
                {!isAudioOn && <MicOff className="w-3.5 h-3.5 text-rose-400" />}
                <span>{hostName} {isSharingScreen ? '(Sharing Screen)' : '(Speaking)'}</span>
              </div>
            </div>

            {/* Participant Video Tiles Row */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
              {[
                { name: 'Alex Chen', img: courageImg, mic: true },
                { name: 'Sara Miller', img: bravoImg, mic: false },
                { name: 'David Kim', img: godswillImg, mic: true },
              ].map((p, idx) => (
                <div key={idx} className="relative h-24 rounded-xl bg-[#0e1628] border border-slate-800 overflow-hidden flex items-center justify-center group">
                  <img src={p.img} alt={p.name} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform" />
                  <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-sm text-[10px] font-bold text-white">
                    <span className="truncate">{p.name}</span>
                    {!p.mic && <MicOff className="w-3 h-3 text-rose-400" />}
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* In-Call Chat & Participants Sidebar (Col 10-12) */}
          <div className="lg:col-span-4 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#070c18] flex flex-col">
            
            {/* Sidebar Tabs */}
            <div className="flex border-b border-slate-800 bg-[#0a1020]">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
                  activeTab === 'chat' ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Class Chat</span>
              </button>
              <button
                onClick={() => setActiveTab('participants')}
                className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
                  activeTab === 'participants' ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Roster (4)</span>
              </button>
            </div>

            {/* Sidebar Content */}
            {activeTab === 'chat' ? (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                
                {/* Chat Messages */}
                <div className="flex-1 p-4 space-y-3 overflow-y-auto scrollbar-none text-xs">
                  {chatMessages.map((m) => (
                    <div key={m.id} className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-1">
                        <span className={m.sender === hostName ? 'text-violet-400' : 'text-cyan-400'}>{m.sender}</span>
                        <span>{m.time}</span>
                      </div>
                      <p className="text-slate-200 leading-relaxed font-normal">{m.text}</p>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendChat} className="p-3 border-t border-slate-800 bg-[#0a1020] flex items-center gap-2">
                  <input
                    type="text"
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder="Send message to class..."
                    className="flex-1 bg-slate-900 border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="w-8 h-8 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white flex items-center justify-center shadow-md flex-shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

              </div>
            ) : (
              <div className="flex-1 p-4 space-y-2.5 overflow-y-auto text-xs">
                {[
                  { name: `${hostName} (Host / Tutor)`, role: 'Instructor', online: true },
                  { name: 'Alex Chen', role: 'Student (16 yrs)', online: true },
                  { name: 'Sara Miller', role: 'Student (18 yrs)', online: true },
                  { name: 'David Kim', role: 'Student (20 yrs)', online: true },
                ].map((u, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xs">
                        {u.name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-white leading-none">{u.name}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{u.role}</div>
                      </div>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

        {/* ── Bottom Call Controls Bar ── */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0d1322] border-t border-slate-800">
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleAudio}
              className={`p-3 rounded-2xl border transition-all ${
                isAudioOn
                  ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                  : 'bg-rose-500/20 border-rose-500/60 text-rose-400'
              }`}
            >
              {isAudioOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <button
              onClick={handleToggleVideo}
              className={`p-3 rounded-2xl border transition-all ${
                isVideoOn
                  ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                  : 'bg-rose-500/20 border-rose-500/60 text-rose-400'
              }`}
            >
              {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            </button>

            <button
              onClick={handleToggleScreenShare}
              className={`p-3 rounded-2xl border transition-all ${
                isSharingScreen
                  ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-400'
                  : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
              }`}
            >
              <ScreenShare className="w-4 h-4" />
            </button>
          </div>

          {/* End / Leave Call */}
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Leave Class</span>
          </button>

        </div>

      </motion.div>
    </div>
  );
}

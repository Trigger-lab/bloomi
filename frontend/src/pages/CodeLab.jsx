import { motion } from 'framer-motion';
import { Terminal, Sparkles, Layers, Cpu, Code2 } from 'lucide-react';
import CodePlayground from '../components/CodePlayground';

export default function CodeLab() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 pt-28 pb-16 px-4 sm:px-6 lg:px-8 font-encode relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-black mb-4">
            <Cpu className="w-3.5 h-3.5" />
            <span>BLOOMI Interactive STEM Coding IDE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
            In-Browser <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400">Code Playground</span>
          </h1>
          
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Write, compile, and simulate code for your 12–22 STEM robotics, Python AI, and embedded hardware courses directly within your browser.
          </p>
        </div>

        {/* IDE Container */}
        <div className="shadow-2xl rounded-3xl overflow-hidden border border-slate-800">
          <CodePlayground />
        </div>

      </div>
    </div>
  );
}

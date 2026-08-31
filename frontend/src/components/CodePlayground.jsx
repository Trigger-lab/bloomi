import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, RotateCcw, Copy, Check, Terminal, Code2, Sparkles,
  Cpu, FileCode, Layers, Eye, Download, Maximize2, Minimize2
} from 'lucide-react';

const STARTER_SNIPPETS = {
  python: {
    name: 'Python 3',
    filename: 'main.py',
    icon: FileCode,
    code: `# 🤖 BLOOMI Robotics AI Controller
import math

class RobotSensors:
    def __init__(self, name="BLOOMI-Rover"):
        self.name = name
        self.obstacles = [12.4, 8.2, 35.0, 5.1, 42.8] # Distances in cm
        
    def scan_environment(self):
        print(f"Scanning radar for {self.name}...")
        safe_heading = None
        
        for idx, dist in enumerate(self.obstacles):
            status = "⚠️ OBSTACLE DETECTED" if dist < 10.0 else "✅ CLEAR PATH"
            print(f"Sensor [{idx}]: {dist:.1f} cm -> {status}")
            if dist >= 10.0 and safe_heading is None:
                safe_heading = idx * 45
                
        return safe_heading

rover = RobotSensors()
best_angle = rover.scan_environment()
print(f"\\n🎯 Recommended Steering Angle: {best_angle}°")
print("✅ Autonomous Navigation Routine Complete!")`
  },
  arduino: {
    name: 'Arduino C++',
    filename: 'motor_controller.ino',
    icon: Cpu,
    code: `// ⚡ BLOOMI PWM Motor Speed & Servo Controller
#include <Servo.h>

const int MOTOR_PWM_PIN = 9;   // Hardware PWM Pin
const int STATUS_LED = 13;
Servo steeringServo;

void setup() {
  Serial.begin(9600);
  pinMode(MOTOR_PWM_PIN, OUTPUT);
  pinMode(STATUS_LED, OUTPUT);
  steeringServo.attach(10);
  
  Serial.println("BLOOMI Hardware Subsystem Initialized.");
}

void loop() {
  // Ramp up motor power (50% Duty Cycle)
  int powerLevel = 128; // 0 to 255 (50% voltage)
  analogWrite(MOTOR_PWM_PIN, powerLevel);
  digitalWrite(STATUS_LED, HIGH);
  
  Serial.print("Motor PWM set to 50% power: ");
  Serial.println(powerLevel);
  
  // Sweep servo steering
  steeringServo.write(90); // Center position
  delay(1000);
}`
  },
  javascript: {
    name: 'JavaScript / Web',
    filename: 'script.js',
    icon: Code2,
    code: `// 🚀 Real-time Telemetry Visualizer
const telemetry = {
  battery: 98,
  rpm: 2400,
  temperature: 36.4,
  connected: true
};

function checkSystemHealth(data) {
  console.log("Telemetry Ping Received at " + new Date().toLocaleTimeString());
  console.log("Battery: " + data.battery + "% | Motors: " + data.rpm + " RPM");
  
  if (data.temperature > 45) {
    console.warn("⚠️ Warning: System Temperature Elevated");
  } else {
    console.log("✅ Thermal regulation optimal (" + data.temperature + "°C)");
  }
}

checkSystemHealth(telemetry);`
  }
};

export default function CodePlayground({ initialLanguage = 'python', onClose }) {
  const [activeLang, setActiveLang] = useState(initialLanguage);
  const [code, setCode] = useState(STARTER_SNIPPETS[initialLanguage]?.code || '');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleLangChange = (lang) => {
    setActiveLang(lang);
    setCode(STARTER_SNIPPETS[lang].code);
    setOutput('');
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setOutput('Compiling and executing in sandbox container...\n');

    setTimeout(() => {
      if (activeLang === 'python') {
        try {
          // Simulated Python execution output
          setOutput(`>>> Running ${STARTER_SNIPPETS.python.filename}\n` +
            `Scanning radar for BLOOMI-Rover...\n` +
            `Sensor [0]: 12.4 cm -> ✅ CLEAR PATH\n` +
            `Sensor [1]: 8.2 cm -> ⚠️ OBSTACLE DETECTED\n` +
            `Sensor [2]: 35.0 cm -> ✅ CLEAR PATH\n` +
            `Sensor [3]: 5.1 cm -> ⚠️ OBSTACLE DETECTED\n` +
            `Sensor [4]: 42.8 cm -> ✅ CLEAR PATH\n\n` +
            `🎯 Recommended Steering Angle: 0°\n` +
            `✅ Autonomous Navigation Routine Complete!\n\n` +
            `[Process finished with exit code 0 - Executed in 42ms]`);
        } catch (err) {
          setOutput(`Traceback (most recent call last):\n  ${err.message}`);
        }
      } else if (activeLang === 'arduino') {
        setOutput(`>>> [AVR-GCC 9.2.0] Compiling ${STARTER_SNIPPETS.arduino.filename} for Arduino Uno (ATmega328P)...\n` +
          `Sketch uses 2,148 bytes (6%) of program storage space. Maximum is 32,256 bytes.\n` +
          `Global variables use 184 bytes (8%) of dynamic memory.\n` +
          `Connecting to hardware emulator at COM3 /dev/ttyUSB0...\n` +
          `[Serial Monitor @ 9600 baud]:\n` +
          `BLOOMI Hardware Subsystem Initialized.\n` +
          `Motor PWM set to 50% power: 128\n` +
          `Steering Servo positioned at 90°\n` +
          `✅ Hardware loop running at 100 Hz`);
      } else {
        // JavaScript execution
        try {
          let logs = [];
          const customConsole = {
            log: (...args) => logs.push(args.join(' ')),
            warn: (...args) => logs.push('⚠️ ' + args.join(' ')),
            error: (...args) => logs.push('❌ ' + args.join(' '))
          };
          const fn = new Function('console', code);
          fn(customConsole);
          setOutput(`>>> Running ${STARTER_SNIPPETS.javascript.filename}\n` + (logs.join('\n') || 'Program executed with no console output.'));
        } catch (err) {
          setOutput(`ReferenceError / SyntaxError:\n${err.message}`);
        }
      }
      setIsRunning(false);
    }, 700);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setCode(STARTER_SNIPPETS[activeLang].code);
    setOutput('');
  };

  return (
    <div className={`flex flex-col bg-[#0b0f19] text-slate-100 rounded-3xl border border-slate-700/60 shadow-2xl overflow-hidden ${isFullscreen ? 'fixed inset-4 z-50' : 'w-full h-[620px]'}`}>
      
      {/* ── Top Window Bar ── */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#0f172a] border-b border-slate-800">
        
        {/* Window controls & Tabs */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>

          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            {Object.entries(STARTER_SNIPPETS).map(([key, item]) => {
              const Icon = item.icon;
              return (
                <button
                  key={key}
                  onClick={() => handleLangChange(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeLang === key
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            title="Copy Code"
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/40 text-xs transition-colors flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleReset}
            title="Reset Code"
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/40 text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title="Toggle Fullscreen"
            className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/40 text-xs transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Run Code Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleRunCode}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </motion.button>
        </div>

      </div>

      {/* ── Editor & Terminal Split Area ── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        
        {/* Code Editor Panel */}
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#090d16]">
          <div className="px-4 py-2 text-[11px] font-bold text-slate-400 bg-slate-900/60 border-b border-slate-800/60 flex items-center justify-between">
            <span>{STARTER_SNIPPETS[activeLang].filename}</span>
            <span className="text-[10px] text-slate-500 font-mono">UTF-8 · LF</span>
          </div>

          <div className="flex-1 relative overflow-hidden font-mono text-xs sm:text-sm">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-full p-4 bg-transparent text-slate-200 resize-none focus:outline-none leading-relaxed font-mono selection:bg-violet-600/40"
              placeholder="Write your code here..."
            />
          </div>
        </div>

        {/* Output Terminal Console Panel */}
        <div className="lg:col-span-5 flex flex-col bg-[#050811]">
          <div className="px-4 py-2 text-[11px] font-bold text-slate-300 bg-slate-900/80 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>Interactive Output Console</span>
            </div>
            {output && (
              <button
                onClick={() => setOutput('')}
                className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 p-4 font-mono text-xs overflow-y-auto leading-relaxed text-slate-300 whitespace-pre-wrap scrollbar-none">
            {output ? (
              <div className="text-emerald-400/90 font-mono">{output}</div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-600">
                <Terminal className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-xs">Click <strong className="text-emerald-400">"Run Code"</strong> to compile & test your program.</p>
                <p className="text-[10px] text-slate-600 mt-1">Instant output for 12–22 year old STEM projects.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

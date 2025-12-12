import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Activity, 
  Heart, 
  Thermometer, 
  MapPin, 
  Volume2, 
  ShieldAlert, 
  Radio, 
  User, 
  Flame, 
  Skull, 
  Phone, 
  WifiOff, 
  Siren,
  Ambulance,
  ShieldCheck,
  Zap,
  MousePointerClick
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import tacticalMap from "@assets/generated_images/dark_tactical_digital_map_interface.png";

// --- Types ---
type Status = "normal" | "warning" | "critical" | "offline";

interface Vitals {
  bpm: number;
  temp: number;
  bpSys: number;
  bpDia: number;
}

interface Environment {
  temp: number;
  noise: number; // dB
  lat: number;
  lng: number;
}

interface Log {
  id: number;
  time: string;
  message: string;
  type: Status;
}

// --- Mock Data Generators ---

const generateVitals = (status: Status, baseVitals: Vitals): Vitals => {
  if (status === "offline") return { bpm: 0, temp: 0, bpSys: 0, bpDia: 0 };
  
  const noise = () => (Math.random() - 0.5) * 5;
  
  let bpm = baseVitals.bpm + noise();
  let temp = baseVitals.temp + (Math.random() - 0.5) * 0.2;
  let bpSys = baseVitals.bpSys + noise();
  let bpDia = baseVitals.bpDia + noise();

  if (status === "warning") {
    bpm += 20;
    bpSys += 15;
    temp += 0.5;
  } else if (status === "critical") {
    bpm += 50;
    bpSys += 30;
    temp += 1.0;
  }

  return {
    bpm: Math.round(bpm),
    temp: Number(temp.toFixed(1)),
    bpSys: Math.round(bpSys),
    bpDia: Math.round(bpDia),
  };
};

const generateEnv = (status: Status, baseEnv: Environment, scenario: string): Environment => {
  if (status === "offline") return baseEnv;

  let temp = baseEnv.temp + (Math.random() - 0.5) * 0.5;
  let noise = baseEnv.noise + (Math.random() - 0.5) * 2;

  if (scenario === "fire") {
    temp += 15 + Math.random() * 5; // Rising temp
    noise += 10;
  } else if (scenario === "combat") {
    noise += 40 + Math.random() * 20; // Gunshots/shouting
    // Heart rate spikes handled in vitals
  }

  return {
    ...baseEnv,
    temp: Number(temp.toFixed(1)),
    noise: Math.round(noise),
  };
};

// --- Components ---

const StatusBadge = ({ status }: { status: Status }) => {
  const styles = {
    normal: "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
    warning: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50 animate-pulse",
    critical: "bg-red-500/20 text-red-400 border-red-500/50 status-pulse-red",
    offline: "bg-gray-500/20 text-gray-400 border-gray-500/50",
  };

  const labels = {
    normal: "متصل - آمن",
    warning: "تنبيه - مراقبة",
    critical: "طوارئ SOS",
    offline: "غير متصل",
  };

  return (
    <div className={`px-4 py-1.5 rounded-full border font-bold tracking-wider text-sm flex items-center gap-2 ${styles[status]}`}>
      <span className={`w-2 h-2 rounded-full ${status === 'critical' ? 'animate-ping bg-current' : 'bg-current'}`} />
      {labels[status]}
    </div>
  );
};

const VitalsChart = ({ data, color }: { data: any[], color: string }) => (
  <div className="h-[60px] w-full mt-2">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <Area 
          type="monotone" 
          dataKey="value" 
          stroke={color} 
          fillOpacity={1} 
          fill={`url(#gradient-${color})`} 
          strokeWidth={2}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

interface BraceletSimulatorProps {
  onSOS: () => void;
  active: boolean;
  scenario: "normal" | "fire" | "combat" | "offline";
  setScenario: (s: "normal" | "fire" | "combat" | "offline") => void;
  vitals: Vitals;
  env: Environment;
  onReset: () => void;
}

const BraceletSimulator = ({ onSOS, active, scenario, setScenario, vitals, env, onReset }: BraceletSimulatorProps) => {
  const [progress, setProgress] = useState(0);
  const [isPressing, setIsPressing] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startPress = () => {
    if (active) return;
    setIsPressing(true);
    setProgress(0);
    
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          onSOS();
          setIsPressing(false);
          return 100;
        }
        return prev + 4;
      });
    }, 120);
  };

  const endPress = () => {
    if (active) return;
    setIsPressing(false);
    setProgress(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const getScreenContent = () => {
    if (active) {
      return (
        <div className="absolute inset-0 bg-red-600 flex flex-col items-center justify-center animate-pulse">
          <ShieldAlert className="h-12 w-12 text-white mb-2" />
          <span className="text-2xl font-black text-white tracking-tighter">SOS</span>
          <span className="text-xs font-bold text-white/80 mt-1">SENT</span>
        </div>
      );
    }
    
    if (isPressing) {
      return (
        <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center z-20">
          <div className="w-20 h-20 relative flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="40" cy="40" r="36" fill="transparent" stroke="#333" strokeWidth="8" />
              <circle 
                cx="40" cy="40" r="36" 
                fill="transparent" 
                stroke="#ef4444" 
                strokeWidth="8" 
                strokeDasharray="226" 
                strokeDashoffset={226 - (226 * progress) / 100}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xl font-bold text-red-500">{Math.ceil((100 - progress) / 33)}s</span>
          </div>
          <span className="text-xs font-bold text-red-500 mt-2 animate-pulse">HOLD SOS</span>
        </div>
      );
    }

    if (scenario === "offline") {
      return (
        <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center">
          <WifiOff className="h-10 w-10 text-zinc-600 mb-2" />
          <span className="text-lg font-bold text-zinc-500">لا إشارة</span>
          <span className="text-xs text-zinc-600 mt-1">NO SIGNAL</span>
          <div className="absolute bottom-4 left-0 right-0 flex justify-center">
            <div className="flex gap-1">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-1 h-3 bg-zinc-700 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (scenario === "fire") {
      return (
        <div className="absolute inset-0 bg-gradient-to-b from-orange-900 to-red-900 flex flex-col items-center justify-center">
          <Flame className="h-10 w-10 text-orange-400 animate-pulse mb-2" />
          <span className="text-lg font-bold text-orange-300">تحذير حراري</span>
          <div className="flex items-center gap-2 mt-2 text-xs font-mono">
            <Thermometer className="h-3 w-3 text-red-400" />
            <span className="text-red-300 font-bold">{env.temp}°C</span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs font-mono text-orange-300">
            <Heart className="h-3 w-3 text-red-400 animate-pulse" />
            <span>{vitals.bpm} BPM</span>
          </div>
        </div>
      );
    }

    if (scenario === "combat") {
      return (
        <div className="absolute inset-0 bg-gradient-to-b from-yellow-900 to-amber-900 flex flex-col items-center justify-center">
          <ShieldAlert className="h-10 w-10 text-yellow-400 animate-bounce mb-2" />
          <span className="text-lg font-bold text-yellow-300">تنبيه أمني</span>
          <div className="flex items-center gap-2 mt-2 text-xs font-mono">
            <Volume2 className="h-3 w-3 text-yellow-400" />
            <span className="text-yellow-300 font-bold">{env.noise} dB</span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs font-mono text-yellow-300">
            <Heart className="h-3 w-3 text-red-400 animate-pulse" />
            <span>{vitals.bpm} BPM</span>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="absolute inset-0 bg-emerald-900/10" />
        <div className="relative z-10 flex flex-col items-center space-y-2">
          <div className="text-5xl font-mono font-bold text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-zinc-400 mt-2">
            <div className="flex items-center gap-1">
              <Heart className="h-3 w-3 text-rose-500 animate-pulse" />
              <span>{vitals.bpm}</span>
            </div>
            <div className="flex items-center gap-1">
              <Activity className="h-3 w-3 text-emerald-500" />
              <span>NORMAL</span>
            </div>
          </div>
        </div>
      </>
    );
  };

  const getScreenBorderClass = () => {
    if (active) return "animate-pulse border-red-900/50";
    if (scenario === "fire") return "border-orange-600/50";
    if (scenario === "combat") return "border-yellow-600/50";
    if (scenario === "offline") return "border-zinc-700/50";
    return "";
  };

  return (
    <div className="w-full py-8 flex flex-col items-center justify-center bg-zinc-900/30 rounded-2xl border border-zinc-800/50 mb-10 relative overflow-hidden group">
      
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800/20 via-transparent to-transparent opacity-50" />
      
      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12 w-full px-8">
        
        {/* Scenario Controls - Left Side */}
        <div className="flex flex-col gap-4 lg:w-1/4">
          <h3 className="text-lg font-display text-zinc-300 flex items-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            محاكاة السيناريوهات
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant={scenario === "normal" ? "default" : "outline"} 
              className={`w-full ${scenario === "normal" ? "bg-emerald-600 hover:bg-emerald-700" : ""}`}
              onClick={onReset}
              data-testid="btn-scenario-normal"
            >
              <Activity className="h-4 w-4 ml-1" />
              طبيعي
            </Button>
            <Button 
              variant={scenario === "offline" ? "default" : "outline"}
              className={`w-full ${scenario === "offline" ? "bg-zinc-600 hover:bg-zinc-700" : ""}`}
              onClick={() => setScenario("offline")}
              data-testid="btn-scenario-offline"
            >
              <WifiOff className="h-4 w-4 ml-1" />
              فقدان إشارة
            </Button>
            <Button 
              variant={scenario === "fire" ? "default" : "outline"}
              className={`w-full ${scenario === "fire" ? "bg-orange-600 hover:bg-orange-700" : ""}`}
              onClick={() => setScenario("fire")}
              data-testid="btn-scenario-fire"
            >
              <Flame className="h-4 w-4 ml-1" />
              حريق
            </Button>
            <Button 
              variant={scenario === "combat" ? "default" : "outline"}
              className={`w-full ${scenario === "combat" ? "bg-yellow-600 hover:bg-yellow-700" : ""}`}
              onClick={() => setScenario("combat")}
              data-testid="btn-scenario-combat"
            >
              <ShieldAlert className="h-4 w-4 ml-1" />
              اشتباك
            </Button>
          </div>
          <p className="text-xs text-zinc-500 text-center mt-2">
            اختر سيناريو لمحاكاة حالة السوار
          </p>
        </div>

        {/* Watch Container - Center */}
        <div className="relative transform scale-100 lg:scale-110 transition-transform duration-500 hover:scale-105 lg:hover:scale-115">
          
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-24 bg-[#4a5d3f] rounded-t-[40px] shadow-inner -z-10" />
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-32 h-24 bg-[#4a5d3f] rounded-b-[40px] shadow-inner -z-10" />

          <div className="w-[180px] h-[220px] bg-[#5e6e48] rounded-[36px] p-4 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8)] relative flex flex-col items-center justify-center border-b-4 border-black/20">
            
            <div className="absolute top-4 left-4 right-4 h-1/3 bg-gradient-to-b from-white/10 to-transparent rounded-t-[24px] pointer-events-none" />

            <div className={`w-full h-full bg-black rounded-[24px] overflow-hidden relative border-4 border-black/30 shadow-inner flex flex-col items-center justify-center transition-colors duration-300 ${getScreenBorderClass()}`}>
              {getScreenContent()}
            </div>

            <button 
              onMouseDown={startPress}
              onMouseUp={endPress}
              onMouseLeave={endPress}
              onTouchStart={startPress}
              onTouchEnd={endPress}
              className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-24 bg-[#e85d34] rounded-r-lg shadow-lg border-l border-black/20 flex items-center justify-center transition-all cursor-pointer ${isPressing ? 'scale-95 brightness-90' : 'hover:brightness-110'}`}
              title="اضغط مطولاً لمدة 3 ثواني لتفعيل الطوارئ"
              data-testid="btn-sos-bracelet"
            >
              <span className="rotate-90 text-[10px] font-bold text-black/40 tracking-[0.2em] translate-x-0.5">SOS</span>
            </button>

          </div>
        </div>

        {/* Status Info - Right Side */}
        <div className="flex flex-col gap-4 lg:w-1/4">
          <h3 className="text-lg font-display text-zinc-300 flex items-center gap-2 mb-2">
            <Activity className="h-5 w-5 text-primary" />
            حالة السوار الحالية
          </h3>
          <div className="bg-zinc-900/50 rounded-lg p-4 border border-zinc-800 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">نبضات القلب</span>
              <span className={`font-mono font-bold ${vitals.bpm > 110 ? 'text-red-500' : 'text-white'}`}>{vitals.bpm} bpm</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">درجة الجسم</span>
              <span className="font-mono font-bold text-white">{vitals.temp}°C</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">الحرارة المحيطة</span>
              <span className={`font-mono font-bold ${env.temp > 45 ? 'text-orange-500' : 'text-white'}`}>{env.temp}°C</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">مستوى الضجيج</span>
              <span className={`font-mono font-bold ${env.noise > 80 ? 'text-yellow-500' : 'text-white'}`}>{env.noise} dB</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-950/50 px-3 py-2 rounded-full border border-zinc-800">
            <MousePointerClick className="h-4 w-4 text-orange-500" />
            اضغط مطولاً (3 ث) على SOS
          </div>
        </div>

      </div>

    </div>
  );
};

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>("normal");
  const [scenario, setScenario] = useState<"normal" | "fire" | "combat" | "offline">("normal");
  const [sosActive, setSosActive] = useState(false);
  
  const [vitals, setVitals] = useState<Vitals>({ bpm: 75, temp: 37.0, bpSys: 120, bpDia: 80 });
  const [env, setEnv] = useState<Environment>({ temp: 32, noise: 45, lat: 24.7136, lng: 46.6753 });
  const [history, setHistory] = useState<{bpm: any[], noise: any[]}>({ bpm: [], noise: [] });

  // Fetch officer data
  const { data: officer } = useQuery<any>({
    queryKey: ["/api/officers/badge/TWQ-8842"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Fetch event logs
  const { data: logs = [] } = useQuery<any[]>({
    queryKey: ["/api/logs"],
    queryFn: async () => {
      const response = await fetch("/api/logs?limit=10");
      if (!response.ok) throw new Error("Failed to fetch logs");
      return response.json();
    },
    refetchInterval: 3000,
  });

  // Create event log mutation
  const createLogMutation = useMutation({
    mutationFn: async (logData: { officerId: string; message: string; type: string }) => {
      const response = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logData),
      });
      if (!response.ok) throw new Error("Failed to create log");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    },
  });

  // Create SOS alert mutation
  const createSosAlertMutation = useMutation({
    mutationFn: async (alertData: any) => {
      const response = await fetch("/api/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(alertData),
      });
      if (!response.ok) throw new Error("Failed to create SOS alert");
      return response.json();
    },
  });

  // Update officer status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`/api/officers/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/officers/badge/TWQ-8842"] });
    },
  });

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // Determine effective status based on scenario and SOS
      let currentStatus: Status = "normal";
      
      if (scenario === "offline") currentStatus = "offline";
      else if (sosActive) currentStatus = "critical";
      else if (scenario === "fire" || scenario === "combat") currentStatus = "warning"; // Scenario starts as warning unless SOS pressed
      
      // Auto-escalate logic for scenarios if not SOS yet
      if (!sosActive && scenario === "fire" && env.temp > 50) currentStatus = "warning"; // Simplified logic
      
      setStatus(currentStatus);

      // Generate Data
      const newVitals = generateVitals(currentStatus, { bpm: 75, temp: 37.0, bpSys: 120, bpDia: 80 });
      const newEnv = generateEnv(currentStatus, { temp: 32, noise: 45, lat: 24.7136, lng: 46.6753 }, scenario);
      
      setVitals(newVitals);
      setEnv(newEnv);

      // Update History
      setHistory(prev => ({
        bpm: [...prev.bpm.slice(-20), { value: newVitals.bpm }],
        noise: [...prev.noise.slice(-20), { value: newEnv.noise }]
      }));

      // Auto-Logs Analysis - Save to database
      if (officer && currentStatus === "warning" && Math.random() > 0.8) {
        addLog("ارتفاع في المؤشرات الحيوية - يرجى التحقق", "warning");
      }
      if (officer && scenario === "fire" && newEnv.temp > 45 && Math.random() > 0.9) {
        addLog("تحذير حراري: درجة الحرارة المحيطة مرتفعة جداً", "warning");
      }
      if (officer && scenario === "combat" && newEnv.noise > 80 && Math.random() > 0.9) {
        addLog("رصد ضجيج عالي (احتمالية إطلاق نار)", "warning");
      }

    }, 1000);

    return () => clearInterval(interval);
  }, [scenario, sosActive, officer]);

  // Update officer status when simulation status changes
  useEffect(() => {
    if (officer && status !== officer.status) {
      updateStatusMutation.mutate({ id: officer.id, status });
    }
  }, [status, officer]);

  const addLog = (message: string, type: Status) => {
    if (!officer) return;
    createLogMutation.mutate({
      officerId: officer.id,
      message,
      type,
    });
  };

  const handleSOS = () => {
    setSosActive(true);
    setStatus("critical");
    addLog("تم تفعيل نداء الاستغاثة SOS يدوياً من قبل العنصر!", "critical");
    
    // Save SOS alert to database
    if (officer) {
      createSosAlertMutation.mutate({
        officerId: officer.id,
        latitude: env.lat.toString(),
        longitude: env.lng.toString(),
        heartRate: vitals.bpm,
        bodyTemp: vitals.temp.toString(),
      });
    }
  };

  const resetSimulation = () => {
    setSosActive(false);
    setScenario("normal");
    setStatus("normal");
    addLog("تم إعادة تعيين النظام - الوضع الطبيعي", "normal");
  };

  const getRecommendation = () => {
    if (status === "offline") return { text: "فقدان الاتصال. تحقق من آخر موقع معروف.", icon: <WifiOff className="h-5 w-5" />, color: "text-gray-400" };
    if (sosActive) return { text: "خطر داهم! مطلوب دعم أمني وطبي عاجل للموقع فوراً.", icon: <Siren className="h-5 w-5 animate-pulse" />, color: "text-red-500 font-bold" };
    if (scenario === "fire") return { text: "اشتباه حريق. إبلاغ الدفاع المدني وتوجيه العنصر للمخرج.", icon: <Flame className="h-5 w-5" />, color: "text-orange-500" };
    if (scenario === "combat") return { text: "اشتباه اشتباك. توجيه دوريات مساندة للموقع.", icon: <ShieldAlert className="h-5 w-5" />, color: "text-yellow-500" };
    return { text: "الحالة مستقرة. استمرار المراقبة الروتينية.", icon: <ShieldCheck className="h-5 w-5" />, color: "text-emerald-500" };
  };

  const rec = getRecommendation();

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-6 font-sans bg-grid-pattern relative overflow-hidden" dir="rtl">
      
      {/* Header */}
      <header className="flex justify-between items-center mb-8 glass-panel p-4 rounded-xl relative z-10">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30">
            <Radio className="h-6 w-6 text-primary animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display tracking-wider">سوار طويق</h1>
            <p className="text-sm text-muted-foreground font-mono">نظام المراقبة والتحكم الميداني v1.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-left hidden md:block">
            <div className="text-xs text-muted-foreground font-mono">توقيت النظام</div>
            <div className="text-xl font-mono font-bold tracking-widest">
              {new Date().toLocaleTimeString('en-US', { hour12: false })}
            </div>
          </div>
          <StatusBadge status={status} />
        </div>
      </header>

      <BraceletSimulator 
        onSOS={handleSOS} 
        active={sosActive} 
        scenario={scenario}
        setScenario={setScenario}
        vitals={vitals}
        env={env}
        onReset={resetSimulation}
      />

      {/* SECTION 2: Operations Center */}
      <div className="mb-4 flex items-center gap-2 text-zinc-500">
        <div className="h-px flex-1 bg-zinc-800"></div>
        <span className="text-sm font-mono tracking-widest uppercase">غرفة العمليات المركزية</span>
        <div className="h-px flex-1 bg-zinc-800"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        
        {/* Left Column: Officer Profile & Controls */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="glass-panel border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                بيانات العنصر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center py-4">
                <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center mb-3 relative">
                  <User className="h-10 w-10 text-zinc-400" />
                  <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-background ${status === 'offline' ? 'bg-gray-500' : 'bg-green-500'}`} />
                </div>
                <h3 className="text-xl font-bold">الرقيب: فهد السالم</h3>
                <p className="text-sm text-muted-foreground font-mono">ID: TWQ-8842</p>
                <Badge variant="outline" className="mt-2 bg-zinc-900/50">وحدة التدخل السريع</Badge>
              </div>
              
              <Separator className="my-4 bg-zinc-800" />
              
              <div className="space-y-3 font-mono text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">فصيلة الدم</span>
                  <span>O+</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">العمر</span>
                  <span>34 سنة</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تاريخ الخدمة</span>
                  <span>8 سنوات</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Siren className="h-5 w-5 text-red-500" />
                إجراءات الطوارئ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="destructive" 
                className={`w-full h-14 text-lg font-bold animate-in fade-in zoom-in duration-300 ${sosActive ? "animate-pulse ring-4 ring-red-500/20" : ""}`}
                onClick={handleSOS}
                data-testid="btn-sos-emergency"
              >
                <Siren className="ml-2 h-6 w-6" />
                تفعيل SOS للطوارئ
              </Button>
              {sosActive && (
                <div className="bg-red-950/30 border border-red-800 rounded-lg p-3 text-center">
                  <p className="text-red-400 font-bold text-sm animate-pulse">
                    نداء استغاثة نشط!
                  </p>
                  <p className="text-red-300/70 text-xs mt-1">
                    تم إرسال الإحداثيات للمركز
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Vitals & Environment */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Recommendation Banner */}
          <motion.div 
            initial={false}
            animate={{ backgroundColor: sosActive ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.05)" }}
            className="rounded-xl border border-zinc-800 p-4 flex items-center justify-between glass-panel"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full bg-zinc-900 border border-zinc-700 ${rec.color}`}>
                {rec.icon}
              </div>
              <div>
                <h4 className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">توصية النظام الآلية</h4>
                <p className={`text-lg font-medium ${rec.color}`}>{rec.text}</p>
              </div>
            </div>
            {sosActive && (
              <Button size="sm" className="bg-red-600 hover:bg-red-700 animate-pulse text-white font-bold">
                إرسال الدعم فوراً
              </Button>
            )}
          </motion.div>

          {/* Vitals Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-zinc-900/50 border-zinc-800 relative overflow-hidden group">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Heart className="h-4 w-4 text-rose-500" />
                    <span className="text-xs font-bold">نبضات القلب</span>
                  </div>
                  <span className={`text-2xl font-mono font-bold ${vitals.bpm > 110 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                    {vitals.bpm} <span className="text-xs text-muted-foreground font-sans">bpm</span>
                  </span>
                </div>
                <VitalsChart data={history.bpm} color="#f43f5e" />
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Thermometer className="h-4 w-4 text-orange-500" />
                    <span className="text-xs font-bold">حرارة الجسم</span>
                  </div>
                  <span className={`text-2xl font-mono font-bold ${vitals.temp > 38 ? 'text-orange-500' : 'text-white'}`}>
                    {vitals.temp} <span className="text-xs text-muted-foreground font-sans">°C</span>
                  </span>
                </div>
                <Progress value={(vitals.temp - 35) * 20} className="h-2 bg-zinc-800" />
                <p className="text-xs text-muted-foreground mt-2 text-left">المعدل الطبيعي: 36.5 - 37.5</p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Activity className="h-4 w-4 text-blue-500" />
                    <span className="text-xs font-bold">ضغط الدم</span>
                  </div>
                  <span className={`text-2xl font-mono font-bold ${vitals.bpSys > 140 ? 'text-red-500' : 'text-white'}`}>
                    {vitals.bpSys}/{vitals.bpDia}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>SYS</span>
                    <span className={vitals.bpSys > 140 ? "text-red-400" : ""}>{vitals.bpSys} mmHg</span>
                  </div>
                  <Progress value={(vitals.bpSys / 180) * 100} className="h-1.5 bg-zinc-800" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>DIA</span>
                    <span className={vitals.bpDia > 90 ? "text-red-400" : ""}>{vitals.bpDia} mmHg</span>
                  </div>
                  <Progress value={(vitals.bpDia / 120) * 100} className="h-1.5 bg-zinc-800" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Environmental Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="bg-zinc-900/50 border-zinc-800">
               <CardHeader className="pb-2 pt-4 px-4">
                 <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                   <Flame className="h-4 w-4 text-orange-500" />
                   البيئة المحيطة
                 </CardTitle>
               </CardHeader>
               <CardContent className="p-4 pt-0 space-y-4">
                 <div className="flex justify-between items-center">
                   <span className="text-sm">حرارة الجو</span>
                   <span className={`text-xl font-mono font-bold ${env.temp > 45 ? 'text-red-500' : ''}`}>
                     {env.temp}°C
                   </span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-sm">مستوى الضجيج</span>
                   <span className={`text-xl font-mono font-bold ${env.noise > 85 ? 'text-red-500 animate-pulse' : ''}`}>
                     {env.noise} dB
                   </span>
                 </div>
                 <VitalsChart data={history.noise} color={env.noise > 80 ? "#ef4444" : "#eab308"} />
               </CardContent>
             </Card>

             <Card className="bg-zinc-900/50 border-zinc-800 relative overflow-hidden">
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-40 hover:opacity-50 transition-opacity duration-500 mix-blend-luminosity"
                  style={{ backgroundImage: `url(${tacticalMap})` }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                <CardContent className="p-4 relative z-10 h-full flex flex-col justify-end">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="font-bold">الموقع الحالي</span>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground space-y-1">
                    <div>LAT: {env.lat} N</div>
                    <div>LNG: {env.lng} E</div>
                    <div className="text-emerald-500 flex items-center gap-1 mt-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      إشارة GPS قوية
                    </div>
                  </div>
                </CardContent>
             </Card>
          </div>
        </div>

        {/* Right Column: Live Logs */}
        <div className="lg:col-span-3">
          <Card className="h-full glass-panel flex flex-col">
            <CardHeader className="pb-2 border-b border-zinc-800">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                سجل العمليات
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
              <div className="flex flex-col">
                <AnimatePresence initial={false}>
                  {logs.map((log: any) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className={`p-3 border-b border-zinc-800/50 text-sm ${log.type === 'critical' ? 'bg-red-950/20 border-l-2 border-l-red-500' : log.type === 'warning' ? 'bg-yellow-950/10 border-l-2 border-l-yellow-500' : ''}`}
                    >
                      <div className="flex justify-between mb-1">
                        <span className={`text-xs font-mono opacity-70 ${log.type === 'critical' ? 'text-red-400' : 'text-zinc-400'}`}>
                          {new Date(log.timestamp).toLocaleTimeString('ar-SA')}
                        </span>
                      </div>
                      <p className={log.type === 'critical' ? 'text-red-200 font-medium' : 'text-zinc-300'}>
                        {log.message}
                      </p>
                    </motion.div>
                  ))}
                  {logs.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground text-sm">
                      لا توجد تنبيهات نشطة حالياً
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}

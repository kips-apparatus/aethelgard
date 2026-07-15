import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Terminal, Activity, Compass, Clock, Sliders } from 'lucide-react';

export default function MissionControl({
  gameStarted,
  alignmentCountdown,
  gameTime,
  basinsData,
  activeBasinId,
  setActiveBasinId,
  globalStability,
  damageAvoided,
  eventLog,
  alignmentProgress,
  harmHistory = [],
}) {
  const navigate = useNavigate();

  // Active alerts count (basins with height outside safe limits)
  const activeAlerts = basinsData.filter((b) => b.h > 1.7 || b.h < 0.6);

  // Active locked count
  const lockedCount = basinsData.filter((b) => b.locked).length;

  // Format time (seconds to MM:SS)
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // SVG Line Chart plotting logic
  const renderHarmChart = () => {
    if (harmHistory.length < 2) {
      return (
        <div className="h-full flex items-center justify-center text-xs text-brand-muted font-mono">
          AWAITING TELEMETRY STREAM...
        </div>
      );
    }

    const width = 450;
    const height = 150;
    const padding = 20;

    // Find max value in history to scale
    const maxVal = Math.max(
      1.0,
      ...harmHistory.map((h) => Math.max(h.unmitigated, h.mitigated))
    );

    const getX = (index) => padding + (index / (harmHistory.length - 1)) * (width - 2 * padding);
    const getY = (val) => height - padding - (val / maxVal) * (height - 2 * padding);

    let unmitigatedPath = '';
    let mitigatedPath = '';

    harmHistory.forEach((h, i) => {
      const x = getX(i);
      const yUn = getY(h.unmitigated);
      const yMit = getY(h.mitigated);

      if (i === 0) {
        unmitigatedPath = `M ${x} ${yUn}`;
        mitigatedPath = `M ${x} ${yMit}`;
      } else {
        unmitigatedPath += ` L ${x} ${yUn}`;
        mitigatedPath += ` L ${x} ${yMit}`;
      }
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Gridlines */}
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(14, 165, 233, 0.05)" />
        <line x1={padding} y1={height/2} x2={width - padding} y2={height/2} stroke="rgba(14, 165, 233, 0.05)" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(14, 165, 233, 0.15)" />

        {/* Unmitigated Harm Path (Red/Gold dashed) */}
        <path
          d={unmitigatedPath}
          fill="none"
          stroke="#ECC94B"
          strokeWidth="1.5"
          strokeDasharray="4, 3"
          opacity="0.6"
        />

        {/* Mitigated Harm Path (Cyan Solid) */}
        <path
          d={mitigatedPath}
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="2.5"
          className="glow-border-cyan"
        />

        {/* Legend labels */}
        <text x={padding + 10} y={padding + 12} fill="#ECC94B" fontSize="8" fontFamily="IBM Plex Mono">
          --- UNMITIGATED ANOMALY RISK
        </text>
        <text x={padding + 10} y={padding + 24} fill="#0EA5E9" fontSize="8" fontFamily="IBM Plex Mono">
          ___ ACTUAL CORRECTED TRAJECTORY
        </text>
      </svg>
    );
  };

  return (
    <div className={`relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-6 p-4 max-w-7xl mx-auto transition-all ${
      activeAlerts.length > 0 ? 'border-2 border-red-500/10 bg-red-500/[0.01] animate-pulse' : ''
    }`}>
      {/* Top Banner Status Grid */}
      <div className="xl:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Status Card 1: Time */}
        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-brand-muted uppercase tracking-wider block">MISSION DURATION</span>
            <span className="text-2xl font-bold font-mono text-brand-text flex items-center gap-1.5">
              <Clock className="w-5 h-5 text-brand-cyan" />
              {gameStarted ? formatTime(gameTime) : `ALIGNING T-MINUS ${alignmentCountdown}s`}
            </span>
          </div>
          <span className="text-[10px] font-mono text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded border border-brand-cyan/20">
            {gameStarted ? 'STAGE 1 ACTIVE' : 'PENDING'}
          </span>
        </div>

        {/* Status Card 2: Alerts */}
        <div className={`glass-panel rounded-xl p-4 flex items-center justify-between border-l-4 ${
          activeAlerts.length > 0 ? 'border-l-red-500' : 'border-l-brand-cyan'
        }`}>
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-brand-muted uppercase tracking-wider block">ANOMALY WARNINGS</span>
            <span className={`text-2xl font-bold font-mono ${
              activeAlerts.length > 0 ? 'text-red-500' : 'text-brand-cyan'
            }`}>
              {activeAlerts.length > 0 ? `${activeAlerts.length} SECTOR CRISES` : '0 DETECTED'}
            </span>
          </div>
          <AlertCircle className={`w-6 h-6 ${activeAlerts.length > 0 ? 'text-red-500 animate-bounce' : 'text-brand-cyan'}`} />
        </div>

        {/* Status Card 3: Alignment */}
        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-brand-muted uppercase tracking-wider block">CELESTIAL CONFLUENCE</span>
            <span className="text-2xl font-bold font-mono text-brand-gold">
              {(alignmentProgress * 100).toFixed(0)}% ALIGNED
            </span>
          </div>
          <div className="w-12 h-1.5 bg-brand-bg rounded-full overflow-hidden border border-brand-gold/20">
            <div className="bg-brand-gold h-full" style={{ width: `${alignmentProgress * 100}%` }} />
          </div>
        </div>

        {/* Status Card 4: Damage Avoided */}
        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-brand-muted uppercase tracking-wider block">ACCUMULATED SAVE VALUE</span>
            <span className="text-2xl font-bold font-mono text-brand-gold glow-text-gold">
              +{damageAvoided.toFixed(0)}
            </span>
          </div>
          <span className="text-[9px] font-mono text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded border border-brand-gold/20">
            TIDAL MITIGATION
          </span>
        </div>
      </div>

      {/* Column 1: Gauges & Navigation (xl:col-span-4) */}
      <div className="xl:col-span-4 flex flex-col space-y-6">
        
        {/* Global Stability circular gauge */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-between h-72">
          <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest self-start">
            Global Chronos Stability
          </h4>
          
          <div className="relative w-40 h-40 flex items-center justify-center">
            {/* SVG circle gauge */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="80" cy="80" r="70" stroke="rgba(14, 165, 233, 0.1)" strokeWidth="6" fill="transparent" />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke={globalStability < 50 ? '#EF4444' : '#0EA5E9'}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={440}
                strokeDashoffset={440 - (440 * globalStability) / 100}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold font-mono ${
                globalStability < 50 ? 'text-red-500 animate-pulse' : 'text-brand-cyan'
              }`}>{globalStability.toFixed(0)}%</span>
              <span className="text-[9px] font-mono text-brand-muted uppercase tracking-widest mt-1">INTEGRITY INDEX</span>
            </div>
          </div>

          <div className="text-[10px] text-brand-muted text-center font-mono">
            {globalStability < 50 ? '⚠ SYSTEM FAILURE IMMINENT. ENGAGE INTERVENTIONS.' : '✓ PLANETARY TIMELINES WITHIN LIMITS'}
          </div>
        </div>

        {/* Quick Nav Panel */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-cyan" />
            Operation Command
          </h4>
          <p className="text-xs text-brand-muted leading-relaxed font-sans">
            Quickly jump between localized Ultrasonic Hardening and global orbital Lagrange perturbations:
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => navigate('/basins')}
              className="py-3 px-2 rounded border border-brand-cyan/20 bg-brand-cyan/5 hover:bg-brand-cyan/15 text-brand-text font-mono text-[10px] uppercase tracking-wider cursor-pointer"
            >
              Basin Towers
            </button>
            <button
              onClick={() => navigate('/lagrange')}
              className="py-3 px-2 rounded border border-brand-gold/20 bg-brand-gold/5 hover:bg-brand-gold/15 text-brand-text font-mono text-[10px] uppercase tracking-wider cursor-pointer"
            >
              Lagrange Sat
            </button>
          </div>
        </div>
      </div>

      {/* Column 2: Charts & Radar Sweep (xl:col-span-5) */}
      <div className="xl:col-span-5 flex flex-col space-y-6">
        
        {/* Real-time telemetry chart */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 flex flex-col justify-between min-h-[220px]">
          <div className="flex justify-between items-center">
            <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest">
              Live Temporal Telemetry
            </h4>
            <span className="text-[9px] font-mono text-brand-cyan animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan" />
              LIVE DATA STREAM
            </span>
          </div>

          <div className="h-44 bg-brand-bg/50 rounded-lg p-2 border border-brand-cyan/10">
            {renderHarmChart()}
          </div>
        </div>

        {/* Circular Radar Sweep */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-between h-72">
          <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest self-start">
            Holographic Gravity Scanner
          </h4>

          <div className="relative w-44 h-44 border border-brand-cyan/20 rounded-full flex items-center justify-center overflow-hidden">
            {/* Compass dials */}
            <div className="absolute inset-2 border border-brand-cyan/5 rounded-full" />
            <div className="absolute inset-8 border border-brand-cyan/5 rounded-full" />
            <div className="absolute inset-16 border border-brand-cyan/5 rounded-full" />
            
            {/* Center Planet point */}
            <div className="w-4 h-4 rounded-full bg-brand-cyan animate-pulse relative z-10 border border-brand-cyan/40" />

            {/* Radar sweep lines */}
            <div className="absolute inset-0 w-full h-full radar-sweep-effect pointer-events-none opacity-45">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="radarSweep" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Sweep sector */}
                <path d="M 50,50 L 50,0 A 50,50 0 0,1 100,50 Z" fill="url(#radarSweep)" />
              </svg>
            </div>

            {/* Basin dots mapped on radar */}
            {basinsData.map((basin, idx) => {
              const angle = (idx * 2 * Math.PI) / 7;
              const r = 50 + Math.sin(Date.now() * 0.001 + idx) * 15; // float distance
              const x = 88 + Math.cos(angle) * r * 0.6;
              const y = 88 + Math.sin(angle) * r * 0.6;
              return (
                <div
                  key={basin.id}
                  style={{ left: `${x}px`, top: `${y}px` }}
                  className={`absolute w-2 h-2 rounded-full transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition ${
                    basin.locked ? 'bg-brand-gold animate-pulse' : 'bg-brand-cyan'
                  }`}
                  onClick={() => {
                    setActiveBasinId(basin.id);
                    navigate('/basins');
                  }}
                  title={basin.name}
                />
              );
            })}
          </div>

          <span className="text-[9px] font-mono text-brand-muted flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-brand-cyan" />
            GRID CHANNELS ACTIVE: {lockedCount} / 7 HARDENED
          </span>
        </div>
      </div>

      {/* Column 3: Event Log & Alarm Monitor (xl:col-span-3) */}
      <div className="xl:col-span-3 flex flex-col space-y-6">
        
        {/* Mission Event Log */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between h-[450px]">
          <div className="flex items-center gap-2 border-b border-brand-cyan/15 pb-2">
            <Terminal className="text-brand-cyan w-4 h-4" />
            <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest">
              Observatory Log
            </h4>
          </div>

          {/* Log content */}
          <div className="flex-1 overflow-y-auto font-mono text-[9px] text-brand-muted space-y-2.5 my-4 pr-1 scrollbar-thin">
            {eventLog.length === 0 ? (
              <div className="text-brand-muted italic py-4">INITIALIZING SECURE LINK... AWAITING CONFLUENCE EVENTS.</div>
            ) : (
              [...eventLog].reverse().map((log, index) => (
                <div key={index} className="leading-relaxed border-b border-brand-cyan/5 pb-1">
                  <span className="text-brand-cyan font-bold mr-1">&gt;&gt;</span>
                  {log}
                </div>
              ))
            )}
          </div>

          <div className="text-[8px] font-mono text-brand-muted border-t border-brand-cyan/15 pt-2">
            WARDEN SECURE TELEMETRY FEED v4.26
          </div>
        </div>

        {/* Warning Indicator */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest">
            Critical Warning Systems
          </h4>
          <div className="space-y-3">
            {basinsData.map((basin) => {
              const isDanger = basin.h > 1.7 || basin.h < 0.6;
              return (
                <div
                  key={basin.id}
                  className={`flex items-center justify-between p-2 rounded text-[10px] font-mono border ${
                    isDanger
                      ? 'bg-red-500/10 border-red-500/30 text-red-500 animate-pulse'
                      : 'bg-brand-bg/40 border-brand-cyan/10 text-brand-muted'
                  }`}
                >
                  <span>{basin.name}</span>
                  <span className="font-bold">{isDanger ? '⚠ CRITICAL' : '✓ NORMAL'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Home, Shield, Award, HelpCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { audioEngine } from '../components/AudioEngine';

export default function PlanetStatus({
  gameStarted,
  gameTime,
  basinsData,
  globalStability,
  damageAvoided,
  restartMission,
  returnHome,
  harmHistory = [],
}) {
  const [showMath, setShowMath] = useState(false);

  // Calculate stats based on harm history
  const totalUnmitigated = harmHistory.reduce((acc, curr) => acc + curr.unmitigated, 0);
  const totalMitigated = harmHistory.reduce((acc, curr) => acc + curr.mitigated, 0);
  
  // Calculate percentage efficiency
  const efficiency = totalUnmitigated > 0 
    ? Math.min(100, Math.max(0, (damageAvoided / totalUnmitigated) * 100))
    : 0;

  // Grade calculation
  const getGrade = (eff) => {
    if (eff >= 95) return { char: 'S', name: 'Legendary Chronos Warden', color: 'text-brand-gold glow-text-gold' };
    if (eff >= 80) return { char: 'A', name: 'Master Chronos Warden', color: 'text-brand-cyan glow-text-cyan' };
    if (eff >= 65) return { char: 'B', name: 'Senior Chronos Warden', color: 'text-brand-cyan' };
    if (eff >= 50) return { char: 'C', name: 'Apprentice Warden', color: 'text-brand-text' };
    return { char: 'F', name: 'Timeline Fractured', color: 'text-red-500' };
  };

  const grade = getGrade(efficiency);

  // Calculate other lore parameters
  const survivalRate = Math.min(100, Math.max(12, 100 - (totalMitigated * 0.12)));
  const unmitigatedSurvival = Math.max(0, 100 - (totalUnmitigated * 0.12));
  const safeCities = Math.round(7 * (survivalRate / 100));
  const unmitigatedCities = Math.round(7 * (unmitigatedSurvival / 100));

  // Handle restart click
  const handleRestart = () => {
    audioEngine.playRelease();
    restartMission();
  };

  return (
    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 max-w-7xl mx-auto">
      
      {/* Cinematic Victory Overlay if game has ended (time >= 240s) */}
      {gameTime >= 240 && (
        <div className="lg:col-span-12 glass-panel-glow border-brand-cyan/40 p-8 rounded-3xl text-center space-y-6 relative overflow-hidden my-4">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-cyan/5 via-brand-gold/5 to-brand-cyan/5 animate-pulse" />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1 }}
            className="space-y-4"
          >
            <CheckCircle className="w-16 h-16 text-brand-cyan mx-auto animate-bounce" />
            <p className="font-mono text-xs uppercase tracking-[0.5em] text-brand-cyan glow-text-cyan font-bold">
              Mission Status: Terminated
            </p>
            <h2 className="font-serif text-4xl md:text-6xl font-semibold text-brand-text leading-tight">
              TEMPORAL BALANCE RESTORED
            </h2>
            <p className="text-sm md:text-base text-brand-muted max-w-2xl mx-auto font-sans leading-relaxed">
              The Hourglass Moons align once more in their natural orbits. As the gravity pull stabilizes, the cyan ultrasonic energy field slowly fades. Aethelgard survives its clockwork crisis.
            </p>
          </motion.div>

          <div className="flex justify-center gap-4 pt-4">
            <button
              onClick={handleRestart}
              className="flex items-center gap-2 py-3 px-6 rounded-lg font-mono text-xs font-semibold tracking-wider uppercase border border-brand-cyan bg-brand-cyan/15 hover:bg-brand-cyan/35 text-brand-text cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Restart Calibration
            </button>
            <button
              onClick={returnHome}
              className="flex items-center gap-2 py-3 px-6 rounded-lg font-mono text-xs font-semibold tracking-wider uppercase border border-brand-gold bg-brand-gold/15 hover:bg-brand-gold/35 text-brand-text cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Return Home
            </button>
          </div>
        </div>
      )}

      {/* Main Title Header */}
      <div className="lg:col-span-12 flex flex-col md:flex-row md:items-center justify-between border-b border-brand-cyan/20 pb-4">
        <div>
          <p className="font-mono text-xs text-brand-cyan uppercase tracking-widest font-bold">Planetary Telemetry Report</p>
          <h2 className="font-serif text-3xl font-semibold text-brand-text">AETHELGARD TEMPORAL OUTCOME</h2>
        </div>
        <div className="flex gap-4 mt-4 md:mt-0 items-center">
          <span className="font-mono text-xs text-brand-gold bg-brand-bg px-3 py-1 rounded border border-brand-gold/25">
            Integrity Check: Complete
          </span>
        </div>
      </div>

      {/* Column 1: Metrics & Overall Score (lg:col-span-5) */}
      <div className="lg:col-span-5 flex flex-col space-y-6">
        
        {/* Core Warden Evaluation Grade */}
        <div className="glass-panel rounded-2xl p-6 text-center space-y-6 flex flex-col items-center justify-center min-h-[300px]">
          <span className="font-mono text-xs text-brand-muted uppercase tracking-widest block">Warden Rating</span>
          
          <div className="relative w-32 h-32 rounded-full border-2 border-brand-cyan/30 flex items-center justify-center bg-brand-cyan/[0.02]">
            {/* Outer spinning dash */}
            <div className="absolute inset-0.5 border border-brand-gold/30 rounded-full border-dashed animate-[spin_20s_linear_infinite]" />
            <span className={`text-6xl font-serif font-bold ${grade.color}`}>
              {grade.char}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-brand-text">{grade.name}</h3>
            <p className="font-mono text-xs text-brand-cyan">Mitigation Efficiency: {efficiency.toFixed(1)}%</p>
          </div>
        </div>

        {/* Diagnostic Stats Grid */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest">
            Outcome Diagnostic Telemetry
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-brand-bg/30 p-3 rounded-lg border border-brand-cyan/5">
              <span className="text-[10px] font-mono text-brand-muted uppercase block">Survival Rate</span>
              <span className="text-lg font-bold font-mono text-brand-cyan">{survivalRate.toFixed(1)}%</span>
            </div>
            
            <div className="bg-brand-bg/30 p-3 rounded-lg border border-brand-cyan/5">
              <span className="text-[10px] font-mono text-brand-muted uppercase block">Chronos Debt</span>
              <span className="text-lg font-bold font-mono text-brand-gold">
                {basinsData.reduce((acc, curr) => acc + (curr.locked ? 0.8 : 0), 0).toFixed(2)} Δh
              </span>
            </div>

            <div className="bg-brand-bg/30 p-3 rounded-lg border border-brand-cyan/5">
              <span className="text-[10px] font-mono text-brand-muted uppercase block">Cities Saved</span>
              <span className="text-lg font-bold font-mono text-brand-cyan">{safeCities} / 7 Safe</span>
            </div>

            <div className="bg-brand-bg/30 p-3 rounded-lg border border-brand-cyan/5">
              <span className="text-[10px] font-mono text-brand-muted uppercase block">Damage Avoided</span>
              <span className="text-lg font-bold font-mono text-brand-gold glow-text-gold">+{damageAvoided.toFixed(0)}</span>
            </div>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex gap-4">
          <button
            onClick={handleRestart}
            className="flex-1 py-3.5 px-4 rounded-lg font-mono text-xs font-bold uppercase tracking-wider border border-brand-cyan bg-brand-cyan/5 hover:bg-brand-cyan/20 text-brand-text transition cursor-pointer"
          >
            Restart Calibration
          </button>
          <button
            onClick={returnHome}
            className="flex-1 py-3.5 px-4 rounded-lg font-mono text-xs font-bold uppercase tracking-wider border border-brand-gold bg-brand-gold/5 hover:bg-brand-gold/20 text-brand-text transition cursor-pointer"
          >
            Return Home
          </button>
        </div>
      </div>

      {/* Column 2: Unmitigated vs Mitigated Outcomes (lg:col-span-7) */}
      <div className="lg:col-span-7 flex flex-col space-y-6">
        
        {/* Outcome Comparison cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: WITHOUT INTERVENTION */}
          <div className="glass-panel border-brand-gold/30 rounded-2xl p-6 space-y-4">
            <span className="font-mono text-[10px] text-brand-gold uppercase tracking-wider block font-bold">
              Without Warden Intervention
            </span>
            <h4 className="font-serif text-lg font-bold text-brand-text">Catastrophic Collapse</h4>
            <ul className="text-xs text-brand-muted space-y-3 font-sans leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold font-mono mt-0.5">•</span>
                <span>Unmitigated tidal force creates **{(totalUnmitigated * 0.1).toFixed(0)}** temporal stress units.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold font-mono mt-0.5">•</span>
                <span>Chronos height fluctuates unchecked by **87%** acceleration in some sectors.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold font-mono mt-0.5">•</span>
                <span>Only **{unmitigatedCities} / 7** cities survive alignment. Survival rate plunges to **{unmitigatedSurvival.toFixed(1)}%**.</span>
              </li>
            </ul>
          </div>

          {/* Card 2: WITH INTERVENTION */}
          <div className="glass-panel border-brand-cyan/30 rounded-2xl p-6 space-y-4">
            <span className="font-mono text-[10px] text-brand-cyan uppercase tracking-wider block font-bold">
              With Warden Intervention
            </span>
            <h4 className="font-serif text-lg font-bold text-brand-text">Timeline Preserved</h4>
            <ul className="text-xs text-brand-muted space-y-3 font-sans leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-brand-cyan font-bold font-mono mt-0.5">•</span>
                <span>Ultrasonic towers held Chronos still, avoiding **{damageAvoided.toFixed(0)}** stress units.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-cyan font-bold font-mono mt-0.5">•</span>
                <span>Lagrange satellites lowered Effective Gravity Pull. Strain rate reduced by **35%**.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-cyan font-bold font-mono mt-0.5">•</span>
                <span>Preserved **{safeCities} / 7** cities. Global survival index maintained at **{survivalRate.toFixed(1)}%**.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Collapsible Math Model section */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-brand-cyan/15">
          <button
            onClick={() => setShowMath(!showMath)}
            className="w-full flex items-center justify-between p-5 font-mono text-xs font-bold text-brand-text uppercase tracking-widest hover:bg-brand-cyan/5 transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-brand-cyan" />
              Mathematical Model Equations
            </span>
            <span>{showMath ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</span>
          </button>

          <AnimatePresence>
            {showMath && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden bg-brand-bg/50 border-t border-brand-cyan/10"
              >
                <div className="p-6 text-xs text-brand-muted space-y-4 font-mono leading-relaxed max-h-[350px] overflow-y-auto scrollbar-thin">
                  <div>
                    <h5 className="text-brand-cyan font-bold mb-1">1. Celestial Pull Equation</h5>
                    <p className="bg-brand-bg/80 p-2.5 rounded border border-brand-cyan/10 text-brand-text">
                      celestialPull(t) = w_solar * sin(t * solarSpeed) + w_lunar * sin(t * lunarSpeed) + w_coinc * max(0, sin(t * solarSpeed) * sin(t * lunarSpeed))
                    </p>
                    <p className="text-[10px] mt-1">
                      Models the dynamic gravitational pulls of solar and lunar forces on Chronos height.
                    </p>
                  </div>
                  <div>
                    <h5 className="text-brand-cyan font-bold mb-1">2. Local Chronos Rate</h5>
                    <p className="bg-brand-bg/80 p-2.5 rounded border border-brand-cyan/10 text-brand-text">
                      R(h) = 1 + k * (h - h0), where R &gt;= 0
                    </p>
                    <p className="text-[10px] mt-1">
                      Calculates local speed of time (normal = 1x). Fluctuates based on current basin height.
                    </p>
                  </div>
                  <div>
                    <h5 className="text-brand-cyan font-bold mb-1">3. Compounding Release Burst</h5>
                    <p className="bg-brand-bg/80 p-2.5 rounded border border-brand-cyan/10 text-brand-text">
                      deltaH_debt_compounded = deltaH_debt * e^(c * T_held)
                    </p>
                    <p className="text-[10px] mt-1">
                      Calculates the violent Release Burst magnitude when a tower field is shut down. T_held represents lock duration.
                    </p>
                  </div>
                  <div>
                    <h5 className="text-brand-cyan font-bold mb-1">4. Viscosity Target</h5>
                    <p className="bg-brand-bg/80 p-2.5 rounded border border-brand-cyan/10 text-brand-text">
                      viscosity_target = ((frequency - 45) / 55) * intensity
                    </p>
                    <p className="text-[10px] mt-1">
                      Calculates target hardening rate based on ultrasonic tower settings.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

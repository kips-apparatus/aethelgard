import React, { useState } from 'react';
import PlanetCanvas from '../components/PlanetCanvas';
import { Shield, ShieldAlert, Cpu, AlertOctagon, HelpCircle, Waves } from 'lucide-react';
import { audioEngine } from '../components/AudioEngine';

export default function ChronosBasins({
  basinsData,
  activeBasinId,
  setActiveBasinId,
  updateBasinSliders,
  toggleBasinLock,
  releaseBasin,
}) {
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const activeBasin = basinsData.find((b) => b.id === activeBasinId) || basinsData[0];

  // Recommendations based on basin properties
  const getRecommendation = (id) => {
    const targets = [
      { freq: 72, int: 63 }, // Basin 1
      { freq: 58, int: 70 }, // Basin 2
      { freq: 81, int: 55 }, // Basin 3
      { freq: 65, int: 75 }, // Basin 4
      { freq: 77, int: 60 }, // Basin 5
      { freq: 50, int: 85 }, // Basin 6
      { freq: 88, int: 50 }, // Basin 7
    ];
    return targets[id] || { freq: 70, int: 60 };
  };

  const recommendation = getRecommendation(activeBasin.id);

  const handleFrequencyChange = (e) => {
    const val = parseFloat(e.target.value);
    updateBasinSliders(activeBasin.id, val, activeBasin.intensity);
  };

  const handleIntensityChange = (e) => {
    const val = parseFloat(e.target.value);
    updateBasinSliders(activeBasin.id, activeBasin.frequency, val);
  };

  const handleLockClick = () => {
    audioEngine.playChime();
    toggleBasinLock(activeBasin.id);
  };

  const handleReleaseClick = () => {
    setShowReleaseModal(true);
  };

  const confirmRelease = () => {
    audioEngine.playRelease();
    releaseBasin(activeBasin.id);
    setShowReleaseModal(false);
  };

  // Get zone names for frequencies
  const getFreqZone = (freq) => {
    if (freq < 45) return { name: 'Safe Zone (Inactive)', color: 'text-brand-muted border-brand-muted/30 bg-brand-muted/5' };
    if (freq < 60) return { name: 'Moderate Range', color: 'text-brand-cyan border-brand-cyan/30 bg-brand-cyan/5' };
    if (freq < 80) return { name: 'High Strain Risk', color: 'text-brand-gold border-brand-gold/30 bg-brand-gold/5' };
    return { name: 'CRITICAL OVERLOAD DANGER', color: 'text-red-500 border-red-500/30 bg-red-500/5' };
  };

  const zone = getFreqZone(activeBasin.frequency);

  // SVG parameters for basin height slosh wave
  const waveHeight = 100 - (activeBasin.h * 40); // invert to match height % (approx)
  const isHardened = activeBasin.locked;
  const viscosityPercent = activeBasin.viscosity;

  return (
    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="lg:col-span-12 flex flex-col md:flex-row md:items-center justify-between border-b border-brand-cyan/20 pb-4">
        <div>
          <p className="font-mono text-xs text-brand-cyan uppercase tracking-widest font-bold">Solution Phase One</p>
          <h2 className="font-serif text-3xl font-semibold text-brand-text">ULTRASONIC HARDENING MATRIX</h2>
        </div>
        <div className="flex gap-4 mt-4 md:mt-0 items-center">
          <span className="font-mono text-xs text-brand-muted bg-brand-bg px-3 py-1 rounded border border-brand-cyan/15">
            Focus: Local Chronos Freezing
          </span>
        </div>
      </div>

      {/* Left: 3D Holographic Planet Target Selector */}
      <div className="lg:col-span-7 flex flex-col space-y-4">
        <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between h-full relative overflow-hidden">
          <div className="absolute top-4 left-4 z-20">
            <h3 className="font-mono text-xs text-brand-cyan uppercase tracking-wider font-bold">Observatory Target Tracker</h3>
            <p className="text-[10px] text-brand-muted">Select Basin Node to Engage Hardening Matrix</p>
          </div>

          <PlanetCanvas
            basinsData={basinsData}
            activeBasinId={activeBasinId}
            onSelectBasin={setActiveBasinId}
            viewMode="basins"
          />

          <div className="grid grid-cols-7 gap-2 border-t border-brand-cyan/10 pt-4">
            {basinsData.map((basin) => (
              <button
                key={basin.id}
                onClick={() => {
                  audioEngine.playAlert();
                  setActiveBasinId(basin.id);
                }}
                className={`py-2 px-1 rounded font-mono text-[10px] transition duration-200 border cursor-pointer ${
                  basin.id === activeBasinId
                    ? 'bg-brand-cyan/10 text-brand-text border-brand-cyan font-bold shadow-lg shadow-brand-cyan/10'
                    : basin.locked
                    ? 'border-brand-gold/30 text-brand-gold hover:bg-brand-gold/5'
                    : 'border-brand-cyan/10 text-brand-muted hover:bg-brand-cyan/5'
                }`}
              >
                B{basin.id + 1}
                <span className={`block w-1.5 h-1.5 rounded-full mx-auto mt-1 ${
                  basin.locked ? 'bg-brand-gold animate-pulse' : 'bg-brand-cyan'
                }`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Active Basin Panel */}
      <div className="lg:col-span-5 flex flex-col space-y-6">
        {/* Basin Diagnostics Card */}
        <div className="glass-panel rounded-2xl p-6 space-y-6 relative overflow-hidden">
          {activeBasin.locked && (
            <div className="absolute top-0 right-0 bg-brand-gold/15 text-brand-gold text-[10px] font-mono font-bold tracking-widest px-3 py-1 rounded-bl border-l border-b border-brand-gold/30 uppercase animate-pulse">
              SOLIDIFIED LOCK ENGAGED
            </div>
          )}

          {/* Heading */}
          <div className="flex justify-between items-start">
            <div>
              <span className="font-mono text-[10px] text-brand-muted uppercase tracking-widest">Selected Target</span>
              <h3 className="font-serif text-2xl font-bold text-brand-text">{activeBasin.name}</h3>
            </div>
            <div className="text-right">
              <span className="font-mono text-[10px] text-brand-muted uppercase tracking-widest">Risk Index</span>
              <p className={`font-mono text-base font-bold ${
                activeBasin.h > 1.8 || activeBasin.h < 0.6 ? 'text-red-500' : 'text-brand-cyan'
              }`}>
                {activeBasin.h > 1.8 ? 'CRITICAL HIGH' : activeBasin.h < 0.6 ? 'CRITICAL STALL' : 'STABLE'}
              </p>
            </div>
          </div>

          {/* Holographic Fluid Tube Representation */}
          <div className="h-44 bg-brand-bg/40 rounded-xl border border-brand-cyan/10 relative overflow-hidden flex items-center justify-center">
            {/* Holographic grid lines */}
            <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

            {/* Liquid SVG Visual */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Base background fill representing Chronos liquid */}
              <defs>
                <linearGradient id="chronosGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={isHardened ? '#ECC94B' : '#0EA5E9'} stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#041A1E" stopOpacity={0.9} />
                </linearGradient>
              </defs>

              {/* Sloshing Wave */}
              <path
                d={`M 0,${waveHeight} 
                    Q 25,${waveHeight + (isHardened ? 0 : Math.sin(Date.now() * 0.003) * 3)} 
                      50,${waveHeight} 
                    T 100,${waveHeight} 
                    L 100,100 L 0,100 Z`}
                fill="url(#chronosGrad)"
                className="transition-all duration-300"
              />

              {/* Crystal Fractures overlay */}
              {viscosityPercent > 0 && (
                <path
                  d="M 10,20 L 30,50 L 50,20 M 50,20 L 70,50 L 90,30 M 30,50 L 70,50 M 50,20 L 50,80"
                  stroke="#ECC94B"
                  strokeWidth="0.8"
                  strokeDasharray="2, 2"
                  fill="none"
                  opacity={viscosityPercent / 120}
                />
              )}
            </svg>

            {/* Float values inside container */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center select-none">
              <Waves className={`w-8 h-8 ${isHardened ? 'text-brand-gold animate-none' : 'text-brand-cyan animate-pulse'} mb-2`} />
              <p className="font-mono text-xs text-brand-muted tracking-wider">CHRONOS HEIGHT</p>
              <p className="font-mono text-2xl font-bold text-brand-text">
                {activeBasin.h.toFixed(3)} m
              </p>
              <p className="text-[10px] font-mono text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded border border-brand-cyan/20 mt-1">
                Tide Rate: {activeBasin.localTimeRate.toFixed(2)}x
              </p>
            </div>

            {/* Locked Visual effect overlay */}
            {isHardened && (
              <div className="absolute inset-0 border-2 border-brand-gold/30 flex items-center justify-center bg-brand-gold/[0.03]">
                <div className="text-center bg-brand-bg/85 px-4 py-2 rounded-lg border border-brand-gold/30">
                  <Shield className="w-6 h-6 text-brand-gold mx-auto mb-1 animate-pulse" />
                  <p className="font-mono text-[10px] text-brand-gold uppercase tracking-wider font-bold">Time Rate Rigid</p>
                </div>
              </div>
            )}
          </div>

          {/* Readouts Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-brand-bg/30 p-3 rounded-lg border border-brand-cyan/5">
              <span className="text-[10px] font-mono text-brand-muted uppercase block">Viscosity index</span>
              <span className="text-lg font-bold font-mono text-brand-cyan">{activeBasin.viscosity.toFixed(0)}%</span>
              <div className="w-full bg-brand-cyan/10 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-brand-cyan h-full rounded-full transition-all duration-300"
                  style={{ width: `${activeBasin.viscosity}%` }}
                />
              </div>
            </div>
            
            <div className="bg-brand-bg/30 p-3 rounded-lg border border-brand-cyan/5">
              <span className="text-[10px] font-mono text-brand-muted uppercase block">Structural Strain</span>
              <span className={`text-lg font-bold font-mono ${
                activeBasin.strain > 80 ? 'text-red-500 animate-pulse' : 'text-brand-gold'
              }`}>{activeBasin.strain.toFixed(0)}%</span>
              <div className="w-full bg-brand-gold/10 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    activeBasin.strain > 80 ? 'bg-red-500' : 'bg-brand-gold'
                  }`}
                  style={{ width: `${activeBasin.strain}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Emitter Settings & Sliders Card */}
        <div className="glass-panel rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="text-brand-cyan w-5 h-5" />
              <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest">
                Ultrasonic Emitter Sliders
              </h4>
            </div>
            <div className="text-[10px] font-mono text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded border border-brand-gold/20">
              Target: F:{recommendation.freq}Hz | I:{recommendation.int}%
            </div>
          </div>

          {/* Recommended guidance */}
          <div className="bg-brand-cyan/5 p-3 rounded-lg border border-brand-cyan/20 text-[11px] space-y-1">
            <p className="text-brand-text font-semibold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-brand-cyan" />
              Optimal Stabilization Guidance:
            </p>
            <p className="text-brand-muted font-sans leading-relaxed">
              Match the frequency close to <span className="text-brand-cyan font-bold font-mono">{recommendation.freq} Hz</span> and intensity to <span className="text-brand-cyan font-bold font-mono">{recommendation.int}%</span> to achieve quick viscosity lock.
            </p>
          </div>

          {/* Slider 1: Frequency */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-brand-muted uppercase">Oscillating Frequency</span>
              <span className="text-brand-cyan font-bold">{activeBasin.frequency.toFixed(0)} Hz</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={activeBasin.frequency}
              onChange={handleFrequencyChange}
              disabled={activeBasin.locked}
              className="w-full h-2 bg-brand-bg/60 rounded-lg appearance-none cursor-pointer accent-brand-cyan disabled:opacity-50"
            />
            {/* Frequency zones */}
            <div className="grid grid-cols-4 gap-1 text-[8px] font-mono text-center text-brand-muted pt-1">
              <div className="border-t border-brand-cyan/20 pt-1">Safe (&lt;45)</div>
              <div className="border-t border-brand-cyan/50 pt-1 text-brand-cyan font-bold">Mod (45-60)</div>
              <div className="border-t border-brand-gold/50 pt-1 text-brand-gold">Risk (60-80)</div>
              <div className="border-t border-red-500/50 pt-1 text-red-500">Danger (80+)</div>
            </div>
            {/* Display Active Zone Label */}
            <div className={`mt-2 p-1.5 rounded border text-center text-[10px] font-mono ${zone.color}`}>
              {zone.name}
            </div>
          </div>

          {/* Slider 2: Intensity */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-brand-muted uppercase">Pressure Wave Intensity</span>
              <span className="text-brand-gold font-bold">{activeBasin.intensity.toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={activeBasin.intensity}
              onChange={handleIntensityChange}
              disabled={activeBasin.locked}
              className="w-full h-2 bg-brand-bg/60 rounded-lg appearance-none cursor-pointer accent-brand-gold disabled:opacity-50"
            />
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-4">
            {!activeBasin.locked ? (
              <button
                onClick={handleLockClick}
                disabled={activeBasin.viscosity < 98}
                className="col-span-2 py-3 px-4 rounded font-mono text-xs uppercase tracking-widest font-bold border transition duration-300 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-brand-cyan/15 text-brand-cyan border-brand-cyan hover:bg-brand-cyan/30"
              >
                Activate Lock (Viscosity &gt;= 98%)
              </button>
            ) : (
              <>
                <button
                  onClick={handleReleaseClick}
                  className="py-3 px-4 rounded font-mono text-xs uppercase tracking-widest font-bold border transition duration-300 cursor-pointer bg-brand-gold/15 text-brand-gold border-brand-gold hover:bg-brand-gold/30"
                >
                  Release Field
                </button>
                <button
                  onClick={confirmRelease}
                  className="py-3 px-4 rounded font-mono text-xs uppercase tracking-widest font-bold border transition duration-300 cursor-pointer bg-red-500/10 text-red-500 border-red-500/50 hover:bg-red-500/20"
                >
                  Emergency Release
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Decision Popup / Release Confirmation Modal */}
      {showReleaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bg/85 backdrop-blur-sm p-4">
          <div className="glass-panel-glow border-brand-gold/50 rounded-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex items-center gap-3">
              <AlertOctagon className="text-brand-gold w-8 h-8 animate-bounce" />
              <div>
                <h4 className="font-serif text-lg font-bold text-brand-text">CONFIRM CHRONOS RELEASE</h4>
                <p className="text-[10px] font-mono text-brand-gold uppercase tracking-widest">Strategic Temporal Interruption</p>
              </div>
            </div>

            <p className="text-xs text-brand-muted leading-relaxed font-sans">
              Releasing the lock now triggers a <span className="text-brand-cyan font-bold">Release Burst</span>. 
              <br /><br />
              • **Releasing early** reduces the accumulated Chronos Debt, preventing a massive anomaly spike, but exposes the basin to the remaining celestial pull.
              <br />
              • **Releasing late** minimizes alignment exposure time but will trigger a significantly larger, compounding Release Burst.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={confirmRelease}
                className="py-3 px-4 rounded font-mono text-xs font-bold uppercase tracking-wider border border-brand-gold bg-brand-gold/10 hover:bg-brand-gold/30 text-brand-gold cursor-pointer"
              >
                Release Now
              </button>
              <button
                onClick={() => setShowReleaseModal(false)}
                className="py-3 px-4 rounded font-mono text-xs font-bold uppercase tracking-wider border border-brand-cyan/30 bg-brand-cyan/5 hover:bg-brand-cyan/15 text-brand-text cursor-pointer"
              >
                Wait
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

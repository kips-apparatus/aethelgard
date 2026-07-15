import React from 'react';
import PlanetCanvas from '../components/PlanetCanvas';
import { Radio, Zap, ShieldAlert, Cpu } from 'lucide-react';
import { audioEngine } from '../components/AudioEngine';

export default function LagrangeStations({
  basinsData,
  lagrangeStations,
  updateStationInfluence,
  globalStability,
  stationPerturbation,
}) {
  const handleInfluenceChange = (id, val) => {
    // Only play beep when they slide
    audioEngine.playAlert();
    updateStationInfluence(id, val);
  };

  return (
    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 max-w-7xl mx-auto">
      {/* Page Title */}
      <div className="lg:col-span-12 flex flex-col md:flex-row md:items-center justify-between border-b border-brand-cyan/20 pb-4">
        <div>
          <p className="font-mono text-xs text-brand-cyan uppercase tracking-widest font-bold">Solution Phase Two</p>
          <h2 className="font-serif text-3xl font-semibold text-brand-text">ORBITAL LAGRANGE STATIONS</h2>
        </div>
        <div className="flex gap-4 mt-4 md:mt-0 items-center">
          <span className="font-mono text-xs text-brand-gold bg-brand-bg px-3 py-1 rounded border border-brand-gold/25">
            Focus: Global Gravitational Reshaping
          </span>
        </div>
      </div>

      {/* Left: Interactive Orbital Space Map */}
      <div className="lg:col-span-7 flex flex-col space-y-4">
        <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between h-full relative overflow-hidden">
          <div className="absolute top-4 left-4 z-20">
            <h3 className="font-mono text-xs text-brand-cyan uppercase tracking-wider font-bold">Lagrange Orbit Array</h3>
            <p className="text-[10px] text-brand-muted">5 Satellite Nodes emitting gravitational correction beams</p>
          </div>

          <PlanetCanvas
            basinsData={basinsData}
            activeBasinId={null}
            lagrangeStations={lagrangeStations}
            viewMode="lagrange"
          />

          {/* Quick telemetry readings */}
          <div className="grid grid-cols-3 gap-4 border-t border-brand-cyan/10 pt-4 text-center">
            <div className="bg-brand-bg/30 p-2 rounded border border-brand-cyan/5">
              <span className="text-[9px] font-mono text-brand-muted uppercase block">TIDAL OFFSET</span>
              <span className="text-sm font-bold font-mono text-brand-gold">
                {stationPerturbation > 0 ? `+${(stationPerturbation * 100).toFixed(0)}%` : `${(stationPerturbation * 100).toFixed(0)}%`}
              </span>
            </div>
            <div className="bg-brand-bg/30 p-2 rounded border border-brand-cyan/5">
              <span className="text-[9px] font-mono text-brand-muted uppercase block">DEPLOYED POWER</span>
              <span className="text-sm font-bold font-mono text-brand-cyan">
                {lagrangeStations.filter((s) => s.influence !== 0).length * 20}% capacity
              </span>
            </div>
            <div className="bg-brand-bg/30 p-2 rounded border border-brand-cyan/5">
              <span className="text-[9px] font-mono text-brand-muted uppercase block">GLOBAL INTEGRITY</span>
              <span className="text-sm font-bold font-mono text-brand-cyan">
                {globalStability.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Satellite Controls Panel */}
      <div className="lg:col-span-5 flex flex-col space-y-6">
        {/* Core explanation */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Radio className="text-brand-cyan w-5 h-5 animate-pulse" />
            <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest">
              Global Gravitational Shifting
            </h4>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed font-sans">
            Unlike Ultrasonic Hardening, which freezes Chronos locally, the **Lagrange Satellites** reshape the gravitational field before it reaches the planet.
          </p>
          <div className="bg-brand-gold/5 p-3 rounded-lg border border-brand-gold/20 text-[11px] space-y-1">
            <p className="text-brand-gold font-semibold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-brand-gold" />
              Operational Limits:
            </p>
            <p className="text-brand-muted font-sans leading-relaxed">
              Each station is strictly limited to corrections between <span className="text-brand-gold font-bold font-mono">-5% and +5%</span>. Activating or changing a station consumes 1 fuel charge (dot). Once charges reach 0, the station is locked in its current state.
            </p>
          </div>
        </div>

        {/* List of 5 stations with sliders */}
        <div className="glass-panel rounded-2xl p-6 space-y-6">
          <h4 className="font-mono text-xs font-bold text-brand-text uppercase tracking-widest flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-cyan" />
            Satellite Array Calibration
          </h4>

          <div className="space-y-6">
            {lagrangeStations.map((station) => {
              const isLockedOut = station.charges === 0;
              return (
                <div key={station.id} className="space-y-2 border-b border-brand-cyan/5 pb-4 last:border-b-0 last:pb-0">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-brand-text font-bold flex items-center gap-1.5">
                      <Zap className={`w-3.5 h-3.5 ${station.influence !== 0 ? 'text-brand-cyan animate-pulse' : 'text-brand-muted'}`} />
                      {station.name}
                    </span>
                    <span className={`font-bold ${station.influence > 0 ? 'text-brand-cyan' : station.influence < 0 ? 'text-brand-gold' : 'text-brand-muted'}`}>
                      {station.influence > 0 ? `+${station.influence}%` : `${station.influence}%`}
                    </span>
                  </div>

                  {/* Slider */}
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-mono text-brand-muted">-5%</span>
                    <input
                      type="range"
                      min="-5"
                      max="5"
                      step="1"
                      value={station.influence}
                      disabled={isLockedOut}
                      onChange={(e) => handleInfluenceChange(station.id, parseInt(e.target.value))}
                      className="flex-1 h-1.5 bg-brand-bg rounded-lg appearance-none cursor-pointer accent-brand-cyan disabled:opacity-30 disabled:cursor-not-allowed"
                    />
                    <span className="text-[10px] font-mono text-brand-muted">+5%</span>
                  </div>

                  {/* Telemetry and Fuel indicator */}
                  <div className="flex justify-between items-center text-[9px] font-mono pt-1 text-brand-muted">
                    <span className="uppercase">Chronos Shift: {(station.influence * 0.03).toFixed(2)}x rate</span>
                    <span className="flex items-center gap-1.5">
                      Charges: 
                      <span className="flex gap-1">
                        {[...Array(3)].map((_, idx) => (
                          <span
                            key={idx}
                            className={`w-1.5 h-1.5 rounded-full ${
                              idx < station.charges
                                ? 'bg-brand-cyan shadow-sm shadow-brand-cyan/50'
                                : 'bg-brand-muted/20'
                            }`}
                          />
                        ))}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

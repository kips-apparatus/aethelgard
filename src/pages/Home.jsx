import React from 'react';
import { useNavigate } from 'react-router-dom';
import PlanetCanvas from '../components/PlanetCanvas';
import { Activity, Shield, AlertTriangle } from 'lucide-react';

export default function Home({
  gameStarted,
  alignmentCountdown,
  basinsData,
  damageAvoided,
  globalStability,
}) {
  const navigate = useNavigate();

  return (
    <div className="relative z-10 flex flex-col items-center justify-between min-h-[calc(100vh-100px)] py-8 px-4 text-center">
      {/* Top Banner Alert */}
      <div className="w-full max-w-xl">
        {!gameStarted ? (
          <div className="glass-panel-glow border-brand-gold/30 p-4 rounded-xl flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-brand-gold w-6 h-6" />
              <div className="text-left">
                <p className="text-[10px] font-mono text-brand-gold uppercase tracking-widest">Astronomical Alert</p>
                <p className="text-sm font-bold text-brand-text">Moons Alignment Vector Confirmed</p>
              </div>
            </div>
            <div className="bg-brand-gold/10 px-4 py-2 rounded border border-brand-gold/30">
              <span className="font-mono text-xl font-bold text-brand-gold">
                T-MINUS {alignmentCountdown}s
              </span>
            </div>
          </div>
        ) : (
          <div className="glass-panel-glow border-brand-cyan/30 p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="text-brand-cyan w-6 h-6 animate-pulse" />
              <div className="text-left">
                <p className="text-[10px] font-mono text-brand-cyan uppercase tracking-widest font-bold">Active Operation</p>
                <p className="text-sm font-bold text-brand-text">Gravitational Anomaly Ongoing</p>
              </div>
            </div>
            <div className="bg-brand-cyan/10 px-4 py-1.5 rounded border border-brand-cyan/30">
              <span className="font-mono text-xs font-bold text-brand-cyan tracking-widest">
                ALIGNMENT ACTIVE
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center w-full max-w-6xl my-auto">
        
        {/* Left Side: Cinematic Title & Description */}
        <div className="flex flex-col text-left space-y-6 max-w-lg lg:pr-8">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.4em] text-brand-cyan glow-text-cyan font-bold">
              PLANETARY OBSERVATORY DASHBOARD
            </p>
            <h1 className="font-serif text-5xl md:text-7xl font-semibold tracking-tight text-brand-text leading-none">
              AETHELGARD
            </h1>
            <p className="font-serif text-2xl md:text-3xl text-brand-gold tracking-wide italic leading-normal">
              The Clockwork Tide
            </p>
          </div>

          <div className="space-y-4 text-brand-muted text-sm md:text-base leading-relaxed font-sans border-l-2 border-brand-cyan/30 pl-4 py-2">
            <p>
              Chronos is not a concept; it is physical time, a highly viscous fluid running through the planet's seven deep basins. 
            </p>
            <p>
              Tonight, a rare alignment between the Hourglass Moons creates gravitational tides that will tear Aethelgard's timeline apart. Some regions will age centuries in seconds, while others freeze in absolute stillness.
            </p>
            <p className="text-brand-text font-bold">
              As the Warden, you must use local Ultrasonic Hardening Towers and Orbital Lagrange Satellites to control the temporal flow and preserve civilization.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={() => navigate('/basins')}
              className="flex-1 py-4 px-6 rounded-lg font-mono text-sm font-semibold tracking-wider uppercase border border-brand-cyan bg-brand-cyan/10 hover:bg-brand-cyan/25 text-brand-text shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 transition duration-300 transform hover:-translate-y-0.5 cursor-pointer"
            >
              Control Chronos Basins
            </button>
            <button
              onClick={() => navigate('/lagrange')}
              className="flex-1 py-4 px-6 rounded-lg font-mono text-sm font-semibold tracking-wider uppercase border border-brand-gold bg-brand-gold/10 hover:bg-brand-gold/25 text-brand-text hover:shadow-brand-gold/20 transition duration-300 transform hover:-translate-y-0.5 cursor-pointer"
            >
              Control Lagrange Stations
            </button>
          </div>
        </div>

        {/* Right Side: Interactive Rotating Hologram Globe */}
        <div className="flex justify-center items-center w-full min-h-[350px] lg:min-h-[500px]">
          <div className="relative w-full max-w-[500px] aspect-square rounded-full border border-brand-cyan/5 bg-brand-cyan/[0.01] flex items-center justify-center">
            {/* Background scanning lines */}
            <div className="absolute inset-0 border border-brand-cyan/10 rounded-full animate-[spin_60s_linear_infinite]" />
            <div className="absolute inset-4 border border-brand-gold/5 rounded-full animate-[spin_40s_linear_infinite_reverse]" />
            
            <PlanetCanvas
              basinsData={basinsData}
              activeBasinId={null}
              moonsAlignment={gameStarted ? 1 : 1 - (alignmentCountdown / 20)}
              viewMode="default"
            />
          </div>
        </div>
      </div>

      {/* Telemetry Footer Info */}
      <div className="grid grid-cols-3 gap-6 w-full max-w-4xl border-t border-brand-cyan/10 pt-6">
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-mono text-brand-muted uppercase tracking-wider">Global Stability</p>
          <p className="text-xl font-bold font-mono text-brand-cyan">{globalStability}%</p>
        </div>
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-mono text-brand-muted uppercase tracking-wider">Damage Avoided</p>
          <p className="text-xl font-bold font-mono text-brand-gold">
            {damageAvoided > 0 ? `+${damageAvoided.toFixed(0)}` : '0.00'}
          </p>
        </div>
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-mono text-brand-muted uppercase tracking-wider">Warden Clearance</p>
          <p className="text-xl font-bold font-mono text-brand-text">Level 5-Tier S</p>
        </div>
      </div>
    </div>
  );
}

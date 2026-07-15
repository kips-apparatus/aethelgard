import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Home from './pages/Home';
import ChronosBasins from './pages/ChronosBasins';
import MissionControl from './pages/MissionControl';
import LagrangeStations from './pages/LagrangeStations';
import PlanetStatus from './pages/PlanetStatus';
import BackgroundFX from './components/BackgroundFX';
import { audioEngine } from './components/AudioEngine';
import { Shield, ShieldAlert, Zap, Radio, Sliders, Menu, X, Play, RefreshCw } from 'lucide-react';

// Math/Physics constants
const N_BASINS = 7;
const baseBasins = [];
for (let i = 0; i < N_BASINS; i++) {
  const y = 1 - (i / (N_BASINS - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = i * Math.PI * (3 - Math.sqrt(5)); // Golden angle
  baseBasins.push({
    id: i,
    name: `Basin ${i + 1}`,
    x: Math.cos(theta) * r,
    y: y,
    z: Math.sin(theta) * r,
  });
}

function angularDistance(p1, p2) {
  const dot = p1.x * p2.x + p1.y * p2.y + p1.z * p2.z;
  return Math.acos(Math.max(-1, Math.min(1, dot)));
}

const nearestDist = [];
const coreRadius = [];
for (let i = 0; i < N_BASINS; i++) {
  let minDist = Infinity;
  for (let j = 0; j < N_BASINS; j++) {
    if (i !== j) {
      const dist = angularDistance(baseBasins[i], baseBasins[j]);
      if (dist < minDist) minDist = dist;
    }
  }
  nearestDist[i] = minDist;
  coreRadius[i] = minDist * 0.28;
}

const rMin = Math.min(...coreRadius);
const rMax = Math.max(...coreRadius);
const tightness = [];
const amplification = [];
for (let i = 0; i < N_BASINS; i++) {
  tightness[i] = 1 - (coreRadius[i] - rMin) / Math.max(0.0001, rMax - rMin);
  amplification[i] = 0.6 + 1.2 * tightness[i];
}

export default function App() {
  // Global Simulation State
  const [gameStarted, setGameStarted] = useState(false);
  const [alignmentCountdown, setAlignmentCountdown] = useState(20);
  const [gameTime, setGameTime] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1); // 1x, 2x, 5x acceleration
  const [shakeScreen, setShakeScreen] = useState(false);
  const [alignmentAlert, setAlignmentAlert] = useState(false);

  // Basins array state
  const [basinsData, setBasinsData] = useState(() => {
    return Array.from({ length: 7 }, (_, i) => ({
      id: i,
      name: `Rim Basin ${i + 1}`,
      h0: 1.0 + (i * 0.15), // Initial heights
      h: 1.0 + (i * 0.15),
      h_natural: 1.0 + (i * 0.15),
      localTimeRate: 1.0,
      locked: false,
      viscosity: 0,
      strain: 0,
      frequency: 0,
      intensity: 0,
      lockStartTime: 0,
      releasePhase: 'none',
      burstTimeRemaining: 0,
      burstPeakHeight: 0,
      totalHarm: 0,
      totalNaturalHarm: 0,
    }));
  });

  // Lagrange stations array state
  const [lagrangeStations, setLagrangeStations] = useState(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      name: `L${i + 1}-${['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'][i]}`,
      influence: 0, // -5% to +5%
      charges: 3, // Fuel charges
    }));
  });

  const [activeBasinId, setActiveBasinId] = useState(0);
  const [eventLog, setEventLog] = useState([]);
  const [harmHistory, setHarmHistory] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Math helper references
  const gameActiveRef = useRef(false);
  const timeRef = useRef(0);
  const basinsRef = useRef(basinsData);
  const stationsRef = useRef(lagrangeStations);
  const speedRef = useRef(speedMultiplier);

  // Keep references updated
  useEffect(() => {
    basinsRef.current = basinsData;
  }, [basinsData]);

  useEffect(() => {
    stationsRef.current = lagrangeStations;
  }, [lagrangeStations]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  // Log logger helper
  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setEventLog((prev) => [...prev, `[${timestamp}] ${message}`].slice(-40));
  };

  // Speed factor helper
  const stationPerturbation = lagrangeStations.reduce((acc, curr) => acc + (curr.influence / 100), 0);

  // Countdown timer effect
  useEffect(() => {
    if (gameStarted) return;
    const interval = setInterval(() => {
      setAlignmentCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          triggerAlignmentStart();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [gameStarted]);

  // Trigger alignment crisis cinematic sequence
  const triggerAlignmentStart = () => {
    audioEngine.init();
    audioEngine.playAlert();
    setShakeScreen(true);
    setAlignmentAlert(true);
    setGameStarted(true);
    gameActiveRef.current = true;
    addLog("⚠ CRITICAL CELESTIAL ALIGNMENT VECTOR DETECTED");
    addLog("SYSTEM ALERT: Orbital Lagrange stations configured. Tower Ultrasonic Hardening towers active.");

    setTimeout(() => {
      setShakeScreen(false);
    }, 2500);

    setTimeout(() => {
      setAlignmentAlert(false);
    }, 4000);
  };

  // Setup main 60fps simulation physics loops
  useEffect(() => {
    let lastTime = performance.now();
    let frameId;

    const tick = (now) => {
      if (!gameActiveRef.current) {
        lastTime = now;
        frameId = requestAnimationFrame(tick);
        return;
      }

      // Delta time (scaled by speed multiplier)
      const dt = ((now - lastTime) / 1000) * speedRef.current;
      lastTime = now;

      // Increment game time
      timeRef.current += dt;
      setGameTime(timeRef.current);

      // Check if alignment ends
      if (timeRef.current >= 240) {
        gameActiveRef.current = false;
        addLog("✓ CELESTIAL ALIGNMENT SURVIVED. TIME CONFLUENCE BALANCED.");
        audioEngine.playChime();
        setBasinsData((prev) => prev.map((b) => ({ ...b, locked: false, frequency: 0, intensity: 0 })));
      }

      // Physics variables
      const t = timeRef.current;
      const solarSpeed = 0.08;
      const lunarSpeed = 0.008;
      const solar = Math.sin(t * solarSpeed);
      const lunar = Math.sin(t * lunarSpeed);
      const coincidence = Math.max(0, solar * lunar);
      const celestialPull = 0.25 * solar + 0.6 * lunar + 1.6 * coincidence;

      // Global Lagrange perturbation sum
      const perturb = stationsRef.current.reduce((acc, s) => acc + (s.influence / 100), 0);
      const effectivePull = celestialPull + perturb;

      // Update basins
      setBasinsData((prevBasins) => {
        const nextBasins = prevBasins.map((basin) => {
          const id = basin.id;
          const amp = amplification[id];

          // Compute natural unmitigated trajectory
          const h_natural = basin.h0 + effectivePull * amp;

          let nextH = basin.h;
          let nextLocked = basin.locked;
          let nextViscosity = basin.viscosity;
          let nextStrain = basin.strain;
          let nextReleasePhase = basin.releasePhase;
          let nextBurstTime = basin.burstTimeRemaining;
          let nextBurstPeak = basin.burstPeakHeight;

          // Target Viscosity
          let viscosity_target = 0;
          if (basin.frequency >= 45) {
            const gate = (basin.frequency - 45) / 55;
            viscosity_target = gate * (basin.intensity / 100);
          }
          nextViscosity += (viscosity_target - nextViscosity) * 0.15;

          // Check automatic lock conditions
          if (nextViscosity >= 0.98 && !nextLocked) {
            nextLocked = true;
            nextH = basin.h; // Freeze current height
            addLog(`TOWER ${id + 1} locked rigid. Height held at ${nextH.toFixed(2)}m.`);
          }

          // Handle lock maintenance
          if (nextLocked) {
            // Emitter active strain
            if (basin.frequency >= 45) {
              let strainRate = (0.015 * (basin.intensity / 100) + 0.006 * (basin.frequency / 100));
              if (nextStrain > 80) strainRate *= 2.2; // Strain penalty
              nextStrain = Math.min(100, nextStrain + strainRate * dt * 100);
            }

            // Forced release failure condition
            if (nextStrain >= 100) {
              nextLocked = false;
              nextViscosity = 0;
              nextReleasePhase = 'burst';
              nextBurstTime = 5.0; // 5 seconds burst
              nextBurstPeak = nextH + (h_natural - nextH); // uncompounded burst
              addLog(`⚠ TOWER ${id + 1} SYSTEM OVERLOAD: FORCED UNCONTROLLED RELEASE`);
              audioEngine.playRelease();
            }
          } else {
            // Strain decay
            nextStrain = Math.max(0, nextStrain - 6.0 * dt);
          }

          // Compute height based on phase
          if (nextLocked) {
            // Keep height rigid
            nextH = nextH;
          } else if (nextReleasePhase === 'burst') {
            nextBurstTime -= dt;
            if (nextBurstTime <= 0) {
              nextReleasePhase = 'none';
              nextH = h_natural;
            } else {
              const alpha = nextBurstTime / 5.0; // Interpolate back
              nextH = h_natural + (nextBurstPeak - h_natural) * alpha;
            }
          } else {
            nextH = h_natural;
          }

          // Calculate time rate and harm
          const localTimeRate = Math.max(0, 1 + 1.2 * (nextH - basin.h0));
          const harmRate = Math.pow(localTimeRate - 1, 2);

          const natTimeRate = Math.max(0, 1 + 1.2 * (h_natural - basin.h0));
          const natHarmRate = Math.pow(natTimeRate - 1, 2);

          return {
            ...basin,
            h: nextH,
            h_natural,
            locked: nextLocked,
            viscosity: nextViscosity,
            strain: nextStrain,
            releasePhase: nextReleasePhase,
            burstTimeRemaining: nextBurstTime,
            burstPeakHeight: nextBurstPeak,
            localTimeRate,
            totalHarm: basin.totalHarm + harmRate * dt,
            totalNaturalHarm: basin.totalNaturalHarm + natHarmRate * dt,
          };
        });

        // Store history for plotting (take points every second in sim)
        const unmitSum = nextBasins.reduce((acc, b) => acc + b.totalNaturalHarm, 0);
        const mitSum = nextBasins.reduce((acc, b) => acc + b.totalHarm, 0);

        // Limit size of line chart
        setHarmHistory((prev) => {
          if (prev.length === 0 || Math.floor(t) > prev[prev.length - 1].time) {
            return [...prev, { time: Math.floor(t), unmitigated: unmitSum, mitigated: mitSum }].slice(-50);
          }
          return prev;
        });

        return nextBasins;
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [gameStarted]);

  // Adjust sliders helper
  const updateBasinSliders = (id, freq, intensity) => {
    setBasinsData((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        return {
          ...b,
          frequency: freq,
          intensity,
        };
      })
    );
  };

  // Toggle basin lock state manually
  const toggleBasinLock = (id) => {
    setBasinsData((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (!b.locked && b.viscosity >= 98) {
          return {
            ...b,
            locked: true,
            lockStartTime: timeRef.current,
          };
        }
        return b;
      })
    );
  };

  // Release basin manually (with compounding release burst)
  const releaseBasin = (id) => {
    setBasinsData((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (b.locked) {
          const lockDuration = timeRef.current - b.lockStartTime;
          const deltaH_debt = b.h_natural - b.h;
          // Compounding formula
          const deltaH_compounded = deltaH_debt * Math.exp(0.15 * lockDuration);
          const peak = b.h + deltaH_compounded;

          addLog(`✓ Release calibration success on Tower ${id + 1}. Release Burst: ${peak.toFixed(2)}m.`);

          return {
            ...b,
            locked: false,
            viscosity: 0,
            frequency: 0,
            intensity: 0,
            releasePhase: 'burst',
            burstTimeRemaining: 5.0,
            burstPeakHeight: peak,
          };
        }
        return b;
      })
    );
  };

  // Modify Lagrange Stations influence
  const updateStationInfluence = (id, val) => {
    setLagrangeStations((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        // Consume charge if they change influence from 0 or change setting
        const hasCharges = s.charges > 0;
        const newCharges = hasCharges && s.influence !== val ? s.charges - 1 : s.charges;

        if (newCharges === 0 && s.charges > 0) {
          addLog(`⚠ SATELLITE ${s.name} FUEL RESERVES EMPTY: CONFIGURATION LOCKED.`);
        }

        return {
          ...s,
          influence: val,
          charges: newCharges,
        };
      })
    );
  };

  // Reset/Restart calibration simulation
  const restartMission = () => {
    timeRef.current = 0;
    setGameTime(0);
    setGameStarted(false);
    setAlignmentCountdown(20);
    setShakeScreen(false);
    setAlignmentAlert(false);
    setHarmHistory([]);
    setEventLog([]);
    gameActiveRef.current = false;
    setBasinsData(
      Array.from({ length: 7 }, (_, i) => ({
        id: i,
        name: `Rim Basin ${i + 1}`,
        h0: 1.0 + (i * 0.15),
        h: 1.0 + (i * 0.15),
        h_natural: 1.0 + (i * 0.15),
        localTimeRate: 1.0,
        locked: false,
        viscosity: 0,
        strain: 0,
        frequency: 0,
        intensity: 0,
        lockStartTime: 0,
        releasePhase: 'none',
        burstTimeRemaining: 0,
        burstPeakHeight: 0,
        totalHarm: 0,
        totalNaturalHarm: 0,
      }))
    );
    setLagrangeStations(
      Array.from({ length: 5 }, (_, i) => ({
        id: i,
        name: `L${i + 1}-${['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'][i]}`,
        influence: 0,
        charges: 3,
      }))
    );
    addLog("System telemetry reset. T-minus 20s to next astronomical alignment event.");
  };

  // Calculate parameters for presentation
  const totalUnmitigated = basinsData.reduce((acc, b) => acc + b.totalNaturalHarm, 0);
  const totalMitigated = basinsData.reduce((acc, b) => acc + b.totalHarm, 0);
  const damageAvoided = Math.max(0, totalUnmitigated - totalMitigated);
  const globalStability = Math.max(0, 100 - (totalMitigated * 0.08));

  // Moon alignment factor (from 0 to 1)
  const alignmentProgress = Math.min(1.0, gameTime / 240);

  return (
    <Router>
      <div className={`min-h-screen text-brand-text flex flex-col font-sans transition-all duration-300 ${
        shakeScreen ? 'animate-[shake_0.5s_ease-in-out_infinite]' : ''
      }`}>
        {/* Particle and Fog layer */}
        <BackgroundFX />

        {/* Cinematic Alarm Header Alert Overlay */}
        <AnimatePresence>
          {alignmentAlert && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 bg-red-600/90 text-white font-mono font-bold tracking-widest px-8 py-4 rounded-xl border-2 border-brand-gold shadow-2xl flex items-center gap-4 text-sm md:text-base"
            >
              <ShieldAlert className="w-6 h-6 animate-pulse" />
              <span>⚠ CELESTIAL ALIGNMENT DETECTED. CONFLUENCE LEVEL CRITICAL.</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Bar */}
        <header className="sticky top-0 z-40 bg-[#041A1E]/80 backdrop-blur-md border-b border-brand-cyan/15 px-4 md:px-8 py-4 flex justify-between items-center max-w-7xl mx-auto w-full">
          <NavLink to="/" className="flex items-center gap-2 select-none group">
            <div className="w-8 h-8 rounded-full border border-brand-cyan flex items-center justify-center bg-brand-cyan/5 group-hover:border-brand-gold transition duration-300">
              <Shield className="w-4.5 h-4.5 text-brand-cyan group-hover:text-brand-gold transition duration-300" />
            </div>
            <div>
              <span className="font-serif font-bold text-base tracking-wide text-brand-text group-hover:text-brand-cyan transition duration-300">AETHELGARD</span>
              <span className="block text-[8px] font-mono text-brand-gold uppercase tracking-widest leading-none">The Clockwork Tide</span>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 font-mono text-xs uppercase tracking-wider">
            <NavLink to="/" className={({ isActive }) => `px-3 py-1.5 rounded transition ${isActive ? 'text-brand-cyan border border-brand-cyan/20 bg-brand-cyan/5' : 'text-brand-muted hover:text-brand-text'}`}>
              Home
            </NavLink>
            <NavLink to="/basins" className={({ isActive }) => `px-3 py-1.5 rounded transition ${isActive ? 'text-brand-cyan border border-brand-cyan/20 bg-brand-cyan/5' : 'text-brand-muted hover:text-brand-text'}`}>
              Chronos Basins
            </NavLink>
            <NavLink to="/mission-control" className={({ isActive }) => `px-3 py-1.5 rounded transition ${isActive ? 'text-brand-cyan border border-brand-cyan/20 bg-brand-cyan/5' : 'text-brand-muted hover:text-brand-text'}`}>
              Mission Control
            </NavLink>
            <NavLink to="/lagrange" className={({ isActive }) => `px-3 py-1.5 rounded transition ${isActive ? 'text-brand-cyan border border-brand-cyan/20 bg-brand-cyan/5' : 'text-brand-muted hover:text-brand-text'}`}>
              Lagrange Stations
            </NavLink>
            <NavLink to="/planet-status" className={({ isActive }) => `px-3 py-1.5 rounded transition ${isActive ? 'text-brand-cyan border border-brand-cyan/20 bg-brand-cyan/5' : 'text-brand-muted hover:text-brand-text'}`}>
              Planet Status
            </NavLink>
          </nav>

          {/* Controls Panel in Header */}
          <div className="hidden sm:flex items-center gap-4">
            {/* Speed selection */}
            {gameStarted && (
              <div className="flex bg-[#041A1E] border border-brand-cyan/15 rounded p-0.5 text-[9px] font-mono">
                {[1, 2, 5, 10].map((mul) => (
                  <button
                    key={mul}
                    onClick={() => setSpeedMultiplier(mul)}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      speedMultiplier === mul
                        ? 'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30 font-bold'
                        : 'text-brand-muted hover:text-brand-text'
                    }`}
                  >
                    {mul}x
                  </button>
                ))}
              </div>
            )}

            {gameStarted && (
              <button
                onClick={restartMission}
                title="Reset simulation"
                className="p-2 rounded border border-brand-gold/30 bg-brand-gold/5 text-brand-gold hover:bg-brand-gold/15 cursor-pointer transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile menu hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-brand-text hover:text-brand-cyan p-1.5 border border-brand-cyan/15 rounded bg-brand-cyan/5 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Navigation Links */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-b border-brand-cyan/15 bg-brand-bg/95 backdrop-blur-lg flex flex-col p-4 space-y-3 font-mono text-xs uppercase tracking-wider z-35 relative max-w-7xl mx-auto w-full"
            >
              <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `p-2.5 rounded ${isActive ? 'text-brand-cyan bg-brand-cyan/5 font-bold' : 'text-brand-muted'}`}>
                Home
              </NavLink>
              <NavLink to="/basins" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `p-2.5 rounded ${isActive ? 'text-brand-cyan bg-brand-cyan/5 font-bold' : 'text-brand-muted'}`}>
                Chronos Basins
              </NavLink>
              <NavLink to="/mission-control" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `p-2.5 rounded ${isActive ? 'text-brand-cyan bg-brand-cyan/5 font-bold' : 'text-brand-muted'}`}>
                Mission Control
              </NavLink>
              <NavLink to="/lagrange" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `p-2.5 rounded ${isActive ? 'text-brand-cyan bg-brand-cyan/5 font-bold' : 'text-brand-muted'}`}>
                Lagrange Stations
              </NavLink>
              <NavLink to="/planet-status" onClick={() => setMobileMenuOpen(false)} className={({ isActive }) => `p-2.5 rounded ${isActive ? 'text-brand-cyan bg-brand-cyan/5 font-bold' : 'text-brand-muted'}`}>
                Planet Status
              </NavLink>
              
              <div className="flex gap-4 pt-2 justify-between items-center border-t border-brand-cyan/10">
                <span className="text-[10px] text-brand-muted">SPEED CALIBRATION:</span>
                <div className="flex bg-[#041A1E] border border-brand-cyan/15 rounded p-0.5 text-[9px] font-mono">
                  {[1, 2, 5].map((mul) => (
                    <button
                      key={mul}
                      onClick={() => setSpeedMultiplier(mul)}
                      className={`px-2 py-0.5 rounded ${
                        speedMultiplier === mul
                          ? 'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30'
                          : 'text-brand-muted'
                      }`}
                    >
                      {mul}x
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Routed Content Area */}
        <main className="flex-1 w-full relative z-10 flex flex-col justify-start">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  gameStarted={gameStarted}
                  alignmentCountdown={alignmentCountdown}
                  basinsData={basinsData}
                  damageAvoided={damageAvoided}
                  globalStability={globalStability}
                />
              }
            />
            <Route
              path="/basins"
              element={
                <ChronosBasins
                  basinsData={basinsData}
                  activeBasinId={activeBasinId}
                  setActiveBasinId={setActiveBasinId}
                  updateBasinSliders={updateBasinSliders}
                  toggleBasinLock={toggleBasinLock}
                  releaseBasin={releaseBasin}
                />
              }
            />
            <Route
              path="/mission-control"
              element={
                <MissionControl
                  gameStarted={gameStarted}
                  alignmentCountdown={alignmentCountdown}
                  gameTime={gameTime}
                  basinsData={basinsData}
                  activeBasinId={activeBasinId}
                  setActiveBasinId={setActiveBasinId}
                  globalStability={globalStability}
                  damageAvoided={damageAvoided}
                  eventLog={eventLog}
                  alignmentProgress={alignmentProgress}
                  harmHistory={harmHistory}
                />
              }
            />
            <Route
              path="/lagrange"
              element={
                <LagrangeStations
                  basinsData={basinsData}
                  lagrangeStations={lagrangeStations}
                  updateStationInfluence={updateStationInfluence}
                  globalStability={globalStability}
                  stationPerturbation={stationPerturbation}
                />
              }
            />
            <Route
              path="/planet-status"
              element={
                <PlanetStatus
                  gameStarted={gameStarted}
                  gameTime={gameTime}
                  basinsData={basinsData}
                  globalStability={globalStability}
                  damageAvoided={damageAvoided}
                  restartMission={restartMission}
                  returnHome={() => restartMission()} // Reset and redirect
                  harmHistory={harmHistory}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="w-full text-center py-6 text-[9px] font-mono text-brand-muted border-t border-brand-cyan/10 max-w-7xl mx-auto">
          AETHELGARD OBSERVATORY OPERATIONS matrix // TEAM CAFFEINE OVERDOSE // STELLAR HACK 2026
        </footer>
      </div>
    </Router>
  );
}

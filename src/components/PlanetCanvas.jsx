import React, { useEffect, useRef, useState } from 'react';

// Fibonacci N=7 basin positions (computed once)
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

// Helper: angular distance on unit sphere
function angularDistance(p1, p2) {
  const dot = p1.x * p2.x + p1.y * p2.y + p1.z * p2.z;
  // Clamp for numerical safety
  return Math.acos(Math.max(-1, Math.min(1, dot)));
}

// Compute core radius per basin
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

// Compute MST for strait network (Kruskal's algorithm)
const edges = [];
for (let i = 0; i < N_BASINS; i++) {
  for (let j = i + 1; j < N_BASINS; j++) {
    edges.push({ u: i, v: j, w: angularDistance(baseBasins[i], baseBasins[j]) });
  }
}
edges.sort((a, b) => a.w - b.w);

const parent = Array(N_BASINS).fill(0).map((_, i) => i);
function find(i) {
  while (parent[i] !== i) i = parent[i];
  return i;
}
function union(i, j) {
  const rootI = find(i);
  const rootJ = find(j);
  if (rootI !== rootJ) {
    parent[rootI] = rootJ;
    return true;
  }
  return false;
}

const straitEdges = [];
edges.forEach((e) => {
  if (union(e.u, e.v)) {
    straitEdges.push(e);
  }
});

export default function PlanetCanvas({
  basinsData = [],
  activeBasinId = null,
  onSelectBasin = null,
  moonsAlignment = 0, // 0 to 1 progress
  lagrangeStations = [],
  viewMode = 'default', // 'default', 'basins', 'lagrange'
}) {
  const canvasRef = useRef(null);
  const [rotX, setRotX] = useState(0.3); // Rotation angles
  const [rotY, setRotY] = useState(0.5);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Handle Dragging to rotate
  const handleMouseDown = (e) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    
    setRotY((prev) => prev + dx * 0.007);
    setRotX((prev) => Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, prev + dy * 0.007)));
    
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;

    const resize = () => {
      const rect = canvas.parentNode.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };
    window.addEventListener('resize', resize);
    resize();

    // 3D rotation helpers
    const rotateX = (p, angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: p.x,
        y: p.y * cos - p.z * sin,
        z: p.y * sin + p.z * cos,
      };
    };

    const rotateY = (p, angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: p.x * cos + p.z * sin,
        y: p.y,
        z: -p.x * sin + p.z * cos,
      };
    };

    const project = (p, width, height, scale) => {
      // Perspective projection
      const dist = 3.0; // camera distance
      const factor = scale / (dist - p.z);
      return {
        x: width / 2 + p.x * factor,
        y: height / 2 - p.y * factor,
        z: p.z, // Keep depth info
        visible: p.z > -1.5,
      };
    };

    // Main Draw loop
    let autoSpin = 0;
    const render = (time) => {
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      const scale = Math.min(w, h) * 0.4;

      ctx.clearRect(0, 0, w, h);

      // Auto rotation in background
      if (!isDragging.current) {
        autoSpin = time * 0.00015;
      }
      const currentRotY = rotY + autoSpin;

      // Draw planetary shadow atmosphere background glow
      const gradGlow = ctx.createRadialGradient(w/2, h/2, scale * 0.8, w/2, h/2, scale * 1.3);
      gradGlow.addColorStop(0, 'rgba(14, 165, 233, 0.08)');
      gradGlow.addColorStop(0.6, 'rgba(14, 165, 233, 0.02)');
      gradGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradGlow;
      ctx.beginPath();
      ctx.arc(w/2, h/2, scale * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Outer orbit rings for moons
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.15)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);

      // Moon A Orbit (horizontal/tilted)
      ctx.beginPath();
      ctx.ellipse(w/2, h/2, scale * 1.5, scale * 0.5, 0.2, 0, Math.PI*2);
      ctx.stroke();

      // Moon B Orbit (highly tilted)
      ctx.beginPath();
      ctx.ellipse(w/2, h/2, scale * 1.8, scale * 0.3, -0.4, 0, Math.PI*2);
      ctx.stroke();

      ctx.setLineDash([]); // Reset

      // Render 3D Grid points for Holographic Earth representation
      const gridPoints = [];
      const stepsLat = 24;
      const stepsLng = 32;
      for (let lat = 0; lat <= stepsLat; lat++) {
        const phi = (lat * Math.PI) / stepsLat;
        const sinPhi = Math.sin(phi);
        const cosPhi = Math.cos(phi);

        for (let lng = 0; lng < stepsLng; lng++) {
          const theta = (lng * 2 * Math.PI) / stepsLng;
          const rawPoint = {
            x: Math.cos(theta) * sinPhi,
            y: cosPhi,
            z: Math.sin(theta) * sinPhi,
          };
          
          // Determine owning basin
          let ownerId = 0;
          let minDist = Infinity;
          baseBasins.forEach((basin) => {
            const dist = angularDistance(rawPoint, basin);
            if (dist < minDist) {
              minDist = dist;
              ownerId = basin.id;
            }
          });

          // Rotate point
          let rPt = rotateY(rawPoint, currentRotY);
          rPt = rotateX(rPt, rotX);
          
          const proj = project(rPt, w, h, scale);
          if (proj.z > 0) { // Front hemisphere points
            gridPoints.push({
              x: proj.x,
              y: proj.y,
              z: proj.z,
              ownerId: ownerId,
            });
          }
        }
      }

      // Draw Grid particles colored by basin owner (Voronoi cell visual)
      gridPoints.forEach((p) => {
        const basinInfo = basinsData[p.ownerId] || {};
        const isLocked = basinInfo.locked;
        const colorBase = isLocked ? '236, 201, 75' : '14, 165, 233'; // Gold if locked, Cyan if liquid
        
        ctx.fillStyle = `rgba(${colorBase}, ${0.1 + (p.z + 1) * 0.15})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Render Straits (MST edges) in 3D
      ctx.lineWidth = 2;
      straitEdges.forEach((edge) => {
        const uPt = baseBasins[edge.u];
        const vPt = baseBasins[edge.v];

        // Draw multiple points along the arc to rotate correctly
        ctx.beginPath();
        let first = true;
        const segments = 12;
        let isFront = false;
        
        for (let step = 0; step <= segments; step++) {
          const alpha = step / segments;
          // Interpolate on sphere
          const rawPt = {
            x: uPt.x * (1 - alpha) + vPt.x * alpha,
            y: uPt.y * (1 - alpha) + vPt.y * alpha,
            z: uPt.z * (1 - alpha) + vPt.z * alpha,
          };
          // Normalize back to unit sphere
          const len = Math.sqrt(rawPt.x * rawPt.x + rawPt.y * rawPt.y + rawPt.z * rawPt.z);
          rawPt.x /= len;
          rawPt.y /= len;
          rawPt.z /= len;

          let rPt = rotateY(rawPt, currentRotY);
          rPt = rotateX(rPt, rotX);
          
          const proj = project(rPt, w, h, scale);
          if (proj.z > -0.2) {
            isFront = true;
            if (first) {
              ctx.moveTo(proj.x, proj.y);
              first = false;
            } else {
              ctx.lineTo(proj.x, proj.y);
            }
          }
        }

        if (isFront && !first) {
          const isSelectedStrait = edge.u === activeBasinId || edge.v === activeBasinId;
          ctx.strokeStyle = isSelectedStrait
            ? 'rgba(236, 201, 75, 0.6)' // Gold if connected to selected
            : 'rgba(14, 165, 233, 0.25)'; // Cyan otherwise
          ctx.stroke();
        }
      });

      // Render 7 Basins as nodes
      baseBasins.forEach((basin) => {
        const info = basinsData[basin.id] || {
          locked: false,
          h: 1.0,
          viscosity: 0,
          strain: 0,
          frequency: 0,
        };

        let rPt = rotateY(basin, currentRotY);
        rPt = rotateX(rPt, rotX);
        const proj = project(rPt, w, h, scale);

        // Save coordinate projections for click detection
        basin.projX = proj.x;
        basin.projY = proj.y;
        basin.projZ = proj.z;

        if (proj.z > -0.3) { // Show front basins clearly
          const isFocused = basin.id === activeBasinId;
          const nodeScale = isFocused ? 1.4 : 1.0;
          const baseColor = info.locked ? '236, 201, 75' : '14, 165, 233'; // Gold vs Cyan
          const opacity = isFocused ? 1.0 : 0.6;

          // Sonic emitter pulse rings
          if (info.frequency >= 45) {
            const pulseRadius = ((time * 0.05) % 30) + 5;
            ctx.strokeStyle = `rgba(14, 165, 233, ${Math.max(0, 1 - pulseRadius/30) * 0.4})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, pulseRadius * nodeScale, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Crystalline fractals inside core if locked
          if (info.locked) {
            ctx.strokeStyle = 'rgba(236, 201, 75, 0.8)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            // Draw simple geometric pattern to represent crystal structure
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
              ctx.moveTo(proj.x, proj.y);
              ctx.lineTo(
                proj.x + Math.cos(angle + time * 0.001) * 8 * nodeScale,
                proj.y + Math.sin(angle + time * 0.001) * 8 * nodeScale
              );
            }
            ctx.stroke();
          }

          // Core circle
          ctx.fillStyle = `rgba(${baseColor}, ${0.8 * opacity})`;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 6 * nodeScale, 0, Math.PI * 2);
          ctx.fill();

          // Border ring
          ctx.strokeStyle = isFocused ? '#ECC94B' : `rgba(${baseColor}, 0.8)`;
          ctx.lineWidth = isFocused ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 11 * nodeScale * (1 + info.h * 0.1), 0, Math.PI * 2);
          ctx.stroke();

          // Text label
          ctx.fillStyle = isFocused ? '#F8FAFC' : '#94A3B8';
          ctx.font = isFocused ? 'bold 11px IBM Plex Mono' : '9px IBM Plex Mono';
          ctx.textAlign = 'center';
          ctx.fillText(basin.name, proj.x, proj.y - 18 * nodeScale);
          
          // Little telemetry height readouts
          ctx.fillStyle = isFocused ? '#ECC94B' : 'rgba(14, 165, 233, 0.7)';
          ctx.fillText(`H:${info.h ? info.h.toFixed(2) : '1.00'}`, proj.x, proj.y + 24 * nodeScale);
        }
      });

      // Render moons orbiting
      // Moon A
      const moonAAngle = time * 0.0004;
      const moonAPt = {
        x: Math.cos(moonAAngle) * 1.5,
        y: Math.sin(moonAAngle) * 0.3 + 0.15,
        z: Math.sin(moonAAngle) * 1.5,
      };
      let rMoonA = rotateY(moonAPt, currentRotY * 0.2); // independent orbit speed
      rMoonA = rotateX(rMoonA, rotX);
      const projMoonA = project(rMoonA, w, h, scale);

      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(projMoonA.x, projMoonA.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.stroke();
      
      ctx.fillStyle = '#94A3B8';
      ctx.font = '8px IBM Plex Mono';
      ctx.fillText("MOON A (Hourglass-1)", projMoonA.x, projMoonA.y - 10);

      // Moon B
      const moonBAngle = time * 0.00025 + Math.PI;
      const moonBPt = {
        x: Math.cos(moonBAngle) * 1.8,
        y: -Math.sin(moonBAngle) * 0.4 - 0.1,
        z: Math.sin(moonBAngle) * 1.8,
      };
      let rMoonB = rotateY(moonBPt, -currentRotY * 0.1);
      rMoonB = rotateX(rMoonB, rotX);
      const projMoonB = project(rMoonB, w, h, scale);

      ctx.fillStyle = '#ECC94B';
      ctx.beginPath();
      ctx.arc(projMoonB.x, projMoonB.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(236, 201, 75, 0.4)';
      ctx.stroke();
      ctx.fillText("MOON B (Hourglass-2)", projMoonB.x, projMoonB.y - 10);

      // Draw Lagrange satellites if viewMode === 'lagrange'
      if (viewMode === 'lagrange') {
        lagrangeStations.forEach((station, index) => {
          const lAngle = (index * 2 * Math.PI) / lagrangeStations.length + time * 0.0001;
          const satPt = {
            x: Math.cos(lAngle) * 2.3,
            y: Math.sin(lAngle * 0.5) * 0.4,
            z: Math.sin(lAngle) * 2.3,
          };
          let rSat = rotateY(satPt, currentRotY * 0.05);
          rSat = rotateX(rSat, rotX);
          const projSat = project(rSat, w, h, scale);

          if (projSat.z > -0.5) {
            // Draw satellite
            ctx.fillStyle = station.charges > 0 ? '#0EA5E9' : '#475569';
            ctx.beginPath();
            ctx.arc(projSat.x, projSat.y, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ECC94B';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(projSat.x, projSat.y, 9, 0, Math.PI * 2);
            ctx.stroke();

            // Draw laser beam to the center of the planet if station is emitting influence
            if (Math.abs(station.influence) > 0) {
              ctx.strokeStyle = 'rgba(14, 165, 233, 0.4)';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(projSat.x, projSat.y);
              ctx.lineTo(w/2, h/2);
              ctx.stroke();
            }

            ctx.fillStyle = '#F8FAFC';
            ctx.font = 'bold 9px IBM Plex Mono';
            ctx.fillText(station.name, projSat.x, projSat.y - 14);
            ctx.fillStyle = '#ECC94B';
            ctx.font = '8px IBM Plex Mono';
            ctx.fillText(`INF:${station.influence}%`, projSat.x, projSat.y + 18);
          }
        });
      }

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frameId);
    };
  }, [basinsData, activeBasinId, rotX, rotY, lagrangeStations, viewMode]);

  // Click on basin selector
  const handleCanvasClick = (e) => {
    if (!onSelectBasin) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let clickedId = null;
    let minClickDist = 20; // Maximum click distance radius in px

    baseBasins.forEach((basin) => {
      if (basin.projZ && basin.projZ > -0.3) {
        const dx = clickX - basin.projX;
        const dy = clickY - basin.projY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minClickDist) {
          minClickDist = dist;
          clickedId = basin.id;
        }
      }
    });

    if (clickedId !== null) {
      onSelectBasin(clickedId);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[350px] md:min-h-[500px] cursor-grab active:cursor-grabbing select-none">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClick={handleCanvasClick}
        className="w-full h-full block"
      />
      <div className="absolute bottom-4 left-4 glass-panel px-3 py-1.5 rounded text-[10px] text-brand-muted font-mono pointer-events-none">
        DRAG TO ROTATE OBSERVATORY TARGET
      </div>
    </div>
  );
}

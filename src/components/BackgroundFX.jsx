import React, { useEffect, useRef } from 'react';

export default function BackgroundFX() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Create starfield
    const stars = [];
    const starCount = 120;
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.5,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2,
        speedX: (Math.random() - 0.5) * 0.05,
        speedY: (Math.random() - 0.5) * 0.05,
      });
    }

    // Create floating fog particles
    const fogParticles = [];
    const fogCount = 8;
    for (let i = 0; i < fogCount; i++) {
      fogParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 150 + 100,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        alpha: Math.random() * 0.05 + 0.02,
        color: i % 2 === 0 ? '14, 165, 233' : '236, 201, 75', // Cyan or Gold
      });
    }

    // Draw loop
    const draw = (time) => {
      ctx.fillStyle = '#041A1E';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid overlay background
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Stars
      stars.forEach((star) => {
        star.twinklePhase += star.twinkleSpeed;
        const opacity = 0.3 + Math.abs(Math.sin(star.twinklePhase)) * 0.7;
        
        star.x += star.speedX;
        star.y += star.speedY;

        // Warp wrap
        if (star.x < 0) star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;
        if (star.y < 0) star.y = canvas.height;
        if (star.y > canvas.height) star.y = 0;

        ctx.fillStyle = `rgba(248, 250, 252, ${opacity})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Fog/Nebula
      fogParticles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce/wrap
        if (p.x - p.radius > canvas.width) p.x = -p.radius;
        if (p.x + p.radius < 0) p.x = canvas.width + p.radius;
        if (p.y - p.radius > canvas.height) p.y = -p.radius;
        if (p.y + p.radius < 0) p.y = canvas.height + p.radius;

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
        grad.addColorStop(1, 'rgba(4, 26, 30, 0)');
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw animated light rays (hologram effect)
      const rayCount = 3;
      const angle = time * 0.0001;
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.015)';
      ctx.lineWidth = 40;
      for (let i = 0; i < rayCount; i++) {
        const offsetAngle = angle + (i * Math.PI) / rayCount;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, -200);
        ctx.lineTo(
          canvas.width / 2 + Math.cos(offsetAngle) * canvas.width * 1.5,
          canvas.height + 200
        );
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-50 pointer-events-none"
    />
  );
}

import React, { useRef, useEffect } from "react";

export default function TinyParticleSlime() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationFrameId;

    // mouse position
    const mouse = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };

    // particle settings
    const gap = 22; // smaller = more dense particles
    let particles = [];

    // Particle class
    class Particle {
      constructor(x, y) {
        this.baseX = x;
        this.baseY = y;

        this.x = x;
        this.y = y;

        this.vx = 0;
        this.vy = 0;

        // color based on horizontal position
        this.hue = (x / window.innerWidth) * 360;
      }

      update(time) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;

        const dist = Math.sqrt(dx * dx + dy * dy);

        const influence = 140;

        if (dist < influence) {
          const force = (influence - dist) / influence;

          // push particles away from cursor
          this.vx -= dx * force * 0.03;
          this.vy -= dy * force * 0.03;
        }

        // spring back to original position
        this.vx += (this.baseX - this.x) * 0.04;
        this.vy += (this.baseY - this.y) * 0.04;

        // damping (slime feel)
        this.vx *= 0.88;
        this.vy *= 0.88;

        this.x += this.vx;
        this.y += this.vy;
      }

      draw(time) {
        const hueShift = (this.hue + time * 0.02) % 360;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 1, 0, Math.PI * 2);

        ctx.fillStyle = `hsla(${hueShift}, 90%, 65%, 0.9)`;

        ctx.shadowBlur = 6;
        ctx.shadowColor = `hsla(${hueShift}, 90%, 65%, 0.9)`;

        ctx.fill();
      }
    }

    // initialize particles grid
    function initParticles() {
      particles = [];

      for (let x = 0; x < canvas.width; x += gap) {
        for (let y = 0; y < canvas.height; y += gap) {
          particles.push(new Particle(x, y));
        }
      }
    }

    // animation loop
    function animate(time = 0) {
      animationFrameId = requestAnimationFrame(animate);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle) => {
        particle.update(time);
        particle.draw(time);
      });
    }

    // resize canvas
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    }

    // mouse move event
    function handleMouseMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    // event listeners
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", handleMouseMove);

    // start
    resizeCanvas();
    animate();

    // cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
      style={{
        filter: "blur(0.4px)",
      }}
    />
  );
}
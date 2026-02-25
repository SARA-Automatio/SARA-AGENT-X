import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function AgentWorkflow() {

  const [step, setStep] = useState(-1);
  const [paths, setPaths] = useState([]);

  const containerRef = useRef(null);
  const nodeRefs = useRef([]);

  const agents = [
    "Idea Analysis",
    "Planning",
    "Architecture",
    "Task Generation",
    "Asset Generation"
  ];

  // Animation timing
  useEffect(() => {

    let mounted = true;

    const timings = [];

    for (let i = 0; i < agents.length; i++) {
      timings.push(900); // agent running
      timings.push(900); // line drawing
    }

    const run = async () => {

      while (mounted) {

        for (let i = 0; i < timings.length; i++) {

          if (!mounted) return;

          setStep(i);

          await new Promise(r => setTimeout(r, timings[i]));
        }

        await new Promise(r => setTimeout(r, 1200));

        setStep(-1);

        await new Promise(r => setTimeout(r, 800));

      }

    };

    run();

    return () => mounted = false;

  }, []);



  // Auto scroll follow active agent
  useEffect(() => {

    if (!containerRef.current) return;

    const activeIndex = Math.floor(step / 2);

    const el = nodeRefs.current[activeIndex];

    if (!el) return;

    el.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

  }, [step]);



  // Build connector paths
  useEffect(() => {

    const buildPaths = () => {

      if (!containerRef.current) return;

      const containerRect =
        containerRef.current.getBoundingClientRect();

      const newPaths = [];

      for (let i = 0; i < nodeRefs.current.length - 1; i++) {

        const a = nodeRefs.current[i];
        const b = nodeRefs.current[i + 1];

        if (!a || !b) continue;

        const rectA = a.getBoundingClientRect();
        const rectB = b.getBoundingClientRect();

        const startX =
          rectA.left < rectB.left
            ? rectA.right - containerRect.left
            : rectA.left - containerRect.left;

        const startY =
          rectA.top - containerRect.top + rectA.height / 2;

        const endX =
          rectB.left < rectA.left
            ? rectB.right - containerRect.left
            : rectB.left - containerRect.left;

        const endY =
          rectB.top - containerRect.top + rectB.height / 2;

        const midX = (startX + endX) / 2;

        const d = `
          M ${startX} ${startY}
          C ${midX} ${startY},
            ${midX} ${endY},
            ${endX} ${endY}
        `;

        newPaths.push(d);
      }

      setPaths(newPaths);

    };

    buildPaths();

    window.addEventListener("resize", buildPaths);

    return () =>
      window.removeEventListener("resize", buildPaths);

  }, []);



  return (

    <div className="w-full flex justify-center py-16 max-h-[500px] overflow-y-auto">

      <div
        ref={containerRef}
        className="relative w-[600px] h-[500px]"
      >

        {/* SVG connectors */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">

          <defs>

            <linearGradient id="grad">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>

          </defs>

          {paths.map((d, i) => {

            const visible = step >= (i * 2 + 1);

            return (

              <motion.path
                key={i}
                d={d}
                stroke="url(#grad)"
                strokeWidth="1"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: visible ? 1 : 0 }}
                transition={{
                  duration: 1.6,
                  ease: [0.4, 0, 0.2, 1]
                }}
              />

            );

          })}

        </svg>


        {/* Nodes */}
        {agents.map((agent, i) => {

          const positions = [
            { left: 0, top: 0 },
            { right: 0, top: 100 },
            { left: 0, top: 200 },
            { right: 0, top: 300 },
            { left: 0, top: 400 }
          ];

          const pos = positions[i];

          const isHidden = step < i * 2;
          const isExecuting = step === i * 2;
          const isComplete = step > i * 2;

          // STRICT L R L R L pattern
          const initialX =
            i === 0 ? -100 :
              i === 1 ? 100 :
                i === 2 ? -100 :
                  i === 3 ? 100 :
                    -100;

          const initialY = 0;

          return (

            <motion.div
              key={i}
              ref={el => nodeRefs.current[i] = el}
              initial={{
                opacity: 0,
                x: initialX,
                y: initialY
              }}
              animate={{
                opacity: isHidden ? 0 : 1,
                x: isHidden ? initialX : 0,
                y: isHidden ? initialY : 0
              }}
              transition={{
                duration: 0.6,
                ease: "easeOut"
              }}
              className="absolute"
              style={{
                ...pos,
                transform:
                  pos.translateX
                    ? `translateX(${pos.translateX})`
                    : undefined
              }}
            >

              <AgentNode
                name={agent}
                executing={isExecuting}
                complete={isComplete}
              />

            </motion.div>

          );

        })}

      </div>

    </div>

  );

}



function AgentNode({ name, executing, complete }) {

  const status =
    complete ? "Complete" :
      executing ? "Running" :
        "Pending";

  return (

    <div className="
      w-[110px]
      h-[110px]
      bg-white
      border
      rounded-xl
      shadow
      flex flex-col
      items-center
      justify-center
    ">

      <div className={`w-3 h-3 rounded-full mb-2 ${complete
        ? "bg-green-500"
        : executing
          ? "bg-indigo-500 animate-pulse"
          : "bg-gray-300"
        }`} />

      <div className="text-xs font-medium text-center px-1">
        {name}
      </div>

      <div className="w-14 h-1 bg-gray-200 rounded mt-2">

        <motion.div
          initial={{ width: 0 }}
          animate={{
            width:
              complete
                ? "100%"
                : executing
                  ? "100%"
                  : "0%"
          }}
          transition={{
            duration: 0.9,
            ease: "easeInOut"
          }}
          className="h-full bg-gradient-to-r from-indigo-500 to-green-500"
        />

      </div>

      <div className="text-[10px] text-gray-400 mt-1">
        {status}
      </div>

    </div>

  );

}
import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

const LETTER_CONFIGS = [
  { label: 'M', volume: 450, width: 200, color: '#ff4d00' }, // Heavyweight
  { label: 'A', volume: 300, width: 150, color: '#ff8800' }, // Mid-range
  { label: 'i', volume: 80,  width: 40,  color: '#ffbb00' }  // Lightweight
];

export default function PerfectPour() {
  const sceneRef = useRef(null);
  const engineRef = useRef(Matter.Engine.create());
  const [level, setLevel] = useState(0);
  const [fillCount, setFillCount] = useState(0);
  const [gameState, setGameState] = useState('READY'); // READY, POURING, RESULT

  const currentLetter = LETTER_CONFIGS[level];

  useEffect(() => {
    const engine = engineRef.current;
    const render = Matter.Render.create({
      element: sceneRef.current,
      engine: engine,
      options: { width: 600, height: 400, wireframes: false, background: '#1a1a1a' }
    });

    // Create the "Mold" (The Letter Container)
    const ground = Matter.Bodies.rectangle(300, 380, 600, 20, { isStatic: true });
    const leftWall = Matter.Bodies.rectangle(300 - currentLetter.width/2, 300, 20, 150, { isStatic: true });
    const rightWall = Matter.Bodies.rectangle(300 + currentLetter.width/2, 300, 20, 150, { isStatic: true });

    Matter.World.add(engine.world, [ground, leftWall, rightWall]);
    Matter.Runner.run(engine);
    Matter.Render.run(render);

    return () => {
      Matter.Render.stop(render);
      Matter.World.clear(engine.world);
      Matter.Engine.clear(engine);
      render.canvas.remove();
    };
  }, [level]);

  const pourMetal = () => {
    if (gameState === 'RESULT') return;
    setGameState('POURING');

    const particle = Matter.Bodies.circle(300 + (Math.random() * 10 - 5), 50, 6, {
      restitution: 0.2,
      friction: 0.01,
      render: { fillStyle: currentLetter.color }
    });

    Matter.World.add(engineRef.current.world, particle);
    setFillCount(prev => prev + 1);
  };

  const checkResult = () => {
    setGameState('RESULT');
    const accuracy = Math.abs(fillCount - currentLetter.volume);
    if (accuracy < 20) return "PERFECT POUR! 🏆";
    if (fillCount > currentLetter.volume) return "OVERFLOW! Metal Wasted. ⚠️";
    return "INCOMPLETE! Brittle Cast. ❄️";
  };

  return (
    <div className="flex flex-col items-center bg-gray-900 p-8 rounded-xl shadow-2xl text-white">
      <h1 className="text-3xl font-bold mb-4 tracking-tighter">THE PERFECT POUR</h1>
      <div className="mb-2 text-orange-400 font-mono">
        Target: Letter {currentLetter.label} | Gallons Poured: {fillCount}
      </div>

      <div ref={sceneRef} className="border-4 border-gray-700 rounded-lg overflow-hidden" />

      <div className="mt-6 flex gap-4">
        <button
          onMouseDown={() => { this.timer = setInterval(pourMetal, 50) }}
          onMouseUp={() => { clearInterval(this.timer); setGameState('READY'); }}
          className="bg-red-600 hover:bg-red-500 px-8 py-3 rounded-full font-bold transition-all active:scale-95"
        >
          POUR MOLTEN METAL
        </button>

        <button
          onClick={() => alert(checkResult())}
          className="bg-green-600 px-8 py-3 rounded-full font-bold"
        >
          STOP & INSPECT
        </button>

        <button
          onClick={() => { setLevel((level + 1) % 3); setFillCount(0); }}
          className="bg-blue-600 px-8 py-3 rounded-full font-bold"
        >
          NEXT MOLD
        </button>
      </div>
    </div>
  );
}

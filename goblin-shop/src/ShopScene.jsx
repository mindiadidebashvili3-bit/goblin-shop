import { useRef, useEffect, useState, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

// ─── COLORS ───────────────────────────────────────────────────────────────────
const C = {
  voidBg:          "#08090a",
  floor:           "#2a1f0e",
  floorSeam:       "#1e1508",
  rugOuter:        "#3a1a0e",
  rugInner:        "#4a2410",
  wallBack:        "#1a1408",
  wallSide:        "#17120a",
  wallTrim:        "#2e2010",
  ceiling:         "#0d0c07",
  beam:            "#1a1008",
  counter:         "#3d2b10",
  counterTop:      "#4a3318",
  goblin:          "#4a7c2f",
  goblinEye:       "#ff4400",
  apron:           "#3a2a14",
  pouch:           "#d4a843",
  adventurer:      "#8b5e3c",
  adventurerCloak: "#5a3a20",
  customer:        "#3c5e8b",
  customerCloak:   "#1e3a60",
  gold:            "#d4a843",
  shelf:           "#2e1e0a",
  sign:            "#3a2a10",
  candleFlame:     "#ffb030",
  jarGreen:        "#2a8a44",
  jarBlue:         "#2060c0",
  jarPurple:       "#7030a0",
  jarAmber:        "#d4a020",
  bookRed:         "#7a1a10",
  bookGreen:       "#1a4a22",
  bookBrown:       "#5a3a1a",
};

const PHASE_LIGHT = {
  idle:             { color: "#5a5a5a", intensity: 0.5 },
  adventurer_visit: { color: "#c88030", intensity: 1.4 },
  customer_visit:   { color: "#3080c8", intensity: 1.4 },
  day_end:          { color: "#50aa40", intensity: 1.1 },
};

const DOOR_POS   = { adv: [-2.2, 0, 4.5], cust: [2.2, 0, 4.5] };
const DESK_POS   = { adv: [-2.0, 0, -0.4], cust: [2.0, 0, -0.4] };
const ABSENT_POS = { adv: [-2.2, 0, 6],    cust: [2.2, 0, 6]    };

const SPEAKER_CONFIG = {
  goblin:     { pos: { left: "40%", top: "40%" }, defaultName: "Grumble",    icon: "🧌", color: "#6fae44", tailLeft: "50%" },
  adventurer: { pos: { left: "17%", top: "30%" }, defaultName: "Adventurer", icon: "⚔️", color: "#d2793f", tailLeft: "50%" },
  customer:   { pos: { left: "64%", top: "30%" }, defaultName: "Customer",   icon: "🧑", color: "#4f93c9", tailLeft: "50%" },
};

// ─── REDUCED MOTION HOOK ──────────────────────────────────────────────────────
function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

// ─── DIALOGUE BUBBLE ─────────────────────────────────────────────────────────
function DialogueBubble({ dialogue, speaker }) {
  const [revealed, setRevealed] = useState(false);
  const [displayText, setDisplayText] = useState("");
  const cfg = SPEAKER_CONFIG[speaker];

  useEffect(() => {
    if (!dialogue) { setRevealed(false); setDisplayText(""); return; }
    setRevealed(false); setDisplayText("");
    const t1 = setTimeout(() => { setRevealed(true); setDisplayText(dialogue.text); }, 40);
    return () => clearTimeout(t1);
  }, [dialogue?.id]);

  if (!dialogue) return null;
  const speakerName = dialogue.name || cfg.defaultName;

  return (
    <div style={{
      position: "absolute", left: cfg.pos.left, top: cfg.pos.top,
      transform: `translate(-50%, ${revealed ? 0 : -8}px) scale(${revealed ? 1 : 0.94})`,
      opacity: revealed ? 1 : 0,
      transition: "opacity .22s ease, transform .22s ease",
      maxWidth: 168, minWidth: 92,
      background: "rgba(238,227,198,0.97)",
      border: `1.5px solid ${cfg.color}`,
      borderRadius: 9, padding: "8px 12px 10px",
      fontFamily: "'EB Garamond', Georgia, serif",
      fontSize: 12.5, color: "#2a2014", lineHeight: 1.45,
      pointerEvents: "none", zIndex: 25,
      boxShadow: `0 0 16px ${cfg.color}55, 0 6px 18px rgba(0,0,0,.5)`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 5, paddingBottom: 4, borderBottom: `1px solid ${cfg.color}44` }}>
        <span style={{ fontSize: 13, lineHeight: 1 }}>{cfg.icon}</span>
        <span style={{ fontSize: 10, color: cfg.color, fontWeight: 700, letterSpacing: .8, fontFamily: "'Space Mono', monospace", textTransform: "uppercase" }}>
          {speakerName}
        </span>
      </div>
      <div style={{ fontStyle: "italic" }}>"{displayText}"</div>
      <div style={{ position: "absolute", bottom: -9, left: cfg.tailLeft, transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: `9px solid ${cfg.color}` }} />
      <div style={{ position: "absolute", bottom: -6.5, left: cfg.tailLeft, transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "7px solid transparent", borderRight: "7px solid transparent", borderTop: "7px solid rgba(238,227,198,0.97)" }} />
    </div>
  );
}

// ─── WALL TORCH ──────────────────────────────────────────────────────────────
function WallTorch({ position }) {
  const lightRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (lightRef.current) lightRef.current.intensity = 0.7 + Math.sin(t * 7) * 0.1 + Math.sin(t * 15) * 0.05;
  });
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2.3]}>
        <cylinderGeometry args={[0.025, 0.03, 0.32, 6]} />
        <meshStandardMaterial color="#2a2010" roughness={0.9} />
      </mesh>
      <mesh position={[0.13, 0.1, 0]}>
        <coneGeometry args={[0.06, 0.16, 6]} />
        <meshStandardMaterial color={C.candleFlame} emissive={C.candleFlame} emissiveIntensity={1.3} />
      </mesh>
      <pointLight ref={lightRef} position={[0.13, 0.14, 0]} color="#ff8a3a" intensity={0.7} distance={4.5} decay={2} />
    </group>
  );
}

// ─── CANDLE LIGHT ─────────────────────────────────────────────────────────────
function CandleLight({ position }) {
  const lightRef = useRef();
  const flameRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const flicker = Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.04;
    if (lightRef.current) lightRef.current.intensity = 0.5 + flicker;
    if (flameRef.current) flameRef.current.scale.setScalar(1 + flicker * 0.5);
  });
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.025, 0.03, 0.18, 8]} />
        <meshStandardMaterial color="#d8c8a0" roughness={0.6} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.12, 0]}>
        <coneGeometry args={[0.025, 0.07, 6]} />
        <meshStandardMaterial color={C.candleFlame} emissive={C.candleFlame} emissiveIntensity={1.4} />
      </mesh>
      <pointLight ref={lightRef} position={[0, 0.14, 0]} color="#ff9e4a" intensity={0.5} distance={3.2} decay={2} />
    </group>
  );
}

// ─── GOBLIN ──────────────────────────────────────────────────────────────────
function Goblin() {
  const headRef  = useRef();
  const groupRef = useRef();
  const eyeLRef  = useRef();
  const eyeRRef  = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (headRef.current)  headRef.current.rotation.y  = Math.sin(t * 0.7) * 0.15;
    if (groupRef.current) groupRef.current.position.y = Math.sin(t * 1.5) * 0.015;
    const ep = 0.85 + Math.sin(t * 2.3) * 0.15;
    if (eyeLRef.current) eyeLRef.current.material.emissiveIntensity = ep;
    if (eyeRRef.current) eyeRRef.current.material.emissiveIntensity = ep;
  });

  return (
    <group ref={groupRef} position={[0, 0, -2.4]}>
      {/* torso */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.55, 0.65, 0.45]} />
        <meshStandardMaterial color={C.goblin} roughness={0.7} />
      </mesh>
      {/* apron */}
      <mesh position={[0, 0.85, 0.22]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.5, 0.04]} />
        <meshStandardMaterial color={C.apron} roughness={0.85} />
      </mesh>
      {/* coin pouch */}
      <mesh position={[0.2, 0.72, 0.2]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color={C.pouch} emissive={C.pouch} emissiveIntensity={0.25} roughness={0.5} />
      </mesh>
      {/* legs */}
      <mesh position={[-0.14, 0.22, 0]}>
        <boxGeometry args={[0.14, 0.44, 0.14]} />
        <meshStandardMaterial color={C.goblin} roughness={0.85} />
      </mesh>
      <mesh position={[0.14, 0.22, 0]}>
        <boxGeometry args={[0.14, 0.44, 0.14]} />
        <meshStandardMaterial color={C.goblin} roughness={0.85} />
      </mesh>
      {/* arms */}
      <mesh position={[-0.32, 0.8, 0]}>
        <boxGeometry args={[0.12, 0.45, 0.12]} />
        <meshStandardMaterial color={C.goblin} roughness={0.8} />
      </mesh>
      <mesh position={[0.32, 0.8, 0]}>
        <boxGeometry args={[0.12, 0.45, 0.12]} />
        <meshStandardMaterial color={C.goblin} roughness={0.8} />
      </mesh>
      {/* head group with animation */}
      <group ref={headRef}>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[0.45, 0.4, 0.4]} />
          <meshStandardMaterial color={C.goblin} roughness={0.7} />
        </mesh>
        <mesh ref={eyeLRef} position={[-0.12, 1.60, 0.21]}>
          <boxGeometry args={[0.07, 0.07, 0.02]} />
          <meshStandardMaterial color={C.goblinEye} emissive={C.goblinEye} emissiveIntensity={1.0} />
        </mesh>
        <mesh ref={eyeRRef} position={[0.12, 1.60, 0.21]}>
          <boxGeometry args={[0.07, 0.07, 0.02]} />
          <meshStandardMaterial color={C.goblinEye} emissive={C.goblinEye} emissiveIntensity={1.0} />
        </mesh>
        {/* ears */}
        <mesh position={[-0.26, 1.63, 0]}>
          <boxGeometry args={[0.1, 0.2, 0.1]} />
          <meshStandardMaterial color={C.goblin} />
        </mesh>
        <mesh position={[0.26, 1.63, 0]}>
          <boxGeometry args={[0.1, 0.2, 0.1]} />
          <meshStandardMaterial color={C.goblin} />
        </mesh>
      </group>
    </group>
  );
}

// ─── BARREL ──────────────────────────────────────────────────────────────────
function Barrel({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.22, 0.56, 8]} />
        <meshStandardMaterial color="#3a2208" roughness={0.9} />
      </mesh>
      {[0.07, 0.28, 0.49].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.225, 0.016, 6, 12]} />
          <meshStandardMaterial color={C.gold} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

// ─── WALKING VISITOR ─────────────────────────────────────────────────────────
function WalkingVisitor({ color, cloakColor, accessory, target, side }) {
  const groupRef = useRef();
  const posRef   = useRef([...ABSENT_POS[side]]);
  const rotRef   = useRef(side === "adv" ? 0.5 : -0.5);
  const bobRef   = useRef(0);

  const goalPos =
    target === "desk" ? DESK_POS[side] :
    target === "door" ? DOOR_POS[side] :
    ABSENT_POS[side];

  const isMoving = target !== "hidden";
  const speed = 2.2;

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    const cur  = posRef.current;
    const dx   = goalPos[0] - cur[0], dz = goalPos[2] - cur[2];
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist > 0.02) {
      const step = Math.min(dist, speed * dt);
      posRef.current = [cur[0] + (dx / dist) * step, 0, cur[2] + (dz / dist) * step];
      const targetRot = Math.atan2(dx, dz);
      rotRef.current += (targetRot - rotRef.current) * Math.min(1, dt * 6);
    } else {
      posRef.current = [...goalPos];
    }
    if (isMoving && dist > 0.1) bobRef.current += dt * 8;
    else bobRef.current = 0;
    const bobY = Math.abs(Math.sin(bobRef.current)) * 0.04;
    const [px, , pz] = posRef.current;
    groupRef.current.position.set(px, bobY, pz);
    groupRef.current.rotation.y = rotRef.current;
  });

  return (
    <group ref={groupRef} visible={target !== "hidden"}>
      {/* cloak */}
      <mesh position={[0, 0.55, -0.08]}>
        <coneGeometry args={[0.32, 0.62, 8]} />
        <meshStandardMaterial color={cloakColor} roughness={0.9} />
      </mesh>
      {/* legs */}
      <mesh position={[-0.12, 0.22, 0]}>
        <boxGeometry args={[0.14, 0.44, 0.14]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0.12, 0.22, 0]}>
        <boxGeometry args={[0.14, 0.44, 0.14]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* body */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.4]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.12} roughness={0.75} />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.3, 0]} castShadow>
        <boxGeometry args={[0.4, 0.38, 0.38]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.12} roughness={0.75} />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.1, 1.33, 0.2]}>
        <boxGeometry args={[0.06, 0.06, 0.02]} />
        <meshStandardMaterial color="#e8d89a" emissive="#e8d89a" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.1, 1.33, 0.2]}>
        <boxGeometry args={[0.06, 0.06, 0.02]} />
        <meshStandardMaterial color="#e8d89a" emissive="#e8d89a" emissiveIntensity={0.6} />
      </mesh>
      {/* arms */}
      <mesh position={[-0.32, 0.8, 0]}>
        <boxGeometry args={[0.12, 0.45, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0.32, 0.8, 0]}>
        <boxGeometry args={[0.12, 0.45, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {/* accessory */}
      {accessory === "satchel" && (
        <mesh position={[-0.34, 0.62, -0.08]} rotation={[0, 0, 0.25]}>
          <boxGeometry args={[0.16, 0.2, 0.1]} />
          <meshStandardMaterial color="#5a4326" roughness={0.85} />
        </mesh>
      )}
      {accessory === "basket" && (
        <mesh position={[0.36, 0.55, 0.05]}>
          <cylinderGeometry args={[0.1, 0.13, 0.16, 10]} />
          <meshStandardMaterial color="#8a6a3a" roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}

// ─── HANGING SIGN ─────────────────────────────────────────────────────────────
function HangingSign() {
  const ref = useRef();
  const reduced = useReducedMotion();
  useFrame(({ clock }) => {
    if (ref.current && !reduced) ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.1) * 0.06;
  });
  return (
    <group position={[0, 4.3, 3.6]}>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.7, 4]} />
        <meshStandardMaterial color="#2a2010" />
      </mesh>
      <group ref={ref} position={[0, -0.75, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.06, 20]} />
          <meshStandardMaterial color={C.sign} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 20]} />
          <meshStandardMaterial color={C.goblin} emissive={C.goblin} emissiveIntensity={0.25} />
        </mesh>
      </group>
    </group>
  );
}

// ─── WINDOW VIEW ──────────────────────────────────────────────────────────────
function WindowView() {
  return (
    <group position={[0, 0, -6.4]}>
      {/* night sky */}
      <mesh position={[0, 2.5, 0]}>
        <planeGeometry args={[7, 4.4]} />
        <meshBasicMaterial color="#241c3e" />
      </mesh>
      {/* horizon glow */}
      <mesh position={[0, 1.5, 0.01]}>
        <planeGeometry args={[7, 1.4]} />
        <meshBasicMaterial color="#7a3f24" transparent opacity={0.85} />
      </mesh>
      {/* moon */}
      <mesh position={[0.5, 2.85, 0.02]}>
        <circleGeometry args={[0.32, 20]} />
        <meshBasicMaterial color="#f3e6b8" />
      </mesh>
      {/* rooftop silhouettes within gap x range */}
      {[[-0.6, 0.9, 0.95, 1.05], [0.5, 0.85, 0.75, 0.9]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.03]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial color="#15101f" />
        </mesh>
      ))}
    </group>
  );
}

// ─── SHELF PROPS ──────────────────────────────────────────────────────────────
const SHELF_PROP_SETS = [
  [
    { type: "jar",  x: -0.4, y: 0.8,  color: C.jarGreen  },
    { type: "jar",  x:  0.0, y: 0.8,  color: C.jarBlue   },
    { type: "book", x: -0.3, y: 1.6,  color: C.bookRed,   rot:  0.1  },
    { type: "book", x:  0.05,y: 1.6,  color: C.bookBrown, rot: -0.05 },
    { type: "jar",  x:  0.3, y: 2.4,  color: C.jarPurple },
  ],
  [
    { type: "book", x: -0.35,y: 0.8,  color: C.bookGreen, rot:  0.08 },
    { type: "jar",  x:  0.15,y: 0.8,  color: C.jarAmber  },
    { type: "jar",  x: -0.2, y: 1.6,  color: C.jarBlue   },
    { type: "book", x:  0.3, y: 1.6,  color: C.bookRed,   rot: -0.1  },
    { type: "jar",  x:  0.0, y: 2.4,  color: C.jarGreen  },
  ],
  [
    { type: "jar",  x: -0.3, y: 0.8,  color: C.jarPurple },
    { type: "book", x:  0.2, y: 0.8,  color: C.bookBrown, rot:  0.12 },
    { type: "book", x: -0.1, y: 1.6,  color: C.bookGreen, rot: -0.06 },
    { type: "jar",  x:  0.35,y: 1.6,  color: C.jarAmber  },
    { type: "jar",  x: -0.15,y: 2.4,  color: C.jarBlue   },
  ],
];

function ShelfProps({ unitIndex }) {
  const set = SHELF_PROP_SETS[unitIndex % SHELF_PROP_SETS.length];
  return (
    <>
      {set.map((p, i) => {
        if (p.type === "jar") {
          return (
            <group key={i} position={[p.x, p.y + 0.10, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.07, 0.08, 0.16, 10]} />
                <meshStandardMaterial color="#caa86a" roughness={0.3} transparent opacity={0.35} />
              </mesh>
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.06, 0.07, 0.10, 10]} />
                <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.35} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.025, 10]} />
                <meshStandardMaterial color="#5a3c1e" roughness={0.8} />
              </mesh>
            </group>
          );
        }
        return (
          <mesh key={i} position={[p.x, p.y + 0.06, 0.02]} rotation={[0, 0, p.rot || 0]} castShadow>
            <boxGeometry args={[0.22, 0.12, 0.16]} />
            <meshStandardMaterial color={p.color} roughness={0.85} />
          </mesh>
        );
      })}
    </>
  );
}

// ─── SHOP ROOM ────────────────────────────────────────────────────────────────
function ShopRoom() {
  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color={C.floor} roughness={0.9} />
      </mesh>
      {/* floor plank seams */}
      {[-3.6, -2.0, -0.4, 1.2, 2.8].map((z, i) => (
        <mesh key={i} position={[0, 0.006, z]}>
          <boxGeometry args={[10, 0.012, 0.03]} />
          <meshStandardMaterial color={C.floorSeam} roughness={1} />
        </mesh>
      ))}
      {/* rug */}
      <mesh position={[0, 0.012, 0.6]}>
        <boxGeometry args={[2.6, 0.02, 2.4]} />
        <meshStandardMaterial color={C.rugOuter} roughness={1} />
      </mesh>
      <mesh position={[0, 0.022, 0.6]}>
        <boxGeometry args={[2.1, 0.02, 1.9]} />
        <meshStandardMaterial color={C.rugInner} roughness={1} />
      </mesh>

      {/* back wall with window gap — split into 4 pieces around a 2.2×2.2 opening */}
      <mesh position={[-3.05, 2.5, -5]} receiveShadow>
        <boxGeometry args={[3.9, 5, 0.15]} />
        <meshStandardMaterial color={C.wallBack} roughness={1} />
      </mesh>
      <mesh position={[3.05, 2.5, -5]} receiveShadow>
        <boxGeometry args={[3.9, 5, 0.15]} />
        <meshStandardMaterial color={C.wallBack} roughness={1} />
      </mesh>
      <mesh position={[0, 4.15, -5]} receiveShadow>
        <boxGeometry args={[2.2, 1.7, 0.15]} />
        <meshStandardMaterial color={C.wallBack} roughness={1} />
      </mesh>
      <mesh position={[0, 0.55, -5]} receiveShadow>
        <boxGeometry args={[2.2, 1.1, 0.15]} />
        <meshStandardMaterial color={C.wallBack} roughness={1} />
      </mesh>
      <WindowView />
      {/* window mullions (cross) */}
      <mesh position={[0, 2.2, -4.86]}>
        <boxGeometry args={[2.2, 0.05, 0.05]} />
        <meshStandardMaterial color={C.wallTrim} roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.2, -4.86]}>
        <boxGeometry args={[0.05, 2.2, 0.05]} />
        <meshStandardMaterial color={C.wallTrim} roughness={0.7} />
      </mesh>

      {/* side walls */}
      <mesh position={[-5, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.15, 5, 10]} />
        <meshStandardMaterial color={C.wallSide} roughness={1} />
      </mesh>
      <mesh position={[5, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.15, 5, 10]} />
        <meshStandardMaterial color={C.wallSide} roughness={1} />
      </mesh>

      {/* ceiling */}
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[10, 0.15, 10]} />
        <meshStandardMaterial color={C.ceiling} />
      </mesh>
      {/* beams */}
      {[-2.4, 0.6, 3.2].map((z, i) => (
        <mesh key={i} position={[0, 4.78, z]} castShadow>
          <boxGeometry args={[9.6, 0.18, 0.22]} />
          <meshStandardMaterial color={C.beam} roughness={0.9} />
        </mesh>
      ))}
      {/* dried herb bundles hanging from beams */}
      <mesh position={[-1.4, 4.55, -2.4]} rotation={[Math.PI, 0, 0.15]}>
        <coneGeometry args={[0.09, 0.3, 6]} />
        <meshStandardMaterial color="#5a6e3a" roughness={1} />
      </mesh>
      <mesh position={[1.8, 4.55, 0.6]} rotation={[Math.PI, 0, -0.1]}>
        <coneGeometry args={[0.09, 0.3, 6]} />
        <meshStandardMaterial color="#6e5a2e" roughness={1} />
      </mesh>

      {/* entrance planters */}
      <group position={[-3.9, 0, 4.5]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.44, 12]} />
          <meshStandardMaterial color="#3a2a14" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color={C.jarGreen} roughness={0.9} />
        </mesh>
      </group>
      <group position={[3.9, 0, 4.5]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.44, 12]} />
          <meshStandardMaterial color="#3a2a14" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color={C.jarGreen} roughness={0.9} />
        </mesh>
      </group>

      {/* shelves + shelf props */}
      {[-1.5, 0, 1.5].map((x, si) => (
        <group key={si} position={[x * 1.8, 0, -4.6]}>
          {[0.8, 1.6, 2.4].map((y, j) => (
            <mesh key={j} position={[0, y, 0]} receiveShadow>
              <boxGeometry args={[1.4, 0.06, 0.35]} />
              <meshStandardMaterial color={C.shelf} roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[-0.65, 1.6, 0]}>
            <boxGeometry args={[0.06, 3.2, 0.35]} />
            <meshStandardMaterial color={C.shelf} />
          </mesh>
          <mesh position={[0.65, 1.6, 0]}>
            <boxGeometry args={[0.06, 3.2, 0.35]} />
            <meshStandardMaterial color={C.shelf} />
          </mesh>
          <ShelfProps unitIndex={si} />
        </group>
      ))}

      {/* corner barrels */}
      <Barrel position={[-4.1, 0, 3.6]} />
      <Barrel position={[ 4.1, 0, 3.6]} />
    </group>
  );
}

// ─── COUNTER ─────────────────────────────────────────────────────────────────
function Counter() {
  return (
    <group position={[0, 0, -1.5]}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 1.0, 0.85]} />
        <meshStandardMaterial color={C.counter} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[3.6, 0.06, 0.9]} />
        <meshStandardMaterial color={C.counterTop} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.55, 0.44]}>
        <boxGeometry args={[3.5, 0.12, 0.04]} />
        <meshStandardMaterial color={C.gold} roughness={0.5} metalness={0.4} />
      </mesh>
      {/* ledger book */}
      <mesh position={[-1.45, 1.07, 0.1]} rotation={[0, 0.08, 0]}>
        <boxGeometry args={[0.34, 0.05, 0.26]} />
        <meshStandardMaterial color="#4a2e1c" roughness={0.8} />
      </mesh>
    </group>
  );
}

// ─── ITEM PROP (3D inventory item) ────────────────────────────────────────────
function ItemProp({ item, position }) {
  const color = item.rarityColor || "#9d9d9d";
  let geo, rotation = [0, 0, 0];
  switch (item.category) {
    case "weapon": geo = <boxGeometry args={[0.07, 0.34, 0.07]} />; break;
    case "armor":  geo = <boxGeometry args={[0.22, 0.18, 0.16]} />; break;
    case "potion": geo = <cylinderGeometry args={[0.065, 0.085, 0.22, 8]} />; break;
    case "scroll": geo = <cylinderGeometry args={[0.055, 0.055, 0.26, 10]} />; rotation = [0, 0, Math.PI / 2]; break;
    case "gem":    geo = <octahedronGeometry args={[0.105]} />; break;
    default:       geo = <boxGeometry args={[0.16, 0.16, 0.16]} />;
  }
  return (
    <mesh position={position} rotation={rotation} castShadow>
      {geo}
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.4} metalness={0.25} />
    </mesh>
  );
}

function CounterItems({ inventory }) {
  const items = (inventory || []).slice(0, 7);
  const xs = [-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5];
  return (
    <group position={[0, 1.08, -1.45]}>
      {items.map((item, i) => (
        <ItemProp key={item.id} item={item} position={[xs[i], 0.1, 0]} />
      ))}
    </group>
  );
}

// ─── DUST MOTES ───────────────────────────────────────────────────────────────
function DustMotes({ count = 50 }) {
  const ref = useRef();
  const reduced = useReducedMotion();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 0] = (Math.random() - 0.5) * 7.5;
      arr[i * 3 + 1] = Math.random() * 3.4;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8.5 - 0.3;
    }
    return arr;
  }, [count]);

  useFrame((state, dt) => {
    if (reduced || !ref.current) return;
    const arr = ref.current.geometry.attributes.position.array;
    const t   = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += dt * 0.05;
      arr[i * 3 + 0] += Math.sin(t * 0.25 + i * 0.7) * 0.0012;
      if (arr[i * 3 + 1] > 3.5) arr[i * 3 + 1] = 0;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#f0c878" size={0.022} transparent opacity={0.4} sizeAttenuation depthWrite={false} />
    </points>
  );
}

// ─── CAMERA RIG ───────────────────────────────────────────────────────────────
function CameraRig() {
  const { camera } = useThree();
  const reduced = useReducedMotion();
  useFrame((state) => {
    const t    = state.clock.elapsedTime;
    const sway = reduced ? 0 : 1;
    camera.position.set(
      3.5 + Math.sin(t * 0.14) * 0.10 * sway,
      4.0 + Math.sin(t * 0.19) * 0.05 * sway,
      7.0 + Math.cos(t * 0.11) * 0.06 * sway
    );
    camera.lookAt(0, 1.05, -1.4);
  });
  return null;
}

// ─── SCENE CONTENTS ──────────────────────────────────────────────────────────
function SceneContents({ phase, activeAdventurer, activeCustomer, inventory }) {
  const light   = PHASE_LIGHT[phase] ?? PHASE_LIGHT.idle;
  const reduced = useReducedMotion();
  const lightRef = useRef();

  useFrame(({ clock }) => {
    if (lightRef.current) {
      const t       = clock.elapsedTime;
      const flicker = reduced ? 0 : Math.sin(t * 8) * 0.05 + Math.sin(t * 17.3) * 0.025;
      lightRef.current.intensity = light.intensity + flicker;
    }
  });

  const advActive  = phase === "adventurer_visit" && !!activeAdventurer;
  const custActive = phase === "customer_visit"   && !!activeCustomer;
  const advTarget  = advActive  ? "desk" : (phase === "adventurer_visit" ? "door" : "hidden");
  const custTarget = custActive ? "desk" : (phase === "customer_visit"   ? "door" : "hidden");

  return (
    <>
      <color attach="background" args={[C.voidBg]} />
      <fog attach="fog" args={[C.voidBg, 6, 16]} />

      <hemisphereLight args={["#5a4a6a", "#140f08", 0.4]} />
      <ambientLight intensity={0.22} color="#e8c870" />
      <pointLight ref={lightRef} position={[0, 4, 0]} intensity={light.intensity} color={light.color} distance={14} decay={2} />
      <pointLight position={[0, 1.5, -3.5]} intensity={0.55} color="#c8801a" distance={7} decay={2} />
      <pointLight position={[0, 3, 3.5]}    intensity={0.35} color="#5a6a8c" distance={9} decay={2} />

      <ShopRoom />
      <Counter />
      <CandleLight position={[1.55, 1.05, -1.32]} />
      <Goblin />
      <CounterItems inventory={inventory} />
      <HangingSign />
      <WallTorch position={[4.85, 2.1, -2.4]} />
      <DustMotes count={50} />
      <CameraRig />

      <WalkingVisitor color={C.adventurer} cloakColor={C.adventurerCloak} accessory="satchel" target={advTarget}  side="adv"  />
      <WalkingVisitor color={C.customer}   cloakColor={C.customerCloak}   accessory="basket"  target={custTarget} side="cust" />
    </>
  );
}

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────
export default function ShopScene({ gameState, dialogues, style }) {
  const state = gameState ?? { phase: "idle", activeAdventurer: null, activeCustomer: null, inventory: [] };
  const dlg   = dialogues ?? {};

  return (
    <div style={{
      position: "relative", width: "100%", height: "100%",
      background: C.voidBg, overflow: "hidden", ...style,
    }}>
      <Canvas camera={{ position: [3.5, 4.0, 7], fov: 50, near: 0.1, far: 100 }} shadows gl={{ antialias: true }}>
        <SceneContents
          phase={state.phase}
          activeAdventurer={state.activeAdventurer}
          activeCustomer={state.activeCustomer}
          inventory={state.inventory ?? []}
        />
      </Canvas>

      {["goblin", "adventurer", "customer"].map(speaker => (
        <DialogueBubble key={speaker} dialogue={dlg[speaker]} speaker={speaker} />
      ))}
    </div>
  );
}

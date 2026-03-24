import { useCallback, useEffect, useRef, useState } from "react";

type FighterState =
  | "idle"
  | "walking"
  | "jumping"
  | "attacking"
  | "blocking"
  | "hit"
  | "dead";
type GamePhase = "start" | "playing" | "roundOver";

interface Fighter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  state: FighterState;
  facingRight: boolean;
  attackTimer: number;
  hitTimer: number;
  jumpCount: number;
  color: string;
  headColor: string;
  name: string;
  attackType: "punch" | "kick" | "none";
  aiCooldown: number;
  aiJumpCooldown: number;
  blockCooldown: number;
}

interface GameStateRef {
  phase: GamePhase;
  fighters: [Fighter, Fighter];
  timer: number;
  winner: string;
  lastTime: number;
  keys: Set<string>;
  animFrame: number;
  particles: Particle[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const CANVAS_W = 800;
const CANVAS_H = 400;
const FLOOR_Y = 320;
const GRAVITY = 1200;
const JUMP_VEL = -550;
const MOVE_SPEED = 220;
const ATTACK_DURATION = 0.35;
const HIT_DURATION = 0.25;
const PUNCH_DAMAGE = 8;
const KICK_DAMAGE = 15;
const BLOCK_REDUCTION = 0.3;

function createFighter(isPlayer: boolean): Fighter {
  return {
    x: isPlayer ? 120 : CANVAS_W - 160,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    width: 40,
    height: 80,
    health: 100,
    maxHealth: 100,
    state: "idle",
    facingRight: isPlayer,
    attackTimer: 0,
    hitTimer: 0,
    jumpCount: 0,
    color: isPlayer ? "#3B82F6" : "#EF4444",
    headColor: isPlayer ? "#BFDBFE" : "#FCA5A5",
    name: isPlayer ? "STRIKER" : "SHADOW",
    attackType: "none",
    aiCooldown: 0,
    aiJumpCooldown: 0,
    blockCooldown: 0,
  };
}

function getAttackBox(f: Fighter): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const reach = f.attackType === "kick" ? 80 : 60;
  const ox = f.facingRight ? f.width : -reach;
  return {
    x: f.x + ox,
    y: f.y + (f.attackType === "kick" ? 40 : 10),
    w: reach,
    h: f.attackType === "kick" ? 20 : 30,
  };
}

function overlaps(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function spawnHitParticles(
  gs: GameStateRef,
  x: number,
  y: number,
  color: string,
) {
  for (let i = 0; i < 8; i++) {
    gs.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 300,
      vy: (Math.random() - 0.8) * 250,
      life: 0.5,
      maxLife: 0.5,
      color,
      size: 4 + Math.random() * 6,
    });
  }
}

function drawFighter(ctx: CanvasRenderingContext2D, f: Fighter, _dt: number) {
  const isAttacking = f.state === "attacking";
  const isHit = f.state === "hit";
  const isBlocking = f.state === "blocking";
  const isDead = f.state === "dead";

  const alpha = isDead ? 0.4 : isHit ? 0.7 : 1;
  ctx.globalAlpha = alpha;

  const cx = f.x + f.width / 2;
  const baseY = f.y;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(cx, baseY + f.height + 4, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isDead) {
    // Dead - lying flat
    ctx.fillStyle = f.color;
    ctx.fillRect(f.x - 10, baseY + f.height - 12, f.width + 20, 12);
    ctx.fillStyle = f.headColor;
    ctx.beginPath();
    const headX = f.facingRight ? f.x + f.width + 5 : f.x - 5;
    ctx.ellipse(headX, baseY + f.height - 6, 12, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  const legSwing = f.state === "walking" ? Math.sin(Date.now() / 120) * 15 : 0;

  // Legs
  ctx.strokeStyle = f.color;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";

  const legTopY = baseY + 50;
  // Left leg
  ctx.beginPath();
  ctx.moveTo(cx - 5, legTopY);
  ctx.lineTo(cx - 8 + legSwing, baseY + f.height);
  ctx.stroke();
  // Right leg
  ctx.beginPath();
  ctx.moveTo(cx + 5, legTopY);
  ctx.lineTo(cx + 8 - legSwing, baseY + f.height);
  ctx.stroke();

  // Body
  const bodyColor = isBlocking ? "#94A3B8" : f.color;
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(f.x + 4, baseY + 16, f.width - 8, 40, 5);
  ctx.fill();

  // Block shield visual
  if (isBlocking) {
    ctx.strokeStyle = "rgba(148,163,184,0.8)";
    ctx.lineWidth = 3;
    const shieldX = f.facingRight ? f.x + f.width - 2 : f.x - 10;
    ctx.beginPath();
    ctx.roundRect(shieldX, baseY + 8, 12, 50, 4);
    ctx.stroke();
  }

  // Arms
  const armSwing = isAttacking
    ? f.facingRight
      ? 30
      : -30
    : f.state === "walking"
      ? -legSwing
      : 0;

  // Left arm
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY + 22);
  ctx.lineTo(cx - 18 - armSwing * 0.3, baseY + 45);
  ctx.stroke();

  // Right arm / attacking arm
  const rightArmExtend =
    isAttacking && f.facingRight ? 20 : !isAttacking && !f.facingRight ? 0 : 0;
  ctx.beginPath();
  ctx.moveTo(cx + 12, baseY + 22);
  if (isAttacking) {
    ctx.lineTo(
      f.facingRight ? cx + 40 + rightArmExtend : cx - 40,
      f.attackType === "kick" ? baseY + 60 : baseY + 30,
    );
  } else {
    ctx.lineTo(cx + 18 + armSwing * 0.3, baseY + 45);
  }
  ctx.stroke();

  // Head
  ctx.fillStyle = f.headColor;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 8, 14, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = isHit ? "rgba(255,100,100,0.9)" : "rgba(0,0,0,0.8)";
  const eyeOffX = f.facingRight ? 4 : -4;
  ctx.beginPath();
  ctx.ellipse(cx + eyeOffX, baseY + 6, 3, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hit flash
  if (isHit) {
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath();
    ctx.roundRect(f.x + 4, baseY, f.width - 8, f.height, 5);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, "#0A0A1A");
  grad.addColorStop(0.5, "#1A0A2E");
  grad.addColorStop(0.8, "#2A1040");
  grad.addColorStop(1, "#0F0F1A");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Distant buildings
  ctx.fillStyle = "rgba(20,10,40,0.9)";
  const buildings = [
    { x: 0, w: 80, h: 120 },
    { x: 90, w: 60, h: 90 },
    { x: 160, w: 100, h: 150 },
    { x: 270, w: 70, h: 110 },
    { x: 500, w: 90, h: 140 },
    { x: 600, w: 60, h: 100 },
    { x: 670, w: 80, h: 130 },
    { x: 760, w: 60, h: 95 },
  ];
  for (const b of buildings) {
    ctx.fillRect(b.x, FLOOR_Y - b.h, b.w, b.h);
  }

  // Building windows
  ctx.fillStyle = "rgba(242,140,40,0.3)";
  for (const b of buildings) {
    for (let wy = FLOOR_Y - b.h + 10; wy < FLOOR_Y - 10; wy += 18) {
      for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 14) {
        if (Math.sin(wx * 7 + wy * 13) > 0.2) {
          ctx.fillRect(wx, wy, 8, 10);
        }
      }
    }
  }

  // Moon
  ctx.fillStyle = "rgba(255,230,180,0.8)";
  ctx.beginPath();
  ctx.ellipse(680, 60, 30, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(220,160,60,0.3)";
  ctx.beginPath();
  ctx.ellipse(680, 60, 45, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stars
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  const stars = [
    [50, 30],
    [120, 15],
    [200, 45],
    [350, 20],
    [450, 35],
    [550, 12],
    [750, 40],
    [620, 25],
    [730, 80],
    [400, 60],
    [300, 50],
    [160, 70],
  ];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Floor
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floorGrad.addColorStop(0, "#1E1830");
  floorGrad.addColorStop(1, "#0A0810");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // Floor line with glow
  ctx.shadowColor = "rgba(242,140,40,0.4)";
  ctx.shadowBlur = 8;
  ctx.strokeStyle = "rgba(242,140,40,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(CANVAS_W, FLOOR_Y);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Floor reflections
  ctx.strokeStyle = "rgba(242,140,40,0.1)";
  ctx.lineWidth = 1;
  for (let rx = 0; rx < CANVAS_W; rx += 60) {
    ctx.beginPath();
    ctx.moveTo(rx, FLOOR_Y);
    ctx.lineTo(CANVAS_W / 2, CANVAS_H);
    ctx.stroke();
  }
}

function drawHUD(
  ctx: CanvasRenderingContext2D,
  p1: Fighter,
  p2: Fighter,
  timer: number,
) {
  const barW = 280;
  const barH = 20;
  const barY = 16;
  const padding = 16;

  // P1 health bar
  const p1Pct = Math.max(0, p1.health / p1.maxHealth);
  const p1BarX = padding;
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.beginPath();
  ctx.roundRect(p1BarX - 2, barY - 2, barW + 4, barH + 4, 4);
  ctx.fill();
  // Background
  ctx.fillStyle = "rgba(50,20,20,0.8)";
  ctx.beginPath();
  ctx.roundRect(p1BarX, barY, barW, barH, 3);
  ctx.fill();
  // Health fill
  if (p1Pct > 0) {
    const grad1 = ctx.createLinearGradient(p1BarX, 0, p1BarX + barW * p1Pct, 0);
    if (p1Pct > 0.3) {
      grad1.addColorStop(0, "#D96A1A");
      grad1.addColorStop(1, "#F28C28");
    } else {
      grad1.addColorStop(0, "#8B0000");
      grad1.addColorStop(1, "#FF4444");
    }
    ctx.fillStyle = grad1;
    ctx.beginPath();
    ctx.roundRect(p1BarX, barY, barW * p1Pct, barH, 3);
    ctx.fill();
  }

  // P2 health bar (right-aligned, fills from right)
  const p2Pct = Math.max(0, p2.health / p2.maxHealth);
  const p2BarX = CANVAS_W - padding - barW;
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.beginPath();
  ctx.roundRect(p2BarX - 2, barY - 2, barW + 4, barH + 4, 4);
  ctx.fill();
  ctx.fillStyle = "rgba(50,20,20,0.8)";
  ctx.beginPath();
  ctx.roundRect(p2BarX, barY, barW, barH, 3);
  ctx.fill();
  if (p2Pct > 0) {
    const grad2 = ctx.createLinearGradient(
      p2BarX + barW * (1 - p2Pct),
      0,
      p2BarX + barW,
      0,
    );
    if (p2Pct > 0.3) {
      grad2.addColorStop(0, "#F28C28");
      grad2.addColorStop(1, "#D96A1A");
    } else {
      grad2.addColorStop(0, "#FF4444");
      grad2.addColorStop(1, "#8B0000");
    }
    ctx.fillStyle = grad2;
    ctx.beginPath();
    ctx.roundRect(p2BarX + barW * (1 - p2Pct), barY, barW * p2Pct, barH, 3);
    ctx.fill();
  }

  // Player names
  ctx.font = "bold 13px 'BricolageGrotesque', sans-serif";
  ctx.fillStyle = "#F2F4F7";
  ctx.textAlign = "left";
  ctx.fillText(p1.name, p1BarX, barY - 4);
  ctx.textAlign = "right";
  ctx.fillText(p2.name, p2BarX + barW, barY - 4);

  // Timer
  const mins = Math.floor(timer / 60);
  const secs = Math.floor(timer % 60);
  const timeStr = `${mins}:${secs.toString().padStart(2, "0")}`;
  ctx.font = "bold 28px 'BricolageGrotesque', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = timer <= 10 ? "#FF4444" : "#F2F4F7";
  ctx.shadowColor = timer <= 10 ? "rgba(255,0,0,0.5)" : "rgba(242,140,40,0.3)";
  ctx.shadowBlur = 8;
  ctx.fillText(timeStr, CANVAS_W / 2, 32);
  ctx.shadowBlur = 0;

  // Health percentages
  ctx.font = "11px 'Satoshi', sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.textAlign = "left";
  ctx.fillText(`${Math.ceil(p1.health)}%`, p1BarX + 4, barY + 14);
  ctx.textAlign = "right";
  ctx.fillText(`${Math.ceil(p2.health)}%`, p2BarX + barW - 4, barY + 14);
}

function drawStartScreen(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#F28C28";
  ctx.font = "bold 48px 'BricolageGrotesque', sans-serif";
  ctx.shadowColor = "rgba(242,140,40,0.8)";
  ctx.shadowBlur = 20;
  ctx.fillText("STREET BRAWL", CANVAS_W / 2, 100);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#F2F4F7";
  ctx.font = "bold 20px 'BricolageGrotesque', sans-serif";
  ctx.fillText("Controls", CANVAS_W / 2, 150);

  ctx.font = "14px 'Satoshi', sans-serif";
  ctx.fillStyle = "rgba(242,244,247,0.7)";
  const controls = [
    "A / D — Move Left / Right",
    "W or Space — Jump",
    "J — Punch  (8 damage)",
    "K — Kick  (15 damage)",
    "L — Block  (70% damage reduction)",
  ];
  controls.forEach((c, i) => {
    ctx.fillText(c, CANVAS_W / 2, 180 + i * 22);
  });

  ctx.font = "bold 22px 'BricolageGrotesque', sans-serif";
  ctx.fillStyle = "#F28C28";
  ctx.shadowColor = "rgba(242,140,40,0.6)";
  ctx.shadowBlur = 10;
  ctx.fillText("Click canvas or press ENTER to start", CANVAS_W / 2, 320);
  ctx.shadowBlur = 0;
}

function drawRoundOver(ctx: CanvasRenderingContext2D, winner: string) {
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#F28C28";
  ctx.font = "bold 52px 'BricolageGrotesque', sans-serif";
  ctx.shadowColor = "rgba(242,140,40,0.9)";
  ctx.shadowBlur = 30;
  ctx.fillText(
    winner === "Draw" ? "DRAW!" : `${winner} WINS!`,
    CANVAS_W / 2,
    160,
  );
  ctx.shadowBlur = 0;

  ctx.fillStyle = "rgba(242,244,247,0.8)";
  ctx.font = "18px 'Satoshi', sans-serif";
  ctx.fillText("Press ENTER or click to play again", CANVAS_W / 2, 220);
}

export default function FightingGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gsRef = useRef<GameStateRef>({
    phase: "start",
    fighters: [createFighter(true), createFighter(false)],
    timer: 60,
    winner: "",
    lastTime: 0,
    keys: new Set(),
    animFrame: 0,
    particles: [],
  });
  const [, setDisplayPhase] = useState<GamePhase>("start");

  const resetGame = useCallback(() => {
    const gs = gsRef.current;
    gs.phase = "playing";
    gs.fighters = [createFighter(true), createFighter(false)];
    gs.timer = 60;
    gs.winner = "";
    gs.particles = [];
    setDisplayPhase("playing");
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

    function handleKeyDown(e: KeyboardEvent) {
      const gs = gsRef.current;
      gs.keys.add(e.key.toLowerCase());
      if (
        (e.key === "Enter" || e.key === " ") &&
        (gs.phase === "start" || gs.phase === "roundOver")
      ) {
        e.preventDefault();
        resetGame();
      }
      if (["a", "d", "w", " ", "j", "k", "l"].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    }

    function handleKeyUp(e: KeyboardEvent) {
      gsRef.current.keys.delete(e.key.toLowerCase());
    }

    function handleClick() {
      const gs = gsRef.current;
      if (gs.phase === "start" || gs.phase === "roundOver") {
        resetGame();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    canvas.addEventListener("click", handleClick);

    function updatePhysics(f: Fighter, dt: number) {
      f.vy += GRAVITY * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;

      // Floor collision
      if (f.y >= FLOOR_Y) {
        f.y = FLOOR_Y;
        f.vy = 0;
        f.jumpCount = 0;
        if (f.state === "jumping") {
          f.state = "idle";
        }
      }

      // Wall clamp
      f.x = Math.max(10, Math.min(CANVAS_W - f.width - 10, f.x));
    }

    function updatePlayer(
      f: Fighter,
      opp: Fighter,
      dt: number,
      keys: Set<string>,
    ) {
      if (f.state === "dead") return;

      // Attack timer
      if (f.attackTimer > 0) {
        f.attackTimer -= dt;
        if (f.attackTimer <= 0) {
          f.attackTimer = 0;
          f.attackType = "none";
          f.state = f.y < FLOOR_Y ? "jumping" : "idle";
        }
      }

      // Hit timer
      if (f.hitTimer > 0) {
        f.hitTimer -= dt;
        if (f.hitTimer <= 0) {
          f.hitTimer = 0;
          f.state = f.y < FLOOR_Y ? "jumping" : "idle";
        }
        return;
      }

      if (f.state === "attacking") return;

      // Blocking
      if (keys.has("l") && f.y >= FLOOR_Y) {
        f.state = "blocking";
        f.vx = 0;
        return;
      }

      // Movement
      f.vx = 0;
      if (keys.has("a")) {
        f.vx = -MOVE_SPEED;
        f.facingRight = false;
        if (f.y >= FLOOR_Y) f.state = "walking";
      } else if (keys.has("d")) {
        f.vx = MOVE_SPEED;
        f.facingRight = true;
        if (f.y >= FLOOR_Y) f.state = "walking";
      } else {
        if (f.y >= FLOOR_Y && f.state === "walking") f.state = "idle";
      }

      // Jump
      if ((keys.has("w") || keys.has(" ")) && f.jumpCount < 1) {
        f.vy = JUMP_VEL;
        f.jumpCount = 1;
        f.state = "jumping";
      }

      // Attack
      if (keys.has("j") && f.attackTimer === 0) {
        f.state = "attacking";
        f.attackType = "punch";
        f.attackTimer = ATTACK_DURATION;
        f.vx = 0;
        // Check hit on opponent
        const ab = getAttackBox(f);
        if (
          overlaps(
            ab.x,
            ab.y,
            ab.w,
            ab.h,
            opp.x,
            opp.y,
            opp.width,
            opp.height,
          ) &&
          opp.state !== "dead"
        ) {
          const dmg =
            opp.state === "blocking"
              ? PUNCH_DAMAGE * BLOCK_REDUCTION
              : PUNCH_DAMAGE;
          opp.health = Math.max(0, opp.health - dmg);
          opp.hitTimer = HIT_DURATION;
          opp.state = "hit";
          opp.vx = f.facingRight ? 150 : -150;
          spawnHitParticles(
            gsRef.current,
            opp.x + opp.width / 2,
            opp.y + 20,
            "#F28C28",
          );
          if (opp.health <= 0) opp.state = "dead";
        }
      } else if (keys.has("k") && f.attackTimer === 0) {
        f.state = "attacking";
        f.attackType = "kick";
        f.attackTimer = ATTACK_DURATION;
        f.vx = 0;
        const ab = getAttackBox(f);
        if (
          overlaps(
            ab.x,
            ab.y,
            ab.w,
            ab.h,
            opp.x,
            opp.y,
            opp.width,
            opp.height,
          ) &&
          opp.state !== "dead"
        ) {
          const dmg =
            opp.state === "blocking"
              ? KICK_DAMAGE * BLOCK_REDUCTION
              : KICK_DAMAGE;
          opp.health = Math.max(0, opp.health - dmg);
          opp.hitTimer = HIT_DURATION;
          opp.state = "hit";
          opp.vx = f.facingRight ? 200 : -200;
          spawnHitParticles(
            gsRef.current,
            opp.x + opp.width / 2,
            opp.y + 50,
            "#FF6B35",
          );
          if (opp.health <= 0) opp.state = "dead";
        }
      }

      // Face opponent
      const oppCx = opp.x + opp.width / 2;
      const myCx = f.x + f.width / 2;
      if (
        f.state !== "attacking" &&
        f.state !== "blocking" &&
        f.hitTimer === 0
      ) {
        f.facingRight = oppCx > myCx;
      }
    }

    function updateCPU(cpu: Fighter, player: Fighter, dt: number) {
      if (cpu.state === "dead") return;

      cpu.aiCooldown -= dt;
      cpu.aiJumpCooldown -= dt;
      cpu.blockCooldown -= dt;

      // Attack timer
      if (cpu.attackTimer > 0) {
        cpu.attackTimer -= dt;
        if (cpu.attackTimer <= 0) {
          cpu.attackTimer = 0;
          cpu.attackType = "none";
          cpu.state = cpu.y < FLOOR_Y ? "jumping" : "idle";
        }
      }

      // Hit timer
      if (cpu.hitTimer > 0) {
        cpu.hitTimer -= dt;
        if (cpu.hitTimer <= 0) {
          cpu.hitTimer = 0;
          cpu.state = cpu.y < FLOOR_Y ? "jumping" : "idle";
        }
        return;
      }

      if (cpu.state === "attacking") return;

      const dist = Math.abs(
        cpu.x + cpu.width / 2 - (player.x + player.width / 2),
      );
      const cpuCx = cpu.x + cpu.width / 2;
      const playerCx = player.x + player.width / 2;

      // Face player
      cpu.facingRight = playerCx > cpuCx;

      // Random block
      if (cpu.blockCooldown <= 0 && Math.random() < 0.01) {
        cpu.state = "blocking";
        cpu.vx = 0;
        cpu.blockCooldown = 1.5;
        setTimeout(() => {
          if (cpu.state === "blocking") cpu.state = "idle";
        }, 600);
        return;
      }

      if (cpu.state === "blocking") return;

      // Move toward player
      if (dist > 80) {
        cpu.vx = cpuCx < playerCx ? MOVE_SPEED * 0.8 : -MOVE_SPEED * 0.8;
        if (cpu.y >= FLOOR_Y) cpu.state = "walking";
      } else {
        cpu.vx = 0;
        if (cpu.y >= FLOOR_Y) cpu.state = "idle";
      }

      // Jump sometimes
      if (
        cpu.aiJumpCooldown <= 0 &&
        Math.random() < 0.005 &&
        cpu.jumpCount < 1
      ) {
        cpu.vy = JUMP_VEL;
        cpu.jumpCount = 1;
        cpu.state = "jumping";
        cpu.aiJumpCooldown = 2;
      }

      // Attack when close
      if (dist < 90 && cpu.aiCooldown <= 0 && cpu.attackTimer === 0) {
        const useKick = Math.random() < 0.4;
        cpu.state = "attacking";
        cpu.attackType = useKick ? "kick" : "punch";
        cpu.attackTimer = ATTACK_DURATION;
        cpu.aiCooldown = 0.6 + Math.random() * 0.8;
        cpu.vx = 0;

        const ab = getAttackBox(cpu);
        if (
          overlaps(
            ab.x,
            ab.y,
            ab.w,
            ab.h,
            player.x,
            player.y,
            player.width,
            player.height,
          ) &&
          player.state !== "dead"
        ) {
          const baseDmg = useKick ? KICK_DAMAGE : PUNCH_DAMAGE;
          const dmg =
            player.state === "blocking" ? baseDmg * BLOCK_REDUCTION : baseDmg;
          player.health = Math.max(0, player.health - dmg);
          player.hitTimer = HIT_DURATION;
          player.state = "hit";
          player.vx = cpu.facingRight ? 150 : -150;
          spawnHitParticles(
            gsRef.current,
            player.x + player.width / 2,
            player.y + 20,
            "#F28C28",
          );
          if (player.health <= 0) player.state = "dead";
        }
      }
    }

    function gameLoop(timestamp: number) {
      const gs = gsRef.current;
      const dt = Math.min((timestamp - gs.lastTime) / 1000, 0.05);
      gs.lastTime = timestamp;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      drawBackground(ctx);

      if (gs.phase === "start") {
        drawFighter(ctx, gs.fighters[0], dt);
        drawFighter(ctx, gs.fighters[1], dt);
        drawStartScreen(ctx);
        gs.animFrame = requestAnimationFrame(gameLoop);
        return;
      }

      if (gs.phase === "roundOver") {
        drawFighter(ctx, gs.fighters[0], dt);
        drawFighter(ctx, gs.fighters[1], dt);
        drawHUD(ctx, gs.fighters[0], gs.fighters[1], gs.timer);
        drawRoundOver(ctx, gs.winner);
        gs.animFrame = requestAnimationFrame(gameLoop);
        return;
      }

      // Update timer
      gs.timer -= dt;

      // Update fighters
      updatePlayer(gs.fighters[0], gs.fighters[1], dt, gs.keys);
      updateCPU(gs.fighters[1], gs.fighters[0], dt);
      updatePhysics(gs.fighters[0], dt);
      updatePhysics(gs.fighters[1], dt);

      // Update particles
      gs.particles = gs.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 600 * dt;
        p.life -= dt;
        return p.life > 0;
      });

      // Draw particles
      for (const p of gs.particles) {
        const alpha = p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Draw fighters
      drawFighter(ctx, gs.fighters[0], dt);
      drawFighter(ctx, gs.fighters[1], dt);

      // Draw HUD
      drawHUD(ctx, gs.fighters[0], gs.fighters[1], gs.timer);

      // Check end conditions
      const p1Dead =
        gs.fighters[0].state === "dead" || gs.fighters[0].health <= 0;
      const p2Dead =
        gs.fighters[1].state === "dead" || gs.fighters[1].health <= 0;
      const timesUp = gs.timer <= 0;

      if (p1Dead || p2Dead || timesUp) {
        gs.phase = "roundOver";
        if (p1Dead && !p2Dead) gs.winner = gs.fighters[1].name;
        else if (p2Dead && !p1Dead) gs.winner = gs.fighters[0].name;
        else if (gs.fighters[0].health > gs.fighters[1].health)
          gs.winner = gs.fighters[0].name;
        else if (gs.fighters[1].health > gs.fighters[0].health)
          gs.winner = gs.fighters[1].name;
        else gs.winner = "Draw";
        setDisplayPhase("roundOver");
      }

      gs.animFrame = requestAnimationFrame(gameLoop);
    }

    gsRef.current.lastTime = performance.now();
    gsRef.current.animFrame = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(gsRef.current.animFrame);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      canvas.removeEventListener("click", handleClick);
    };
  }, [resetGame]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative rounded-xl overflow-hidden border border-border"
        style={{
          boxShadow:
            "0 0 40px rgba(242,140,40,0.15), 0 8px 32px rgba(0,0,0,0.6)",
        }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="block cursor-pointer"
          style={{ maxWidth: "100%", height: "auto" }}
          tabIndex={0}
          data-ocid="game.canvas_target"
        />
      </div>

      {/* Controls card */}
      <div
        className="w-full max-w-2xl rounded-xl border border-border bg-card px-6 py-4"
        data-ocid="game.panel"
      >
        <h3 className="text-sm font-bold text-foreground mb-3 font-display tracking-wide uppercase opacity-70">
          Keyboard Controls
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { key: "A / D", action: "Move" },
            { key: "W / Space", action: "Jump" },
            { key: "J", action: "Punch (8dmg)" },
            { key: "K", action: "Kick (15dmg)" },
            { key: "L", action: "Block (−70%)" },
          ].map(({ key, action }) => (
            <div key={key} className="flex flex-col items-center gap-1">
              <kbd className="px-2 py-1 text-xs font-bold rounded bg-secondary text-foreground border border-border min-w-[48px] text-center">
                {key}
              </kbd>
              <span className="text-xs text-muted-foreground">{action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

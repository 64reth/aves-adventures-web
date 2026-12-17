import { pixel } from "./pixels";
import { scoreboard, reward, pointerPoint } from "./scoreboard";
import {drawFriend} from "../friends"
import Pad from "./Pad"
import {useClock} from "./clock"
import { useEffect, useRef, useState } from "react";
import { playSound } from "../utils/audio";

const CANVAS_WIDTH = 700;
const CANVAS_HEIGHT = 500;

const START_SPEED = 1.6;
const MAX_SPEED = 3;
const SPEED_RAMP = 0.006;
const SYRUP_SPEED_BOOST = 0.12;

export default function PancakePanic() {
  const canvasRef = useRef(null);
  const keys = useRef({});
  const gameRef = useRef(null);

  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [status, setStatus] = useState("playing");

  const clock=useClock(keys)
  useEffect(() => {
    playSound("start", 0.35);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    const bg = new Image();
    bg.src = "/assets/games/pancake-panic-bg.png";



    const logImg = new Image();
    logImg.src = "/assets/games/pancake-panic/log-obstacle.png";

    const cactusImg = new Image();
    cactusImg.src = "/assets/games/pancake-panic/cactus-obstacle.png";

    const boulderImg = new Image();
    boulderImg.src = "/assets/games/pancake-panic/boulder-obstacle.png";

    const syrupImg = new Image();
    syrupImg.src = "/assets/games/pancake-panic/syrup-reward.png";

    const game = {
      frame: 0,
      score: 0,
      hearts: 3,
      speed: START_SPEED,
      status: "playing",
      invincible: 0,
      bgScroll: 0,
      hasEnded: false,
      player: {
        x: CANVAS_WIDTH / 2 - 40,
        y: CANVAS_HEIGHT - 120,
        w: 80,
        h: 80,
      },
      obstacles: [],
      syrup: [],
    };

    gameRef.current = game;

    const spawnObstacle = () => {
      const types = [
        { name: "log", img: logImg, w: 115, h: 58 },
        { name: "cactus", img: cactusImg, w: 65, h: 92 },
        { name: "boulder", img: boulderImg, w: 88, h: 70 },
      ];

      const picked = types[Math.floor(Math.random() * types.length)];

      game.obstacles.push({
        x: 170 + Math.random() * 330,
        y: -110,
        w: picked.w,
        h: picked.h,
        img: picked.img,
        type: picked.name,
      });
    };

    const spawnSyrup = () => {
      game.syrup.push({
        x: 180 + Math.random() * 320,
        y: -70,
        w: 58,
        h: 58,
        collected: false,
        img: syrupImg,
      });
    };

    const rectHit = (a, b) =>
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;

    const endGame = (nextStatus) => {
      if (game.hasEnded) return;

      game.hasEnded = true;
      game.status = nextStatus;
      setStatus(nextStatus);

      playSound(nextStatus === "won" ? "win" : "gameOver", 0.55);
    };

    const update = () => {
      if (game.status !== "playing") return;

      game.frame += 1;
      game.invincible = Math.max(0, game.invincible - 1);

      game.speed = Math.min(MAX_SPEED, game.speed + SPEED_RAMP);
      game.bgScroll += game.speed;

      const goal=keys.current.goal;
      if (goal) {
        const dx=goal.x-game.player.x-40, dy=goal.y-game.player.y-40;
        const scale=Math.min(1, 8/Math.max(1,Math.hypot(dx,dy)));
        game.player.x+=dx*scale;
        game.player.y+=dy*scale;
        if(Math.hypot(dx,dy)<8) delete keys.current.goal;
      }
      if (keys.current.ArrowLeft || keys.current.a) game.player.x -= 6;
      if (keys.current.ArrowRight || keys.current.d) game.player.x += 6;
      if (keys.current.ArrowUp || keys.current.w) game.player.y -= 4;
      if (keys.current.ArrowDown || keys.current.s) game.player.y += 4;

      game.player.x = Math.max(150, Math.min(canvas.width - 220, game.player.x));
      game.player.y = Math.max(120, Math.min(canvas.height - 140, game.player.y));

      if (game.frame % 70 === 0) spawnObstacle();
      if (game.frame % 110 === 0) spawnSyrup();

      for (const obs of game.obstacles) obs.y += game.speed + 2;
      for (const drop of game.syrup) drop.y += game.speed + 1;

      for (const obs of game.obstacles) {
        const playerHitbox = {
          x: game.player.x + 14,
          y: game.player.y + 12,
          w: game.player.w - 28,
          h: game.player.h - 22,
        };

        const obstacleHitbox = {
          x: obs.x + obs.w * 0.12,
          y: obs.y + obs.h * 0.12,
          w: obs.w * 0.76,
          h: obs.h * 0.76,
        };

        if (game.invincible === 0 && rectHit(playerHitbox, obstacleHitbox)) {
          playSound("collide", 0.45);

          game.hearts -= 1;
          game.invincible = 90;
          setHearts(game.hearts);

          if (game.hearts <= 0) {
            endGame("lost");
          }
        }
      }

      for (const drop of game.syrup) {
        if (!drop.collected && rectHit(game.player, drop)) {
          playSound("ok", 0.4);

          drop.collected = true;
          game.reward={x:drop.x+29, y:drop.y, frame:game.frame,label:"+5"};

          const oldScore = Math.floor(game.score);
          game.score += 5;
          const newScore = Math.floor(game.score);

          setScore(newScore);

          if (Math.floor(oldScore / 25) < Math.floor(newScore / 25)) {
            playSound("boost", 0.35);
            game.speed = Math.min(MAX_SPEED, game.speed + SYRUP_SPEED_BOOST);
          }
        }
      }

      game.score += 0.03;
      setScore(Math.floor(game.score));

      if (game.score >= 999) {
        endGame("won");
      }

      game.obstacles = game.obstacles.filter((o) => o.y < canvas.height + 120);
      game.syrup = game.syrup.filter(
        (s) => s.y < canvas.height + 90 && !s.collected
      );
    };

    const drawBackground = () => {
      if (bg.complete && bg.naturalWidth > 0) {
        const h = canvas.height;
        const y1 = game.bgScroll % h;
        ctx.drawImage(bg, 0, y1 - h, canvas.width, h);
        ctx.drawImage(bg, 0, y1, canvas.width, h);
      } else {
        ctx.fillStyle = "#f8d47a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    const drawImageOrFallback = (img, fallback, x, y, w, h) => {
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x, y, w, h);
      } else {
        ctx.font = `${Math.max(32, h)}px sans-serif`;
        ctx.fillText(fallback, x, y + h);
      }
    };

    const drawPlayer = () => {
      const p = game.player;

      ctx.save();

      if (game.invincible > 0 && Math.floor(game.frame / 5) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      ctx.imageSmoothingEnabled=false
      ctx.translate(p.x+p.w/2,p.y+p.h)
      ctx.scale(2,2)
      drawFriend(ctx,{id:"pancake",x:0,y:0,facing:keys.current.ArrowLeft||keys.current.a?-1:1,moving:true},game.frame/60,false)
      ctx.restore();
    };

    const steer = (e) => {
      if (!clock.paused && game.status === "playing") keys.current.goal = pointerPoint(e);
    };
    const drag = e => { if (e.buttons) steer(e) };
    canvas.addEventListener("pointerdown", steer);
    canvas.addEventListener("pointermove", drag);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawBackground();

      for (const drop of game.syrup) {
        ctx.save();
        ctx.shadowColor="#fff8ab";
        ctx.shadowBlur=15+4*Math.sin(game.frame/8);
        drawImageOrFallback(drop.img, "🍯", drop.x, drop.y, drop.w, drop.h);
        ctx.shadowBlur=0;
        pixel(ctx,'sparkles',drop.x+drop.w-4,drop.y+8,Math.floor(game.frame/12)%2?22:16);
        ctx.restore();
      }

      for (const obs of game.obstacles) {
        ctx.fillStyle="#60364750";
        ctx.beginPath();
        ctx.ellipse(obs.x+obs.w/2, obs.y+obs.h-5, obs.w*0.44, 7, 0, 0, Math.PI*2);
        ctx.fill();
        const fallback =
          obs.type === "cactus" ? "🌵" : obs.type === "log" ? "🪵" : "🪨";

        drawImageOrFallback(obs.img, fallback, obs.x, obs.y, obs.w, obs.h);
      }

      drawPlayer();
      reward(ctx, game);
      scoreboard(ctx, game, "Score  " + Math.floor(game.score));

      if (game.status === "won" || game.status === "lost") {
        ctx.fillStyle = "rgba(255,255,255,0.86)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#7c3aed";
        ctx.textAlign = "center";
        ctx.font = "bold 48px sans-serif";
        ctx.fillText(
          game.status === "won" ? "Pancake Escaped!" : "Pancake Panic!",
          canvas.width / 2,
          220
        );

        ctx.font = "24px sans-serif";
        ctx.fillText("Press Restart to play again", canvas.width / 2, 270);
        ctx.textAlign = "left";
      }
    };



    const down = (e) => {
      if(clock.paused || (e.target.closest?.("button") && ["Enter"," "].includes(e.key)))return;
      if (
        e.key === " " ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight"
      ) {
        e.preventDefault();
      }

      delete keys.current.goal;
      keys.current[e.key] = true;
    };

    const up = (e) => {
      keys.current[e.key] = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    const stop=clock.run(update,draw);

    return () => {
      stop();
      canvas.removeEventListener("pointerdown", steer);
      canvas.removeEventListener("pointermove", drag);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const restart = () => {
    playSound("start", 0.35);

    if (document.activeElement) document.activeElement.blur();

    keys.current = {};

    setScore(0);
    setHearts(3);
    setStatus("playing");

    const game = gameRef.current;
    if (!game) return;

    game.frame = 0;
    game.reward=null;
    game.score = 0;
    game.hearts = 3;
    game.speed = START_SPEED;
    game.status = "playing";
    game.invincible = 0;
    game.bgScroll = 0;
    game.hasEnded = false;
    game.player.x = CANVAS_WIDTH / 2 - 40;
    game.player.y = CANVAS_HEIGHT - 120;
    game.obstacles = [];
    game.syrup = [];
  };

  return (
    <div className="rainbow-run-game">
      <h1 className="rainbow-run-title">Pancake Panic</h1>

      <p className="rainbow-run-help">
        Move with W/A/S/D or arrows. Dodge obstacles and collect syrup!
      </p>

      <div className="rainbow-run-hud">
        <div>Score: {String(score).padStart(3, "0")}</div>
        <div>Hearts: {"💛".repeat(hearts)}</div>

        <button
          type="button"
          onClick={(e) => {
            restart();
            e.currentTarget.blur();
          }}
          className="rainbow-run-button"
        >
          Restart
        </button>
      </div>

      <canvas ref={canvasRef} className="rainbow-run-canvas" />

      <Pad keys={keys} />
      {status === "won" && (
        <p className="rainbow-run-message win">Pancake made it up the path!</p>
      )}

      {status === "lost" && (
        <p className="rainbow-run-message lost">The garden path got too wild!</p>
      )}
    </div>
  );
}
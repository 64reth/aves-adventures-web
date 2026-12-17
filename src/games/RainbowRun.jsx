import { pixel } from "./pixels";
import { scoreboard, reward } from "./scoreboard";
import Pad from "./Pad"
import {useClock} from "./clock"
import { useEffect, useRef, useState } from "react";
import { playSound } from "../utils/audio";

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 500;

const START_SPEED = 2.2;
const GRAVITY = 0.55;
const JUMP_FORCE = -12;
const WIN_SCORE = 30;
const COYOTE_FRAMES = 8;

const CHECKPOINTS = [
  { score: 10, label: "Checkpoint 1!" },
  { score: 20, label: "Checkpoint 2!" },
];

function makeSafePlatform() {
  return {
    x: 0,
    y: 420,
    w: 560,
    h: 80,
  };
}

export default function RainbowRun() {
  const canvasRef = useRef(null);
  const keys = useRef({});
  const gameRef = useRef(null);
  const aveSpriteRef = useRef(null);
  const bgImageRef = useRef(null);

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

    const aveSprite = new Image();
    aveSprite.src = "/world/ave.png";
    aveSpriteRef.current = aveSprite;

    const bgImage = new Image();
    bgImage.src = "/assets/games/rainbow-run-bg.png";
    bgImageRef.current = bgImage;

    const game = {
      score: 0,
      hearts: 3,
      speed: START_SPEED,
      gravity: GRAVITY,
      status: "playing",
      invincible: 0,
      frame: 0,
      coyoteTime: 0,
      checkpointScore: 0,
      checkpointMessage: "",
      checkpointMessageTimer: 0,
      reachedCheckpoints: new Set(),
      hasEnded: false,
      player: {
        x: 120,
        y: 330,
        w: 42,
        h: 54,
        vy: 0,
        grounded: false,
      },
      platforms: [
        { x: 0, y: 420, w: 900, h: 80 },
        { x: 420, y: 340, w: 150, h: 20 },
        { x: 720, y: 290, w: 150, h: 20 },
      ],
      stars: [{x: 276,y: 376,r: 19},{x: 490,y: 285,r: 19},{x: 785,y: 230,r: 19}],
      clouds: [],
    };

    gameRef.current = game;

    const spawnStar = () => {
      game.stars.push({
        x: canvas.width + 40,
        y: 245 + Math.random() * 112,
        r: 19,
        collected: false,
      });
    };

    const spawnCloud = () => {
      game.clouds.push({
        x: canvas.width + 40,
        y: 330 + Math.random() * 50,
        w: 62,
        h: 38,
      });
    };

    const drawRoundedRect = (x, y, w, h, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    };

    const drawPlayer = () => {
      const p = game.player;
      const sprite = aveSpriteRef.current;

      ctx.save();

      if (game.invincible > 0 && Math.floor(game.frame / 5) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        const frame=p.grounded?Math.floor(game.frame/7)%4:p.vy<0?1:3
        ctx.imageSmoothingEnabled=false
        ctx.drawImage(sprite,frame*48,(keys.current.ArrowLeft||keys.current.a?1:2)*56,48,56,p.x-15,p.y+p.h-81,72,84)
      } else {
        drawRoundedRect(p.x, p.y, p.w, p.h, 16, "#ff8fd8");
      }

      ctx.restore();
    };

    const drawStar = (s) => {
      // Keep collision centres fixed while the two corner glints exchange places.
      const glint = Math.floor((game.frame+s.y)/14)%2 ? 1 : -1;
      pixel(ctx,"star",s.x,s.y,42);
      pixel(ctx,"sparkles",s.x+glint*19,s.y-15,18);
    };

    const drawCloud = (c) => {
      const x=c.x+c.w/2;
      const y=c.y+c.h/2;
      pixel(ctx,"storm",x,y-4,68,48);
      // A short flash of colour confined to the cloud's lower edge, no extra hitbox.
      pixel(ctx,"bolt",x+8,y+11,19,Math.floor(game.frame/13)%2?22:16);
    };

    const rectHit = (a, b) =>
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;

    const circleHit = (p, s) => {
      const closestX = Math.max(p.x, Math.min(s.x, p.x + p.w));
      const closestY = Math.max(p.y, Math.min(s.y, p.y + p.h));
      const dx = s.x - closestX;
      const dy = s.y - closestY;
      return dx * dx + dy * dy < s.r * s.r;
    };

    const respawnPlayerSafely = () => {
      game.player.x = 120;
      game.player.y = 330;
      game.player.vy = 0;
      game.player.grounded = true;
      game.coyoteTime = COYOTE_FRAMES;
      game.invincible = 120;

      game.platforms.unshift(makeSafePlatform());

      game.platforms = game.platforms.filter((platform, index) => {
        if (index === 0) return true;
        return platform.x + platform.w > -50;
      });
    };

    const endGame = (nextStatus) => {
      if (game.hasEnded) return;

      game.hasEnded = true;
      game.status = nextStatus;
      setStatus(nextStatus);

      playSound(nextStatus === "won" ? "win" : "lose", 0.55);
    };

    const loseHeart = () => {
      game.hearts -= 1;
      setHearts(game.hearts);

      if (game.hearts <= 0) {
        endGame("lost");
      } else {
        playSound("collide", 0.4);
        respawnPlayerSafely();
      }
    };

    const checkCheckpoint = () => {
      for (const checkpoint of CHECKPOINTS) {
        if (
          game.score >= checkpoint.score &&
          !game.reachedCheckpoints.has(checkpoint.score)
        ) {
          game.reachedCheckpoints.add(checkpoint.score);
          game.checkpointScore = checkpoint.score;
          game.checkpointMessage = checkpoint.label;
          game.checkpointMessageTimer = 120;

          playSound("boost", 0.4);
        }
      }
    };

    const update = () => {
      if (game.status !== "playing") return;

      game.frame += 1;
      game.invincible = Math.max(0, game.invincible - 1);
      game.checkpointMessageTimer = Math.max(0, game.checkpointMessageTimer - 1);

      if (keys.current.ArrowLeft || keys.current.a) game.player.x -= 5;
      if (keys.current.ArrowRight || keys.current.d) game.player.x += 5;

      if (
        (keys.current.ArrowUp || keys.current.w || keys.current[" "] || game.jumpUntil >= game.frame) &&
        (game.player.grounded || game.coyoteTime > 0)
      ) {
        game.jumpUntil = 0;
        playSound("jump", 0.35);
        game.player.vy = JUMP_FORCE;
        game.player.grounded = false;
        game.coyoteTime = 0;
      }

      game.player.x = Math.max(20, Math.min(canvas.width - 80, game.player.x));
      game.player.vy += game.gravity;
      game.player.y += game.player.vy;
      game.player.grounded = false;

      for (const platform of game.platforms) {
        platform.x -= game.speed;

        if (
          game.player.x + game.player.w > platform.x &&
          game.player.x < platform.x + platform.w &&
          game.player.y + game.player.h > platform.y &&
          game.player.y + game.player.h - game.player.vy <= platform.y + 1 &&
          game.player.vy >= 0
        ) {
          game.player.y = platform.y - game.player.h;
          game.player.vy = 0;
          game.player.grounded = true;
        }
      }

      if (game.player.grounded) {
        game.coyoteTime = COYOTE_FRAMES;
      } else {
        game.coyoteTime = Math.max(0, game.coyoteTime - 1);
      }

      const lastPlatform = game.platforms[game.platforms.length - 1];

      // A jump covers about 90 units without steering. Keep each gap
      // short enough for tap-only play, including uphill landings.
      if (lastPlatform.x + lastPlatform.w < canvas.width + 30) {
        game.platforms.push({
          x: lastPlatform.x + lastPlatform.w + 30 + Math.random() * 27,
          y: Math.max(285, Math.min(418, lastPlatform.y + Math.random() * 132 - 66)),
          w: 170 + Math.random() * 100,
          h: 20,
        });
      }

      game.platforms = game.platforms.filter((p) => p.x + p.w > -50);

      if (game.frame % 75 === 0) spawnStar();
      if (game.frame % 190 === 0) spawnCloud();

      for (const star of game.stars) star.x -= game.speed;
      for (const cloud of game.clouds) cloud.x -= game.speed + 1;

      for (const star of game.stars) {
        if (!star.collected && circleHit(game.player, star)) {
          playSound("collect", 0.4);

          star.collected = true;
          game.reward = {x:star.x, y:star.y, frame:game.frame,label:"+1"};
          game.score += 1;

          if (game.score % 10 === 0) {
            playSound("boost", 0.35);
            game.speed *= 1.01;
          }

          setScore(game.score);
          checkCheckpoint();
        }
      }

      for (const cloud of game.clouds) {
        if (game.invincible === 0 && rectHit(game.player, cloud)) {
          playSound("cloud", 0.35);
          game.invincible = 90;
          loseHeart();
        }
      }

      if (game.player.y > canvas.height + 80) {
        game.invincible = 120;
        loseHeart();
      }

      if (game.score >= WIN_SCORE) {
        endGame("won");
      }

      game.stars = game.stars.filter((s) => s.x > -40 && !s.collected);
      game.clouds = game.clouds.filter((c) => c.x + c.w > -40);
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const bg = bgImageRef.current;

      if (bg && bg.complete && bg.naturalWidth > 0) {
        const scroll = game.frame * 0.5;
        const x1 = -(scroll % canvas.width);
        const x2 = x1 + canvas.width;

        ctx.drawImage(bg, x1, 0, canvas.width, canvas.height);
        ctx.drawImage(bg, x2, 0, canvas.width, canvas.height);
      } else {
        const fallback = ctx.createLinearGradient(0, 0, 0, canvas.height);
        fallback.addColorStop(0, "#b9f3ff");
        fallback.addColorStop(1, "#ffe3f6");
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      for (const platform of game.platforms) {
        const {x,y,w,h} = platform;
        drawRoundedRect(x, y-2, w, h+6, 10, "#582c60");
        drawRoundedRect(x+3, y+1, w-6, h, 8, "#9161b0");
        drawRoundedRect(x+3, y+1, w-6, 12, 6, "#fc85af");
        drawRoundedRect(x+5, y+1, w-10, 5, 3, "#fff4c2");
        for(let i=12; i<w-14; i+=34){
          drawRoundedRect(x+i, y+7, 13, 9, 5, "#ff88b4");
          drawRoundedRect(x+i, y+7, 6, 3, 1, "#ffdda1");
          if(h>40)pixel(ctx,'rainbow',x+i+6,y+43,29);
          else pixel(ctx,'sparkles',x+i+16,y+14,12);
        }
      }

      for (const star of game.stars) drawStar(star);
      for (const cloud of game.clouds) drawCloud(cloud);

      drawPlayer();

      reward(ctx, game);
      scoreboard(ctx, game, "Stars  " + game.score + " / " + WIN_SCORE);

      if (game.checkpointMessageTimer > 0) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "bold 34px sans-serif";
        ctx.fillStyle = "#7c3aed";
        ctx.strokeStyle = "white";
        ctx.lineWidth = 6;
        ctx.strokeText(game.checkpointMessage, canvas.width / 2, 88);
        ctx.fillText(game.checkpointMessage, canvas.width / 2, 88);
        ctx.restore();
      }

      if (game.status === "won" || game.status === "lost") {
        ctx.fillStyle = "rgba(255,255,255,0.86)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#3b2a4a";
        ctx.textAlign = "center";
        ctx.font = "bold 48px sans-serif";
        ctx.fillText(
          game.status === "won" ? "Rainbow Run Complete!" : "Try Again!",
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
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const restart = () => {
    playSound("start", 0.35);

    if (document.activeElement) {
      document.activeElement.blur();
    }

    keys.current = {};

    setScore(0);
    setHearts(3);
    setStatus("playing");

    const game = gameRef.current;
    if (!game) return;

    game.score = 0;
    game.hearts = 3;
    game.speed = START_SPEED;
    game.status = "playing";
    game.invincible = 0;
    game.frame = 0;
    game.jumpUntil = 0;
    game.reward = null;
    game.coyoteTime = 0;
    game.checkpointScore = 0;
    game.checkpointMessage = "";
    game.checkpointMessageTimer = 0;
    game.reachedCheckpoints = new Set();
    game.hasEnded = false;
    game.player.x = 120;
    game.player.y = 330;
    game.player.vy = 0;
    game.player.grounded = false;
    game.platforms = [
      { x: 0, y: 420, w: 900, h: 80 },
      { x: 420, y: 340, w: 150, h: 20 },
      { x: 720, y: 290, w: 150, h: 20 },
    ];
    game.stars = [];
    game.clouds = [];
  };

  return (
    <div className="rainbow-run-game">
      <h1 className="rainbow-run-title">Rainbow Run</h1>

      <p className="rainbow-run-credit">Created by Taryn & Dad</p>

      <p className="rainbow-run-help">
        Move with A/D or arrows. Jump with W, up arrow, or space.
      </p>

      <div className="rainbow-run-hud">
        <div>Score: {score}</div>
        <div>Hearts: {"💖".repeat(hearts)}</div>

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

      <canvas ref={canvasRef} className="rainbow-run-canvas" aria-label="Tap to jump or use the up arrow" onPointerDown={()=>{
        const game=gameRef.current;
        if(game && !clock.paused)game.jumpUntil=game.frame+9;
      }} />

      <Pad keys={keys} jump/>
      {status === "won" && (
        <p className="rainbow-run-message win">
          You collected enough rainbow stars!
        </p>
      )}

      {status === "lost" && (
        <p className="rainbow-run-message lost">
          The storm clouds got you!
        </p>
      )}
    </div>
  );
}
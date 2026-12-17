import {useContext} from "react"
import {PauseContext} from "./clock"
import { useEffect, useRef, useState } from "react";
import { playSound } from "../utils/audio";

const GAME_WIDTH = 720;
const GAME_HEIGHT = 520;
const PLAYER_WIDTH = 90;
const PLAYER_HEIGHT = 110;
const BOBA_SIZE = 38;
const BASE_SPEED = 2.7;
const SPEED_STEP_EVERY = 10;
const SPEED_INCREASE_PER_STEP = 0.01;

function makeBoba(score = 0) {
  const speedMultiplier =
    0.5 + Math.floor(score / SPEED_STEP_EVERY) * SPEED_INCREASE_PER_STEP;

  return {
    id: crypto.randomUUID(),
    x: Math.random() * (GAME_WIDTH - BOBA_SIZE),
    y: -BOBA_SIZE,
    speed: BASE_SPEED * speedMultiplier + Math.random() * 0.8,
  };
}

export default function BobaCatch({ onBack }) {
  const [playerX, setPlayerX] = useState(GAME_WIDTH / 2 - PLAYER_WIDTH / 2);
  const [bobas, setBobas] = useState([]);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [playerState, setPlayerState] = useState("idle");
  const [hasLost, setHasLost] = useState(false);

  const keys = useRef({ left: false, right: false });

  const paused=useContext(PauseContext)
  const sim=useRef({pearls:[],x:315,score:0,happy:0})
  function restartGame() {
    playSound("start", 0.35);

    sim.current={pearls:[],x:315,score:0,happy:0}
    setPlayerX(GAME_WIDTH / 2 - PLAYER_WIDTH / 2);
    setBobas([]);
    setScore(0);
    setMisses(0);
    setPlayerState("idle");
    setHasLost(false);
  }

  useEffect(() => {
    playSound("start", 0.35);
  }, []);

  useEffect(() => {
    if (misses >= 5 && !hasLost) {
      playSound("lose", 0.55);
      setHasLost(true);
    }
  }, [misses, hasLost]);

  useEffect(() => {
    function keyDown(e) {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        keys.current.left = true;
      }

      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        keys.current.right = true;
      }
    }

    function keyUp(e) {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        keys.current.left = false;
      }

      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        keys.current.right = false;
      }
    }

    const release=()=>{keys.current={}}
    window.addEventListener("blur",release)
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    return () => {
      window.removeEventListener("blur",release)
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, []);

  useEffect(() => {
    keys.current={}
    if (hasLost||paused) return
    const timer=setInterval(()=>{
      const state=sim.current
      const dir=Number(!!keys.current.right)-Number(!!keys.current.left)
      state.x=Math.max(0,Math.min(GAME_WIDTH-PLAYER_WIDTH,state.x+dir*12))
      const rim=GAME_HEIGHT-PLAYER_HEIGHT-18
      const remaining=[]
      for(const pearl of state.pearls){
        const y=pearl.y+pearl.speed
        const centre=pearl.x+BOBA_SIZE/2
        if(pearl.y+BOBA_SIZE<rim&&y+BOBA_SIZE>=rim&&centre>=state.x&&centre<=state.x+PLAYER_WIDTH){
          setScore(++state.score)
          state.happy=12
          playSound(state.score%SPEED_STEP_EVERY?'collect':'boost',.35)
        }else if(y>GAME_HEIGHT){
          setMisses(n=>n+1)
          playSound('bash',.3)
        }else remaining.push({...pearl,y})
      }
      state.pearls=remaining
      setBobas(remaining)
      setPlayerX(state.x)
      setPlayerState(state.happy-- > 0?'happy':dir<0?'move-left':dir>0?'move-right':'idle')
    },30)
    if(!sim.current.pearls.length)sim.current.pearls=[makeBoba(sim.current.score)]
    const spawn=setInterval(()=>{
      const state=sim.current
      state.pearls=[...state.pearls,makeBoba(state.score)]
    },850)
    return ()=>{clearInterval(timer);clearInterval(spawn)}
  },[hasLost,paused])
  function steer(e){
    if(hasLost||paused)return
    const box=e.currentTarget.getBoundingClientRect()
    sim.current.x=Math.max(0,Math.min(GAME_WIDTH-PLAYER_WIDTH,(e.clientX-box.left)*GAME_WIDTH/box.width-PLAYER_WIDTH/2))
  }

  const gameOver = misses >= 5;

  return (
    <section className="boba-catch">
      <div className="boba-game-header">
        <div>
          <h1>Boba Catch</h1>
          <p>Move left and right to catch the falling boba pearls!</p>
        </div>

        <div className="boba-game-actions">
          <span role="status">Pearls {score}</span>
          <span>{Math.max(0,5-misses)} tries left</span>

          <button type="button" onClick={restartGame}>
            Restart
          </button>

          {onBack && (
            <button
              type="button"
              onClick={() => {
                playSound("button", 0.35);
                onBack();
              }}
            >
              Back
            </button>
          )}
        </div>
      </div>

      <div className="boba-stage" style={{touchAction:"none"}} onPointerDown={e=>{if(!hasLost){e.currentTarget.setPointerCapture(e.pointerId);steer(e)}}} onPointerMove={e=>{if(e.buttons)steer(e)}}>
        {bobas.filter(b=>b.y>0 && b.y<GAME_HEIGHT-PLAYER_HEIGHT-18-BOBA_SIZE).sort((a,b)=>b.y-a.y).slice(0,1).map(b=>
          <div key={b.id} aria-hidden="true" className="pearl-guide" style={{left:(b.x+BOBA_SIZE/2)*100/GAME_WIDTH+"%",top:(b.y+BOBA_SIZE)*100/GAME_HEIGHT+"%"}} />
        )}
        {bobas.map((boba) => (
          <div
            key={boba.id}
            className="falling-boba"
            style={{
              left: `${(boba.x / GAME_WIDTH) * 100}%`,
              top: `${(boba.y / GAME_HEIGHT) * 100}%`,
            }}
          />
        ))}

        <div
          className={`boba-player ${playerState}`}
          style={{
            left: `${(playerX / GAME_WIDTH) * 100}%`,
          }}
        />

        {gameOver && (
          <div className="boba-game-over">
            <h2>Game Over!</h2>
            <p>You caught {score} boba pearls.</p>

            <button type="button" onClick={restartGame}>
              Play Again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
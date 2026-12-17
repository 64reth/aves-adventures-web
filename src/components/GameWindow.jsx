import {components as games} from "../games/components";
import ErrorBoundary from "./ErrorBoundary";
export default function GameWindow({ gameId, onClose }) {
  if (!gameId) return null;

  const GameComponent = games[gameId];

  return (
    <div className="game-window-backdrop">
      <div className="game-window">
        <button type="button" className="game-window-close" onClick={onClose}>
          ✕
        </button>

        <ErrorBoundary key={gameId}>
          {GameComponent ? (
            <GameComponent onBack={onClose} />
          ) : (
            <div className="coming-soon-game">
              <h1>Coming Soon!</h1>
              <p>This adventure is being built.</p>
            </div>
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}
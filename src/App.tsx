import './App.css';
import { useState, useEffect } from 'react';

type Status = "correct" | "present" | "absent" | "empty";

const WORDS = ["larp", "beef", "aura", "goat", "fire", "slay", "bffr", "frfr", "lore", "rizz", "mogs", "chud", "troll", "bruh", "huss"];
const WIN_MESSAGES = [
  "+1000 aura",
  "bow bow bow",
  "what's 4+4?",
  "rizzlerrr",
  "Ws only",
];

const LOSE_MESSAGES = [
  "take the L",
  "-1000 aura",
  "smh",
  "I saw you on 8th avenue drinking a smoothie and you paid me no mind 😔",
  "ur cooked",
];

const LEGEND: { status: Status; label: string }[] = [
  { status: "correct", label: "perfect spot 💜" },
  { status: "present", label: "in the word, wrong spot 🎀" },
  { status: "absent", label: "not in the word" },
];

const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const WORD_LENGTH = 4;
const MAX_GUESSES = 6;

// flip timing, in one place so the CSS, the tiles, and the reveal all agree
const FLIP_DELAY = 300;     // ms between each tile starting its flip
const FLIP_DURATION = 500;  // ms for one tile's flip (matches the 0.5s in App.css)
const REVEAL_TIME = FLIP_DELAY * (WORD_LENGTH - 1) + FLIP_DURATION; // when the last tile finishes

const pickWord = () => WORDS[Math.floor(Math.random() * WORDS.length)];

const getStatuses = (guess: string, answer: string): Status[] => {
  const result: Status[] = Array(WORD_LENGTH).fill("absent");
  const remaining: Record<string, number> = {};

  // Pass 1: exact matches (lavender)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === answer[i]) {
      result[i] = "correct";
    } else {
      remaining[answer[i]] = (remaining[answer[i]] ?? 0) + 1; //how many times is the letter alr in place? if itd alr there, append 1 more to count otherwise if its never there - you can't set an undefined value to 1 so make it 0 to start
    }
  }

  // Pass 2: right letter, wrong spot (pink)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") {
      continue;
    }
    //letter that the user typed
    if ((remaining[guess[i]] ?? 0) > 0) { //is there at least 1 on this letter available?
      result[i] = "present";
      remaining[guess[i]] -= 1;
    }
  }

  return result;
};

type TileProps = { letter: string; status: Status; delay?: number };

function Tile({ letter, status, delay = 0 }: TileProps) {
  return (
    <div className={`tile ${status}`} style={{ animationDelay: `${delay}ms` }}>
      {letter}
    </div>
  );
}

function Legend() {
  return (
    <div className="legend">
      {LEGEND.map((item) => (
        <div className="legend-item" key={item.status}>
          <Tile letter="" status={item.status} />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

type KeyboardProps = {
  letterStatuses: Record<string, Status>;
  onKey: (key: string) => void;
};

function Keyboard({ letterStatuses, onKey }: KeyboardProps) {
  return (
    <div className="keyboard">
      {KEY_ROWS.map((row, rowIndex) => (
        <div className="keyboard-row" key={row}>
          {rowIndex === 2 && (
            <button className="key wide" onMouseDown={(e) => e.preventDefault()} onClick={() => onKey("Enter")}>
              enter
            </button>
          )}

          {row.split("").map((letter) => (
            <button
              key={letter}
              className={`key ${letterStatuses[letter] ?? ""}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onKey(letter)}
            >
              {letter}
            </button>
          ))}

          {rowIndex === 2 && (
            <button className="key wide" onMouseDown={(e) => e.preventDefault()} onClick={() => onKey("Backspace")}>
              ⌫
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function App() {
  const [currentGuess, setCurrentGuess] = useState("");
  const [guesses, setGuesses] = useState<string[]>([]);
  const [messageSeed, setMessageSeed] = useState(Math.random);
  const [answer, setAnswer] = useState(pickWord);
  const [revealedCount, setRevealedCount] = useState(0); // how many guesses have finished flipping
  console.log(answer); // delete this before deploying!

  const isWon = guesses.includes(answer);
  const isLost = !isWon && guesses.length === MAX_GUESSES;
  const isGameOver = isWon || isLost;
  const isRevealing = revealedCount < guesses.length; // true while the latest guess is still flipping
  const showResult = isGameOver && !isRevealing;      // only show the message/button once the flip is done
  const winMessage = WIN_MESSAGES[Math.floor(messageSeed * WIN_MESSAGES.length)];
  const loseMessage = LOSE_MESSAGES[Math.floor(messageSeed * LOSE_MESSAGES.length)];

  // only color keys for guesses that have finished flipping
  const letterStatuses: Record<string, Status> = {};
  guesses.slice(0, revealedCount).forEach((guess) => {
    const statuses = getStatuses(guess, answer);
    for (let i = 0; i < WORD_LENGTH; i++) {
      const letter = guess[i];
      const status = statuses[i];
      if (status === "correct") {
        letterStatuses[letter] = "correct";
      } else if (status === "present" && letterStatuses[letter] !== "correct") {
        letterStatuses[letter] = "present";
      } else if (status === "absent" && !letterStatuses[letter]) {
        letterStatuses[letter] = "absent";
      }
    }
  });

  const handleKey = (key: string) => {
    if (isGameOver || isRevealing) return; // ignore keys when the game's over or tiles are flipping
    if (key === "Enter") {
      if (currentGuess.length === WORD_LENGTH) {
        setGuesses([...guesses, currentGuess]);
        setCurrentGuess("");
        // once the flip finishes, count this guess as revealed
        setTimeout(() => setRevealedCount(prev => prev + 1), REVEAL_TIME);
      }
    } else if (key === "Backspace") {
      setCurrentGuess(prev => prev.slice(0, -1));
    } else if (/^[a-zA-Z]$/.test(key)) {
      setCurrentGuess(prev => prev.length < WORD_LENGTH ? prev + key.toLowerCase() : prev);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => handleKey(e.key);
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKey]);

  const getRowWord = (rowIndex: number): string => {
    if (rowIndex < guesses.length) {
      return guesses[rowIndex]; //tells u what word is alr there
    }
    if (rowIndex === guesses.length) {
      return currentGuess; //ur guess
    }
    return ""; //empty string no word
  };

  const resetGame = () => {
    setGuesses([]);
    setCurrentGuess("");
    setAnswer(pickWord());
    setMessageSeed(Math.random());
    setRevealedCount(0);
  };

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">{"warisa's wordle"}</h1>
        <p className="subtitle">guess the four-letter word</p>
      </header>

      <div className="game">
        <div className="board">
          {Array.from({ length: MAX_GUESSES }).map((_, rowIndex) => (
            <div className="row" key={rowIndex}>
              {Array.from({ length: WORD_LENGTH }).map((_, colIndex) => (
                <Tile
                  key={colIndex}
                  letter={getRowWord(rowIndex)[colIndex] ?? ""}
                  status={
                    rowIndex < guesses.length //is this a submitted row?
                      ? getStatuses(guesses[rowIndex], answer)[colIndex] //yes -> score it
                      : "empty" //no -> no color
                  }
                  delay={colIndex * FLIP_DELAY}
                />
              ))}
            </div>
          ))}
        </div>

        <Legend />
      </div>

      {/* wait for the flip before showing results */}
      {showResult && isWon && (
        <div className="celebration">
          <div className="celebrate-emoji">🎉</div>
          <p className="message win-message">{winMessage}</p>
        </div>
      )}
      {showResult && isLost && (
        <p className="message">
          {loseMessage}
          <br />
          the word was {answer.toUpperCase()}
        </p>
      )}
      {showResult && (
        <button className="play-again" onClick={resetGame}>
          play again
        </button>
      )}

      <Keyboard letterStatuses={letterStatuses} onKey={handleKey} />
    </div>
  );
}

export default App;
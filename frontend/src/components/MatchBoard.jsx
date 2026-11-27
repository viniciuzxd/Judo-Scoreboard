import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer, Trophy } from "lucide-react";

const API = "http://localhost:8000";

const BELT_THEMES = {
  white: { bar: "bg-slate-100 border-slate-300", tip: "bg-slate-300", tag: "FAIXA BRANCA" },
  gray: { bar: "bg-slate-400 border-slate-500", tip: "bg-slate-600", tag: "FAIXA CINZA" },
  blue: { bar: "bg-blue-500 border-blue-700", tip: "bg-blue-900", tag: "FAIXA AZUL" },
  yellow: { bar: "bg-yellow-400 border-yellow-500", tip: "bg-yellow-600", tag: "FAIXA AMARELA" },
  orange: { bar: "bg-orange-500 border-orange-600", tip: "bg-orange-700", tag: "FAIXA LARANJA" },
  green: { bar: "bg-emerald-500 border-emerald-600", tip: "bg-emerald-800", tag: "FAIXA VERDE" },
  purple: { bar: "bg-purple-600 border-purple-800", tip: "bg-purple-950", tag: "FAIXA ROXA" },
  brown: { bar: "bg-amber-800 border-amber-950", tip: "bg-black", tag: "FAIXA MARROM" },
  black: { bar: "bg-zinc-900 border-zinc-700", tip: "bg-red-600", tag: "FAIXA PRETA" },
};

const METHOD_LABELS = {
  ippon: "IPPON",
  wazaari_awasete_ippon: "WAZA-ARI-AWASETE-IPPON",
  hansoku_make: "HANSOKU-MAKE (3 SHIDOS)",
  wazaari_advantage: "VANTAGEM DE WAZA-ARI",
  golden_score_wazaari: "GOLDEN SCORE (WAZA-ARI)",
};

function BeltGraphic({ belt }) {
  const theme = BELT_THEMES[belt] || BELT_THEMES.white;
  return (
    <div className="flex items-center gap-2 mt-2">
      <div className={`h-4 flex-1 rounded-sm border ${theme.bar} relative overflow-hidden shadow-inner`}>
        <div className={`absolute right-3 top-0 bottom-0 w-4 ${theme.tip}`} />
      </div>
      <span className="text-[10px] font-black tracking-wider px-2 py-0.5 rounded bg-black/30">
        {theme.tag}
      </span>
    </div>
  );
}

export default function MatchBoard({ match, onMatchFinished }) {
  const [whiteScore, setWhiteScore] = useState({ wazaari: 0, shido: 0, ippon: false });
  const [blueScore, setBlueScore] = useState({ wazaari: 0, shido: 0, ippon: false });

  const [timeLeft, setTimeLeft] = useState(match.duration_seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isGoldenScore, setIsGoldenScore] = useState(false);

  const [osaekomiSide, setOsaekomiSide] = useState(null);
  const [osaekomiTime, setOsaekomiTime] = useState(0);

  const [winner, setWinner] = useState(null);

  useEffect(() => {
    if (!isRunning || winner) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (isGoldenScore) return prev + 1;
        if (prev <= 1) {
          setIsRunning(false);
          handleRegularTimeEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, isGoldenScore, winner, whiteScore, blueScore]);

  useEffect(() => {
    if (!osaekomiSide || winner) return;

    const holdTimer = setInterval(() => {
      setOsaekomiTime((prev) => {
        const next = prev + 1;
        if (next === 10) {
          awardWazaari(osaekomiSide);
        }
        if (next >= 20) {
          awardIppon(osaekomiSide);
          setOsaekomiSide(null);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(holdTimer);
  }, [osaekomiSide, winner]);

  function formatClock(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function handleRegularTimeEnd() {
    if (whiteScore.wazaari > blueScore.wazaari) {
      finishMatch("white", "wazaari_advantage");
    } else if (blueScore.wazaari > whiteScore.wazaari) {
      finishMatch("blue", "wazaari_advantage");
    } else {
      setIsGoldenScore(true);
      setTimeLeft(0);
    }
  }

  function awardIppon(side) {
    if (winner) return;
    if (side === "white") {
      setWhiteScore((s) => ({ ...s, ippon: true }));
    } else {
      setBlueScore((s) => ({ ...s, ippon: true }));
    }
    finishMatch(side, "ippon");
  }

  function awardWazaari(side) {
    if (winner) return;
    if (side === "white") {
      const nextWhiteScore = { ...whiteScore, wazaari: whiteScore.wazaari + 1 };
      setWhiteScore(nextWhiteScore);
      if (isGoldenScore) {
        finishMatch("white", "golden_score_wazaari", { white: nextWhiteScore, blue: blueScore });
      } else if (nextWhiteScore.wazaari >= 2) {
        finishMatch("white", "wazaari_awasete_ippon", { white: nextWhiteScore, blue: blueScore });
      }
    } else {
      const nextBlueScore = { ...blueScore, wazaari: blueScore.wazaari + 1 };
      setBlueScore(nextBlueScore);
      if (isGoldenScore) {
        finishMatch("blue", "golden_score_wazaari", { white: whiteScore, blue: nextBlueScore });
      } else if (nextBlueScore.wazaari >= 2) {
        finishMatch("blue", "wazaari_awasete_ippon", { white: whiteScore, blue: nextBlueScore });
      }
    }
  }

  function giveShido(side) {
    if (winner) return;
    if (side === "white") {
      const nextWhiteScore = { ...whiteScore, shido: whiteScore.shido + 1 };
      setWhiteScore(nextWhiteScore);
      if (nextWhiteScore.shido >= 3) {
        finishMatch("blue", "hansoku_make", { white: nextWhiteScore, blue: blueScore });
      }
    } else {
      const nextBlueScore = { ...blueScore, shido: blueScore.shido + 1 };
      setBlueScore(nextBlueScore);
      if (nextBlueScore.shido >= 3) {
        finishMatch("white", "hansoku_make", { white: whiteScore, blue: nextBlueScore });
      }
    }
  }

  async function finishMatch(side, method, finalScores = { white: whiteScore, blue: blueScore }) {
    setIsRunning(false);
    setOsaekomiSide(null);
    setWinner({ side, method });

    await fetch(`${API}/matches/${match.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        white_wazaari: finalScores.white.wazaari,
        white_shido: finalScores.white.shido,
        white_ippon: side === "white" && method === "ippon" ? true : finalScores.white.ippon,
        blue_wazaari: finalScores.blue.wazaari,
        blue_shido: finalScores.blue.shido,
        blue_ippon: side === "blue" && method === "ippon" ? true : finalScores.blue.ippon,
        is_golden_score: isGoldenScore,
        status: "finished",
        winner_side: side,
        win_method: method,
      }),
    });

    onMatchFinished();
  }

  function toggleOsaekomi(side) {
    if (osaekomiSide === side) {
      setOsaekomiSide(null);
      setOsaekomiTime(0);
    } else {
      setOsaekomiSide(side);
      setOsaekomiTime(0);
      if (!isRunning) setIsRunning(true);
    }
  }

  return (
    <div className="space-y-6">
      {winner && (
        <div className="bg-amber-400 text-slate-950 rounded-2xl p-5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            <div>
              <p className="text-xs font-black uppercase tracking-wider">Sore-Made! Vencedor Declarado</p>
              <h3 className="text-2xl font-black">
                {winner.side === "white" ? match.white_athlete.name : match.blue_athlete.name} (
                {winner.side === "white" ? "BRANCO" : "AZUL"}) — {METHOD_LABELS[winner.method] || winner.method}
              </h3>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white text-slate-950 rounded-3xl p-6 shadow-xl border-4 border-slate-200 relative">
          <div className="flex justify-between items-start">
            <div>
              <span className="sticker-badge inline-block bg-slate-900 text-white text-xs font-black px-2.5 py-0.5 rounded uppercase mb-1">
                Shiro • Branco
              </span>
              <h2 className="text-2xl font-black tracking-tight">{match.white_athlete.name}</h2>
              <p className="text-xs font-bold text-slate-500 uppercase">{match.white_athlete.dojo}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-slate-400 block">WAZA-ARI</span>
              <span className="text-6xl font-black leading-none">{whiteScore.wazaari}</span>
            </div>
          </div>

          <BeltGraphic belt={match.white_athlete.belt} />

          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs font-black uppercase text-slate-500">Shido:</span>
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`w-5 h-7 rounded-sm border ${
                  whiteScore.shido >= n
                    ? n === 3
                      ? "bg-red-600 border-red-700"
                      : "bg-yellow-400 border-yellow-500"
                    : "bg-slate-200 border-slate-300"
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 mt-6">
            <button
              onClick={() => awardIppon("white")}
              disabled={!!winner}
              className="bg-rose-600 hover:bg-rose-500 text-white font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              + Ippon
            </button>
            <button
              onClick={() => awardWazaari("white")}
              disabled={!!winner}
              className="bg-slate-900 hover:bg-slate-800 text-white font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              + Waza-ari
            </button>
            <button
              onClick={() => giveShido("white")}
              disabled={!!winner}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              + Shido
            </button>
            <button
              onClick={() => toggleOsaekomi("white")}
              disabled={!!winner}
              className={`font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer ${
                osaekomiSide === "white"
                  ? "bg-emerald-500 text-white animate-pulse"
                  : "bg-slate-200 hover:bg-slate-300 text-slate-900"
              }`}
            >
              {osaekomiSide === "white" ? "Toketa!" : "Osaekomi"}
            </button>
          </div>
        </div>

        <div className="bg-blue-700 text-white rounded-3xl p-6 shadow-xl border-4 border-blue-500 relative">
          <div className="flex justify-between items-start">
            <div>
              <span className="sticker-badge inline-block bg-amber-400 text-slate-950 text-xs font-black px-2.5 py-0.5 rounded uppercase mb-1">
                Ao • Azul
              </span>
              <h2 className="text-2xl font-black tracking-tight">{match.blue_athlete.name}</h2>
              <p className="text-xs font-bold text-blue-200 uppercase">{match.blue_athlete.dojo}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-blue-200 block">WAZA-ARI</span>
              <span className="text-6xl font-black leading-none">{blueScore.wazaari}</span>
            </div>
          </div>

          <BeltGraphic belt={match.blue_athlete.belt} />

          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs font-black uppercase text-blue-200">Shido:</span>
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`w-5 h-7 rounded-sm border ${
                  blueScore.shido >= n
                    ? n === 3
                      ? "bg-red-500 border-red-300"
                      : "bg-yellow-400 border-yellow-200"
                    : "bg-blue-900/60 border-blue-500"
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 mt-6">
            <button
              onClick={() => awardIppon("blue")}
              disabled={!!winner}
              className="bg-rose-600 hover:bg-rose-500 text-white font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              + Ippon
            </button>
            <button
              onClick={() => awardWazaari("blue")}
              disabled={!!winner}
              className="bg-slate-950 hover:bg-slate-900 text-white font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              + Waza-ari
            </button>
            <button
              onClick={() => giveShido("blue")}
              disabled={!!winner}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              + Shido
            </button>
            <button
              onClick={() => toggleOsaekomi("blue")}
              disabled={!!winner}
              className={`font-black py-2.5 rounded-xl text-xs uppercase cursor-pointer ${
                osaekomiSide === "blue"
                  ? "bg-emerald-400 text-slate-950 animate-pulse"
                  : "bg-blue-900 hover:bg-blue-800 text-white"
              }`}
            >
              {osaekomiSide === "blue" ? "Toketa!" : "Osaekomi"}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className={`text-6xl font-black font-mono tracking-wider px-6 py-3 rounded-2xl ${
              isGoldenScore
                ? "bg-amber-400 text-slate-950"
                : isRunning
                ? "bg-emerald-500 text-slate-950"
                : "bg-rose-600 text-white"
            }`}
          >
            {formatClock(timeLeft)}
          </div>

          <div>
            <span className="text-xs font-black uppercase tracking-widest text-slate-400 block">
              Categoria {match.weight_class}
            </span>
            {isGoldenScore ? (
              <span className="sticker-badge inline-block bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded uppercase mt-1">
                Golden Score (Tempo Extra)
              </span>
            ) : (
              <span className="text-sm font-bold text-slate-300">
                {isRunning ? "HAJIME (Em andamento)" : "MATTE (Pausado)"}
              </span>
            )}
          </div>
        </div>

        {osaekomiSide && (
          <div className="bg-emerald-950 border-2 border-emerald-500 px-5 py-3 rounded-2xl flex items-center gap-3">
            <Timer className="text-emerald-400 animate-spin" />
            <div>
              <p className="text-[11px] font-black uppercase text-emerald-300">
                Osaekomi ({osaekomiSide === "white" ? "BRANCO" : "AZUL"})
              </p>
              <p className="text-3xl font-black font-mono text-white">{osaekomiTime}s / 20s</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            disabled={!!winner}
            className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-black px-6 py-3 rounded-xl cursor-pointer"
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isRunning ? "Matte" : "Hajime"}
          </button>

          <button
            onClick={() => {
              setIsRunning(false);
              setTimeLeft(match.duration_seconds);
              setIsGoldenScore(false);
            }}
            disabled={!!winner}
            className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 cursor-pointer"
            title="Reiniciar Relógio"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

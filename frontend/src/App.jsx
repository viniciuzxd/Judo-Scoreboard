import { useEffect, useState } from "react";
import AthleteSetup from "./components/AthleteSetup";
import MatchBoard from "./components/MatchBoard";
import MatchHistory from "./components/MatchHistory";

const API = "http://localhost:8000";

export default function App() {
  const [athletes, setAthletes] = useState([]);
  const [matches, setMatches] = useState([]);
  const [activeMatch, setActiveMatch] = useState(null);
  const [tab, setTab] = useState("setup");

  async function loadData() {
    const [aRes, mRes] = await Promise.all([
      fetch(`${API}/athletes`),
      fetch(`${API}/matches`),
    ]);
    if (aRes.ok) setAthletes(await aRes.json());
    if (mRes.ok) setMatches(await mRes.json());
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleStartMatch(match) {
    setActiveMatch(match);
    setTab("board");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-xl shadow">
              柔
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight leading-none">TATAMIHUB</h1>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Sistema de Arbitragem de Judô
              </span>
            </div>
          </div>

          <nav className="flex gap-2">
            <button
              onClick={() => setTab("setup")}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase cursor-pointer ${
                tab === "setup" ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300"
              }`}
            >
              Cadastro e Luta
            </button>
            <button
              onClick={() => setTab("board")}
              disabled={!activeMatch}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase cursor-pointer disabled:opacity-40 ${
                tab === "board" ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-300"
              }`}
            >
              Placar ao Vivo
            </button>
            <button
              onClick={() => setTab("history")}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase cursor-pointer ${
                tab === "history" ? "bg-emerald-400 text-slate-950" : "bg-slate-800 text-slate-300"
              }`}
            >
              Histórico de Lutas
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {tab === "setup" && (
          <AthleteSetup
            athletes={athletes}
            onRefresh={loadData}
            onStartMatch={handleStartMatch}
          />
        )}

        {tab === "board" && activeMatch && (
          <MatchBoard match={activeMatch} onMatchFinished={loadData} />
        )}

        {tab === "history" && <MatchHistory matches={matches} />}
      </main>
    </div>
  );
}

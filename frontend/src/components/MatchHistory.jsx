import { History } from "lucide-react";

const METHOD_LABELS = {
  ippon: "Ippon",
  wazaari_awasete_ippon: "Waza-ari-awasete-ippon",
  hansoku_make: "Hansoku-make",
  wazaari_advantage: "Vantagem de Waza-ari",
  golden_score_wazaari: "Golden Score (Waza-ari)",
};

export default function MatchHistory({ matches }) {
  const finished = matches.filter((m) => m.status === "finished");

  return (
    <div className="bg-slate-900 border-2 border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-black flex items-center gap-2">
          <History className="text-emerald-400" /> Histórico Oficial de Combates
        </h2>
        <span className="text-xs font-bold text-slate-400">{finished.length} lutas registradas</span>
      </div>

      {finished.length === 0 ? (
        <p className="text-sm text-slate-400">Nenhuma luta finalizada até o momento.</p>
      ) : (
        <div className="space-y-3">
          {finished.map((m) => (
            <div
              key={m.id}
              className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="text-xs font-black text-amber-400 uppercase mr-2">{m.weight_class}</span>
                <span className="font-bold text-white">{m.white_athlete.name}</span>
                <span className="text-slate-400 mx-2">vs</span>
                <span className="font-bold text-sky-400">{m.blue_athlete.name}</span>
              </div>

              <div className="text-xs font-black uppercase">
                Vencedor:{" "}
                <span className="text-emerald-400">
                  {m.winner_side === "white" ? m.white_athlete.name : m.blue_athlete.name}
                </span>{" "}
                ({METHOD_LABELS[m.win_method] || m.win_method})
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

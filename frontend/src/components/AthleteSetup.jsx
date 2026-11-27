import { useState } from "react";
import { AlertTriangle, CheckCircle2, Swords, UserPlus, X } from "lucide-react";

const API = "http://localhost:8000";

const BELTS = [
  { value: "white", label: "Branca (Mukyu)" },
  { value: "gray", label: "Cinza (10º Kyu)" },
  { value: "blue", label: "Azul (8º Kyu)" },
  { value: "yellow", label: "Amarela (6º Kyu)" },
  { value: "orange", label: "Laranja (4º Kyu)" },
  { value: "green", label: "Verde (3º Kyu)" },
  { value: "purple", label: "Roxa (2º Kyu)" },
  { value: "brown", label: "Marrom (1º Kyu)" },
  { value: "black", label: "Preta (Dan)" },
];

const WEIGHTS = ["-60kg", "-66kg", "-73kg", "-81kg", "-90kg", "+90kg", "-52kg", "-57kg", "-63kg", "-70kg"];

export default function AthleteSetup({ athletes, onRefresh, onStartMatch }) {
  const [name, setName] = useState("");
  const [dojo, setDojo] = useState("");
  const [belt, setBelt] = useState("blue");
  const [weightClass, setWeightClass] = useState("-73kg");

  const [whiteId, setWhiteId] = useState("");
  const [blueId, setBlueId] = useState("");
  const [matchWeight, setMatchWeight] = useState("-73kg");
  const [duration, setDuration] = useState(240);
  const [notice, setNotice] = useState(null);

  function showNotice(type, message) {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 6000);
  }

  async function handleAddAthlete(e) {
    e.preventDefault();
    if (!name.trim() || !dojo.trim()) return;

    try {
      const res = await fetch(`${API}/athletes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          dojo: dojo.trim(),
          belt,
          weight_class: weightClass,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        showNotice("error", error.detail || "Não foi possível cadastrar o atleta.");
        return;
      }

      setName("");
      setDojo("");
      onRefresh();
      showNotice("success", "Judoca cadastrado com sucesso.");
    } catch {
      showNotice("error", "Servidor offline. Verifique se o backend está rodando na porta 8000.");
    }
  }

  async function handleCreateMatch(e) {
    e.preventDefault();
    if (!whiteId || !blueId) {
      showNotice("error", "Selecione os dois atletas (Branco e Azul) antes de iniciar.");
      return;
    }

    try {
      const res = await fetch(`${API}/matches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weight_class: matchWeight,
          white_athlete_id: Number(whiteId),
          blue_athlete_id: Number(blueId),
          duration_seconds: Number(duration),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showNotice("error", data.detail || "Confronto inválido.");
        return;
      }

      onStartMatch(data);
    } catch {
      showNotice("error", "Erro de conexão ao tentar iniciar a luta.");
    }
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`flex items-center justify-between p-4 rounded-2xl border-2 shadow-lg ${
            notice.type === "error"
              ? "bg-rose-950/90 border-rose-500 text-rose-100"
              : "bg-emerald-950/90 border-emerald-500 text-emerald-100"
          }`}
        >
          <div className="flex items-center gap-3">
            {notice.type === "error" ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <span className="text-sm font-bold">{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
            aria-label="Fechar notificação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-slate-900 border-2 border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            <UserPlus className="text-amber-400" /> Cadastrar Judoca
          </h2>
          <span className="sticker-badge bg-amber-400 text-slate-950 text-xs font-black px-2.5 py-1 rounded-md uppercase">
            Atletas
          </span>
        </div>

        <form onSubmit={handleAddAthlete} className="space-y-4">
          <input
            type="text"
            placeholder="Nome completo do atleta"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-400"
            required
          />
          <input
            type="text"
            placeholder="Dojo / Associação"
            value={dojo}
            onChange={(e) => setDojo(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-400"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={belt}
              onChange={(e) => setBelt(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm"
            >
              {BELTS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>

            <select
              value={weightClass}
              onChange={(e) => setWeightClass(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm"
            >
              {WEIGHTS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2.5 rounded-xl transition cursor-pointer"
          >
            Salvar Atleta
          </button>
        </form>
      </div>

      <div className="bg-slate-900 border-2 border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            <Swords className="text-sky-400" /> Chamar ao Tatame
          </h2>
          <span className="sticker-badge bg-rose-500 text-white text-xs font-black px-2.5 py-1 rounded-md uppercase">
            Hajime!
          </span>
        </div>

        <form onSubmit={handleCreateMatch} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
              Judogi Branco (Shiro)
            </label>
            <select
              value={whiteId}
              onChange={(e) => setWhiteId(e.target.value)}
              className="w-full bg-white text-slate-950 font-bold rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="">Selecione o atleta...</option>
              {athletes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({BELTS.find((b) => b.value === a.belt)?.label.split(" ")[0] || a.belt.toUpperCase()} • {a.weight_class})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-sky-400 mb-1">
              Judogi Azul (Ao)
            </label>
            <select
              value={blueId}
              onChange={(e) => setBlueId(e.target.value)}
              className="w-full bg-blue-600 text-white font-bold rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="">Selecione o atleta...</option>
              {athletes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({BELTS.find((b) => b.value === a.belt)?.label.split(" ")[0] || a.belt.toUpperCase()} • {a.weight_class})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Categoria</label>
              <select
                value={matchWeight}
                onChange={(e) => setMatchWeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm"
              >
                {WEIGHTS.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Tempo de Luta</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm"
              >
                <option value={180}>3:00 (Sub-18 / Cadete)</option>
                <option value={240}>4:00 (Júnior / Sênior)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-black py-2.5 rounded-xl transition cursor-pointer"
          >
            Iniciar Combate
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}

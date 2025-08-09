import React, { useState } from "react";

// Football Lineup Builder
// Single-file React component (Tailwind CSS classes used)
// Features:
// - Create players with name, jersey number and 4 attributes (pace, shooting, passing, defense)
// - Drag players onto pitch positions
// - Click a player to see the app's suggested best position based on simple heuristics

const POSITIONS = [
  { id: "GK", label: "GK", x: 1, y: 0 },
  { id: "LB", label: "LB", x: 0, y: 2 },
  { id: "CB1", label: "CB", x: 1, y: 2 },
  { id: "CB2", label: "CB", x: 2, y: 2 },
  { id: "RB", label: "RB", x: 3, y: 2 },
  { id: "LM", label: "LM", x: 0, y: 4 },
  { id: "CM1", label: "CM", x: 1, y: 4 },
  { id: "CM2", label: "CM", x: 2, y: 4 },
  { id: "RM", label: "RM", x: 3, y: 4 },
  { id: "LW", label: "LW", x: 0, y: 6 },
  { id: "ST", label: "ST", x: 1.5, y: 6 },
  { id: "RW", label: "RW", x: 3, y: 6 },
];

const POSITION_WEIGHTS = {
  GK: { pace: 0, shooting: 0, passing: 1, defense: 2 },
  LB: { pace: 2, shooting: 0, passing: 1, defense: 2 },
  CB: { pace: 1, shooting: 0, passing: 1, defense: 3 },
  RB: { pace: 2, shooting: 0, passing: 1, defense: 2 },
  LM: { pace: 2, shooting: 1, passing: 2, defense: 1 },
  CM: { pace: 1, shooting: 1, passing: 3, defense: 1 },
  RM: { pace: 2, shooting: 1, passing: 2, defense: 1 },
  LW: { pace: 3, shooting: 2, passing: 1, defense: 0 },
  RW: { pace: 3, shooting: 2, passing: 1, defense: 0 },
  ST: { pace: 2, shooting: 3, passing: 1, defense: 0 },
};

function scoreForPosition(player, posLabel) {
  const weights = POSITION_WEIGHTS[posLabel] || POSITION_WEIGHTS["CM"];
  // attributes are 0-100; normalize to 0-1
  const attrs = {
    pace: player.pace / 100,
    shooting: player.shooting / 100,
    passing: player.passing / 100,
    defense: player.defense / 100,
  };
  // weighted dot product
  let score =
    (attrs.pace || 0) * (weights.pace || 0) +
    (attrs.shooting || 0) * (weights.shooting || 0) +
    (attrs.passing || 0) * (weights.passing || 0) +
    (attrs.defense || 0) * (weights.defense || 0);
  return score; // higher is better
}

export default function FootballLineupBuilder() {
  const [players, setPlayers] = useState([
    { id: "p1", name: "Player 1", number: 7, pace: 80, shooting: 75, passing: 70, defense: 40 },
    { id: "p2", name: "Player 2", number: 5, pace: 60, shooting: 40, passing: 65, defense: 80 },
  ]);
  const [selectedPlayerId, setSelectedPlayerId] = useState(null);
  const [assignments, setAssignments] = useState({}); // positionId -> playerId
  const [form, setForm] = useState({ name: "", number: "", pace: 50, shooting: 50, passing: 50, defense: 50 });

  function addPlayer(e) {
    e.preventDefault();
    const id = "p" + (Date.now() % 100000);
    const newPlayer = {
      id,
      name: form.name || `Player ${players.length + 1}`,
      number: Number(form.number) || players.length + 1,
      pace: Number(form.pace),
      shooting: Number(form.shooting),
      passing: Number(form.passing),
      defense: Number(form.defense),
    };
    setPlayers([newPlayer, ...players]);
    setForm({ name: "", number: "", pace: 50, shooting: 50, passing: 50, defense: 50 });
  }

  function onDragStart(e, playerId) {
    e.dataTransfer.setData("text/plain", playerId);
  }

  function onDropToPos(e, posId) {
    e.preventDefault();
    const playerId = e.dataTransfer.getData("text/plain");
    if (!playerId) return;
    // remove from any previous position
    const newAssignments = Object.fromEntries(
      Object.entries(assignments).filter(([k, v]) => v !== playerId)
    );
    newAssignments[posId] = playerId;
    setAssignments(newAssignments);
  }

  function onRemoveFromPos(posId) {
    const newAssignments = { ...assignments };
    delete newAssignments[posId];
    setAssignments(newAssignments);
  }

  function suggestedPositionsFor(player) {
    // score player across unique position labels
    const labels = ["GK", "LB", "CB", "RB", "LM", "CM", "RM", "LW", "RW", "ST"];
    const scored = labels.map((lab) => ({ label: lab, score: scoreForPosition(player, lab) }));
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }

  function handleClickPlayer(playerId) {
    setSelectedPlayerId(playerId === selectedPlayerId ? null : playerId);
  }

  function removePlayer(playerId) {
    setPlayers(players.filter((p) => p.id !== playerId));
    // remove assignment
    const newAssignments = Object.fromEntries(Object.entries(assignments).filter(([k, v]) => v !== playerId));
    setAssignments(newAssignments);
    if (selectedPlayerId === playerId) setSelectedPlayerId(null);
  }

  return (
    <div className="p-4 min-h-screen bg-gray-50">
      <h1 className="text-2xl font-bold mb-4">Football Lineup Builder</h1>
      <div className="grid grid-cols-3 gap-4">
        {/* Left column: player form + list */}
        <div className="col-span-1 bg-white p-4 rounded-lg shadow">
          <h2 className="font-semibold mb-2">Add Player</h2>
          <form onSubmit={addPlayer} className="space-y-2">
            <input className="w-full p-2 border rounded" placeholder="Name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} />
            <input className="w-full p-2 border rounded" placeholder="Number" value={form.number} onChange={(e)=>setForm({...form,number:e.target.value})} />
            <label className="block text-sm">Pace {form.pace}</label>
            <input type="range" min="0" max="100" value={form.pace} onChange={(e)=>setForm({...form,pace:e.target.value})} />
            <label className="block text-sm">Shooting {form.shooting}</label>
            <input type="range" min="0" max="100" value={form.shooting} onChange={(e)=>setForm({...form,shooting:e.target.value})} />
            <label className="block text-sm">Passing {form.passing}</label>
            <input type="range" min="0" max="100" value={form.passing} onChange={(e)=>setForm({...form,passing:e.target.value})} />
            <label className="block text-sm">Defense {form.defense}</label>
            <input type="range" min="0" max="100" value={form.defense} onChange={(e)=>setForm({...form,defense:e.target.value})} />
            <button className="mt-2 w-full py-2 rounded bg-black text-white">Add</button>
          </form>

          <h2 className="font-semibold mt-4 mb-2">Players</h2>
          <div className="space-y-2 max-h-72 overflow-auto">
            {players.map((p) => (
              <div
                key={p.id}
                draggable
                onDragStart={(e) => onDragStart(e, p.id)}
                onClick={() => handleClickPlayer(p.id)}
                className={`flex items-center justify-between p-2 border rounded cursor-move ${selectedPlayerId===p.id? 'ring-2 ring-offset-2 ring-indigo-300' : ''}`}
              >
                <div>
                  <div className="font-medium">{p.name} <span className="text-sm text-gray-500">#{p.number}</span></div>
                  <div className="text-xs text-gray-600">P:{p.pace} S:{p.shooting} Pa:{p.passing} D:{p.defense}</div>
                </div>
                <div className="flex gap-1">
                  <button className="text-xs px-2 py-1 border rounded" onClick={(e)=>{e.stopPropagation(); removePlayer(p.id)}}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          {selectedPlayerId && (
            <div className="mt-4 p-2 border rounded bg-gray-50">
              <h3 className="font-semibold">Suggested Positions</h3>
              {(() => {
                const player = players.find((x) => x.id === selectedPlayerId);
                if (!player) return <div>No player</div>;
                const sug = suggestedPositionsFor(player);
                return (
                  <div className="mt-2">
                    {sug.map((s, i) => (
                      <div key={s.label} className="flex items-center justify-between">
                        <div>{i+1}. {s.label}</div>
                        <div className="text-sm text-gray-600">Score: {(s.score).toFixed(2)}</div>
                      </div>
                    ))}
                    <div className="text-xs text-gray-500 mt-2">Tip: Drag the player to the position on the pitch to assign.</div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Middle column: pitch */}
        <div className="col-span-2">
          <div className="bg-green-800 text-white rounded-lg p-4 shadow">
            <div className="relative h-96 bg-[linear-gradient(#3b873b,#2b6b2b)] rounded">
              {/* Draw grid of positions */}
              {POSITIONS.map((pos) => {
                const occupantId = assignments[pos.id];
                const occupant = players.find((p) => p.id === occupantId);
                const left = `${(pos.x / 3) * 100}%`;
                const top = `${(pos.y / 6) * 100}%`;
                return (
                  <div
                    key={pos.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => onDropToPos(e, pos.id)}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 w-28 h-16 flex flex-col items-center justify-center"
                    style={{ left, top }}
                  >
                    <div className="w-full h-full rounded border border-white/40 bg-white/10 flex items-center justify-center p-1">
                      {occupant ? (
                        <div className="w-full flex items-center justify-between px-2">
                          <div className="text-sm">
                            <div className="text-base font-bold">{occupant.number}</div>
                            <div className="text-xs">{occupant.name}</div>
                          </div>
                          <div className="flex flex-col items-end">
                            <button className="text-xs p-1 border rounded bg-white/20" onClick={(e)=>{e.stopPropagation(); onRemoveFromPos(pos.id)}}>X</button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-white/90">{pos.label}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 bg-white text-black p-3 rounded">
              <div className="flex justify-between">
                <div>
                  <strong>Assignments:</strong>
                  <div className="text-sm text-gray-600">Drag players onto the pitch spots to assign them.</div>
                </div>
                <div>
                  <button className="px-3 py-1 border rounded" onClick={()=>{setAssignments({});}}>Clear</button>
                </div>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2">
                {POSITIONS.map((pos) => (
                  <div key={pos.id} className="text-sm p-2 border rounded bg-gray-50">
                    <div className="font-medium">{pos.id} ({pos.label})</div>
                    <div className="text-xs text-gray-600">{assignments[pos.id] ? players.find(p=>p.id===assignments[pos.id])?.name : '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">Made with ❤️ — Suggestions are heuristic-based. Want export, formation presets, or position auto-assign? Tell me and I will add it.</div>
    </div>
  );
}

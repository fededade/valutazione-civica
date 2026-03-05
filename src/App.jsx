import { useState, useEffect, useCallback, useMemo } from "react";
import { getVoti, setVoti } from "./firebase.js";

const DOCENTI = [
  "CAMPANA", "CASTELLI", "CORRADINO", "FEDERICO",
  "MANIDI", "MARANGONI", "NIZZOLI", "PINATO"
];

const GRUPPI = [
  { id: "g1", label: "GRUPPO 1", title: "Un ponte tra due anime", members: "Arneri · Caso · de Falco · Icardi · Locatelli" },
  { id: "g2", label: "GRUPPO 2", title: "Il diritto di educare", members: "Abdelmoneim · Corea Vasquez · Losio · Marsilio" },
  { id: "g3", label: "GRUPPO 3", title: "Il diritto alla memoria", members: "Dardano · Di Liberto · Donatelli · Paterlini · Santacroce" }
];

const INDICATORI = [
  {
    id: "conoscenza",
    label: "Conoscenza dei contenuti",
    desc: "Costituzione, Sviluppo sostenibile, Cittadinanza digitale",
    levels: {
      5: "Comprensione consapevole e rielaborata in modo autonomo",
      4: "Comprensione degli argomenti, rielaborazione poco personale",
      3: "Comprensione degli argomenti, rielaborazione impersonale",
      2: "Comprensione superficiale e a tratti scorretta",
      1: "Conoscenza inadeguata, nessuna rielaborazione consapevole"
    }
  },
  {
    id: "organizzazione",
    label: "Organizzazione delle informazioni",
    desc: "Chiarezza, logica e coerenza con l'argomento",
    levels: {
      5: "Organizzazione chiara e lineare, piena aderenza alla consegna",
      4: "Organizzazione chiara, alcune informazioni poco chiare",
      3: "Logica elementare, alcune informazioni slegate dal contesto",
      2: "Organizzazione e coerenza poco chiare e lineari",
      1: "Manca del tutto organizzazione e coerenza"
    }
  },
  {
    id: "originalita",
    label: "Originalità della proposta",
    desc: "Creatività, inventiva e coinvolgimento",
    levels: {
      5: "Considerevole originalità e inventiva, contenuti coinvolgenti",
      4: "Originale con contenuti interessanti",
      3: "Moderata originalità, contenuti impersonali",
      2: "Impersonale nella modalità e nei contenuti",
      1: "Per nulla originale, mera ripetizione degli argomenti"
    }
  },
  {
    id: "efficacia",
    label: "Efficacia del risultato",
    desc: "Uso del mezzo espositivo e comprensione dell'argomento",
    levels: {
      5: "Sfrutta appieno il mezzo, utile per usi futuri",
      4: "Sfrutta in parte il mezzo, non del tutto efficace",
      3: "Sfrutta poco il mezzo, poco efficace",
      2: "Sfrutta solo in minima parte il mezzo, inadeguato",
      1: "Del tutto inadeguato rispetto al mezzo e all'efficacia"
    }
  }
];

const initVoti = () => {
  const v = {};
  GRUPPI.forEach(g => {
    v[g.id] = {};
    INDICATORI.forEach(ind => {
      v[g.id][ind.id] = null;
    });
  });
  return v;
};

function VotoButton({ value, selected, onClick }) {
  const colors = {
    1: { bg: "#fee2e2", activeBg: "#ef4444", text: "#b91c1c" },
    2: { bg: "#fef3c7", activeBg: "#f59e0b", text: "#92400e" },
    3: { bg: "#fef9c3", activeBg: "#eab308", text: "#854d0e" },
    4: { bg: "#d1fae5", activeBg: "#10b981", text: "#065f46" },
    5: { bg: "#dbeafe", activeBg: "#3b82f6", text: "#1e40af" }
  };
  const c = colors[value];
  return (
    <button
      onClick={onClick}
      style={{
        width: 40, height: 40, borderRadius: 10,
        border: `2px solid ${selected ? c.activeBg : "#e5e7eb"}`,
        background: selected ? c.activeBg : "white",
        color: selected ? "white" : c.text,
        fontWeight: 700, fontSize: 16, cursor: "pointer",
        transition: "all 0.15s ease",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: selected ? `0 2px 8px ${c.activeBg}44` : "none"
      }}
    >
      {value}
    </button>
  );
}

function LevelTooltip({ indicatore }) {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: "#94a3b8", fontSize: 16, padding: "0 4px", lineHeight: 1
        }}
        title="Vedi descrizione livelli"
      >ⓘ</button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 99
          }} />
          <div style={{
            position: "absolute", top: 24, left: 0, zIndex: 100,
            background: "white", border: "1px solid #e2e8f0",
            borderRadius: 12, padding: 16, width: 340,
            boxShadow: "0 8px 30px rgba(0,0,0,0.18)", fontSize: 12, lineHeight: 1.5
          }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: "#1e293b" }}>
              {indicatore.label}
            </div>
            {[5,4,3,2,1].map(lv => (
              <div key={lv} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                <span style={{
                  fontWeight: 800, minWidth: 20, height: 20, borderRadius: 6,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11,
                  background: lv >= 4 ? "#d1fae5" : lv === 3 ? "#fef9c3" : "#fee2e2",
                  color: lv >= 4 ? "#065f46" : lv === 3 ? "#854d0e" : "#b91c1c"
                }}>{lv}</span>
                <span style={{ color: "#475569", flex: 1 }}>{indicatore.levels[lv]}</span>
              </div>
            ))}
            <button onClick={() => setOpen(false)} style={{
              marginTop: 8, background: "#f1f5f9", border: "none",
              borderRadius: 6, padding: "5px 14px", cursor: "pointer",
              fontSize: 11, color: "#64748b", fontWeight: 600
            }}>Chiudi</button>
          </div>
        </>
      )}
    </span>
  );
}

function StatusBadge({ status }) {
  const config = {
    saved: { bg: "#ecfdf5", color: "#059669", border: "#a7f3d0", label: "✓ Salvato" },
    partial: { bg: "#fef9c3", color: "#854d0e", border: "#fde68a", label: "⏳ Parziale" },
    empty: { bg: "#f1f5f9", color: "#94a3b8", border: "#e2e8f0", label: "— Vuoto" }
  };
  const c = config[status] || config.empty;
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: 6,
      fontSize: 10, fontWeight: 700, background: c.bg, color: c.color,
      border: `1px solid ${c.border}`
    }}>{c.label}</span>
  );
}

export default function App() {
  const [currentDocente, setCurrentDocente] = useState(null);
  const [myVoti, setMyVoti] = useState(initVoti);
  const [allData, setAllData] = useState({});
  const [activeTab, setActiveTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // ---------- Firebase: load all shared data ----------
  const loadAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = {};
      for (const d of DOCENTI) {
        try {
          const voti = await getVoti(d);
          if (voti) data[d] = voti;
        } catch {
          // Doc doesn't exist yet — skip
        }
      }
      setAllData(data);
    } catch (err) {
      console.error("Load error:", err);
    }
    setRefreshing(false);
  }, []);

  // ---------- Firebase: load my votes ----------
  const loadMyVoti = useCallback(async (docente) => {
    try {
      const voti = await getVoti(docente);
      setMyVoti(voti || initVoti());
    } catch {
      setMyVoti(initVoti());
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleLogin = async (docente) => {
    setCurrentDocente(docente);
    setLoading(true);
    await loadMyVoti(docente);
    setLoading(false);
    setActiveTab("input");
  };

  const handleLogout = () => {
    setCurrentDocente(null);
    setMyVoti(initVoti());
    setActiveTab("login");
    loadAllData();
  };

  const setVoto = (gruppoId, indicatoreId, value) => {
    setMyVoti(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next[gruppoId][indicatoreId] = next[gruppoId][indicatoreId] === value ? null : value;
      return next;
    });
    setSaveMsg(null);
  };

  // ---------- Firebase: save my votes ----------
  const saveVoti = async () => {
    setLoading(true);
    try {
      await setVoti(currentDocente, myVoti);
      setSaveMsg({ type: "success", text: "Voti salvati con successo!" });
      await loadAllData();
    } catch (err) {
      setSaveMsg({ type: "error", text: "Errore nel salvataggio. Riprova." });
    }
    setLoading(false);
  };

  const myFilledCount = useMemo(() => {
    let count = 0;
    GRUPPI.forEach(g => INDICATORI.forEach(ind => {
      if (myVoti[g.id]?.[ind.id] !== null) count++;
    }));
    return count;
  }, [myVoti]);

  const totalSlots = GRUPPI.length * INDICATORI.length;
  const myProgress = Math.round((myFilledCount / totalSlots) * 100);

  // Stats computation from all shared data
  const stats = useMemo(() => {
    const result = {};
    INDICATORI.forEach(ind => {
      result[ind.id] = {};
      GRUPPI.forEach(g => {
        const vals = [];
        const perDocente = {};
        DOCENTI.forEach(d => {
          if (allData[d] && allData[d][g.id] && allData[d][g.id][ind.id] !== null && allData[d][g.id][ind.id] !== undefined) {
            vals.push(allData[d][g.id][ind.id]);
            perDocente[d] = allData[d][g.id][ind.id];
          }
        });
        result[ind.id][g.id] = {
          vals,
          perDocente,
          count: vals.length,
          sum: vals.reduce((a, b) => a + b, 0),
          avg: vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null
        };
      });
    });

    const totaleGruppo = {};
    GRUPPI.forEach(g => {
      const avgs = INDICATORI.map(ind => result[ind.id][g.id].avg).filter(a => a !== null);
      totaleGruppo[g.id] = avgs.length > 0 ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null;
    });

    const docentiConVoti = DOCENTI.filter(d => allData[d]);

    return { byIndicator: result, totaleGruppo, docentiConVoti };
  }, [allData]);

  const fmtAvg = (v) => v !== null && v !== undefined ? v.toFixed(2) : "—";
  const getAvgColor = (v) => {
    if (v === null || v === undefined) return "#94a3b8";
    if (v >= 4.5) return "#059669";
    if (v >= 3.5) return "#2563eb";
    if (v >= 2.5) return "#d97706";
    return "#dc2626";
  };

  // LOGIN SCREEN
  if (activeTab === "login") {
    return (
      <div style={{
        fontFamily: "'Instrument Sans', 'DM Sans', -apple-system, sans-serif",
        minHeight: "100vh", background: "#f8fafc",
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", padding: 20
      }}>
        <div style={{
          background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
          borderRadius: 20, padding: "32px 36px", color: "white",
          maxWidth: 440, width: "100%", textAlign: "center",
          position: "relative", overflow: "hidden"
        }}>
          <div style={{
            position: "absolute", top: -40, right: -40, width: 140, height: 140,
            borderRadius: "50%", background: "rgba(255,255,255,0.04)"
          }} />
          <div style={{
            fontSize: 11, letterSpacing: 2.5, textTransform: "uppercase",
            color: "#94a3b8", marginBottom: 8
          }}>
            Educazione Civica · 5ªAAA · 2025-2026
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>
            Valutazione del Prodotto
          </div>
          <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 28 }}>
            Filmato + Panoramica Contenuti
          </div>

          <div style={{
            fontSize: 13, fontWeight: 600, color: "#94a3b8", marginBottom: 14, textAlign: "left"
          }}>
            Seleziona il tuo nome per accedere:
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {DOCENTI.map(d => {
              const hasData = !!allData[d];
              return (
                <button
                  key={d}
                  onClick={() => handleLogin(d)}
                  style={{
                    padding: "14px 18px", borderRadius: 10,
                    border: "1px solid rgba(255,255,255,0.12)",
                    background: "rgba(255,255,255,0.06)",
                    color: "white", fontWeight: 700, fontSize: 14,
                    cursor: "pointer", textAlign: "left",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    transition: "all 0.15s ease"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.12)";
                    e.currentTarget.style.transform = "translateX(4px)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                    e.currentTarget.style.transform = "translateX(0)";
                  }}
                >
                  <span>Prof. {d}</span>
                  <StatusBadge status={hasData ? "saved" : "empty"} />
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 20, borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 16 }}>
            <button
              onClick={() => { loadAllData(); setActiveTab("results_public"); }}
              style={{
                width: "100%", padding: "12px 18px", borderRadius: 10,
                border: "2px solid #3b82f6", background: "transparent",
                color: "#93c5fd", fontWeight: 700, fontSize: 13, cursor: "pointer",
                transition: "all 0.15s ease"
              }}
            >
              📊 Visualizza Risultati ({stats.docentiConVoti.length}/{DOCENTI.length} docenti hanno votato)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PUBLIC RESULTS (no login needed)
  if (activeTab === "results_public") {
    return (
      <div style={{
        fontFamily: "'Instrument Sans', 'DM Sans', -apple-system, sans-serif",
        minHeight: "100vh", background: "#f8fafc",
        padding: "20px 12px", maxWidth: 900, margin: "0 auto"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <button onClick={() => setActiveTab("login")} style={{
            padding: "8px 16px", borderRadius: 8, border: "1px solid #e2e8f0",
            background: "white", color: "#64748b", fontWeight: 600, fontSize: 12, cursor: "pointer"
          }}>← Torna all'accesso</button>
          <button onClick={loadAllData} disabled={refreshing} style={{
            padding: "8px 16px", borderRadius: 8, border: "1px solid #e2e8f0",
            background: "white", color: "#3b82f6", fontWeight: 600, fontSize: 12, cursor: "pointer",
            opacity: refreshing ? 0.5 : 1
          }}>{refreshing ? "⏳" : "🔄"} Aggiorna dati</button>
        </div>

        <ResultsView stats={stats} allData={allData} fmtAvg={fmtAvg} getAvgColor={getAvgColor} />
      </div>
    );
  }

  // INPUT SCREEN (logged in)
  return (
    <div style={{
      fontFamily: "'Instrument Sans', 'DM Sans', -apple-system, sans-serif",
      minHeight: "100vh", background: "#f8fafc",
      padding: "20px 12px", maxWidth: 900, margin: "0 auto"
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
        borderRadius: 16, padding: "20px 24px", marginBottom: 18,
        color: "white", position: "relative", overflow: "hidden"
      }}>
        <div style={{
          position: "absolute", top: -30, right: -30, width: 120, height: 120,
          borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none"
        }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>
              Ed. Civica · 5ªAAA
            </div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>
              Prof. {currentDocente}
            </div>
          </div>
          <button type="button" onClick={handleLogout} style={{
            padding: "8px 18px", borderRadius: 8,
            border: "2px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.12)",
            color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer",
            transition: "all 0.15s ease", zIndex: 10
          }}>← Esci</button>
        </div>

        {/* Progress */}
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.15)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{
              width: `${myProgress}%`, height: "100%",
              background: myProgress === 100 ? "#10b981" : "#3b82f6",
              borderRadius: 3, transition: "width 0.4s ease"
            }} />
          </div>
          <span style={{ fontSize: 11, color: "#94a3b8" }}>
            {myFilledCount}/{totalSlots} ({myProgress}%)
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
        {[
          { id: "input", label: "📝 I miei Voti" },
          { id: "results", label: "📊 Risultati classe" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); if (tab.id === "results") loadAllData(); }}
            style={{
              flex: 1, padding: "12px 16px", borderRadius: 10,
              border: activeTab === tab.id ? "2px solid #3b82f6" : "2px solid #e2e8f0",
              background: activeTab === tab.id ? "#eff6ff" : "white",
              color: activeTab === tab.id ? "#1e40af" : "#64748b",
              fontWeight: 700, fontSize: 14, cursor: "pointer"
            }}
          >{tab.label}</button>
        ))}
      </div>

      {/* INPUT */}
      {activeTab === "input" && (
        <div>
          {loading ? (
            <div style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>Caricamento...</div>
          ) : (
            <>
              {GRUPPI.map(gruppo => (
                <div key={gruppo.id} style={{
                  background: "white", borderRadius: 14,
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                  marginBottom: 14, overflow: "hidden"
                }}>
                  <div style={{
                    background: "#f8fafc", padding: "14px 20px",
                    borderBottom: "1px solid #e2e8f0"
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: "#1e293b" }}>{gruppo.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#3b82f6", marginLeft: 8, fontStyle: "italic" }}>"{gruppo.title}"</span>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{gruppo.members}</div>
                  </div>

                  <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                    {INDICATORI.map(ind => (
                      <div key={ind.id} style={{
                        display: "flex", alignItems: "center",
                        justifyContent: "space-between", gap: 10, flexWrap: "wrap"
                      }}>
                        <div style={{ flex: "1 1 200px", minWidth: 180 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>
                            {ind.label}
                          </span>
                          <LevelTooltip indicatore={ind} />
                        </div>
                        <div style={{ display: "flex", gap: 5 }}>
                          {[1,2,3,4,5].map(v => (
                            <VotoButton
                              key={v} value={v}
                              selected={myVoti[gruppo.id]?.[ind.id] === v}
                              onClick={() => setVoto(gruppo.id, ind.id, v)}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Save button */}
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
                <button
                  onClick={saveVoti}
                  disabled={loading || myFilledCount === 0}
                  style={{
                    width: "100%", padding: "16px 24px", borderRadius: 12,
                    border: "none",
                    background: myFilledCount === totalSlots
                      ? "linear-gradient(135deg, #059669, #10b981)"
                      : "linear-gradient(135deg, #2563eb, #3b82f6)",
                    color: "white", fontWeight: 800, fontSize: 15,
                    cursor: myFilledCount === 0 ? "not-allowed" : "pointer",
                    opacity: myFilledCount === 0 ? 0.4 : 1,
                    boxShadow: "0 4px 14px rgba(37,99,235,0.25)",
                    transition: "all 0.2s ease"
                  }}
                >
                  {loading ? "⏳ Salvataggio..." : myFilledCount === totalSlots ? "✓ Salva tutti i voti" : `Salva voti (${myFilledCount}/${totalSlots})`}
                </button>

                {saveMsg && (
                  <div style={{
                    padding: "10px 18px", borderRadius: 8,
                    background: saveMsg.type === "success" ? "#ecfdf5" : "#fef2f2",
                    color: saveMsg.type === "success" ? "#059669" : "#dc2626",
                    fontWeight: 600, fontSize: 13, textAlign: "center",
                    border: `1px solid ${saveMsg.type === "success" ? "#a7f3d0" : "#fecaca"}`
                  }}>
                    {saveMsg.text}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* RESULTS */}
      {activeTab === "results" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <button onClick={loadAllData} disabled={refreshing} style={{
              padding: "8px 16px", borderRadius: 8, border: "1px solid #e2e8f0",
              background: "white", color: "#3b82f6", fontWeight: 600, fontSize: 12, cursor: "pointer",
              opacity: refreshing ? 0.5 : 1
            }}>{refreshing ? "⏳" : "🔄"} Aggiorna</button>
          </div>
          <ResultsView stats={stats} allData={allData} fmtAvg={fmtAvg} getAvgColor={getAvgColor} />
        </div>
      )}
    </div>
  );
}

function ResultsView({ stats, allData, fmtAvg, getAvgColor }) {

  const handlePrint = () => {
    const today = new Date().toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" });

    // Build per-indicator tables
    let indicatoriHTML = "";
    INDICATORI.forEach(ind => {
      let rows = "";
      DOCENTI.forEach((d, i) => {
        let cells = "";
        GRUPPI.forEach(g => {
          const val = stats.byIndicator[ind.id][g.id].perDocente[d];
          cells += `<td style="text-align:center;font-weight:700;padding:6px 10px;border:1px solid #cbd5e1;">${val !== undefined ? val : "—"}</td>`;
        });
        rows += `<tr style="background:${i % 2 === 0 ? "#fff" : "#f8fafc"}"><td style="padding:6px 12px;font-weight:600;border:1px solid #cbd5e1;">${d}</td>${cells}</tr>`;
      });
      // Media row
      let mediaCells = "";
      GRUPPI.forEach(g => {
        const avg = stats.byIndicator[ind.id][g.id].avg;
        mediaCells += `<td style="text-align:center;font-weight:800;font-size:15px;padding:8px 10px;border:1px solid #cbd5e1;background:#e0f2fe;color:#1e40af;">${avg !== null ? avg.toFixed(2) : "—"}</td>`;
      });
      rows += `<tr><td style="padding:8px 12px;font-weight:800;border:1px solid #cbd5e1;background:#e0f2fe;color:#1e40af;">MEDIA</td>${mediaCells}</tr>`;

      let headerCells = "";
      GRUPPI.forEach(g => {
        headerCells += `<th style="text-align:center;padding:8px 10px;border:1px solid #cbd5e1;background:#1e293b;color:white;font-size:11px;">${g.label}<br><em>"${g.title}"</em></th>`;
      });

      indicatoriHTML += `
        <div style="margin-bottom:22px;page-break-inside:avoid;">
          <h3 style="margin:0 0 2px 0;font-size:14px;color:#1e293b;">${ind.label}</h3>
          <p style="margin:0 0 8px 0;font-size:10px;color:#94a3b8;">${ind.desc}</p>
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead><tr><th style="text-align:left;padding:8px 12px;border:1px solid #cbd5e1;background:#1e293b;color:white;font-size:11px;">Docente</th>${headerCells}</tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    });

    // Media totale per gruppo
    let totaleHTML = "";
    GRUPPI.forEach(g => {
      const avg = stats.totaleGruppo[g.id];
      let dettaglio = "";
      INDICATORI.forEach(ind => {
        const iAvg = stats.byIndicator[ind.id][g.id].avg;
        dettaglio += `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #eee;font-size:10px;">
          <span style="color:#64748b;">${ind.label}</span>
          <span style="font-weight:700;color:#1e293b;">${iAvg !== null ? iAvg.toFixed(2) : "—"}</span>
        </div>`;
      });
      totaleHTML += `
        <div style="flex:1;min-width:180px;border:2px solid #1e293b;border-radius:10px;padding:14px 16px;text-align:center;page-break-inside:avoid;">
          <div style="font-weight:800;font-size:13px;color:#1e293b;">${g.label}</div>
          <div style="font-size:11px;font-style:italic;color:#3b82f6;margin-bottom:2px;">"${g.title}"</div>
          <div style="font-size:9px;color:#94a3b8;margin-bottom:10px;">${g.members}</div>
          <div style="font-size:36px;font-weight:800;color:${avg !== null ? (avg >= 3.5 ? "#059669" : avg >= 2.5 ? "#d97706" : "#dc2626") : "#94a3b8"};">${avg !== null ? avg.toFixed(2) : "—"}</div>
          <div style="font-size:10px;color:#94a3b8;margin-bottom:10px;">su 5</div>
          ${dettaglio}
        </div>`;
    });

    // Stato compilazione
    const statoItems = DOCENTI.map(d =>
      `<span style="display:inline-block;padding:3px 10px;border-radius:4px;font-size:10px;font-weight:600;margin:2px;background:${allData[d] ? "#ecfdf5" : "#f1f5f9"};color:${allData[d] ? "#059669" : "#94a3b8"};border:1px solid ${allData[d] ? "#a7f3d0" : "#e2e8f0"};">${d} ${allData[d] ? "✓" : "—"}</span>`
    ).join("");

    const html = `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Valutazione Ed. Civica - 5ªAAA</title>
  <style>
    @page { size: A4; margin: 18mm 15mm; }
    body { font-family: 'Segoe UI', -apple-system, sans-serif; color: #1e293b; margin: 0; padding: 20px; }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div style="text-align:center;margin-bottom:24px;border-bottom:3px solid #1e293b;padding-bottom:16px;">
    <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">Educazione Civica · 5ªAAA · A.S. 2025-2026</div>
    <h1 style="margin:0;font-size:22px;color:#1e293b;">Griglia di Valutazione del Prodotto</h1>
    <div style="font-size:12px;color:#64748b;margin-top:4px;">Filmato + Panoramica Contenuti — Stampato il ${today}</div>
  </div>

  <div style="margin-bottom:18px;padding:10px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;">
    <span style="font-size:11px;font-weight:700;color:#1e293b;margin-right:8px;">Stato compilazione:</span>
    ${statoItems}
  </div>

  ${indicatoriHTML}

  <div style="page-break-before:auto;margin-top:10px;">
    <h2 style="text-align:center;font-size:16px;color:#1e293b;margin-bottom:16px;text-transform:uppercase;letter-spacing:1px;">Media Totale per Gruppo</h2>
    <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;">
      ${totaleHTML}
    </div>
  </div>

  <div style="text-align:center;margin-top:30px;padding-top:14px;border-top:1px solid #e2e8f0;">
    <span style="font-size:9px;color:#94a3b8;">I.I.S. "A. Omodeo" Mortara — Valutazione Educazione Civica 5ªAAA</span>
  </div>

  <div class="no-print" style="text-align:center;margin-top:20px;">
    <button onclick="window.print()" style="padding:12px 30px;border-radius:8px;border:none;background:#1e293b;color:white;font-weight:700;font-size:14px;cursor:pointer;">🖨 Stampa / Salva PDF</button>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

      {/* Print button */}
      <button
        onClick={handlePrint}
        style={{
          width: "100%", padding: "14px 20px", borderRadius: 12,
          border: "none",
          background: "linear-gradient(135deg, #1e293b, #334155)",
          color: "white", fontWeight: 800, fontSize: 14,
          cursor: "pointer", display: "flex", alignItems: "center",
          justifyContent: "center", gap: 8,
          boxShadow: "0 4px 14px rgba(30,41,59,0.25)",
          transition: "all 0.2s ease"
        }}
      >
        🖨 Stampa / Esporta PDF
      </button>

      {/* Status banner */}
      <div style={{
        background: "white", borderRadius: 12, padding: "14px 20px",
        border: "1px solid #e2e8f0", display: "flex", flexWrap: "wrap", gap: 8,
        alignItems: "center"
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", marginRight: 8 }}>
          Stato compilazione:
        </span>
        {DOCENTI.map(d => (
          <span key={d} style={{
            padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
            background: allData[d] ? "#ecfdf5" : "#f1f5f9",
            color: allData[d] ? "#059669" : "#94a3b8",
            border: `1px solid ${allData[d] ? "#a7f3d0" : "#e2e8f0"}`
          }}>
            {d} {allData[d] ? "✓" : "—"}
          </span>
        ))}
      </div>

      {/* Per indicatore */}
      {INDICATORI.map(ind => (
        <div key={ind.id} style={{
          background: "white", borderRadius: 14,
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden"
        }}>
          <div style={{
            background: "#f8fafc", padding: "12px 20px",
            borderBottom: "1px solid #e2e8f0"
          }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: "#1e293b" }}>{ind.label}</div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{ind.desc}</div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 700, color: "#64748b", fontSize: 11, borderBottom: "1px solid #e2e8f0" }}>
                    Docente
                  </th>
                  {GRUPPI.map(g => (
                    <th key={g.id} style={{ padding: "10px 12px", textAlign: "center", fontWeight: 700, color: "#64748b", fontSize: 11, borderBottom: "1px solid #e2e8f0" }}>
                      {g.label}<br/><span style={{ fontWeight: 600, fontStyle: "italic", color: "#3b82f6" }}>"{g.title}"</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DOCENTI.map((d, i) => (
                  <tr key={d} style={{ background: i % 2 === 0 ? "white" : "#fafbfc" }}>
                    <td style={{
                      padding: "8px 16px", fontWeight: 600, color: "#334155",
                      borderBottom: "1px solid #f1f5f9"
                    }}>{d}</td>
                    {GRUPPI.map(g => {
                      const val = stats.byIndicator[ind.id][g.id].perDocente[d];
                      return (
                        <td key={g.id} style={{
                          padding: "8px 12px", textAlign: "center",
                          fontWeight: 700, fontSize: 15,
                          color: val !== undefined ? "#1e293b" : "#cbd5e1",
                          borderBottom: "1px solid #f1f5f9"
                        }}>{val ?? "—"}</td>
                      );
                    })}
                  </tr>
                ))}
                <tr style={{ background: "#f0f9ff" }}>
                  <td style={{ padding: "10px 16px", fontWeight: 800, color: "#1e40af", borderTop: "2px solid #bfdbfe", fontSize: 12 }}>
                    MEDIA
                  </td>
                  {GRUPPI.map(g => {
                    const avg = stats.byIndicator[ind.id][g.id].avg;
                    return (
                      <td key={g.id} style={{
                        padding: "10px 12px", textAlign: "center",
                        fontWeight: 800, fontSize: 17,
                        color: getAvgColor(avg),
                        borderTop: "2px solid #bfdbfe"
                      }}>{fmtAvg(avg)}</td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {/* MEDIA TOTALE */}
      <div style={{
        background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
        borderRadius: 14, padding: "22px 24px", color: "white"
      }}>
        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
          color: "#94a3b8", marginBottom: 14
        }}>Media Totale per Gruppo</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {GRUPPI.map(g => {
            const avg = stats.totaleGruppo[g.id];
            return (
              <div key={g.id} style={{
                flex: "1 1 200px", background: "rgba(255,255,255,0.08)",
                borderRadius: 12, padding: "16px 18px", textAlign: "center"
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1", marginBottom: 2 }}>
                  {g.label}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, fontStyle: "italic", color: "#93c5fd", marginBottom: 4 }}>
                  "{g.title}"
                </div>
                <div style={{ fontSize: 10, color: "#94a3b8", marginBottom: 10 }}>
                  {g.members}
                </div>
                <div style={{
                  fontSize: 32, fontWeight: 800, letterSpacing: -1,
                  color: avg !== null ? (avg >= 3.5 ? "#34d399" : avg >= 2.5 ? "#fbbf24" : "#f87171") : "#64748b"
                }}>{fmtAvg(avg)}</div>
                <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>su 5</div>

                <div style={{ marginTop: 12, textAlign: "left" }}>
                  {INDICATORI.map(ind => {
                    const iAvg = stats.byIndicator[ind.id][g.id].avg;
                    return (
                      <div key={ind.id} style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "center", padding: "3px 0",
                        borderTop: "1px solid rgba(255,255,255,0.06)"
                      }}>
                        <span style={{ fontSize: 10, color: "#94a3b8" }}>{ind.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: iAvg !== null ? "#e2e8f0" : "#475569" }}>
                          {fmtAvg(iAvg)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

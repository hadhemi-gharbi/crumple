import { useRef, useState, useSyncExternalStore } from 'react';
import { Crumple, type CrumpleType } from 'crumple';
import { textes } from './textes';

interface Note { id: number; text: string; tag: string; ok: boolean; tone: string; trashed: boolean; gone: boolean; type: CrumpleType; }

// La matière choisie dans la barre, et son nom dans le composant.
const TYPES = { papier: 'papier', tissu: 'soie', verre: 'verre', sable: 'or', liquide: 'vin', flamme: 'flamme', origami: 'origami', petales: 'petales', encre: 'encre', givre: 'givre' } as const;
type Choix = keyof typeof TYPES;
const ecouter = (f: () => void) => { document.addEventListener('matiere', f); return () => document.removeEventListener('matiere', f); };
const lire = () => (document.documentElement.dataset.matiere ?? 'papier') as Choix;

const TONES = ['#fffdf7', '#f4ddd6', '#efdfb6', '#dfe8dc'];
const X = textes.notes;
const START: Note[] = X.liste.map(([text, tag], i) => ({ id: i, text, tag, ok: i === 3, tone: TONES[i], trashed: false, gone: false, type: 'papier' }));

export function Cartes() {
  const choix = useSyncExternalStore(ecouter, lire);
  const geste = X.gestes[choix];
  const [notes, setNotes] = useState<Note[]>(START);
  const [history, setHistory] = useState<number[]>([]);
  const [draft, setDraft] = useState('');
  const [round, setRound] = useState(0);
  const bin = useRef<HTMLDivElement>(null);

  const patch = (id: number, change: Partial<Note>) => setNotes((all) => all.map((n) => (n.id === id ? { ...n, ...change } : n)));
  const remove = (id: number) => { patch(id, { trashed: true, type: TYPES[choix] }); setHistory((h) => [...h, id]); };
  const undo = () => {
    const id = history.at(-1);
    if (id === undefined) return;
    setHistory((h) => h.slice(0, -1));
    patch(id, { trashed: false, gone: false });
  };
  // Nouvelles clés : les cartes repartent neuves, sans leurs plis.
  const reset = () => { setNotes(START); setHistory([]); setDraft(''); setRound((r) => r + 1); };
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    setNotes((all) => { const id = Math.max(-1, ...all.map((n) => n.id)) + 1; return [...all, { id, text, tag: X.tag, ok: false, tone: TONES[id % 4], trashed: false, gone: false, type: 'papier' }]; });
    setDraft('');
  };

  return (
    <div className="cartes">
      <div className="mots">
        <h2>{X.titre}</h2>
        <p>{geste.intro}</p>
        <div className="dock">
          <div ref={bin} className="panier" hidden={choix !== 'papier'}>
            <svg viewBox="0 0 118 130" aria-hidden="true">
              <ellipse cx="59" cy="22" rx="52" ry="14" fill="#1d040b" />
              <path d="M7 22C7 41 111 41 111 22L101 118C99 130 19 130 17 118Z" fill="#fff4df" />
              <path d="M84 36.500C100 33.500 111 28 111 22L101 118C100 124 90 126 78 127Z" fill="#e6d3ab" />
              <path d="M15.500 102C18 116 100 116 102.500 102L101.300 113C98 126 20 126 16.700 113Z" fill="#b08d4a" />
              <path d="M7 22C7 41 111 41 111 22" fill="none" stroke="#e3c98f" strokeWidth="5" />
            </svg>
          </div>
          {choix !== 'papier' && <i className={`arche ${choix}`} aria-hidden="true" />}
          <button type="button" onClick={undo} disabled={!history.length}>{X.annuler}{history.length > 1 ? ` (${history.length})` : ''}</button>
          <button type="button" className="reset" onClick={reset} disabled={notes === START}>{X.recommencer}</button>
        </div>
      </div>

      <section className="board">
        <ul>
          {notes.map((n) => (
            <li key={`${round}-${n.id}`} data-gone={n.gone || undefined}>
              <div className="clip">
                <Crumple type={n.trashed ? n.type : TYPES[choix]} back={[0.97, 0.94, 0.87]} active={n.trashed} target={bin} onDone={(a) => a && patch(n.id, { gone: true })}>
                  <article className="note" style={{ background: n.tone }}>
                    <button type="button" className="check" aria-pressed={n.ok} aria-label={`${X.fait} : ${n.text}`} onClick={() => patch(n.id, { ok: !n.ok })}>
                      {n.ok && <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 11l5 5 9-12" fill="none" stroke="#fff" strokeWidth="2.5" /></svg>}
                    </button>
                    <div className="body">
                      <input id={`note-${n.id}`} aria-label={X.texte} value={n.text} onChange={(e) => patch(n.id, { text: e.target.value })} style={{ textDecoration: n.ok ? 'line-through' : 'none' }} />
                      <span>{n.tag}</span>
                    </div>
                    <button type="button" className="delete" aria-label={`${geste.verbe} : ${n.text}`} onClick={() => remove(n.id)}>{geste.verbe}</button>
                  </article>
                </Crumple>
              </div>
            </li>
          ))}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input id="draft" aria-label={X.nouvelle} placeholder={X.exemple} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit">{X.ajouter}</button>
        </form>
      </section>

      <p className="sr" role="status">{history.length ? `${X.corbeille} : ${history.length}` : ''}</p>
    </div>
  );
}

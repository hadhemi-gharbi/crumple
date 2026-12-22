import { useRef, useState } from 'react';
import { Matiere } from 'matiere';

interface Note { id: number; text: string; tag: string; ok: boolean; tone: string; trashed: boolean; gone: boolean; }

const TONES = ['#fffdf7', '#f4ddd6', '#efdfb6', '#dfe8dc'];
const START: Note[] = [
  ['Apprendre le banjo', 'Musique'],
  ['Ouvrir un café-lapin', 'Grand projet'],
  ['Inventer une huitième couleur', 'Science'],
  ['Rappeler mamie', 'Aujourd’hui'],
].map(([text, tag], i) => ({ id: i, text, tag, ok: i === 3, tone: TONES[i], trashed: false, gone: false }));


export function Cartes() {
  const [notes, setNotes] = useState<Note[]>(START);
  const [history, setHistory] = useState<number[]>([]);
  const [draft, setDraft] = useState('');
  const bin = useRef<HTMLDivElement>(null);

  const patch = (id: number, change: Partial<Note>) => setNotes((all) => all.map((n) => (n.id === id ? { ...n, ...change } : n)));
  const remove = (id: number) => { patch(id, { trashed: true }); setHistory((h) => [...h, id]); };
  const undo = () => {
    const id = history.at(-1);
    if (id === undefined) return;
    setHistory((h) => h.slice(0, -1));
    patch(id, { trashed: false, gone: false });
  };
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    setNotes((all) => { const id = Math.max(-1, ...all.map((n) => n.id)) + 1; return [...all, { id, text, tag: 'Nouvelle', ok: false, tone: TONES[id % 4], trashed: false, gone: false }]; });
    setDraft('');
  };

  return (
    <div className="cartes">
      <div className="mots">
        <h2>Essaie sur de vraies cartes.</h2>
        <p>Ce ne sont pas des images. Modifie un texte, coche une note, puis jette-la : elle se froisse telle que tu l’as laissée.</p>
        <div className="dock">
          <div ref={bin} className="panier">
            <svg viewBox="0 0 118 130" aria-hidden="true">
              <ellipse cx="59" cy="22" rx="52" ry="14" fill="#1d040b" />
              <path d="M7 22C7 41 111 41 111 22L101 118C99 130 19 130 17 118Z" fill="#fff4df" />
              <path d="M84 36.500C100 33.500 111 28 111 22L101 118C100 124 90 126 78 127Z" fill="#e6d3ab" />
              <path d="M15.500 102C18 116 100 116 102.500 102L101.300 113C98 126 20 126 16.700 113Z" fill="#b08d4a" />
              <path d="M7 22C7 41 111 41 111 22" fill="none" stroke="#e3c98f" strokeWidth="5" />
            </svg>
          </div>
          <button type="button" onClick={undo} disabled={!history.length}>Annuler{history.length > 1 ? ` (${history.length})` : ''}</button>
        </div>
      </div>

      <section className="board">
        <ul>
          {notes.map((n) => (
            <li key={n.id} data-gone={n.gone || undefined}>
              <div className="clip">
                <Matiere type="papier" back={[0.97, 0.94, 0.87]} active={n.trashed} target={bin} onDone={(a) => a && patch(n.id, { gone: true })}>
                  <article className="note" style={{ background: n.tone }}>
                    <button type="button" className="check" aria-pressed={n.ok} aria-label={`Fait : ${n.text}`} onClick={() => patch(n.id, { ok: !n.ok })}>
                      {n.ok && <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 11l5 5 9-12" fill="none" stroke="#fff" strokeWidth="2.5" /></svg>}
                    </button>
                    <div className="body">
                      <input id={`note-${n.id}`} aria-label="Texte de la note" value={n.text} onChange={(e) => patch(n.id, { text: e.target.value })} style={{ textDecoration: n.ok ? 'line-through' : 'none' }} />
                      <span>{n.tag}</span>
                    </div>
                    <button type="button" className="delete" aria-label={`Jeter : ${n.text}`} onClick={() => remove(n.id)}>Jeter</button>
                  </article>
                </Matiere>
              </div>
            </li>
          ))}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input id="draft" aria-label="Nouvelle note" placeholder="Une idée à jeter ?" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit">Ajouter</button>
        </form>
      </section>

      <p className="sr" role="status">{history.length ? `${history.length} note(s) à la corbeille` : ''}</p>
    </div>
  );
}

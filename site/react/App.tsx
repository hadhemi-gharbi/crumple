import { useRef, useState } from 'react';
import { Matiere } from 'matiere';

interface Note { id: number; text: string; tag: string; ok: boolean; tone: string; trashed: boolean; gone: boolean; }

const TONES = ['#ffffff', '#ffd23f', '#ffb3c9', '#c9f2e4'];
const START: Note[] = [
  ['Apprendre le banjo', 'Musique'],
  ['Ouvrir un café-lapin', 'Grand projet'],
  ['Inventer une huitième couleur', 'Science'],
  ['Rappeler mamie', 'Aujourd’hui'],
].map(([text, tag], i) => ({ id: i, text, tag, ok: i === 3, tone: TONES[i], trashed: false, gone: false }));

const USAGE = `const [supprimee, setSupprimee] = useState(false);

<Matiere type="papier" active={supprimee} target={corbeille}>
  <MaCarte onDelete={() => setSupprimee(true)} />
</Matiere>

// Annuler, même en plein vol :
setSupprimee(false);`;


export function App() {
  const [notes, setNotes] = useState<Note[]>(START);
  const [history, setHistory] = useState<number[]>([]);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState('Copier');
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
  const copy = async () => {
    try { await navigator.clipboard.writeText(USAGE); setCopied('Copié'); } catch { setCopied('Échec'); }
    setTimeout(() => setCopied('Copier'), 1500);
  };

  return (
    <div className="page">
      <section className="intro">
        <a className="home" href="../index.html">Matière</a>
        <h1>De vraies cartes, du vrai papier.</h1>
        <p>Modifie un texte, coche une note, puis jette-la. C’est du HTML normal, froissé tel que tu l’as laissé.</p>
        <div className="code">
          <button type="button" onClick={copy}>{copied}</button>
          <pre tabIndex={0} aria-label="Exemple d’utilisation"><code>{USAGE}</code></pre>
        </div>
      </section>

      <section className="board">
        <ul>
          {notes.map((n) => (
            <li key={n.id} data-gone={n.gone || undefined}>
              <div className="clip">
                <Matiere type="papier" active={n.trashed} target={bin} onDone={(a) => a && patch(n.id, { gone: true })}>
                  <article className="note" style={{ background: n.tone }}>
                    <button type="button" className="check" aria-pressed={n.ok} aria-label={`Fait : ${n.text}`} onClick={() => patch(n.id, { ok: !n.ok })}>
                      {n.ok && <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 11l5 5 9-12" fill="none" stroke="#fff" strokeWidth="3.5" /></svg>}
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

      <div className="dock">
        <button type="button" onClick={undo} disabled={!history.length}>Annuler{history.length > 1 ? ` (${history.length})` : ''}</button>
        <div ref={bin} className="bin">
          <svg viewBox="0 0 118 130" aria-hidden="true">
            <ellipse cx="59" cy="22" rx="52" ry="14" fill="#14257a" />
            <path d="M7 22C7 41 111 41 111 22L99 118C97 131 21 131 19 118Z" fill="#ffd23f" />
            <path d="M86 34.5L111 22L99 118C98 125 88 127 76 128Z" fill="#e5ab12" />
            <path d="M7 22C7 41 111 41 111 22" fill="none" stroke="#fff3c4" strokeWidth="4" />
          </svg>
        </div>
      </div>
      <p className="sr" role="status">{history.length ? `${history.length} note(s) à la corbeille` : ''}</p>
    </div>
  );
}

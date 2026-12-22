'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { PaperSheet, warmUp } from '../core/paper';

export interface MatiereProps {
  /** La matière de la carte. Le papier est la première ; les autres suivront. */
  type: 'papier';
  /** true : la carte est froissée et jetée. false : elle revient. Modifiable en plein mouvement. */
  active: boolean;
  /** Où tombe la boule. Sans cible, elle sort par le bas de l'écran. */
  target?: RefObject<Element | null>;
  /** Appelé quand le mouvement est fini. */
  onDone?: (active: boolean) => void;
  /** Couleur du verso, en rouge, vert, bleu de 0 à 1. */
  back?: [number, number, number];
  children: ReactNode;
}

export function Matiere({ active, target, onDone, back = [0.93, 0.95, 1], children }: MatiereProps) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const sheet = useRef<PaperSheet | null>(null);
  const latest = useRef({ target, onDone, back });
  useEffect(() => { latest.current = { target, onDone, back }; });

  useEffect(() => {
    if (inner.current) void warmUp(inner.current);
    return () => { sheet.current?.destroy(); sheet.current = null; };
  }, []);

  useEffect(() => {
    if (inner.current) inner.current.inert = active; // propriété du DOM : marche avec React 18 et 19
    if (!box.current || !inner.current || (!active && !sheet.current)) return;
    sheet.current ??= new PaperSheet(box.current, inner.current, latest.current.back);
    sheet.current.play(active, () => latest.current.target?.current ?? null, (a) => latest.current.onDone?.(a));
  }, [active]);

  return (
    <div ref={box} style={{ position: 'relative' }}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

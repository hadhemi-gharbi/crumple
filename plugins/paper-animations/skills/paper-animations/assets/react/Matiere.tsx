'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Sheet, warmUp, type MatiereType } from '../core/sheet';

export interface MatiereProps {
  /** La matière de la carte : papier, soie, verre, or, vin, flamme, origami, petales, encre ou givre. */
  type: MatiereType;
  /** true : la carte s'en va. false : elle revient. Modifiable en plein mouvement. */
  active: boolean;
  /** Papier seulement : où tombe la boule. Sans cible, elle sort par le bas de l'écran. */
  target?: RefObject<Element | null>;
  /** Appelé quand le mouvement est fini. */
  onDone?: (active: boolean) => void;
  /** Couleur du verso, en rouge, vert, bleu de 0 à 1. */
  back?: [number, number, number];
  children: ReactNode;
}

export function Matiere({ type, active, target, onDone, back = [0.93, 0.95, 1], children }: MatiereProps) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const sheet = useRef<Sheet | null>(null);
  const latest = useRef({ type, target, onDone, back });
  useEffect(() => { latest.current = { type, target, onDone, back }; });

  useEffect(() => {
    if (!box.current || !inner.current) return;
    sheet.current = new Sheet(box.current, inner.current);
    void warmUp(inner.current);
    return () => { sheet.current?.destroy(); sheet.current = null; };
  }, []);

  useEffect(() => {
    if (inner.current) inner.current.inert = active; // propriété du DOM : marche avec React 18 et 19
    const { type, back } = latest.current;
    sheet.current?.play(active, type, back, () => latest.current.target?.current ?? null, (a) => latest.current.onDone?.(a));
  }, [active]);

  return (
    <div ref={box} style={{ position: 'relative' }}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

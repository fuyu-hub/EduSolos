import type { SVGProps } from 'react';
import type { Solo } from '../dados/solos';
import { pontos } from './base';

/** Prato pequeno com a amostra, usado para escolher o solo. */
export function AmostraSolo({ solo, ...svg }: SVGProps<SVGSVGElement> & { solo: Solo }) {
  return (
    <svg viewBox="0 0 120 84" aria-hidden="true" {...svg}>
      <circle cx="60" cy="42" r="40" fill="#14213d" />
      <circle cx="60" cy="42" r="36" fill="#f4f2ec" />
      <circle cx="60" cy="42" r="30" fill={solo.cor} />
      {solo.graos && <path d={pontos(...solo.graos)} fill="#14213d" opacity=".3" />}
    </svg>
  );
}

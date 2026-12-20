import { COR_PADRAO, pontos, useIdSvg, type PecaProps, type PecaSoloProps } from './base';

// Equipamentos vistos de cima, da tela Ensaiar. Cada um é um <g>: use dentro de um <svg>.
// `cor` é a cor do solo. `quadro` traz o viewBox que enquadra a peça sozinha.

/** Prato com a amostra. Centro em (0, 0). */
export function PratoSolo({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  return (
    <g {...g}>
      <circle cx="5" cy="8" r="69" fill="#0d1519" opacity=".35" />
      <circle r="66" fill="#f4f2ec" />
      <circle r="57" fill={cor} />
      <path d={pontos(16, 34, -32, 28, -32, 32, 2, 5)} fill="#14213d" opacity=".28" />
    </g>
  );
}
PratoSolo.quadro = '-72 -72 152 155';

/** Aparelho de Casagrande com a ranhura aberta. */
export function AparelhoCasagrande({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <radialGradient id={`${id}-lat`} cx=".38" cy=".32">
          <stop offset="0" stopColor="#f6dc98" />
          <stop offset=".5" stopColor="#cf9f48" />
          <stop offset="1" stopColor="#94692a" />
        </radialGradient>
        <linearGradient id={`${id}-aco`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#eef2f4" />
          <stop offset=".5" stopColor="#b6c0c6" />
          <stop offset="1" stopColor="#8a959c" />
        </linearGradient>
      </defs>
      <path d="M200 92h142a8 8 0 0 1 8 8v142H192V100a8 8 0 0 1 8-8z" fill="#0d1519" opacity=".35" transform="translate(7 10)" />
      <rect x="192" y="92" width="158" height="150" rx="8" fill="#1f272c" />
      <path d="M204 106H404" stroke={`url(#${id}-aco)`} strokeWidth="10" />
      <path d="M204 106H404" stroke="#c4ced4" strokeWidth="7" />
      <rect x="396" y="94" width="42" height="22" rx="8" fill="#2f6fe0" />
      <rect x="260" y="104" width="22" height="34" fill="#d9ab54" />
      <circle cx="271" cy="178" r="56" fill={`url(#${id}-lat)`} />
      <circle cx="271" cy="178" r="56" fill="none" stroke="#f3d58d" strokeWidth="4" />
      <path d="M267 142A38 38 0 0 0 267 218ZM275 142A38 38 0 0 1 275 218Z" fill={cor} />
    </g>
  );
}
AparelhoCasagrande.quadro = '186 86 258 172';

/** Placa de vidro com os rolinhos e o gabarito de 3 mm. */
export function PlacaVidro({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  return (
    <g {...g}>
      <path d="M60 296H300V430H60Z" fill="#0d1519" opacity=".35" transform="translate(7 10)" />
      <rect x="60" y="296" width="240" height="134" rx="4" fill="#cfe2dc" />
      <path d="M60 426H300v4H60z" fill="#8fc2b5" />
      <path d="M104 322H232" stroke="#7f8a91" strokeWidth="6" strokeLinecap="round" />
      <path d="M84 350H148M155 353H202M209 349H274" stroke={cor} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}
PlacaVidro.quadro = '54 290 259 156';

/** Peneira com grãos. Centro em (0, 0). */
export function Peneira({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <radialGradient id={`${id}-lat`} cx=".38" cy=".32">
          <stop offset="0" stopColor="#f6dc98" />
          <stop offset=".5" stopColor="#cf9f48" />
          <stop offset="1" stopColor="#94692a" />
        </radialGradient>
      </defs>
      <circle cx="8" cy="12" r="92" fill="#0d1519" opacity=".35" />
      <circle r="90" fill={`url(#${id}-lat)`} />
      <circle r="78" fill="#6f5424" />
      <circle r="76" fill="#d8c9a3" />
      <clipPath id={`${id}-pn`}>
        <circle r="76" />
      </clipPath>
      <g clipPath={`url(#${id}-pn)`}>
        <path d="M-76 -76V76M-76 -76H76M-68 -76V76M-76 -68H76M-60 -76V76M-76 -60H76M-52 -76V76M-76 -52H76M-44 -76V76M-76 -44H76M-36 -76V76M-76 -36H76M-28 -76V76M-76 -28H76M-20 -76V76M-76 -20H76M-12 -76V76M-76 -12H76M-4 -76V76M-76 -4H76M4 -76V76M-76 4H76M12 -76V76M-76 12H76M20 -76V76M-76 20H76M28 -76V76M-76 28H76M36 -76V76M-76 36H76M44 -76V76M-76 44H76M52 -76V76M-76 52H76M60 -76V76M-76 60H76M68 -76V76M-76 68H76M76 -76V76M-76 76H76" stroke="#8a7340" strokeWidth="1.5" />
        <path d={pontos(14, 60, -58, 50, -56, 58, 3, 9)} fill={cor} />
      </g>
    </g>
  );
}
Peneira.quadro = '-96 -96 202 206';

/** Cilindro de Proctor com solo. Centro em (0, 0). */
export function CilindroProctor({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <linearGradient id={`${id}-aco`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#eef2f4" />
          <stop offset=".5" stopColor="#b6c0c6" />
          <stop offset="1" stopColor="#8a959c" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="12" r="78" fill="#0d1519" opacity=".35" />
      <rect x="-88" y="-14" width="176" height="28" rx="10" fill={`url(#${id}-aco)`} />
      <circle cx="-76" r="8" fill="#49545b" />
      <circle cx="76" r="8" fill="#49545b" />
      <circle r="70" fill={`url(#${id}-aco)`} />
      <circle r="55" fill="#2d201a" />
      <circle r="54" fill={cor} />
      <path d={pontos(15, 26, -34, 30, -34, 34, 2, 5)} fill="#14213d" opacity=".28" />
    </g>
  );
}
CilindroProctor.quadro = '-94 -76 188 172';

/** Soquete de compactação. */
export function SoqueteProctor(g: PecaProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <linearGradient id={`${id}-aco`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#eef2f4" />
          <stop offset=".5" stopColor="#b6c0c6" />
          <stop offset="1" stopColor="#8a959c" />
        </linearGradient>
      </defs>
      <path d="M664 408H822" stroke="#0d1519" strokeWidth="18" opacity=".35" />
      <path d="M690 396H826" stroke="#c4ced4" strokeWidth="10" />
      <rect x="662" y="378" width="46" height="36" rx="4" fill={`url(#${id}-aco)`} />
      <rect x="806" y="386" width="30" height="20" rx="8" fill="#1f272c" />
    </g>
  );
}
SoqueteProctor.quadro = '649 372 193 51';

/** Permeâmetro com mangueira e copo de saída. */
export function Permeametro({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <linearGradient id={`${id}-aco`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#eef2f4" />
          <stop offset=".5" stopColor="#b6c0c6" />
          <stop offset="1" stopColor="#8a959c" />
        </linearGradient>
      </defs>
      <path d="M0 0C60 10 70 90 16 130" stroke="#0d1519" strokeWidth="12" fill="none" opacity=".3" transform="translate(5 8)" />
      <circle cx="6" cy="10" r="58" fill="#0d1519" opacity=".35" />
      <circle r="54" fill={`url(#${id}-aco)`} />
      <circle r="42" fill="#7cc0e8" />
      <circle r="42" fill={cor} opacity=".55" />
      <circle r="10" fill="#2f6fe0" />
      <path d="M0 0C60 10 70 90 16 130" stroke="#8fd0f2" strokeWidth="9" fill="none" />
      <circle cx="8" cy="168" r="40" fill="#eaf5fa" />
      <circle cx="8" cy="168" r="32" fill="#5fb0e0" />
    </g>
  );
}
Permeametro.quadro = '-60 -60 130 274';

/** Caixa de cisalhamento direto. */
export function CaixaCisalhamento({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <linearGradient id={`${id}-aco`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#eef2f4" />
          <stop offset=".5" stopColor="#b6c0c6" />
          <stop offset="1" stopColor="#8a959c" />
        </linearGradient>
      </defs>
      <rect x="-70" y="-52" width="152" height="120" rx="6" fill="#0d1519" opacity=".35" />
      <rect x="-78" y="-62" width="152" height="120" rx="6" fill="#1f272c" />
      <rect x="-50" y="-48" width="92" height="92" fill={`url(#${id}-aco)`} />
      <rect x="-32" y="-30" width="56" height="56" fill={cor} />
      <path d="M42 -2H92" stroke="#c4ced4" strokeWidth="12" />
    </g>
  );
}
CaixaCisalhamento.quadro = '-84 -68 188 142';

/** Célula de adensamento. */
export function Edometro({ cor = COR_PADRAO, ...g }: PecaSoloProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <linearGradient id={`${id}-aco`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#eef2f4" />
          <stop offset=".5" stopColor="#b6c0c6" />
          <stop offset="1" stopColor="#8a959c" />
        </linearGradient>
      </defs>
      <circle cx="6" cy="10" r="58" fill="#0d1519" opacity=".35" />
      <circle r="56" fill="#1f272c" />
      <circle r="44" fill="#8fd0f2" />
      <circle r="32" fill={`url(#${id}-aco)`} />
      <circle r="22" fill={cor} />
      <path d="M-72 0H72" stroke="#c4ced4" strokeWidth="10" />
      <circle r="11" fill="#eef2f4" />
    </g>
  );
}
Edometro.quadro = '-83 -62 166 136';

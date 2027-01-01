import { pontos, useIdSvg, type PecaProps } from './base';

// Peças do terreno da tela Aprender. Cada uma é um <g>: use dentro de um <svg>.
// O campo `quadro` traz o viewBox que enquadra a peça sozinha.

/** Céu, morros, camadas de solo, nível d’água, rocha e a linha de ruptura do talude. */
export function FundoTerreno(g: PecaProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <defs>
        <linearGradient id={`${id}-ceu`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8fd0f2" />
          <stop offset="1" stopColor="#e8f6fc" />
        </linearGradient>
        <linearGradient id={`${id}-ver`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#cf6d41" />
          <stop offset="1" stopColor="#b5532c" />
        </linearGradient>
        <linearGradient id={`${id}-are`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#eab868" />
          <stop offset="1" stopColor="#d99b47" />
        </linearGradient>
        <linearGradient id={`${id}-arg`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#94707a" />
          <stop offset="1" stopColor="#785560" />
        </linearGradient>
      </defs>
      <rect width="1440" height="470" fill={`url(#${id}-ceu)`} />
      <circle cx="690" cy="150" r="46" fill="#ffd75e" />
      <g fill="#ffffff" opacity=".9">
        <path d="M770 98h118a20 20 0 0 0-8-38 34 34 0 0 0-62-6 26 26 0 0 0-44 12 17 17 0 0 0-4 32z" />
        <path d="M1080 170h92a16 16 0 0 0-6-30 27 27 0 0 0-50-5 20 20 0 0 0-34 10 13 13 0 0 0-2 25z" />
      </g>
      <path d="M0 372L60 318Q80 306 110 306H520Q548 306 566 320L640 380 760 400V460H0Z" fill="#9cc0c4" />
      <path d="M420 400L500 350Q520 340 545 340H980Q1000 340 1016 352L1100 420V470H420Z" fill="#7faea5" />
      <path d="M0 410Q180 380 380 408T800 412V470H0Z" fill="#79ad6c" />
      <path d="M0 440Q300 428 620 438T1040 436C1110 430 1150 300 1240 286S1380 282 1440 280V560H0Z" fill="#69a053" />
      <path d="M0 452Q300 440 620 450T1042 448C1116 440 1156 314 1244 299S1380 295 1440 293V660H0Z" fill={`url(#${id}-ver)`} />
      <path d="M1064 444C1080 560 1230 560 1330 294" stroke="#ffe1c9" strokeWidth="5" strokeDasharray="13 9" fill="none" />
      <path d="M1270 350L1196 462M1196 440V464L1220 458" stroke="#ffe1c9" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M0 598Q400 612 720 606T1440 620V760H0Z" fill={`url(#${id}-are)`} />
      <path d="M0 652Q400 660 720 654T1440 662V760H0Z" fill="#3a93c9" opacity=".55" />
      <path d="M0 652Q400 660 720 654T1440 662" stroke="#e6f7ff" strokeWidth="4" strokeDasharray="16 10" fill="none" />
      <path d="M0 700Q400 716 700 712T1440 716V860H0Z" fill={`url(#${id}-arg)`} />
      <path d="M0 812Q400 826 640 820T1440 822V900H0Z" fill="#4a4856" />
      <path d="M60 900L120 830M330 900L300 850L350 826M610 900L660 840M900 900L880 850L930 822M1190 900L1230 846M1400 900L1380 830" stroke="#35333f" strokeWidth="5" fill="none" />
      <path d={pontos(11, 90, 0, 1060, 470, 590, 2, 5)} fill="#8d3c1d" opacity=".55" />
      <path d={pontos(12, 120, 0, 1440, 620, 700, 3, 7)} fill="#b97a2f" opacity=".6" />
      <path d="M0 738h22M53 762h22M88 786h22M141 738h22M176 762h22M229 786h22M264 738h22M317 762h22M352 786h22M405 738h22M440 762h22M493 786h22M528 738h22M581 762h22M616 786h22M669 738h22M704 762h22M757 786h22M792 738h22M845 762h22M880 786h22M933 738h22M968 762h22M1021 786h22M1056 738h22M1109 762h22M1144 786h22M1197 738h22M1232 762h22M1285 786h22M1320 738h22M1373 762h22M1408 786h22M1461 738h22" stroke="#5f414c" strokeWidth="3" opacity=".7" />
    </g>
  );
}
FundoTerreno.quadro = '0 0 1440 900';

/** Bulbos de tensão embaixo do prédio. */
export function BulboTensoes(g: PecaProps) {
  return (
    <g {...g}>
      <path d="M806 452C770 570 800 690 872 690S974 570 938 452Z" fill="#ffd98a" opacity=".34" />
      <path d="M822 452C804 540 824 610 872 610S940 540 922 452Z" fill="#ffd98a" opacity=".42" />
      <path d="M836 452C830 505 846 540 872 540S914 505 908 452Z" fill="#ffd98a" opacity=".55" />
    </g>
  );
}
BulboTensoes.quadro = '785 446 175 250';

/** Prédio de quatro andares. */
export function Predio(g: PecaProps) {
  return (
    <g {...g}>
      <rect x="826" y="446" width="92" height="12" fill="#c9cfd4" />
      <rect x="800" y="226" width="144" height="222" fill="#f6f3ee" />
      <rect x="908" y="226" width="36" height="222" fill="#dcd6cd" />
      <rect x="792" y="214" width="160" height="14" rx="2" fill="#2d5fd0" />
      <rect x="814" y="246" width="20" height="26" fill="#86bfe2" />
      <path d="M814 272l20 -26v26z" fill="#a9d6ef" />
      <rect x="845" y="246" width="20" height="26" fill="#86bfe2" />
      <path d="M845 272l20 -26v26z" fill="#a9d6ef" />
      <rect x="876" y="246" width="20" height="26" fill="#86bfe2" />
      <path d="M876 272l20 -26v26z" fill="#a9d6ef" />
      <rect x="814" y="290" width="20" height="26" fill="#86bfe2" />
      <path d="M814 316l20 -26v26z" fill="#a9d6ef" />
      <rect x="845" y="290" width="20" height="26" fill="#86bfe2" />
      <path d="M845 316l20 -26v26z" fill="#a9d6ef" />
      <rect x="876" y="290" width="20" height="26" fill="#86bfe2" />
      <path d="M876 316l20 -26v26z" fill="#a9d6ef" />
      <rect x="814" y="334" width="20" height="26" fill="#86bfe2" />
      <path d="M814 360l20 -26v26z" fill="#a9d6ef" />
      <rect x="845" y="334" width="20" height="26" fill="#86bfe2" />
      <path d="M845 360l20 -26v26z" fill="#a9d6ef" />
      <rect x="876" y="334" width="20" height="26" fill="#86bfe2" />
      <path d="M876 360l20 -26v26z" fill="#a9d6ef" />
      <rect x="814" y="378" width="20" height="26" fill="#86bfe2" />
      <path d="M814 404l20 -26v26z" fill="#a9d6ef" />
      <rect x="845" y="378" width="20" height="26" fill="#86bfe2" />
      <path d="M845 404l20 -26v26z" fill="#a9d6ef" />
      <rect x="876" y="378" width="20" height="26" fill="#86bfe2" />
      <path d="M876 404l20 -26v26z" fill="#a9d6ef" />
      <rect x="845" y="412" width="26" height="36" fill="#2d5fd0" />
    </g>
  );
}
Predio.quadro = '786 208 172 256';

/** Tripé de sondagem com a haste cravada no solo. */
export function SondaCampo(g: PecaProps) {
  return (
    <g {...g}>
      <path d="M246 448L286 306L326 448" stroke="#3c4a57" strokeWidth="8" fill="none" />
      <path d="M264 388H308" stroke="#3c4a57" strokeWidth="6" />
      <rect x="280" y="312" width="12" height="470" fill="#dfe6eb" />
      <path d="M280 312h4v470h-4z" fill="#ffffff" />
      <rect x="272" y="690" width="28" height="84" rx="4" fill="#2d5fd0" />
      <path d="M272 774h28l-14 20z" fill="#1e459f" />
      <circle cx="286" cy="306" r="12" fill="#ffb52e" />
      <rect x="336" y="428" width="58" height="20" rx="3" fill="#ffb52e" />
    </g>
  );
}
SondaCampo.quadro = '236 288 164 512';

/** Rolo compactador. O ponto (0, 0) fica no chão. */
export function RoloCompactador(g: PecaProps) {
  return (
    <g {...g}>
      <ellipse cx="50" cy="0" rx="112" ry="7" fill="#2f5d24" opacity=".4" />
      <circle cx="-28" cy="-38" r="38" fill="#5a6670" />
      <circle cx="-28" cy="-38" r="27" fill="#78858f" />
      <circle cx="-28" cy="-38" r="7" fill="#dfe6eb" />
      <path d="M-28 -38L26 -56" stroke="#e79a12" strokeWidth="12" />
      <path d="M14 -70H112Q132 -70 132 -50V-28H14Z" fill="#ffb52e" />
      <path d="M14 -40H132V-28H14Z" fill="#e79a12" />
      <path d="M30 -124H92V-70H30Z" fill="#cfe9f7" />
      <path d="M24 -132H98V-122H24ZM30 -124h7v54h-7zM85 -124h7v54h-7z" fill="#e79a12" />
      <circle cx="98" cy="-32" r="32" fill="#2b343c" />
      <circle cx="98" cy="-32" r="14" fill="#ffb52e" />
    </g>
  );
}
RoloCompactador.quadro = '-72 -138 240 151';

/** Lupa mostrando os grãos da areia. O ponto (0, 0) é o centro da lente. */
export function LupaGraos(g: PecaProps) {
  const id = useIdSvg();
  return (
    <g {...g}>
      <circle r="64" fill="#fff" />
      <circle r="56" fill="#8a5a2c" />
      <clipPath id={`${id}-lu`}>
        <circle r="56" />
      </clipPath>
      <g clipPath={`url(#${id}-lu)`}>
        <circle cx="-24" cy="-18" r="25" fill="#f3cf8d" />
        <circle cx="26" cy="-28" r="19" fill="#e0a95b" />
        <circle cx="14" cy="20" r="27" fill="#f7dca6" />
        <circle cx="-34" cy="30" r="16" fill="#d18f41" />
        <circle cx="-8" cy="46" r="9" fill="#f3cf8d" />
        <circle cx="46" cy="4" r="10" fill="#f3cf8d" />
        <circle cx="3" cy="-46" r="9" fill="#f7dca6" />
      </g>
      <path d="M44 46L84 88" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
    </g>
  );
}
LupaGraos.quadro = '-70 -70 167 171';

/** Três setas para baixo, usadas em Recalque. */
export function SetasPeso(g: PecaProps) {
  return (
    <g {...g}>
      <g stroke="#ffe9ef" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M820 730V776M808 764L820 778L832 764M872 730V790M860 778L872 792L884 778M924 730V776M912 764L924 778L936 764" />
      </g>
    </g>
  );
}
SetasPeso.quadro = '799 721 146 80';

/** Árvore. O ponto (0, 0) fica no chão. */
export function Arvore(g: PecaProps) {
  return (
    <g {...g}>
      <rect x="-4" y="-34" width="8" height="36" fill="#6b4a33" />
      <circle cy="-52" r="26" fill="#4d8a4a" />
      <circle cx="-18" cy="-40" r="18" fill="#417a41" />
      <circle cx="18" cy="-42" r="19" fill="#5c9c55" />
      <circle cx="-8" cy="-60" r="13" fill="#6cae62" />
    </g>
  );
}
Arvore.quadro = '-42 -84 85 92';

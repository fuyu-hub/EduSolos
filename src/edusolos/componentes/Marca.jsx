import { useId } from 'react';

/** Símbolo do EduSolos (identidade visual): camadas de solo sob um pingo e um prumo. */
export default function Marca({ tamanho = 32, className, style }) {
  const id = 'mq' + useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={className}
      style={{ display: 'block', flex: 'none', width: tamanho, height: tamanho, ...style }}>
      <defs><clipPath id={id}><rect width="96" height="96" rx="24" /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width="96" height="96" fill="#1d4fc4" />
        <path d="M60 16H80L70 29Z" fill="#ffffff" />
        <path d="M61 34.5H79M65 39.5H75" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M0 50C16 45 30 53 48 50S80 44 96 49V96H0Z" fill="#ffc83d" />
        <circle cx="13" cy="58" r="2.4" fill="#e9b872" /><circle cx="29" cy="60.5" r="1.9" fill="#e9b872" />
        <circle cx="45" cy="57" r="2.1" fill="#e9b872" /><circle cx="70" cy="56.5" r="2.3" fill="#e9b872" />
        <circle cx="86" cy="58" r="1.9" fill="#e9b872" />
        <path d="M0 66C18 61 36 70 56 66S84 61 96 65V96H0Z" fill="#c9421a" />
        <circle cx="18" cy="76" r="4.6" fill="#ff9d73" /><circle cx="36" cy="79.5" r="3.6" fill="#ff9d73" />
        <circle cx="61" cy="75" r="4.2" fill="#ff9d73" /><circle cx="80" cy="79" r="3.4" fill="#ff9d73" />
        <path d="M0 84C22 81 48 88 96 82V96H0Z" fill="#14213d" />
      </g>
    </svg>
  );
}

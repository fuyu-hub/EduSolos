import { useEffect, useRef, useState } from 'react';

const BASE = '/aprender/';
const baixados = new Map();

const baixa = (id) => {
  if (!baixados.has(id)) {
    const p = fetch(BASE + id + '.svg')
      .then((r) => (r.ok ? r.text() : ''))
      // endereço que não existe devolve a página do app no lugar do desenho
      .then((t) => (t.startsWith('<svg') ? t : Promise.reject(new Error('sem desenho: ' + id))));
    p.catch(() => baixados.delete(id));
    baixados.set(id, p);
  }
  return baixados.get(id);
};

const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const frase = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * Ilustração de um tópico: public/aprender/<id>.svg, posta dentro da página para usar a fonte do app.
 * Só é baixada quando chega perto da tela.
 */
export function Ilustracao({ id, prop, desc, animada = false }) {
  const ref = useRef(null);
  const [svg, setSvg] = useState('');
  const [erro, setErro] = useState(false);
  const [parada, setParada] = useState(() => animada && semMovimento());

  useEffect(() => {
    let vale = true;
    setSvg('');
    setErro(false);
    const olho = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        olho.disconnect();
        baixa(id).then(
          (t) => vale && setSvg(t),
          () => vale && setErro(true),
        );
      },
      { rootMargin: '600px' },
    );
    olho.observe(ref.current);
    return () => {
      vale = false;
      olho.disconnect();
    };
  }, [id]);

  useEffect(() => {
    const el = ref.current?.querySelector('svg');
    if (!el || !animada) return;
    if (parada) el.pauseAnimations();
    else el.unpauseAnimations();
  }, [svg, parada, animada]);

  return (
    <>
      <div
        ref={ref}
        className="tp-ilu"
        data-espaco={id}
        role="img"
        aria-label={frase(desc)}
        style={{ aspectRatio: prop }}
        {...(erro ? { children: <p>Não foi possível carregar esta imagem.</p> } : { dangerouslySetInnerHTML: { __html: svg } })}
      />
      {animada ? (
        <button type="button" className="tp-pausa" onClick={() => setParada(!parada)}>
          {parada ? 'Tocar animação' : 'Pausar animação'}
        </button>
      ) : null}
    </>
  );
}

/** quadro: proporção do espaço na página; sem ele, a imagem aparece inteira, como na janela ampliada. */
export const Foto = ({ id, arquivo, prop, desc, quadro, pos, inteira = false }) =>
  // inteira num quadro: a foto toda, sobre ela mesma desfocada preenchendo as sobras
  inteira && quadro ? (
    <span className="tp-ilu tp-moldura" style={{ aspectRatio: quadro }}>
      <img className="tp-borrao" src={BASE + arquivo} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <img className="tp-inteira" data-espaco={id} src={BASE + arquivo} alt={frase(desc)} loading="lazy" decoding="async" />
    </span>
  ) : (
    <img
      className={'tp-ilu' + (inteira ? ' tp-inteira' : '')}
      data-espaco={id}
      src={BASE + arquivo}
      alt={frase(desc)}
      loading="lazy"
      decoding="async"
      style={{ aspectRatio: quadro ?? prop, objectPosition: pos }}
    />
  );

export const Video = ({ id, arquivo, prop, desc }) => (
  <video
    className="tp-ilu"
    data-espaco={id}
    src={BASE + arquivo}
    aria-label={frase(desc)}
    autoPlay={!semMovimento()}
    muted
    loop
    playsInline
    controls
    preload="metadata"
    style={{ aspectRatio: prop }}
  />
);

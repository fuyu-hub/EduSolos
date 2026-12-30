import { useEffect, useRef } from 'react';

/**
 * Laboratório de ensaios em 3D (Three.js r128). Os arquivos ficam em public/laboratorio-3d/ e são
 * carregados uma vez, na primeira vez que a tela abre. A ordem é a do index.html do laboratório:
 * Three.js, world.js, motor dos ensaios (engine/), registro dos ensaios e, por último, lab3d.js.
 *
 * O palco ocupa a altura do pai (dê uma altura a ele) e, ao fazer um ensaio, cobre a janela.
 * Cada ensaio (ensaios/<id>/) é baixado em segundo plano pelo registro, logo depois de a tela abrir.
 * Para pôr um ensaio novo, registre-o em public/laboratorio-3d/ensaios/registry.js; nada muda aqui.
 *
 * Props:
 *  - base: pasta dos arquivos, por padrão '/laboratorio-3d/'
 *  - cor: opcional, cor do solo da vista geral (cada ensaio traz a amostra dele)
 */
const ARQUIVOS = [
  'three.min.js',
  'world.js',
  'engine/soil.js',
  'engine/mats.js',
  'engine/models.js',
  'engine/scene-composer.js',
  'scenes/labroom.layout.js',
  'engine/labroom.js',
  'models/catalog.js',
  'models/recipientes.js',
  'models/balancas.js',
  'models/termicos.js',
  'models/mao.js',
  'models/ensaios-prep.js',
  'models/ensaios-car.js',
  'models/limites.js',
  'models/peneiramento.js',
  'models/sedimentacao.js',
  'models/compactacao.js',
  'models/cbr.js',
  'models/world/caracterizacao.js',
  'models/world/mecanica.js',
  'models/world/estacoes.js',
  'models/labroom/sala.js',
  'models/labroom/externo.js',
  'models/labroom/mobiliario.js',
  'models/labroom/casca.js',
  'models/labroom/patio.js',
  'engine/fps-controller.js',
  'engine/poses.js',
  'engine/particulas.js',
  'engine/anim-engine.js',
  'engine/interaction.js',
  'engine/synth.js',
  'engine/musica.js',
  'engine/sound.js',
  'engine/graficos.js',
  'engine/hud.js',
  'engine/coffee.js',
  'engine/assay-runner.js',
  'engine/systems.js',
  'engine/compactar.js',
  'engine/moldagem.js',
  'engine/prensa.js',
  'engine/capsulas.js',
  'engine/mistura.js',
  'engine/oven.js',
  'engine/maos.js',
  'engine/assay-shell.js',
  'ensaios/registry.js',
  'lab3d.js',
];
const ESTILOS = ['lab3d.css', 'engine/hud.css'];

let carregando = null;
function carregar(base) {
  if (carregando) return carregando;
  ESTILOS.forEach((f) => {
    if (document.querySelector(`link[data-lab3d="${f}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = base + f;
    l.dataset.lab3d = f;
    document.head.appendChild(l);
  });
  // os scripts dependem um do outro, então vão em ordem
  // todos de uma vez: o navegador baixa em paralelo e executa na ordem (async = false)
  carregando = Promise.all(
    ARQUIVOS.filter((f) => !(f === 'three.min.js' && window.THREE)).map(
      (f) =>
        new Promise((ok, erro) => {
          const s = document.createElement('script');
          s.src = base + f;
          s.async = false;
          s.onload = ok;
          s.onerror = () => erro(new Error('Não carregou ' + f));
          document.body.appendChild(s);
        }),
    ),
  ).then(() => {
    // o registro carrega os arquivos de cada ensaio pelo endereço da página; aqui eles ficam na pasta do laboratório
    window.EduSolosAssays.list().forEach((d) => {
      if (!d._base) {
        d.files = d.files.map((f) => base + f);
        d._base = true;
      }
    });
  });
  carregando.catch(() => {
    carregando = null;
  });
  return carregando;
}

export function Laboratorio3D({ cor, base = '/laboratorio-3d/' }) {
  const palco = useRef(null);
  const lab = useRef(null);
  const corAtual = useRef(cor);
  corAtual.current = cor;

  useEffect(() => {
    let vivo = true;
    carregar(base)
      .then(() => {
        if (!vivo || !palco.current) return;
        const opcoes = { fill: true };
        if (corAtual.current) opcoes.soil = { cor: corAtual.current };
        lab.current = window.EduLab3D.mount(palco.current, opcoes);
      })
      .catch(() => {
        if (palco.current) palco.current.textContent = 'Não foi possível carregar o laboratório 3D.';
      });
    return () => {
      vivo = false;
      // destroy() também fecha os ensaios abertos e tira as teclas que eles registraram
      if (lab.current) lab.current.destroy();
      lab.current = null;
    };
  }, [base]);

  useEffect(() => {
    if (lab.current && cor) lab.current.setSoil(cor);
  }, [cor]);

  return <div ref={palco} className="stage lab3d fill" aria-label="Laboratório de ensaios em 3D" />;
}

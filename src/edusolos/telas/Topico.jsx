import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ampliavel } from '../componentes/Ampliavel.jsx';
import { Foto, Ilustracao, Video } from '../componentes/Ilustracao.jsx';
import { abasDe } from '../logica/abaCurta.js';
import { ASSUNTOS, PARTES } from '../logica/aprenderAssuntos.js';
import { FOTOS } from '../logica/aprenderFotos.js';
import { referenciasUfca } from '../logica/referenciasUfca.js';
import { ROTAS } from '../rotas.js';
import { NaoEncontrada } from './Apoio.jsx';
import '../estilo/topico.css';

// o texto de cada tópico é baixado só quando alguém o abre
const CONTEUDO = import.meta.glob('../conteudo/aprender/*.js', { import: 'default' });

const GraficoAprender = lazy(() => import('../componentes/GraficoAprender.jsx').then((m) => ({ default: m.GraficoAprender })));

/** Texto com trechos em **negrito**. */
const rico = (texto) => texto.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));

const razao = (p) => {
  const [a, b] = String(p ?? '').split('/').map(Number);
  return a > 0 && b > 0 ? a / b : a > 0 ? a : 4 / 3;
};

/** Lugar de uma ilustração, animação, vídeo, gráfico ou foto. Tudo abre ampliado, menos o vídeo, que já tem tela cheia. */
function Espaco({ titulo, legendada = false, ...espaco }) {
  if (espaco.tipo === 'foto') {
    const foto = FOTOS[espaco.id];
    return foto ? <Fotografia id={espaco.id} quadro={espaco.prop} titulo={titulo} legendada={legendada} foto={foto} /> : <Reservado {...espaco} />;
  }
  if (espaco.tipo === 'video') return <Video {...espaco} />;
  return (
    <Ampliavel titulo={titulo} prop={espaco.prop} escala={espaco.tipo === 'grafico'}>
      <Desenho {...espaco} />
    </Ampliavel>
  );
}

/** Foto com autor e licença. Imagem gerada por IA (foto.ia) fica sem crédito. legendada: o título já aparece na legenda da figura. */
function Fotografia({ id, quadro, titulo, legendada, foto }) {
  const base = { id, arquivo: 'fotos/' + foto.arquivo, prop: foto.prop, desc: foto.alt };
  // o quadro segue a foto: deitada aparece inteira na proporção dela (até 3,2:1); em pé, num quadro 4:3,
  // cortada (pos) ou inteira sobre um fundo desfocado dela mesma. O Ampliar mostra a foto inteira.
  const r = razao(foto.prop),
    alta = r < 4 / 3 - 0.01,
    q = alta ? '4 / 3' : r > 3.2 ? '3.2' : foto.prop,
    // foto pequena não estica além de 1,5 vez o tamanho dela, para não borrar
    larg = Number(String(foto.prop).split('/')[0]) * 1.5;
  return (
    <div className="tp-foto" style={larg ? { maxWidth: larg + 'px', marginInline: 'auto' } : undefined}>
      <Ampliavel titulo={foto.titulo ?? titulo} prop={foto.prop} ampliada={<Foto {...base} />}>
        <Foto {...base} quadro={q ?? quadro} pos={foto.pos ?? (alta ? '50% 35%' : undefined)} inteira={foto.inteira} />
      </Ampliavel>
      {foto.ia ? null : (
        <p className="tp-cred">
          {foto.titulo && !legendada ? foto.titulo + '. ' : null}
          <a href={foto.fonte} target="_blank" rel="noreferrer">
            Foto: {foto.autor}
          </a>
          {', '}
          {foto.licencaUrl ? (
            <a href={foto.licencaUrl} target="_blank" rel="noreferrer license">
              {foto.licenca}
            </a>
          ) : (
            foto.licenca
          )}
        </p>
      )}
    </div>
  );
}

function Desenho(espaco) {
  if (espaco.tipo === 'animacao') return <Ilustracao {...espaco} animada />;
  if (espaco.tipo === 'imagem') return espaco.arquivo ? <Foto {...espaco} /> : <Ilustracao {...espaco} />;
  return (
    <Suspense fallback={<div style={{ aspectRatio: espaco.prop }} />}>
      <GraficoAprender id={espaco.id} />
    </Suspense>
  );
}

/** Foto que ainda não entrou. Em desenvolvimento mostra também o código e a descrição do que vai ali. */
function Reservado({ id, prop, desc }) {
  return (
    <div className="tp-espaco" data-espaco={id} style={{ aspectRatio: prop }}>
      <span className="tp-espaco-tx">
        <strong>Foto em preparação</strong>
        {import.meta.env.DEV ? <span>{id + (desc ? ': ' + desc : '')}</span> : null}
      </span>
    </div>
  );
}

function Abertura({ a, inicio }) {
  const imagem = (
    <div className="tp-ab-img" style={{ background: a.fundoImagem }}>
      <Espaco {...a.espaco} titulo={a.titulo} />
    </div>
  );
  return (
    <section aria-label="Você sabia?" className="tp-ab" style={{ background: a.fundo, color: a.cor }}>
      {a.imagemAntes ? imagem : null}
      <div className="tp-ab-tx">
        <span className="tp-selo" style={{ background: a.selo[0], color: a.selo[1] }}>
          Você sabia?
        </span>
        {a.numero ? (
          <p className="tp-ab-num" style={{ color: a.corNumero }}>
            {a.numero}
          </p>
        ) : null}
        {a.unidade ? <p className="tp-ab-uni">{a.unidade}</p> : null}
        {a.comparacao ? (
          <div className="tp-ab-comp">
            {a.comparacao.map((c) => (
              <div key={c.rotulo} style={{ background: c.fundo, color: c.cor }}>
                <p>{c.rotulo}</p>
                <p>{c.valor}</p>
              </div>
            ))}
          </div>
        ) : null}
        <h2>{a.titulo}</h2>
        <p className="tp-ab-p">{a.texto}</p>
        <a className="tp-ab-bt" href={'#' + inicio} style={{ background: a.botao[0], color: a.botao[1] }}>
          Ler o tópico
        </a>
        {a.fonte ? <p className="tp-ab-fonte">{a.fonte}</p> : null}
      </div>
      {a.imagemAntes ? null : imagem}
    </section>
  );
}

function Vistas({ titulo, grupo, vistas }) {
  const [atual, setAtual] = useState(0);
  const v = vistas[atual];
  return (
    <>
      <div role="group" aria-label={grupo} className="tp-ops">
        {vistas.map((x, i) => (
          <button key={x.nome} type="button" aria-pressed={i === atual} onClick={() => setAtual(i)}>
            {x.nome}
          </button>
        ))}
      </div>
      <Espaco key={v.espaco.id} {...v.espaco} titulo={`${titulo}: ${v.nome}`} />
      <p className="tp-cap" aria-live="polite">
        {v.legenda}
      </p>
    </>
  );
}

/** Vários itens de uma figura, um por vez e grande, trocados por botões como nas vistas. */
function Galeria({ titulo, itens }) {
  const [atual, setAtual] = useState(0);
  const it = itens[Math.min(atual, itens.length - 1)];
  return (
    <div className="tp-gal">
      {itens.length > 1 ? (
        <div role="group" aria-label={titulo + ': escolha o que ver'} className="tp-ops">
          {itens.map((x, i) => (
            <button key={x.espaco.id} type="button" aria-pressed={i === atual} onClick={() => setAtual(i)}>
              {x.aba ?? x.nome ?? 'Item ' + (i + 1)}
            </button>
          ))}
        </div>
      ) : null}
      <div aria-live="polite">
        <Item key={it.espaco.id} nome={it.nome} legenda={it.legenda} espaco={it.espaco} titulada={it.titulada} />
      </div>
    </div>
  );
}

function Figura({ selo = 'Figura', titulo, legenda, grupo, vistas, espaco, itens, largo, atalho }) {
  if (!titulo) {
    return (
      <figure className="tp-solta">
        <Espaco {...espaco} titulo={legenda ?? 'Figura'} />
        {legenda ? <figcaption>{legenda}</figcaption> : null}
      </figure>
    );
  }
  return (
    <figure className="tp-fig">
      <figcaption className="tp-fig-t">
        <span className="tp-selo">{selo}</span>
        <strong>{titulo}</strong>
      </figcaption>
      {vistas ? <Vistas titulo={titulo} grupo={grupo} vistas={vistas} /> : null}
      {espaco ? <Espaco {...espaco} titulo={titulo} /> : null}
      {itens && !largo ? <Galeria titulo={titulo} itens={itens} /> : null}
      {itens && largo ? (
        <div className="tp-larga">
          {itens.map((it) => (
            <Item key={it.espaco.id} {...it} />
          ))}
        </div>
      ) : null}
      {atalho ? (
        <Link className="tp-ver" to={ROTAS[atalho.rota]}>
          {atalho.texto}
        </Link>
      ) : null}
    </figure>
  );
}

function Item({ nome: previsto, legenda, espaco, titulada = false }) {
  // a foto pode mostrar algo diferente do previsto no conteúdo
  const nome = previsto && (FOTOS[espaco.id]?.titulo ?? previsto);
  return (
    <figure className="tp-item">
      <Espaco {...espaco} legendada={Boolean(previsto) || titulada} titulo={nome ?? legenda ?? 'Figura'} />
      {nome || legenda ? (
        <figcaption>
          {nome ? <strong>{nome}</strong> : null}
          {legenda ? <span>{legenda}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Bloco({ b }) {
  if (typeof b === 'string') return <p>{rico(b)}</p>;
  if (b.lista) {
    return (
      <ul>
        {b.lista.map((t) => (
          <li key={t}>{rico(t)}</li>
        ))}
      </ul>
    );
  }
  if (b.tabela) {
    return (
      <div className="tp-tab">
        <table>
          <thead>
            <tr>
              {b.tabela.cab.map((t) => (
                <th key={t} scope="col">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.tabela.linhas.map((l) => (
              <tr key={l[0]}>
                {l.map((t, i) => (
                  <td key={i}>{rico(t)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return <Figura {...b.figura} />;
}

const tituloFoto = (f) => FOTOS[f.espaco.id]?.titulo ?? f.nome;

/** Cada foto ganha o rótulo curto da aba, tirado do nome que aparece nela. */
const comAbas = (fotos) => {
  const abas = abasDe(fotos.map((f) => FOTOS[f.espaco.id]?.titulo ?? f.nome));
  return fotos.map((f, i) => ({ ...f, aba: abas[i] }));
};

/** Fotos de campo de uma seção, logo depois do texto dela. */
function NaObra({ fotos, secao }) {
  if (!fotos.length) return null;
  // título próprio: uma foto leva o nome dela; várias, o assunto da seção
  const so = fotos.length === 1,
    titulo = so ? tituloFoto(fotos[0]) : secao;
  return (
    <div className="tp-obra">
      <Figura
        selo={so ? 'Foto' : 'Fotos'}
        titulo={titulo}
        itens={comAbas(fotos).map((f) => ({ aba: f.aba, nome: so ? undefined : f.nome, titulada: so, espaco: f.espaco }))}
      />
    </div>
  );
}

function Secao({ id, titulo, children }) {
  return (
    <section id={id} aria-labelledby={'h-' + id} className="tp-sec">
      <h2 id={'h-' + id}>{titulo}</h2>
      {children}
    </section>
  );
}

function Teste({ perguntas }) {
  const [resp, setResp] = useState({});
  const feitas = Object.keys(resp);
  const certas = feitas.filter((i) => resp[i] === perguntas[i].certa).length;
  return (
    <Secao id="teste" titulo="Teste rápido">
      <p className="tp-intro">{perguntas.length} perguntas. A explicação aparece quando você responde.</p>
      <div className="tp-quiz">
        {perguntas.map((q, i) => {
          const r = resp[i];
          const respondida = r !== undefined;
          const acertou = r === q.certa;
          return (
            <fieldset key={q.pergunta}>
              <legend>
                {i + 1}. {q.pergunta}
              </legend>
              {q.opcoes.map((o, j) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={r === j}
                  className={respondida && j === q.certa ? 'certa' : respondida && r === j ? 'errada' : undefined}
                  onClick={() => setResp({ ...resp, [i]: j })}
                >
                  {o}
                </button>
              ))}
              <p role="status" className="tp-exp">
                {respondida ? (
                  <>
                    <strong className={acertou ? 'certa' : 'errada'}>{acertou ? 'Certo.' : 'Não é essa.'}</strong>{' '}
                    {q.explicacao}
                  </>
                ) : null}
              </p>
            </fieldset>
          );
        })}
      </div>
      <p className="tp-placar">
        {feitas.length
          ? `${certas} de ${perguntas.length} certas até agora.`
          : 'Responda para ver a explicação de cada pergunta.'}
      </p>
    </Secao>
  );
}

function Atalho({ rotulo, titulo, sub, topico, rota, parte }) {
  const para = topico ? ROTAS.assunto(topico) : rota === 'aprender' ? `${ROTAS.aprender}?parte=${parte}` : ROTAS[rota];
  const miolo = (
    <>
      <span className="tp-at-r">{rotulo}</span>
      <strong>{titulo}</strong>
      <span>{sub}</span>
    </>
  );
  // sem rota: ferramenta que ainda não existe
  return para ? (
    <Link className="tp-at" to={para}>
      {miolo}
    </Link>
  ) : (
    <div className="tp-at">{miolo}</div>
  );
}

/**
 * Baixa de antemão as fotos do tópico, uma de cada vez, na ordem do texto e só com o navegador livre.
 * Assim a foto já está pronta quando a rolagem chega nela ou quando se troca a aba de um seletor.
 * Com economia de dados ligada, não baixa nada antes da hora.
 */
function preCarregaFotos(t) {
  if (typeof window === 'undefined' || navigator.connection?.saveData) return () => {};
  const ids = [...new Set([...JSON.stringify(t).matchAll(/"id":"([^"]+)"/g)].map((m) => m[1]))].filter((id) => FOTOS[id]);
  const quando = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
  const solta = window.cancelIdleCallback ?? clearTimeout;
  let fila = ids.map((id) => '/aprender/fotos/' + FOTOS[id].arquivo);
  let espera = 0;
  let parou = false;
  const proxima = () => {
    espera = 0;
    const src = fila.shift();
    if (parou || !src) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = img.onerror = () => {
      if (!parou) espera = quando(proxima);
    };
    img.src = src;
  };
  // espera a página assentar antes de começar
  const inicio = setTimeout(() => {
    espera = quando(proxima);
  }, 600);
  return () => {
    parou = true;
    fila = [];
    clearTimeout(inicio);
    if (espera) solta(espera);
  };
}

function Pagina({ id, t, parte }) {
  useEffect(() => {
    const alvo = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (alvo) alvo.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);

  useEffect(() => preCarregaFotos(t), [t]);

  // cada foto de campo entra no fim da seção que ela ilustra; só as sem seção ficam num bloco à parte
  const daSecao = (f) => t.secoes.find((s) => f.secao.split(', ').includes(s.titulo));
  const soltas = t.fotos.filter((f) => !daSecao(f));
  const sumario = [
    ...t.secoes.map((s) => [s.id, s.titulo]),
    ...(soltas.length ? [['fotos', 'Fotos']] : []),
    ['teste', 'Teste rápido'],
    ['siga', 'Siga em frente'],
    ['referencias', 'Referências'],
  ];

  // seção em leitura, destacada no sumário: a última cujo título já passou do terço de cima da tela
  const [ativa, setAtiva] = useState(sumario[0][0]);
  const ids = sumario.map(([id]) => id).join(' ');
  useEffect(() => {
    let quadro = 0;
    const lista = ids.split(' ');
    const mede = () => {
      quadro = 0;
      const linha = window.innerHeight * 0.3;
      let atual = lista[0];
      for (const id of lista) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= linha) atual = id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) atual = lista[lista.length - 1];
      setAtiva(atual);
    };
    const agenda = () => {
      if (!quadro) quadro = requestAnimationFrame(mede);
    };
    mede();
    window.addEventListener('scroll', agenda, { passive: true });
    window.addEventListener('resize', agenda);
    return () => {
      window.removeEventListener('scroll', agenda);
      window.removeEventListener('resize', agenda);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [ids]);

  return (
    <main className="topico">
      <div className="tp-in">
        <nav aria-label="Caminho" className="tp-cam">
          <Link to={ROTAS.aprender}>Aprender</Link> <span aria-hidden="true">/</span>{' '}
          <Link to={`${ROTAS.aprender}?parte=${parte}`}>{PARTES[parte - 1].nome}</Link> <span aria-hidden="true">/</span>{' '}
          <span aria-current="page">Tópico {t.n}</span>
        </nav>
        <header>
          <p className="tp-n">Tópico {t.n}</p>
          <h1>{t.titulo}</h1>
          <p className="tp-sub">{t.sub}</p>
        </header>

        <Abertura a={t.abertura} inicio={t.secoes[0].id} />

        <div className="tp-corpo">
          <aside aria-label="Sumário do tópico" className="tp-sum">
            <h2>Nesta página</h2>
            <nav>
              {sumario.map(([id, nome]) => (
                <a key={id} href={'#' + id} aria-current={ativa === id ? 'location' : undefined}>
                  {nome}
                </a>
              ))}
            </nav>
          </aside>

          <article>
            {t.secoes.map((s) => (
              <Secao key={s.id} id={s.id} titulo={s.titulo}>
                {s.blocos.map((b, i) => (
                  <Bloco key={i} b={b} />
                ))}
                <NaObra fotos={t.fotos.filter((f) => daSecao(f) === s)} secao={s.titulo} />
              </Secao>
            ))}

            {soltas.length ? (
              <Secao id="fotos" titulo="Fotos">
                <p className="tp-intro">Fotos de campo e de obra.</p>
                <Figura
                  selo={soltas.length === 1 ? 'Foto' : 'Fotos'}
                  titulo={soltas.length === 1 ? tituloFoto(soltas[0]) : 'Outras fotos de ' + t.titulo.replace(/^./, (c) => c.toLowerCase())}
                  itens={comAbas(soltas).map((f) => ({ aba: f.aba, nome: f.nome, legenda: 'Seção: ' + f.secao, espaco: f.espaco }))}
                />
              </Secao>
            ) : null}

            <Teste perguntas={t.teste} />

            <Secao id="siga" titulo="Siga em frente">
              <div className="tp-grade">
                {t.siga.map((a) => (
                  <Atalho key={a.rotulo + a.titulo} parte={parte} {...a} />
                ))}
              </div>
            </Secao>

            <Secao id="referencias" titulo="Referências">
              <ul className="tp-ref">
                {t.referencias.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <h3 className="tp-ref-t">Trabalhos da Profa. Ana Patrícia Nunes Bandeira (UFCA)</h3>
              <ul className="tp-ref">
                {referenciasUfca(id).map((r) => (
                  <li key={r.texto}>
                    {r.link ? (
                      <a href={r.link} target="_blank" rel="noreferrer">
                        {r.texto}
                      </a>
                    ) : (
                      r.texto
                    )}
                  </li>
                ))}
              </ul>
            </Secao>
          </article>
        </div>
      </div>
    </main>
  );
}

/** Tela de um tópico do Aprender. O texto vem de conteudo/aprender/<id>.js. */
export function Topico() {
  const { id } = useParams();
  const assunto = ASSUNTOS.find((a) => a.id === id);
  const [estado, setEstado] = useState({ dados: null, erro: false });

  useEffect(() => {
    if (!assunto) return undefined;
    let vale = true;
    CONTEUDO[`../conteudo/aprender/${assunto.id}.js`]()
      .then((dados) => vale && setEstado({ dados, erro: false }))
      .catch(() => vale && setEstado({ dados: null, erro: true }));
    return () => {
      vale = false;
    };
  }, [assunto]);

  if (!assunto) return <NaoEncontrada />;
  if (estado.erro) {
    return (
      <main className="topico">
        <p role="alert" className="tp-in tp-erro">
          Não foi possível abrir este tópico. Confira a conexão e recarregue a página.
        </p>
      </main>
    );
  }
  return estado.dados ? <Pagina id={assunto.id} t={estado.dados} parte={assunto.parte} /> : null;
}

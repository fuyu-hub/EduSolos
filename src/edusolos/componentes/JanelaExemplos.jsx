import { useEffect, useState } from 'react';
import '../estilo/sobreposicoes.css';

/** Cores de solo para o exemplo. Cada uma tem nome: a escolha nunca depende só da cor. */
const CORES = [
  ['#b9623c', 'Vermelho'],
  ['#d38b4a', 'Laranja'],
  ['#dcb06b', 'Areia'],
  ['#8a6a3e', 'Marrom'],
  ['#4a3f35', 'Escuro'],
  ['#7a736c', 'Cinza'],
  ['#6e7f5b', 'Oliva'],
  ['#1d4fc4', 'Azul'],
];

const Disco = ({ cor, t = 62 }) => (
  <svg width={t} height={t} viewBox="0 0 84 84" aria-hidden="true" style={{ flex: 'none' }}>
    <circle cx="42" cy="42" r="40" fill="#14213d" />
    <circle cx="42" cy="42" r="36" fill="#f4f2ec" />
    <circle cx="42" cy="42" r="30" fill={cor} />
  </svg>
);

const Icone = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/**
 * Janela de exemplos compartilhada pelas ferramentas.
 * tela: { exemplos, salvos, fechaEx, guardaEx(info) } onde salvo = { nome, txt, cor, ir(), edita(info), apaga() }.
 * Duas colunas; os guardados podem ser abertos, editados (nome, descrição e cor) e excluídos.
 */
export function JanelaExemplos({ tela }) {
  const [form, setForm] = useState(null); // { i (null = novo), nome, txt, cor }
  const [confirma, setConfirma] = useState(null);
  const salvos = tela.salvos || [];

  useEffect(() => {
    document.documentElement.classList.add('modal-aberto');
    const f = (e) => {
      if (e.key !== 'Escape') return;
      if (form) setForm(null);
      else tela.fechaEx();
    };
    document.addEventListener('keydown', f);
    return () => {
      document.documentElement.classList.remove('modal-aberto');
      document.removeEventListener('keydown', f);
    };
  }, [form, tela]);

  const guarda = () => {
    if (!form || !form.nome.trim()) return;
    const info = { nome: form.nome.trim(), txt: form.txt.trim() || 'Guardado por você.', cor: form.cor };
    if (form.i === null) tela.guardaEx(info);
    else salvos[form.i].edita(info);
    setForm(null);
  };

  return (
    <div className="jx-fundo" onMouseDown={(e) => e.target === e.currentTarget && tela.fechaEx()}>
      <div role="dialog" aria-modal="true" aria-labelledby="jx-titulo" className="jx en">
        <div className="jx-topo">
          <div>
            <h2 id="jx-titulo">Comece por um exemplo</h2>
            <p>São dados de ensaio para estudar. O exemplo escolhido substitui os dados que estão na tela.</p>
          </div>
          <button type="button" className="jx-x" aria-label="Fechar" onClick={tela.fechaEx}>
            <Icone d="M6 6l12 12M18 6L6 18" />
          </button>
        </div>

        <div className="jx-grade">
          {(tela.exemplos || []).map((x, i) => (
            <button key={i} type="button" className="jx-cartao" onClick={x.ir}>
              <Disco cor={x.cor} />
              <span className="jx-txt">
                <strong>{x.nome}</strong>
                <span>{x.txt}</span>
              </span>
            </button>
          ))}
        </div>

        {salvos.length ? (
          <>
            <h3 className="jx-sub">Guardados por você</h3>
            <div className="jx-grade">
              {salvos.map((x, i) =>
                confirma === i ? (
                  <div key={i} className="jx-cartao jx-conf" role="alert">
                    <span className="jx-txt">
                      <strong>Excluir “{x.nome}”?</strong>
                      <span>Não dá para desfazer.</span>
                    </span>
                    <span className="jx-acoes">
                      <button
                        type="button"
                        className="jx-perigo"
                        onClick={() => {
                          setConfirma(null);
                          x.apaga();
                        }}
                      >
                        Excluir
                      </button>
                      <button type="button" onClick={() => setConfirma(null)}>
                        Manter
                      </button>
                    </span>
                  </div>
                ) : (
                  <div key={i} className="jx-cartao jx-salvo">
                    <button type="button" className="jx-abre" onClick={x.ir}>
                      <Disco cor={x.cor || '#1d4fc4'} />
                      <span className="jx-txt">
                        <strong>{x.nome}</strong>
                        <span>{x.txt}</span>
                      </span>
                    </button>
                    <span className="jx-acoes">
                      <button
                        type="button"
                        className="jx-ic"
                        aria-label={'Editar ' + x.nome}
                        title="Editar"
                        onClick={() => setForm({ i, nome: x.nome, txt: x.txt === 'Guardado por você.' ? '' : x.txt || '', cor: x.cor || '#1d4fc4' })}
                      >
                        <Icone d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
                      </button>
                      <button type="button" className="jx-ic" aria-label={'Excluir ' + x.nome} title="Excluir" onClick={() => setConfirma(i)}>
                        <Icone d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
                      </button>
                    </span>
                  </div>
                ),
              )}
            </div>
          </>
        ) : null}

        {form ? (
          <form
            className="jx-form"
            onSubmit={(e) => {
              e.preventDefault();
              guarda();
            }}
          >
            <h3>{form.i === null ? 'Guardar os dados da tela como exemplo' : 'Editar exemplo'}</h3>
            <div className="jx-campos">
              <label>
                Nome
                <input value={form.nome} autoFocus placeholder="Como Furo 3 a 2 m" onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </label>
              <label>
                Descrição
                <input value={form.txt} placeholder="Ex.: argila mole, coletada junto ao rio" onChange={(e) => setForm({ ...form, txt: e.target.value })} />
              </label>
            </div>
            <fieldset className="jx-cores">
              <legend>Cor do solo</legend>
              <div role="radiogroup" aria-label="Cor do solo">
                {CORES.map(([c, nome]) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={form.cor === c}
                    aria-label={nome}
                    title={nome}
                    className={'jx-cor' + (form.cor === c ? ' on' : '')}
                    style={{ background: c }}
                    onClick={() => setForm({ ...form, cor: c })}
                  >
                    {form.cor === c ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    ) : null}
                  </button>
                ))}
              </div>
              <span className="jx-nomecor">{(CORES.find(([c]) => c === form.cor) || ['', 'Personalizada'])[1]}</span>
            </fieldset>
            {form.i !== null ? <p className="jx-nota">Os dados do exemplo não mudam: só nome, descrição e cor.</p> : null}
            <div className="jx-fim">
              <button type="submit" className="jx-pri" disabled={!form.nome.trim()}>
                {form.i === null ? 'Guardar' : 'Salvar alterações'}
              </button>
              <button type="button" onClick={() => setForm(null)}>
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className="jx-novo" onClick={() => setForm({ i: null, nome: '', txt: '', cor: '#b9623c' })}>
            <Icone d="M12 5v14M5 12h14" />
            Guardar os dados da tela como exemplo
          </button>
        )}
      </div>
    </div>
  );
}

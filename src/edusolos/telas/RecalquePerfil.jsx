// Recalque: o perfil do terreno em três períodos (passado, presente e futuro) e a janela que edita cada camada.
import { useEffect } from 'react';
import { Dica } from '../componentes/Dica.jsx';
import { PerfilSolo } from '../componentes/PerfilSolo.jsx';

const botao = {
  minHeight: '44px',
  padding: '0 18px',
  border: '0',
  borderRadius: '22px',
  fontSize: '16px',
  fontWeight: '600',
  whiteSpace: 'nowrap',
};
const claro = { ...botao, background: 'var(--sf2)', color: 'var(--tx)' };

/** Campo numérico com rótulo, unidade e linha de ajuda (a mesma das outras ferramentas). */
export function Campo({ c }) {
  return (
    <div style={{ minWidth: '0' }}>
      <label
        htmlFor={c.id}
        style={{
          display: 'block',
          fontSize: '16px',
          fontWeight: '600',
          lineHeight: '1.25',
          marginBottom: '5px',
        }}
      >
        {c.n}
        <Dica nome={c.n} />
      </label>
      <span style={{ position: 'relative', display: 'block' }}>
        <input
          id={c.id}
          inputMode={c.im}
          autoComplete="off"
          value={c.v}
          placeholder={c.ph}
          aria-describedby={c.hid}
          aria-invalid={c.ruim}
          onChange={c.set}
          style={{
            boxSizing: 'border-box',
            width: '100%',
            minHeight: '48px',
            border: `2px solid ${c.bd}`,
            borderRadius: '12px',
            background: 'var(--sf)',
            color: 'var(--tx)',
            fontSize: '19px',
            fontWeight: '600',
            fontVariantNumeric: 'tabular-nums',
            padding: `0 ${c.pr} 0 14px`,
          }}
        />
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '14px',
            top: '13px',
            fontSize: '16px',
            color: 'var(--tx2)',
          }}
        >
          {c.u}
        </span>
      </span>
      <span
        id={c.hid}
        style={{
          display: 'block',
          marginTop: '4px',
          fontSize: '14px',
          lineHeight: '1.3',
          color: c.hc,
        }}
      >
        {c.h}
      </span>
    </div>
  );
}

export function CartaoPerfil({ tela }) {
  return (
    <section
      className="gc"
      style={{
        minWidth: '0',
        boxSizing: 'border-box',
        borderRadius: '22px',
        background: 'var(--yp)',
        color: 'var(--yptx)',
        padding: 'clamp(16px, 2vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        flex: '1.15 1 520px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px 12px',
        }}
      >
        <h2
          style={{
            margin: '0',
            fontSize: '24px',
            lineHeight: '1.15',
            fontWeight: '700',
            color: 'var(--ypt)',
          }}
        >
          Perfil do terreno
        </h2>
        {tela.temPerfil ? (
          <button type="button" className="cl" onClick={tela.salvaP} style={claro}>
            Baixar perfil
          </button>
        ) : null}
      </div>
      <div
        role="group"
        aria-label="Período do perfil"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '8px',
        }}
      >
        {(tela.periodos || []).map((p, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={p.on}
            onClick={p.ir}
            style={{
              minWidth: '0',
              minHeight: '60px',
              padding: '6px 10px',
              border: `2px solid ${p.bd}`,
              borderRadius: '16px',
              background: p.bg,
              color: p.fg,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              lineHeight: '1.2',
            }}
          >
            <span style={{ fontSize: '17px', fontWeight: '700' }}>{p.n}</span>
            <span
              style={{
                fontSize: '14px',
                fontWeight: '500',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {p.v}
            </span>
          </button>
        ))}
      </div>
      <div
        className="pfs"
        style={{
          margin: '0',
          borderRadius: '14px',
          overflow: 'hidden',
          background: '#ffffff',
          boxShadow: '0 0 0 2px #14213d',
          flex: '1 1 auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <PerfilSolo gera={tela.geraP} escolhe={tela.escolhe} />
      </div>
      {tela.meio ? (
        <p
          style={{
            margin: '0',
            fontSize: '16px',
            lineHeight: '1.35',
            color: 'var(--yptx)',
          }}
        >
          {tela.meio}
        </p>
      ) : null}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '12px 16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '22px',
          }}
        >
          <button type="button" onClick={tela.nova} style={{ ...botao, background: 'var(--pri)', color: '#ffffff' }}>
            {tela.txtNova}
          </button>
          {tela.podeIgualar ? (
            <button type="button" className="cl" onClick={tela.iguala} style={claro}>
              {tela.txtIgualar}
            </button>
          ) : null}
        </div>
        <div style={{ flex: '0 1 260px', minWidth: '200px' }}>
          <Campo c={tela.cNA} />
        </div>
      </div>
      {tela.temAv ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(tela.av || []).map((t, i) => (
            <p
              key={i}
              role="status"
              style={{
                margin: '0',
                padding: '11px 14px',
                borderRadius: '12px',
                background: 'var(--wn)',
                color: 'var(--wntx)',
                fontSize: '16px',
                lineHeight: '1.35',
              }}
            >
              {t}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function JanelaCamada({ tela }) {
  const F = tela.F || {};
  const cancela = F.cancela;
  useEffect(() => {
    document.documentElement.classList.add('modal-aberto');
    const esc = (e) => {
      if (e.key === 'Escape' && cancela) cancela();
    };
    document.addEventListener('keydown', esc);
    return () => {
      document.documentElement.classList.remove('modal-aberto');
      document.removeEventListener('keydown', esc);
    };
  }, [cancela]);
  return (
    <div
      onClick={F.cancela}
      style={{
        position: 'fixed',
        inset: '0',
        zIndex: '30',
        animation: 'ef-surge .2s',
        background: '#14213db8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tituloF"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && F.cancela()}
        style={{
          boxSizing: 'border-box',
          width: '100%',
          maxWidth: '760px',
          maxHeight: 'calc(var(--vh100, 100vh) - 28px)',
          overflowY: 'auto',
          borderRadius: '26px',
          background: 'var(--sf)',
          color: 'var(--tx)',
          padding: '8px',
        }}
      >
        <div
          className="en"
          style={{
            borderRadius: '20px',
            background: 'var(--sf2)',
            padding: 'clamp(14px, 2vw, 20px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div>
            <h3 id="tituloF" style={{ margin: '0', fontSize: '19px', fontWeight: '700' }}>
              {F.t}
            </h3>
            {F.sub ? (
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: '16px',
                  lineHeight: '1.35',
                  color: 'var(--tx2)',
                }}
              >
                {F.sub}
              </p>
            ) : null}
          </div>
          {F.base ? (
            <div role="group" aria-label="Base da argila" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(F.bases || []).map((b, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={b.on}
                  onClick={b.ir}
                  autoFocus={b.on === 'true'}
                  style={{
                    minHeight: '64px',
                    padding: '10px 16px',
                    border: `2px solid ${b.bd}`,
                    borderRadius: '16px',
                    background: b.bg,
                    color: 'var(--tx)',
                    textAlign: 'left',
                    lineHeight: '1.3',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      fontSize: '17px',
                      fontWeight: '700',
                    }}
                  >
                    {b.n}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '15px',
                      color: 'var(--tx2)',
                    }}
                  >
                    {b.d}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="f-nome"
                  style={{
                    display: 'block',
                    fontSize: '16px',
                    fontWeight: '600',
                    marginBottom: '5px',
                  }}
                >
                  Nome da camada
                </label>
                <input
                  id="f-nome"
                  autoComplete="off"
                  value={F.nome}
                  placeholder={F.argila ? 'Ex.: Argila mole' : 'Ex.: Aterro'}
                  onChange={F.setNome}
                  style={{
                    boxSizing: 'border-box',
                    width: '100%',
                    minHeight: '48px',
                    padding: '0 14px',
                    border: '2px solid var(--bd)',
                    borderRadius: '12px',
                    background: 'var(--sf)',
                    color: 'var(--tx)',
                    fontSize: '18px',
                    fontWeight: '600',
                  }}
                />
              </div>
              {F.acima ? (
                <div role="group" aria-labelledby="f-tipo">
                  <span
                    id="f-tipo"
                    style={{
                      display: 'block',
                      fontSize: '16px',
                      fontWeight: '600',
                      marginBottom: '6px',
                    }}
                  >
                    Tipo de solo, para o desenho
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {(F.tipos || []).map((t, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={t.on}
                        onClick={t.ir}
                        style={{
                          minHeight: '44px',
                          padding: '0 14px 0 8px',
                          border: `2px solid ${t.bd}`,
                          borderRadius: '22px',
                          background: 'var(--sf)',
                          color: 'var(--tx)',
                          fontSize: '16px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '13px',
                            boxShadow: 'inset 0 0 0 2px #14213d',
                            background: t.bg,
                          }}
                        />
                        {t.n}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(max(190px, 42%), 1fr))',
                  gap: '14px 16px',
                }}
              >
                {(F.campos || []).map((c, i) => (
                  <Campo key={i} c={c} />
                ))}
              </div>
            </>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {F.base ? null : (
              <button
                type="button"
                onClick={F.salva}
                disabled={!F.pode}
                style={{
                  ...botao,
                  background: 'var(--pri)',
                  color: '#ffffff',
                  opacity: F.op,
                }}
              >
                {F.txtSalva}
              </button>
            )}
            <button type="button" className="cl" onClick={F.cancela} style={claro}>
              {F.base ? 'Fechar' : 'Cancelar'}
            </button>
            {F.ed ? (
              <button
                type="button"
                onClick={F.remove}
                style={{
                  ...botao,
                  marginLeft: 'auto',
                  background: 'transparent',
                  color: 'var(--wntx)',
                  boxShadow: 'inset 0 0 0 2px var(--wntx)',
                }}
              >
                Remover camada
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

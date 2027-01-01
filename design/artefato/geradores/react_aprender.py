import re, json, sys
src = open('/home/user/edu/project/Aprender.dc.html').read()
R = '/home/user/pack/out/EduSolos_redesign/react/src/edusolos/'
svgs = [m for m in re.finditer(r'<svg viewBox="0 0 1440 900".*?</svg>', src, re.S)]
assert len(svgs) == 4
fundo, cenas = svgs[0].group(0), [m.group(0) for m in svgs[1:]]
# topicos
ROTA = {2: "ROTAS.aprenderIndices", 3: "ROTAS.aprenderIndices + '?parte=consist'"}
IDS = {1:'origem',2:'indices',3:'consistencia',4:'classificacao',5:'compactacao',6:'tensoes',7:'hidraulica',8:'recalques',9:'cisalhamento',10:'investigacao',11:'empuxo',12:'muros',13:'taludes'}
tops = []
for parte, sec in enumerate(re.findall(r'<sc-if value="\{\{ p\d \}\}".*?</sc-if>', src, re.S), 1):
    for a in re.finditer(r'<a href="[^"]*" class="tag" style="[^"]*left: ([\d.]+)%; top: ([\d.]+)%;[^"]*animation-delay: ([\d.]+)s">.*?font-weight: 700">(\d+)</span>.*?<strong[^>]*>(.*?)</strong><span[^>]*>(.*?)</span>', sec, re.S):
        x, y, d, n, t, sub = a.groups(); n = int(n)
        tops.append(dict(n=n, parte=parte, x=float(x), y=float(y), atraso=float(d), titulo=t, sub=sub, id=IDS[n]))
    tit = re.search(r'<div class="tit".*?</div>', sec, re.S).group(0)
assert len(tops) == 13, len(tops)
heads = []
for sec in re.findall(r'<sc-if value="\{\{ p\d \}\}".*?</sc-if>', src, re.S):
    k = re.search(r'uppercase; color: #1d4fc4">(.*?)</p><h1[^>]*>(.*?)</h1><p[^>]*>(.*?)</p>', sec, re.S).groups()
    heads.append(k)
js = ["/**",
 " * Cenas do início do Aprender, em três partes.",
 " * As ilustrações são SVG estáticos, gerados no protótipo (artefato de design).",
 " * Para mudar um desenho, edite o SVG aqui ou troque por um componente próprio.",
 " * Ids de gradiente (ceu, ver, are...) estão no FUNDO e valem para as três cenas.",
 " */",
 "export const FUNDO = " + json.dumps(fundo, ensure_ascii=False) + ";",
 "export const CENAS = [" + ",\n".join(json.dumps(c, ensure_ascii=False) for c in cenas) + "];",
 "export const PARTES = " + json.dumps([dict(nome=n, rotulo=r, titulo=h, texto=t) for (r,h,t), n in zip(heads, ['Formação e caracterização','Comportamento do solo','Obras de terra'])], ensure_ascii=False, indent=1) + ";",
 "/** Os 13 assuntos. x e y em % da cena (1440 × 900). */",
 "export const ASSUNTOS = " + json.dumps(tops, ensure_ascii=False, indent=1) + ";"]
open(R+'logica/aprenderCenas.js','w').write("\n".join(js)+"\n")

# header from old Aprender.jsx
old = open('/home/user/pack/base/EduSolos_redesign/react/src/edusolos/telas/Aprender.jsx').read()
i = old.index("<div style={{ position: 'absolute', left: '0', right: '0', top: '0' }}>")
j = old.index('</header>', i); j = old.index('</div>', j) + 6
header = old[i:j]

jsx = r'''import { Component } from 'react';
import { Link } from 'react-router-dom';

import { ROTAS } from '../rotas.js';
import { ASSUNTOS, CENAS, FUNDO, PARTES } from '../logica/aprenderCenas.js';
import '../estilo/aprender.css';

const ROTA_ASSUNTO = {
  indices: ROTAS.aprenderIndices,
  consistencia: ROTAS.aprenderIndices + '?parte=consist',
};
const rotaDe = (id) => ROTA_ASSUNTO[id] ?? ROTAS.assunto(id);

/**
 * Início do Aprender: 13 assuntos em três partes, com setas e abas embaixo.
 * Prop opcional: parte (1, 2 ou 3), vinda do endereço /aprender?parte=2.
 */
export class Aprender extends Component {
  state = { pag: null, dir: 'vemD' };

  renderVals() {
    const ini = Math.min(3, Math.max(1, Number(this.props.parte) || 1));
    const pag = this.state.pag ?? ini;
    const ir = (n, dir) =>
      this.setState({ pag: Math.min(3, Math.max(1, n)), dir: dir ?? (n > pag ? 'vemD' : 'vemE') });
    return {
      pag,
      cena: this.state.pag === null ? '' : this.state.dir,
      ant: () => ir(pag - 1, 'vemE'),
      prox: () => ir(pag + 1, 'vemD'),
      ir,
    };
  }

  render() {
    const { pag, cena, ant, prox, ir } = this.renderVals();
    const parte = PARTES[pag - 1];
    const seta = {
      position: 'absolute', top: '50%', translate: '0 -50%', width: '64px', height: '64px', border: '0',
      borderRadius: '32px', background: '#ffffff', color: '#14213d', display: 'flex', alignItems: 'center',
      justifyContent: 'center', boxShadow: '0 4px 0 #00000030',
    };
    return (
      <div className="edusolos edusolos-aprender">
        <div style={{ overflowX: 'auto' }}>
          <div style={{ position: 'relative', minWidth: '1180px', height: '900px', overflow: 'hidden', color: '#1c2733', fontSize: '17px' }}>
            <div aria-hidden="true" style={{ position: 'absolute', inset: '0' }} dangerouslySetInnerHTML={{ __html: FUNDO }} />
            <main id="inicio">
              <div key={pag} className={cena} style={{ position: 'absolute', inset: '0' }}>
                <div aria-hidden="true" style={{ position: 'absolute', inset: '0' }} dangerouslySetInnerHTML={{ __html: CENAS[pag - 1] }} />
                <div className="tit" style={{ position: 'absolute', left: 'max(32px, calc(50% - 628px))', top: '98px', width: '640px' }}>
                  <p style={{ margin: '0 0 8px', fontSize: '15px', fontWeight: '700', letterSpacing: '.04em', textTransform: 'uppercase', color: '#1d4fc4' }}>
                    {parte.rotulo}
                  </p>
                  <h1 style={{ margin: '0', fontSize: '50px', lineHeight: '1.06', fontWeight: '800', color: '#14213d' }}>
                    {parte.titulo.split('<br>').map((t, i) => (i ? [<br key={i} />, t] : t))}
                  </h1>
                  <p style={{ margin: '12px 0 0', fontSize: '19px', lineHeight: '1.4', fontWeight: '500' }}>{parte.texto}</p>
                </div>
                <div id="assunto">
                  {ASSUNTOS.filter((a) => a.parte === pag).map((a) => (
                    <Link
                      key={a.n}
                      to={rotaDe(a.id)}
                      className="tag"
                      style={{
                        position: 'absolute', left: a.x + '%', top: a.y + '%', transform: 'translate(-50%, -50%)',
                        minHeight: '44px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '7px 16px 8px 8px', borderRadius: '12px', background: '#ffffff', color: '#1c2733',
                        textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 3px 0 #00000030', animationDelay: a.atraso + 's',
                      }}
                    >
                      <span aria-hidden="true" style={{ flex: 'none', width: '32px', height: '32px', borderRadius: '16px', background: '#14213d', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: '700' }}>
                        {a.n}
                      </span>
                      <span style={{ display: 'flex', flexDirection: 'column' }}>
                        <strong style={{ fontSize: '17px', lineHeight: '1.2' }}>{a.titulo}</strong>
                        <span style={{ fontSize: '14px', lineHeight: '1.25', color: '#4b5966' }}>{a.sub}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <button type="button" className="seta-nav" onClick={ant} disabled={pag === 1}
                aria-label={pag > 1 ? 'Voltar para ' + PARTES[pag - 2].nome : 'Primeira parte'} style={{ ...seta, left: '20px' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className="seta-nav" onClick={prox} disabled={pag === 3}
                aria-label={pag < 3 ? 'Seguir para ' + PARTES[pag].nome : 'Última parte'} style={{ ...seta, right: '20px' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <nav aria-label="Partes do Aprender" style={{ position: 'absolute', left: '50%', bottom: '18px', translate: '-50% 0', display: 'flex', gap: '4px', padding: '5px', borderRadius: '28px', background: '#ffffff', boxShadow: '0 3px 0 #00000030', whiteSpace: 'nowrap' }}>
                {PARTES.map((p, i) => (
                  <button key={p.nome} type="button" className="pg" onClick={() => ir(i + 1)} aria-current={i + 1 === pag ? 'true' : 'false'}
                    style={{ minHeight: '44px', padding: '0 16px 0 6px', border: '0', borderRadius: '22px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600' }}>
                    <span className="pgn" style={{ width: '32px', height: '32px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>{i + 1}</span>
                    {p.nome}
                  </button>
                ))}
              </nav>
            </main>
            ''' + header + r'''
          </div>
        </div>
      </div>
    );
  }
}
'''
open(R+'telas/Aprender.jsx','w').write(jsx)

# CSS
css = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
def blocks(t):
    out=[];i=0
    while i<len(t):
        if t[i].isspace(): i+=1; continue
        j=t.index('{',i); sel=t[i:j].strip(); d=1;k=j+1
        while d: d+= {'{':1,'}':-1}.get(t[k],0); k+=1
        out.append((sel,t[j+1:k-1])); i=k
    return out
kf=set(re.findall(r'@keyframes (\w+)',css))
def ren(body):
    return re.sub(r'\b('+'|'.join(sorted(kf,key=len,reverse=True))+r')\b(?=[\s,;]|$)', lambda m:'apr-'+m.group(1), body)
P='.edusolos-aprender'
def scope(sel):
    out=[]
    for s_ in sel.split(','):
        s_=s_.strip()
        if s_=='body': out.append(P)
        else: out.append(P+' '+s_)
    return ',\n'.join(out)
res=[]
for sel,body in blocks(css):
    if sel.startswith('@keyframes'):
        res.append('@keyframes apr-'+sel.split()[1]+' {'+body+'}')
    elif sel.startswith('@media'):
        inner=''.join(scope(s2)+' {'+ren(b2)+'}\n' for s2,b2 in blocks(body))
        res.append(sel+' {\n'+inner+'}')
    else:
        res.append(scope(sel)+' {'+ren(body)+'}')
open(R+'estilo/aprender.css','w').write('/* Início do Aprender. Gerado do protótipo: as animações ficam todas com prefixo apr-. */\n'+'\n'.join(res)+'\n')
print('ok', len(tops))

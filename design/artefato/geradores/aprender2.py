import re,sys
src=sys.argv[1]; out=sys.argv[2]
t=open(src).read()
svg=re.search(r'<svg viewBox="0 0 1440 900".*?</svg>',t,flags=re.S).group(0)
defs=svg[svg.index('<defs>'):svg.index('</defs>')+7]
L=svg[svg.index('</defs>')+7:-6].split('\n')
header=re.search(r'<div style="position: absolute; left: 0; right: 0; top: 0"><header.*?</header></div>',t,flags=re.S).group(0)
helm_css=re.search(r'<style>(.*?)</style>',t,flags=re.S).group(1)
line1=L[1].replace('<rect width="1440" height="470" fill="url(#ceu)"/>','')
tripod=L[12]; lupa=L[15]
nuvem=L[2]
p2=[line1]+L[2:12]+[L[13],L[14],L[16]]
# page 2 extra: piezometer
p2.append('<g class="surge" style="animation-delay: 1.3s"><rect x="186" y="372" width="28" height="330" rx="6" fill="#ffffff" opacity=".35"/><rect x="190" y="372" width="20" height="330" rx="4" fill="none" stroke="#ffffff" stroke-width="4"/><rect class="enche" x="192" y="500" width="16" height="200" fill="#3a93c9"/><path d="M178 500h44" stroke="#ffffff" stroke-width="3" stroke-dasharray="6 5"/><path d="M186 702l14 18 14-18z" fill="#dfe6eb"/></g>')

def grains(seed,n,x0,x1,y0,y1,r0,r1):
    import random; R=random.Random(seed); d=''
    for _ in range(n):
        x=R.uniform(x0,x1); y=R.uniform(y0,y1); rx=R.uniform(r0,r1); ry=rx*.75
        d+='M%.0f %.0fa%.1f %.1f 0 1 0 %.1f 0a%.1f %.1f 0 1 0 -%.1f 0'%(x,y,rx,ry,2*rx,rx,ry,2*rx)
    return d

tree='<g class="pop2" style="animation-delay: {d}s"><g transform="translate({x} {y}) scale({s})"><rect x="-4" y="-34" width="8" height="36" fill="#6b4a33"/><circle cy="-52" r="26" fill="#4d8a4a"/><circle cx="-18" cy="-40" r="18" fill="#417a41"/><circle cx="18" cy="-42" r="19" fill="#5c9c55"/><circle cx="-8" cy="-60" r="13" fill="#6cae62"/></g></g>'
sol='<circle class="sol" cx="{x}" cy="{y}" r="46" fill="#ffd75e"/>'
rotulo='<text x="1296" y="{y}" text-anchor="end" font-size="15" font-weight="600" fill="#ffffff" opacity=".9">{t}</text>'

# ---------- page 1: origem ----------
p1=[
sol.format(x=760,y=140),
'<g class="nuv" fill="#ffffff" opacity=".95"><path d="M1090 150h150a24 24 0 0 0-10-46 40 40 0 0 0-74-8 30 30 0 0 0-52 14 20 20 0 0 0-14 40z" fill="#dfe8ef"/></g>',
'<g class="chuva" stroke="#5aa9dc" stroke-width="4" stroke-linecap="round"><path d="M1110 170l-8 22M1140 176l-8 22M1170 168l-8 22M1200 178l-8 22M1230 170l-8 22M1125 214l-8 22M1185 210l-8 22M1215 222l-8 22"/></g>',
# mountain
'<g class="sobe" style="animation-delay: 0.05s"><path d="M880 456L990 336L1040 352L1120 226L1180 262L1256 176L1330 244L1400 204L1440 226V470H880Z" fill="#8a8c99"/><path d="M1120 226L1150 300L1180 262ZM1256 176L1270 270L1330 244ZM990 336L1010 390L1040 352Z" fill="#a4a6b2"/><path d="M1130 300l26 40-14 30M1262 260l-20 50 24 36M1340 300l18 46M1030 390l20 26" stroke="#5c5e6b" stroke-width="5" fill="none" stroke-linecap="round"/></g>',
'<g class="rola"><path d="M930 432l18-14 20 6 4 18-20 8z" fill="#9a9ca8"/><path d="M968 444l12-9 14 4 2 12-14 5z" fill="#7f8190"/></g>',
# ground layers
'<g class="sobe" style="animation-delay: 0.15s"><path d="M0 440Q300 430 600 442T940 446L1440 452V900H0Z" fill="#69a053"/></g>',
'<g class="sobe" style="animation-delay: 0.25s"><path d="M0 452Q300 444 600 454T1440 460V900H0Z" fill="url(#ver)"/></g>',
'<g class="sobe" style="animation-delay: 0.35s"><path d="M0 570Q360 582 720 572T1440 566V900H0Z" fill="#d99b47"/><path d="M40 600l60 50M180 590l60 50M320 600l60 50M460 596l60 50M600 590l60 50M740 594l60 50M880 588l60 50M1020 592l60 50M1160 588l60 50M1300 590l60 50" stroke="#b97a2f" stroke-width="6" opacity=".55"/></g>',
'<g class="sobe" style="animation-delay: 0.45s"><path d="M0 688Q360 700 720 690T1440 680V900H0Z" fill="#8f8a96"/><path d="M60 700v80M60 740h120M180 696v90M300 700v84M300 744h140M440 698v88M560 694v90M560 738h130M690 692v92M820 690v94M820 736h140M960 688v96M1080 686v98M1080 734h140M1220 684v100M1350 684v100" stroke="#6f6a78" stroke-width="5"/></g>',
'<g class="sobe" style="animation-delay: 0.55s"><path d="M0 790Q400 800 720 794T1440 786V900H0Z" fill="#4a4856"/><path d="M80 900l50-80M360 900l-30-60 40-26M640 900l40-70M930 900l-20-50 40-30M1210 900l40-60" stroke="#35333f" stroke-width="5" fill="none"/></g>',
'<g class="surge" style="animation-delay: 0.7s"><path d="'+grains(7,90,0,1440,470,560,2,4.5)+'" fill="#8d3c1d" opacity=".55"/></g>',
# river channel and transport
'<g class="surge" style="animation-delay: 0.9s"><path d="M610 446Q660 486 712 448Z" fill="#3a93c9"/><path class="flui2" d="M622 452Q660 478 700 452" stroke="#e6f7ff" stroke-width="4" stroke-dasharray="14 9" fill="none"/></g>',
'<g class="leva" fill="#e0a95b"><circle cx="900" cy="446" r="5"/><circle cx="860" cy="448" r="4"/><circle cx="820" cy="447" r="6"/><circle cx="780" cy="448" r="4"/></g>',
# sieves
'<g class="desce2" style="animation-delay: 1.0s"><rect x="470" y="430" width="92" height="18" rx="3" fill="#7f8b96"/><rect x="474" y="410" width="84" height="20" fill="#c9cfd4"/><rect x="474" y="390" width="84" height="20" fill="#dfe6eb"/><rect x="474" y="370" width="84" height="20" fill="#c9cfd4"/><rect x="474" y="350" width="84" height="20" fill="#dfe6eb"/><path d="M474 370h84M474 390h84M474 410h84" stroke="#9aa4ad" stroke-width="3"/><path d="M478 360h76M478 380h76M478 400h76M478 420h76" stroke="#9aa4ad" stroke-width="2" stroke-dasharray="3 3"/></g>',
'<g class="cai3" fill="#e0a95b"><circle cx="500" cy="300" r="5"/><circle cx="520" cy="286" r="4"/><circle cx="540" cy="302" r="3.5"/><circle cx="512" cy="318" r="3"/></g>',
tree.format(d=1.0,x=110,y=444,s=1.15), tree.format(d=1.1,x=200,y=446,s=.85), tree.format(d=1.2,x=820,y=448,s=.8),
# lupa grains (índices)
lupa.replace('translate(470 652)','translate(300 650)'),
# clay inset (limites)
'<g class="lupa" style="animation-delay: 1.6s"><g transform="translate(780 700)"><circle r="64" fill="#fff"/><circle r="56" fill="#e9eef2"/><path d="M-40 26Q-44 -6 -14 -12Q6 -26 30 -10Q48 6 40 28Z" fill="#94707a"/><path d="M-30 18Q0 6 30 18" stroke="#6e4f59" stroke-width="4" fill="none"/><path class="gota" d="M4 -48q8 12 0 18q-8 -6 0 -18z" fill="#3a93c9"/></g></g>',
rotulo.format(y=530,t='solo maduro'), rotulo.format(y=640,t='solo saprolítico'), rotulo.format(y=752,t='rocha alterada'), rotulo.format(y=856,t='rocha sã'),
]

# ---------- page 3: obras de terra ----------
G='M0 440H604V600H952V466H1080L1380 252H1440V900H0Z'
arrows=''
for k,y in enumerate(range(452,600,24)):
    Lg=18+(y-452)*0.62
    arrows+='M%.0f %dH590M582 %dl8 %d M582 %dl8 -%d'%(598-Lg-10,y,y-6,6,y+6,6)
p3=[
'<clipPath id="chao3"><path d="'+G+'"/></clipPath>',
sol.format(x=820,y=130), nuvem,
'<g class="sobe" style="animation-delay: 0.1s"><g clip-path="url(#chao3)"><rect y="200" width="1440" height="700" fill="url(#ver)"/><path d="M0 650Q400 662 720 652T1440 640V900H0Z" fill="url(#are)"/><path d="M0 748Q400 760 720 752T1440 744V900H0Z" fill="url(#arg)"/><path d="M0 838Q400 848 720 842T1440 836V900H0Z" fill="#4a4856"/></g></g>',
'<path d="M0 444H604M952 470H1080L1380 256H1440" stroke="#69a053" stroke-width="12" fill="none"/>',
'<g class="surge" style="animation-delay: 0.6s"><path d="'+grains(3,70,0,1440,600,740,2,4)+'" fill="#8d3c1d" opacity=".4" clip-path="url(#chao3)"/></g>',
'<path d="M604 600H952" stroke="#9c4a26" stroke-width="8"/>',
# tie-back and sheet pile
'<g class="surge" style="animation-delay: 1.0s"><path d="M600 482L440 548" stroke="#3c4a57" stroke-width="5"/><ellipse cx="436" cy="550" rx="34" ry="11" transform="rotate(-22 436 550)" fill="#8a96a1"/></g>',
'<g class="desce2" style="animation-delay: 0.8s"><rect x="598" y="430" width="14" height="300" fill="#5d6d7c"/><path d="M598 440v290M612 440v290" stroke="#3c4a57" stroke-width="2"/><rect x="590" y="420" width="30" height="16" rx="2" fill="#3c4a57"/></g>',
'<g class="empx" style="animation-delay: 1.4s" stroke="#ffe1c9" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+arrows+'"/><path d="M574 452L490 596" stroke-dasharray="8 7" stroke-width="3"/></g>',
# retaining wall
'<g class="desce2" style="animation-delay: 0.9s"><rect x="904" y="598" width="150" height="24" fill="#b7bec5"/><rect x="938" y="452" width="24" height="150" fill="#c9cfd4"/><rect x="938" y="452" width="8" height="150" fill="#dfe6eb"/><circle cx="950" cy="520" r="4" fill="#3c4a57"/><circle cx="950" cy="566" r="4" fill="#3c4a57"/></g>',
'<g class="surge" style="animation-delay: 1.6s"><path class="flui" d="M946 520q-14 6 -18 26M946 566q-12 6 -16 30" stroke="#8fd0f2" stroke-width="4" stroke-dasharray="6 6" fill="none"/></g>',
# slope: nails + slip circle
'<g class="surge" style="animation-delay: 1.2s" stroke="#3c4a57" stroke-width="5" stroke-linecap="round"><path d="M1160 416l96 34M1236 362l96 34M1312 308l96 34"/></g>',
'<g class="surge" style="animation-delay: 1.5s"><path class="flui" d="M1352 266Q1262 560 1094 472" stroke="#ffffff" stroke-width="5" stroke-dasharray="13 9" fill="none"/><path d="M1150 500l-48 -26M1102 474l26 -4M1102 474l14 22" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/></g>',
tree.format(d=1.1,x=1410,y=256,s=.95), tree.format(d=1.2,x=90,y=444,s=1.1), tree.format(d=1.3,x=1010,y=468,s=.7),
tripod.replace('<g class="desce2" style="animation-delay: 1.0s">','<g class="desce2" style="animation-delay: 1.0s"><g transform="translate(-46 0)">').replace('</g>','</g></g>',1) if tripod.endswith('</g>') else tripod,
'<g class="martelo"><rect x="226" y="380" width="28" height="22" rx="3" fill="#ffb52e"/></g>',
'<g class="surge" style="animation-delay: 1.8s" font-size="15" font-weight="700" fill="#ffffff"><text x="262" y="478">N</text><text x="262" y="530">4</text><text x="262" y="590">9</text><text x="262" y="650">17</text><text x="262" y="710">28</text></g>',
]
# fix tripod translate closing properly
p3=[x for x in p3]

def tag(n,t_,s,x,y,href,d):
    return ('<a href="%s" class="tag" style="position: absolute; left: %s%%; top: %s%%; transform: translate(-50%%, -50%%); min-height: 44px; box-sizing: border-box; display: flex; align-items: center; gap: 10px; padding: 7px 16px 8px 8px; border-radius: 12px; background: #ffffff; color: #1c2733; text-decoration: none; white-space: nowrap; box-shadow: 0 3px 0 #00000030; animation-delay: %.2fs">'
            '<span aria-hidden="true" style="flex: none; width: 32px; height: 32px; border-radius: 16px; background: #14213d; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700">%d</span>'
            '<span style="display: flex; flex-direction: column"><strong style="font-size: 17px; line-height: 1.2">%s</strong><span style="font-size: 14px; line-height: 1.25; color: #4b5966">%s</span></span></a>')%(href,x,y,d,n,t_,s)

def pct(x,y): return round(x/14.4,2), round(y/9,2)
T={1:[(1,'Origem dos solos','de rocha a solo',1150,330,'#assunto'),(2,'Índices físicos','grãos, água e vazios',300,548,'AprIndices.dc.html'),(3,'Limites de consistência','da água ao barro',780,598,'AprCons.dc.html'),(4,'Classificação','dar nome ao solo',546,318,'#assunto')],
   2:[(5,'Compactação','apertar do jeito certo',634,528,'#assunto'),(6,'Tensões no solo','o peso que ele carrega',1066,622,'#assunto'),(7,'Hidráulica dos solos','água em movimento',340,600,'#assunto'),(8,'Recalques','por que o prédio afunda',680,770,'#assunto'),(9,'Cisalhamento','quando o solo rompe',1262,528,'#assunto')],
   3:[(10,'Investigação geotécnica','conhecer antes de construir',440,352,'#assunto'),(11,'Empuxo de terra','o solo que empurra',440,660,'#assunto'),(12,'Muros e estaca-prancha','segurar o terreno',778,530,'#assunto'),(13,'Taludes e contenções','encostas que ficam de pé',1215,566,'#assunto')]}
TIT={1:('Formação e caracterização','O que existe embaixo<br>dos seus pés?','Toque em uma parte do terreno e descubra como ela funciona.'),
     2:('Comportamento do solo','O que acontece<br>embaixo de uma obra?','Carga, água e tempo: veja como o solo reage a cada um.'),
     3:('Obras de terra','Como segurar<br>o terreno?','Investigar, calcular o empuxo e manter encostas e escavações de pé.')}
exec(open('/home/user/gen/cenas.py').read())
SV={1:parte1(lupa),2:parte2(L),3:parte3(tripod)}
pages=''
for k in (1,2,3):
    eb,h1,pp=TIT[k]
    tags=''.join(tag(n,a,b,*pct(x,y),h,1.7+0.08*i) for i,(n,a,b,x,y,h) in enumerate(T[k]))
    pages+=('<sc-if value="{{ p%d }}" hint-placeholder-val="{{ %s }}"><div class="{{ cena }}" style="position: absolute; inset: 0">'
      '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="position: absolute; inset: 0; width: 100%%; height: 100%%; display: block">%s</svg>'
      '<div class="tit" style="position: absolute; left: max(32px, calc(50%% - 628px)); top: 98px; width: 640px"><p style="margin: 0 0 8px; font-size: 15px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: #1d4fc4">Parte %d de 3 · %s</p><h1 style="margin: 0; font-size: 50px; line-height: 1.06; font-weight: 800; color: #14213d">%s</h1><p style="margin: 12px 0 0; font-size: 19px; line-height: 1.4; font-weight: 500">%s</p></div>'
      '<div id="assunto">%s</div></div></sc-if>\n')%(k,'true' if k==1 else 'false','\n'.join(SV[k]),k,eb,h1,pp,tags)

chev_l='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display: block"><path d="M15 5l-7 7 7 7"/></svg>'
chev_r=chev_l.replace('M15 5l-7 7 7 7','M9 5l7 7-7 7')
nav=('<button type="button" class="seta-nav" onClick="{{ ant }}" disabled="{{ semAnt }}" aria-label="{{ antTxt }}" style="position: absolute; left: 20px; top: 50%%; translate: 0 -50%%; width: 64px; height: 64px; border: 0; border-radius: 32px; background: #ffffff; color: #14213d; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 0 #00000030">%s</button>'
     '<button type="button" class="seta-nav" onClick="{{ prox }}" disabled="{{ semProx }}" aria-label="{{ proxTxt }}" style="position: absolute; right: 20px; top: 50%%; translate: 0 -50%%; width: 64px; height: 64px; border: 0; border-radius: 32px; background: #ffffff; color: #14213d; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 0 #00000030">%s</button>'
     '<nav aria-label="Partes do Aprender" style="position: absolute; left: 50%%; bottom: 18px; translate: -50%% 0; display: flex; gap: 4px; padding: 5px; border-radius: 28px; background: #ffffff; box-shadow: 0 3px 0 #00000030; white-space: nowrap">'
     '<sc-for list="{{ partes }}" as="pt" hint-placeholder-count="3"><button type="button" class="pg" onClick="{{ pt.ir }}" aria-current="{{ pt.atual }}" style="min-height: 44px; padding: 0 16px 0 6px; border: 0; border-radius: 22px; display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600"><span class="pgn" style="width: 32px; height: 32px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-weight: 700">{{ pt.n }}</span>{{ pt.nome }}</button></sc-for></nav>')%(chev_l,chev_r)

extra_css=('.cai3{animation:cai3 1.6s linear infinite}@keyframes cai3{from{transform:translateY(-40px);opacity:0}30%{opacity:1}to{transform:translateY(60px);opacity:0}}'
 '.chuva{animation:chuva .9s linear infinite}@keyframes chuva{from{transform:translateY(-14px);opacity:.3}to{transform:translateY(26px);opacity:1}}'
 '.rola{animation:rola 2.6s cubic-bezier(.4,0,.6,1) .6s backwards}@keyframes rola{from{transform:translate(110px,-70px) rotate(-90deg)}}'
 '.leva{animation:leva 4s linear infinite}@keyframes leva{from{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}to{transform:translateX(-200px);opacity:0}}'
 '.gota{animation:gota 1.8s ease-in infinite}@keyframes gota{from{transform:translateY(-10px);opacity:0}30%{opacity:1}to{transform:translateY(26px);opacity:0}}'
 '.enche{transform-box:fill-box;transform-origin:50% 100%;animation:enche 1.6s 1.4s cubic-bezier(.2,.8,.3,1) backwards}@keyframes enche{from{transform:scaleY(.25)}}'
 '.empx{transform-box:fill-box;transform-origin:100% 50%;animation:empx .9s cubic-bezier(.2,.8,.3,1) backwards}@keyframes empx{from{transform:scaleX(0)}}'
 '.martelo{animation:martelo 1.2s ease-in infinite}@keyframes martelo{0%,40%{transform:translateY(0)}70%{transform:translateY(20px)}100%{transform:translateY(0)}}'
 '.vemD{animation:vemD .45s cubic-bezier(.2,.8,.3,1)}@keyframes vemD{from{transform:translateX(70px);opacity:0}}.vemE{animation:vemE .45s cubic-bezier(.2,.8,.3,1)}@keyframes vemE{from{transform:translateX(-70px);opacity:0}}'
 '.seta-nav{transition:translate .15s}.seta-nav:hover:not(:disabled){background:#fff6dc!important}.seta-nav:disabled{opacity:.35;cursor:default}'
 '.pg{background:transparent;color:#14213d}.pg .pgn{background:#eef2fb}.pg:hover{background:#fff6dc}.pg[aria-current="true"]{background:#14213d;color:#ffffff}.pg[aria-current="true"] .pgn{background:#ffc83d;color:#14213d}')
css=helm_css.replace('@media(prefers-reduced-motion:reduce){','')
css=re.sub(r'\.sol,\.nuv,.*?\{animation:none!important\}\}','',css)
css+=extra_css+'@media(prefers-reduced-motion:reduce){.sol,.nuv,.sobe,.surge,.flui,.flui2,.cai2,.desce2,.chega,.bulbo,.pop2,.lupa,.seta,.tit,.tag,.cai3,.chuva,.rola,.leva,.gota,.enche,.empx,.martelo,.vemD,.vemE{animation:none!important}}'

PAG=int(sys.argv[3])
doc='''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Aprender</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>'''+css+'''</style>
</helmet>
<div style="overflow-x: auto"><div style="position: relative; min-width: 1180px; height: 900px; overflow: hidden; color: #1c2733; font-size: 17px">
<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block">'''+DEFS+'''<rect width="1440" height="900" fill="url(#ceu)"/></svg>
<main id="inicio">
'''+pages+nav+'''</main>
'''+header+'''
</div></div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"pagina":{"editor":"int","min":1,"max":3,"default":__P__},"$preview":{"width":1440,"height":900}}'>
const PARTES = ['Formação e caracterização', 'Comportamento do solo', 'Obras de terra'];
class Component extends DCLogic {
  state = { pag: null, dir: 'vemD' };
  renderVals() {
    const ini = Math.min(3, Math.max(1, this.props.pagina ?? __P__));
    const pag = this.state.pag ?? ini;
    const ir = (n, dir) => this.setState({ pag: Math.min(3, Math.max(1, n)), dir: dir ?? (n > pag ? 'vemD' : 'vemE') });
    return {
      p1: pag === 1, p2: pag === 2, p3: pag === 3,
      cena: this.state.pag === null ? '' : this.state.dir,
      semAnt: pag === 1, semProx: pag === 3,
      antTxt: pag > 1 ? 'Voltar para ' + PARTES[pag - 2] : 'Primeira parte',
      proxTxt: pag < 3 ? 'Seguir para ' + PARTES[pag] : 'Última parte',
      ant: () => ir(pag - 1, 'vemE'), prox: () => ir(pag + 1, 'vemD'),
      partes: PARTES.map((nome, i) => ({ n: i + 1, nome, atual: i + 1 === pag ? 'true' : 'false', ir: () => ir(i + 1) }))
    };
  }
}
</script>
</body>
</html>
'''.replace('__P__',str(PAG))
if PAG>1: doc=doc.replace('<title>Aprender</title>','<title>Aprender, parte %d</title>'%PAG)
open(out,'w').write(doc)
print(len(doc))

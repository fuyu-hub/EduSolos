import re
# Scene builders for the Aprender start screens (1440x900 viewBox)
import random, math
def R(seed): return random.Random(seed)
def f(v): return ('%.1f'%v).rstrip('0').rstrip('.')

DEFS='''<defs>
<linearGradient id="ceu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7fc6ee"/><stop offset=".55" stop-color="#bfe4f7"/><stop offset="1" stop-color="#eef8fd"/></linearGradient>
<linearGradient id="ver" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cf6a3d"/><stop offset="1" stop-color="#b14f29"/></linearGradient>
<linearGradient id="ver2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b8552d"/><stop offset="1" stop-color="#9c4424"/></linearGradient>
<linearGradient id="are" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#efc27a"/><stop offset="1" stop-color="#dba253"/></linearGradient>
<linearGradient id="sap" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eaa955"/><stop offset="1" stop-color="#d88d3a"/></linearGradient>
<linearGradient id="sat" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9fb3a6"/><stop offset="1" stop-color="#86998d"/></linearGradient>
<linearGradient id="arg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9a7480"/><stop offset="1" stop-color="#7a5763"/></linearGradient>
<linearGradient id="roc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4f4d5b"/><stop offset="1" stop-color="#383642"/></linearGradient>
<linearGradient id="gra" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7dbb5c"/><stop offset="1" stop-color="#5c9a45"/></linearGradient>
<linearGradient id="mont" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#9c9ea9"/><stop offset="1" stop-color="#7c7e8b"/></linearGradient>
<linearGradient id="vidro" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".35" stop-color="#ffffff" stop-opacity=".15"/><stop offset="1" stop-color="#ffffff" stop-opacity=".35"/></linearGradient>
<linearGradient id="aco" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6d7d8b"/><stop offset=".5" stop-color="#9aa8b4"/><stop offset="1" stop-color="#5b6a77"/></linearGradient>
<linearGradient id="conc" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#d7dce0"/><stop offset="1" stop-color="#aeb6bd"/></linearGradient>
<radialGradient id="grao" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#f8e2b4"/><stop offset=".6" stop-color="#e2ad66"/><stop offset="1" stop-color="#b9813f"/></radialGradient>
<radialGradient id="grao2" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#f1c98e"/><stop offset=".6" stop-color="#c98a4a"/><stop offset="1" stop-color="#94602f"/></radialGradient>
<radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
<radialGradient id="bulboG" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd27a" stop-opacity=".15"/></radialGradient>
</defs>'''

def sol(x,y,d=0):
    return ('<g class="sol" style="animation-delay: %ss"><circle cx="%d" cy="%d" r="92" fill="url(#halo)"/><circle cx="%d" cy="%d" r="46" fill="#ffd34d"/><circle cx="%d" cy="%d" r="38" fill="#ffdf6e"/></g>'%(d,x,y,x,y,x,y))

def nuvem(x,y,s=1.0,cls='nuv',op=.95):
    # puffy cloud: white top, light blue-grey belly
    t='translate(%d %d) scale(%s)'%(x,y,f(s))
    return ('<g class="%s"><g transform="%s" opacity="%s"><path d="M-90 20Q-104 20 -104 6Q-104 -12 -84 -14Q-82 -40 -54 -42Q-42 -70 -10 -66Q14 -88 42 -70Q70 -76 78 -48Q104 -48 106 -22Q122 -16 118 4Q116 20 98 20Z" fill="#ffffff"/>'
            '<path d="M-90 20Q-104 20 -104 6Q-60 14 -20 6Q30 16 70 4Q100 8 118 4Q116 20 98 20Z" fill="#d9e9f3"/></g></g>')%(cls,t,op)

def tufo(x,y,s=1.0,c='#4f8f3f'):
    return '<path transform="translate(%d %d) scale(%s)" d="M-9 0L-12 -9L-6 -3L-5 -14L0 -4L4 -15L6 -3L12 -10L10 0Z" fill="%s"/>'%(x,y,f(s),c)
def tufos(seed,n,x0,x1,yfun,s=1.0):
    r=R(seed); out=''
    for _ in range(n):
        x=r.uniform(x0,x1); out+=tufo(x,yfun(x)+2,s*r.uniform(.8,1.3),r.choice(['#4f8f3f','#5fa04a','#467f37']))
    return out

def arvore(x,y,s=1.0,d=1.0,cls='pop2'):
    return ('<g class="%s" style="animation-delay: %ss"><g transform="translate(%d %d) scale(%s)">'
     '<ellipse cx="4" cy="2" rx="34" ry="6" fill="#2f5d24" opacity=".28"/>'
     '<path d="M-5 2L-4 -34Q0 -38 4 -34L5 2Z" fill="#6b4a33"/><path d="M1 2L2 -34Q3 -36 4 -34L5 2Z" fill="#553a28"/>'
     '<circle cx="-20" cy="-44" r="20" fill="#3f7a3c"/><circle cx="20" cy="-46" r="21" fill="#4c8a45"/><circle cx="0" cy="-58" r="28" fill="#4f8f48"/>'
     '<circle cx="-10" cy="-68" r="16" fill="#68aa5c"/><circle cx="12" cy="-62" r="12" fill="#5d9c52"/><circle cx="-16" cy="-50" r="9" fill="#78b968" opacity=".8"/>'
     '</g></g>')%(cls,d,x,y,f(s))

def arbusto(x,y,s=1.0):
    return ('<g transform="translate(%d %d) scale(%s)"><circle cx="-10" cy="-8" r="11" fill="#4c8a45"/><circle cx="6" cy="-10" r="13" fill="#5a9a50"/><circle cx="18" cy="-6" r="9" fill="#467f3e"/><circle cx="2" cy="-16" r="7" fill="#6dae5e"/></g>')%(x,y,f(s))

def graos(seed,n,x0,x1,y0,y1,r0,r1,fill,op):
    r=R(seed); d=''
    for _ in range(n):
        x=r.uniform(x0,x1); y=r.uniform(y0,y1); rx=r.uniform(r0,r1); ry=rx*.72
        d+='M%s %sa%s %s 0 1 0 %s 0a%s %s 0 1 0 -%s 0'%(f(x-rx),f(y),f(rx),f(ry),f(2*rx),f(rx),f(ry),f(2*rx))
    return '<path d="%s" fill="%s" opacity="%s"/>'%(d,fill,op)

def seixos(seed,n,x0,x1,y0,y1,s0,s1,cores):
    # small angular stones with a light top
    r=R(seed); out=''
    for _ in range(n):
        x=r.uniform(x0,x1); y=r.uniform(y0,y1); s=r.uniform(s0,s1); c=r.choice(cores); a=r.uniform(-30,30)
        out+=('<g transform="translate(%s %s) rotate(%s) scale(%s)"><path d="M-10 4L-8 -4L-1 -8L8 -6L11 1L6 7L-4 8Z" fill="%s"/><path d="M-8 -4L-1 -8L8 -6L5 -3L-3 -4Z" fill="#ffffff" opacity=".28"/></g>')%(f(x),f(y),f(a),f(s),c)
    return out

def borda(d,c,w=6,op=.5):
    return '<path d="%s" stroke="%s" stroke-width="%d" fill="none" opacity="%s"/>'%(d,c,w,op)

def blocos(seed,y0,y1,x0=-20,x1=1460,junta='#6c666c'):
    r=R(seed); out='<rect x="%d" y="%d" width="%d" height="%d" fill="%s"/>'%(x0,y0,x1-x0,y1-y0+40,junta)
    cores=['#a7a19b','#b0aaa3','#9d978f','#aba39a']
    rows=2; h=(y1-y0)/rows
    for k in range(rows):
        x=x0-r.uniform(0,60); yy=y0+k*h+3
        while x<x1:
            w=r.uniform(80,160); hh=h-6-r.uniform(0,10); dy=r.uniform(0,6); c=r.choice(cores)
            out+='<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"/>'%(f(x+4),f(yy+dy),f(w-8),f(hh),f(r.uniform(10,18)),c)
            out+='<rect x="%s" y="%s" width="%s" height="%s" rx="8" fill="#000000" opacity=".12"/>'%(f(x+4),f(yy+dy+hh-10),f(w-8),'10')
            out+='<rect x="%s" y="%s" width="%s" height="7" rx="3.5" fill="#d2ccc5" opacity=".75"/>'%(f(x+12),f(yy+dy+5),f((w-24)*r.uniform(.5,.9)))
            cx=x+r.uniform(.25,.75)*w
            out+='<path d="M%s %s l%s %s l%s %s l%s %s" stroke="%s" stroke-width="2.5" fill="none" opacity=".75" stroke-linecap="round"/>'%(f(cx),f(yy+dy+8),f(r.uniform(-8,8)),f(hh*.3),f(r.uniform(-10,10)),f(hh*.25),f(r.uniform(-6,6)),f(hh*.2),junta)
            x+=w
    return out

def fendas(seed,n,x0,x1,y0,y1,c='#2e2c36'):
    r=R(seed); d=''
    for _ in range(n):
        x=r.uniform(x0,x1); y=r.uniform(y0,y1); d+='M%s %s'%(f(x),f(y))
        for _ in range(3):
            x+=r.uniform(-24,24); y+=r.uniform(10,26); d+='L%s %s'%(f(x),f(y))
    return '<path d="%s" stroke="%s" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'%(d,c)

def laminas(y0,y1,step,c,op):
    d=''
    y=y0
    while y<y1:
        d+='M-10 %s Q360 %s 720 %s T1450 %s '%(f(y),f(y+8),f(y+2),f(y+4)); y+=step
    return '<path d="%s" stroke="%s" stroke-width="2.5" fill="none" opacity="%s" stroke-dasharray="40 14 70 10"/>'%(d,c,op)

def rotulo(x,y,t):
    return ('<text x="%d" y="%d" text-anchor="end" font-size="15" font-weight="600" fill="#ffffff" stroke="#00000055" stroke-width="3" paint-order="stroke" style="letter-spacing:.02em">%s</text>')%(x,y,t)

def morros_medios():
    return ('<g class="sobe" style="animation-delay: 0.06s"><path d="M0 420Q110 372 240 392T500 380Q600 360 700 386T940 380Q1040 366 1120 392T1440 388V470H0Z" fill="#8cbf78"/>'
            '<path d="M0 436Q160 408 330 424T680 418T1010 426T1440 420V470H0Z" fill="#76ad62"/></g>')

def morros_longe(seed=1):
    return ('<g class="sobe" style="animation-delay: 0.02s"><path d="M0 380Q90 330 180 350T380 330T600 352T820 326T1040 348T1260 322T1440 340V470H0Z" fill="#b9d7df"/>'
            '<path d="M0 410Q140 372 300 392T620 384T940 396T1240 378T1440 392V470H0Z" fill="#a3c9c4"/></g>')

# ---------------- PARTE 1 ----------------
def parte1(lupa_old):
    o=[]
    o.append(sol(760,140))
    o.append(nuvem(1238,112,1.05)); o.append(nuvem(920,198,.55)); o.append(nuvem(1400,168,.5))
    o.append('<g class="chuva" stroke="#4fa3d8" stroke-width="4" stroke-linecap="round" opacity=".85"><path d="M1170 140l-7 20M1196 146l-7 20M1222 138l-7 20M1248 148l-7 20M1274 140l-7 20M1300 146l-7 20M1183 182l-7 20M1235 186l-7 20M1287 182l-7 20M1209 222l-7 20M1261 226l-7 20"/></g>')
    o.append(morros_longe())
    # far mountain range behind
    o.append('<g class="sobe" style="animation-delay: 0.05s"><path d="M1040 446L1150 300L1210 330L1300 230L1370 280L1440 250V460H1040Z" fill="#a9b6c4"/></g>')
    # main mountain with facets
    o.append('<g class="sobe" style="animation-delay: 0.08s">'
      '<path d="M860 452L960 352L1000 364L1090 250L1140 282L1236 176L1300 236L1360 214L1440 270V470H860Z" fill="url(#mont)"/>'
      '<path d="M960 352L1000 364L990 410L940 440ZM1090 250L1140 282L1110 350L1060 420L1050 330ZM1236 176L1300 236L1262 300L1236 400L1214 280Z" fill="#b8bac4"/>'
      '<path d="M1236 176L1214 280L1180 330L1140 282ZM1090 250L1050 330L1000 364ZM1360 214L1440 270V340L1380 300Z" fill="#6f717e"/>'
      '<path d="M1236 176L1250 200L1236 212L1224 196ZM1090 250L1102 268L1088 276L1080 262Z" fill="#e3e6ec"/>'
      '<path d="M1110 350l30 36-12 30M1262 300l-22 46 24 40M1350 300l22 52M1010 410l24 22M1180 360l-18 40" stroke="#5c5e6b" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      '<path d="M900 446L940 420L980 432L1020 410L1060 428L1100 404L1150 426L1200 400L1260 420L1320 398L1380 416L1440 404V460H900Z" fill="#7d8a7e" opacity=".55"/>'
      '</g>')
    o.append('<g class="rola"><g transform="translate(948 432)"><path d="M-16 8L-14 -6L-2 -14L12 -10L16 2L8 12L-6 13Z" fill="#9a9ca8"/><path d="M-14 -6L-2 -14L12 -10L6 -4L-6 -6Z" fill="#c4c6ce"/></g><g transform="translate(990 444) scale(.6)"><path d="M-16 8L-14 -6L-2 -14L12 -10L16 2L8 12L-6 13Z" fill="#878a96"/></g></g>')
    surf=lambda x: 444+3*math.sin(x/140)
    # grass
    o.append('<g class="sobe" style="animation-delay: 0.15s"><path d="M0 440Q300 430 600 442T900 446L1440 452V900H0Z" fill="url(#gra)"/></g>')
    # topsoil
    o.append('<g class="sobe" style="animation-delay: 0.25s"><path d="M0 454Q300 446 600 456T1440 462V900H0Z" fill="url(#ver)"/>'+borda('M0 457Q300 449 600 459T1440 465','#8e3d1e',7,.45)
             +'<path d="M0 520Q360 532 720 522T1440 516V900H0Z" fill="url(#ver2)" opacity=".55"/>'+graos(7,140,0,1440,470,575,1.5,4.2,'#7e3317',.5)+seixos(70,22,0,1440,480,570,.45,.8,['#c79b75','#a77756','#d3b08a'])+'</g>')
    # saprolite
    o.append('<g class="sobe" style="animation-delay: 0.35s"><path d="M0 578Q360 590 720 580T1440 574V900H0Z" fill="url(#sap)"/>'+borda('M0 581Q360 593 720 583T1440 577','#b46b25',6,.5)
             +'<path d="M30 600l70 62M190 596l70 62M350 604l70 62M510 598l70 62M670 592l70 62M830 596l70 62M990 590l70 62M1150 592l70 62M1310 590l70 62" stroke="#c47a2f" stroke-width="7" opacity=".5" stroke-linecap="round"/>'
             +graos(8,110,0,1440,590,688,1.5,3.6,'#b06a24',.45)+seixos(80,16,0,1440,610,680,.7,1.3,['#9b958f','#8a847f','#aaa39c'])+'</g>')
    # weathered rock
    o.append('<g class="sobe" style="animation-delay: 0.45s"><g><clipPath id="cl1"><path d="M0 690Q360 702 720 692T1440 684V900H0Z"/></clipPath><g clip-path="url(#cl1)">'+blocos(5,686,796)+'</g></g></g>')
    # bedrock
    o.append('<g class="sobe" style="animation-delay: 0.55s"><path d="M0 796Q400 806 720 800T1440 792V900H0Z" fill="url(#roc)"/>'+borda('M0 798Q400 808 720 802T1440 794','#2a2833',6,.6)+fendas(9,9,0,1440,806,850)+'</g>')
    # river
    o.append('<g class="surge" style="animation-delay: 0.9s"><path d="M676 446Q730 494 790 450Z" fill="#2f86c2"/><path d="M684 448Q730 486 782 451Z" fill="#4ea6dc"/><path class="flui2" d="M694 456Q730 478 770 456" stroke="#e6f7ff" stroke-width="3.5" stroke-dasharray="12 9" fill="none"/>'
             +seixos(31,6,700,770,470,482,.35,.5,['#d9b583','#c09868'])+'</g>')
    o.append('<g class="leva"><circle cx="900" cy="446" r="5" fill="#e0a95b"/><circle cx="866" cy="447" r="4" fill="#c98f4a"/><circle cx="834" cy="446" r="6" fill="#e0a95b"/><circle cx="804" cy="448" r="3.5" fill="#c98f4a"/></g>')
    # tufts and vegetation
    o.append('<g class="surge" style="animation-delay: 0.8s">'+tufos(11,26,10,880,surf)+arbusto(260,448,.9)+arbusto(640,450,.8)+arbusto(860,452,.7)+'</g>')
    o.append(arvore(96,446,1.2,1.0)+arvore(176,448,.9,1.1)+arvore(380,446,.75,1.15))
    # sample jars on a board (classificação)
    jars=''
    specs=[('G','#8f8a86','pedregulho'),('S','#e7c27d','areia'),('M','#c49a72','silte'),('C','#8b5d52','argila')]
    for i,(sym,c,_) in enumerate(specs):
        x=452+i*48
        fill={'G':'<circle cx="%d" cy="%d" r="7" fill="#9b958f"/><circle cx="%d" cy="%d" r="6" fill="#7f7a76"/><circle cx="%d" cy="%d" r="6.5" fill="#aaa39c"/><circle cx="%d" cy="%d" r="5" fill="#8c8681"/><circle cx="%d" cy="%d" r="6" fill="#a19a94"/>'%(x+10,432,x+26,433,x+18,421,x+9,412,x+27,413)}.get(sym,'<rect x="%d" y="%d" width="34" height="36" fill="%s"/>'%(x+1,404,c))
        if sym=='S': fill+=graos(40+i,18,x+3,x+33,408,438,.8,1.6,'#c99a52',.8)
        if sym=='M': fill+=graos(40+i,10,x+3,x+33,408,438,.6,1.1,'#a77a55',.7)
        if sym=='C': fill+='<path d="M%d 414h30M%d 424h30" stroke="#6e463d" stroke-width="2" opacity=".7"/>'%(x+3,x+3)
        jars+=('<g><rect x="%d" y="392" width="36" height="52" rx="7" fill="#e9f3f8" opacity=".85"/>%s'
               '<rect x="%d" y="392" width="36" height="52" rx="7" fill="url(#vidro)" stroke="#8fa6b4" stroke-width="2.5"/>'
               '<rect x="%d" y="384" width="40" height="11" rx="3" fill="#3c4a57"/><rect x="%d" y="384" width="40" height="4" rx="2" fill="#56677a"/>'
               '<rect x="%d" y="396" width="22" height="16" rx="3" fill="#ffffff" stroke="#c9d2dc" stroke-width="1.5"/>'
               '<text x="%d" y="409" text-anchor="middle" font-size="12" font-weight="800" fill="#14213d">%s</text></g>')%(x,fill,x,x-2,x-2,x+7,x+18,sym)
    o.append('<g class="desce2" style="animation-delay: 1.0s"><g transform="translate(546 448) scale(1.3) translate(-546 -448)"><rect x="440" y="442" width="202" height="10" rx="3" fill="#a8733f"/><rect x="440" y="442" width="202" height="3" rx="1.5" fill="#c99158"/><rect x="452" y="452" width="8" height="6" fill="#7d532c"/><rect x="622" y="452" width="8" height="6" fill="#7d532c"/>'+jars+'</g></g>')
    # lupa grãos (índices)
    o.append('<g class="lupa" style="animation-delay: 1.5s"><g transform="translate(300 650)">'
             '<path d="M44 46L86 90" stroke="#56677a" stroke-width="16" stroke-linecap="round"/><path d="M44 46L86 90" stroke="#8a9aa8" stroke-width="7" stroke-linecap="round"/>'
             '<circle r="66" fill="#ffffff"/><circle r="66" fill="none" stroke="#c9d2dc" stroke-width="3"/><circle r="57" fill="#a9daf2"/><clipPath id="lu1"><circle r="57"/></clipPath><g clip-path="url(#lu1)">'
             '<rect x="-60" y="-60" width="120" height="44" fill="#e8f4fa"/>'
             '<circle cx="-24" cy="-18" r="24" fill="url(#grao)"/><circle cx="26" cy="-28" r="19" fill="url(#grao2)"/><circle cx="12" cy="20" r="27" fill="url(#grao)"/><circle cx="-34" cy="30" r="17" fill="url(#grao2)"/><circle cx="-6" cy="47" r="10" fill="url(#grao)"/><circle cx="46" cy="6" r="11" fill="url(#grao)"/><circle cx="3" cy="-48" r="9" fill="url(#grao2)"/>'
             '<circle cx="-46" cy="-6" r="5" fill="#ffffff" opacity=".9"/><circle cx="36" cy="34" r="6" fill="#ffffff" opacity=".85"/><circle cx="-14" cy="12" r="3.5" fill="#ffffff" opacity=".9"/><circle cx="40" cy="-8" r="2.5" fill="#ffffff"/>'
             '</g><path d="M-40 -34A54 54 0 0 1 -6 -54" stroke="#ffffff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/></g></g>')
    # limites inset: cápsula com argila e espátula
    o.append('<g class="lupa" style="animation-delay: 1.6s"><g transform="translate(780 704)">'
             '<circle r="62" fill="#ffffff"/><circle r="62" fill="none" stroke="#c9d2dc" stroke-width="3"/><circle r="54" fill="#eef3f6"/>'
             '<ellipse cx="0" cy="24" rx="40" ry="10" fill="#c3ccd3"/><path d="M-40 6Q-40 34 0 34Q40 34 40 6Z" fill="url(#aco)"/><ellipse cx="0" cy="6" rx="40" ry="11" fill="#dfe6eb"/><ellipse cx="0" cy="7" rx="34" ry="8" fill="#8b5a4b"/>'
             '<path d="M-24 6Q-6 -1 20 6" stroke="#6b4136" stroke-width="3" fill="none"/>'
             '<path d="M8 2L40 -30" stroke="#7d8b97" stroke-width="5" stroke-linecap="round"/><path d="M2 8L14 -2L18 2L6 12Z" fill="#a8b4be"/>'
             '<path class="gota" d="M-12 -38q8 12 0 18q-8 -6 0 -18z" fill="#3a93c9"/></g></g>')
    o.append(rotulo(1296,530,'solo maduro')+rotulo(1296,642,'solo saprolítico')+rotulo(1296,752,'rocha alterada')+rotulo(1296,858,'rocha sã'))
    return o

# ---------------- PARTE 2 ----------------
def parte2(old):
    L=old
    o=[]
    o.append('<rect y="460" width="1440" height="440" fill="#3d3b47"/>')
    o.append(sol(690,150))
    o.append(nuvem(830,92,.8)); o.append(nuvem(1120,160,.6)); o.append(nuvem(1380,86,.5))
    o.append(morros_longe())
    o.append(morros_medios())
    # hill grass and soil (keep original silhouettes)
    o.append(L[4])
    o.append('<g class="sobe" style="animation-delay: 0.25s"><path d="M0 452Q300 440 620 450T1042 448C1116 440 1156 314 1244 299S1380 295 1440 293V660H0Z" fill="url(#ver)"/>'
             +borda('M0 455Q300 443 620 453T1042 451C1116 443 1156 317 1244 302S1380 298 1440 296','#8e3d1e',7,.45)
             +'<path d="M0 530Q300 522 620 532T1060 528C1140 520 1180 400 1260 386S1380 382 1440 380V660H0Z" fill="url(#ver2)" opacity=".6"/>'
             +'<path d="M1110 420C1150 360 1190 340 1260 334S1390 330 1440 328M1090 470C1150 410 1200 392 1270 386S1400 380 1440 378" stroke="#8e3d1e" stroke-width="4" fill="none" opacity=".35"/>'
             +'<path d="M1236 320l-8 26 10 18-6 22" stroke="#6e2c13" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>'
             +graos(21,150,0,1440,470,595,1.5,4,'#7e3317',.45)+graos(22,40,1060,1440,320,470,1.5,3.5,'#7e3317',.4)
             +seixos(23,16,0,1440,480,590,.45,.8,['#c79b75','#a77756','#d3b08a'])+'</g>')
    o.append(re.sub(r'<path d="M1270 350L1196 462[^>]*/>','',L[6]))
    # sand, water table, saturated zone
    o.append('<g class="sobe" style="animation-delay: 0.35s"><path d="M0 598Q400 612 720 606T1440 620V760H0Z" fill="url(#are)"/>'+borda('M0 600Q400 614 720 608T1440 622','#c4893c',5,.5)
             +graos(24,170,0,1440,606,652,1.2,3,'#b9803a',.55)
             +'<path d="M0 652Q400 660 720 654T1440 662V760H0Z" fill="url(#sat)"/>'+graos(25,120,0,1440,662,704,1.2,2.8,'#6f8174',.55)
             +'<path class="flui2" d="M0 652Q400 660 720 654T1440 662" stroke="#ffffff" stroke-width="4" stroke-dasharray="16 10" fill="none"/>'
             +'<g transform="translate(1356 646)"><path d="M-9 -14h18l-9 12z" fill="#2f86c2"/><path d="M-12 -2h24M-8 3h16M-4 8h8" stroke="#2f86c2" stroke-width="2.5"/></g></g>')
    # clay and rock
    o.append('<g class="sobe" style="animation-delay: 0.45s"><path d="M0 700Q400 716 700 712T1440 716V860H0Z" fill="url(#arg)"/>'+borda('M0 702Q400 718 700 714T1440 718','#5f3f49',5,.5)
             +laminas(730,800,16,'#6a4853',.55)
             +'<path d="M0 812Q400 826 640 820T1440 822V900H0Z" fill="url(#roc)"/>'+borda('M0 814Q400 828 640 822T1440 824','#2a2833',6,.6)+fendas(26,8,0,1440,828,860)+'</g>')
    # bulb, building, roller
    o.append('<g class="bulbo" style="animation-delay: 1.45s"><path d="M806 452C770 570 800 690 872 690S974 570 938 452Z" fill="#ffd98a" opacity=".3"/><path d="M822 452C804 540 824 610 872 610S940 540 922 452Z" fill="#ffd98a" opacity=".38"/><path d="M836 452C830 505 846 540 872 540S914 505 908 452Z" fill="#ffe7a8" opacity=".55"/><path d="M806 452C770 570 800 690 872 690S974 570 938 452M822 452C804 540 824 610 872 610S940 540 922 452M836 452C830 505 846 540 872 540S914 505 908 452" stroke="#fff2c4" stroke-width="2" fill="none" opacity=".7"/></g>')
    bld=L[11].replace('<rect x="826" y="446" width="92" height="12" fill="#c9cfd4"/>','<ellipse cx="880" cy="452" rx="96" ry="7" fill="#2f5d24" opacity=".35"/><rect x="822" y="444" width="100" height="14" rx="2" fill="#b9c1c8"/>')
    bld=bld.replace('<rect x="845" y="412" width="26" height="36" fill="#2d5fd0"/>','<rect x="840" y="408" width="36" height="6" rx="2" fill="#9aa4ad"/><rect x="845" y="414" width="26" height="34" fill="#2d5fd0"/><path d="M858 414v34" stroke="#1e459f" stroke-width="2"/>')
    bld=bld.replace('</g>','<rect x="800" y="226" width="144" height="4" fill="#ffffff" opacity=".6"/><path d="M800 300h108M800 344h108M800 388h108" stroke="#e6e0d6" stroke-width="2"/></g>')
    o.append(bld)
    o.append('<g class="chega" style="animation-delay: 1.10s"><g transform="translate(560 450)">'
      '<ellipse cx="40" cy="1" rx="122" ry="7" fill="#2f5d24" opacity=".38"/>'
      '<path d="M-74 -40A46 46 0 0 1 18 -40" stroke="#e79a12" stroke-width="10" fill="none"/>'
      '<circle cx="-28" cy="-38" r="40" fill="#4b5661"/><circle cx="-28" cy="-38" r="32" fill="#6b7782"/><path d="M-52 -60A32 32 0 0 1 -10 -66" stroke="#9aa6b0" stroke-width="5" fill="none" stroke-linecap="round"/>'
      '<circle cx="-28" cy="-38" r="10" fill="#c9cfd4"/><circle cx="-28" cy="-38" r="4" fill="#3c4a57"/>'
      '<rect x="10" y="-62" width="14" height="24" rx="3" fill="#3c4a57"/>'
      '<path d="M18 -76H116Q138 -76 140 -54V-24H18Z" fill="#ffb52e"/><path d="M18 -76H116Q130 -76 136 -68H18Z" fill="#ffc95e"/><path d="M18 -38H140V-24H18Z" fill="#e79a12"/>'
      '<path d="M108 -66v22M116 -66v22M124 -64v20" stroke="#e79a12" stroke-width="3"/>'
      '<rect x="120" y="-102" width="7" height="28" rx="2" fill="#3c4a57"/><rect x="118" y="-104" width="11" height="5" rx="2" fill="#2b343c"/>'
      '<rect x="30" y="-126" width="62" height="50" rx="4" fill="#bfe3f5"/><path d="M36 -80L62 -122H76L50 -80Z" fill="#ffffff" opacity=".45"/>'
      '<path d="M48 -96h18v-16" stroke="#3c4a57" stroke-width="5" fill="none" stroke-linecap="round"/>'
      '<rect x="22" y="-138" width="78" height="12" rx="4" fill="#e79a12"/><rect x="28" y="-126" width="6" height="50" fill="#e79a12"/><rect x="88" y="-126" width="6" height="50" fill="#e79a12"/>'
      '<path d="M100 -70v40M100 -58h10M100 -46h10" stroke="#3c4a57" stroke-width="3"/>'
      '<circle cx="100" cy="-30" r="32" fill="#2b343c"/><circle cx="100" cy="-30" r="28" fill="none" stroke="#1d2328" stroke-width="5" stroke-dasharray="6 5"/><circle cx="100" cy="-30" r="15" fill="#ffb52e"/><circle cx="100" cy="-30" r="5" fill="#3c4a57"/>'
      '</g></g>')
    o.append('<g class="surge" style="animation-delay: 0.8s">'+tufos(27,30,10,1040,lambda x: 446+2*math.sin(x/160))+tufos(28,8,1250,1430,lambda x:292)+'</g>')
    o.append(arvore(90,444,1.15,1.0)+arvore(170,444,.85,1.1)+arvore(1010,442,.9,1.2)+arvore(1372,296,1.05,1.3)+arvore(1300,296,.7,1.4))
    o.append(L[16])
    # piezometer
    o.append('<g class="surge" style="animation-delay: 1.3s"><rect x="188" y="366" width="24" height="338" rx="6" fill="#ffffff" opacity=".3"/><rect x="192" y="368" width="16" height="334" rx="4" fill="#e9f3f8" opacity=".5"/>'
             '<rect class="enche" x="194" y="500" width="12" height="200" fill="#3a93c9"/><rect x="194" y="500" width="4" height="200" fill="#7cc2ea"/>'
             '<rect x="188" y="366" width="24" height="338" rx="6" fill="none" stroke="#ffffff" stroke-width="3.5"/><rect x="184" y="358" width="32" height="12" rx="3" fill="#3c4a57"/>'
             '<path d="M178 500h44" stroke="#ffffff" stroke-width="3" stroke-dasharray="6 5"/><path d="M188 704l12 16 12-16z" fill="#dfe6eb"/>'
             '<path d="M190 640h20M190 660h20M190 680h20" stroke="#ffffff" stroke-width="1.5" opacity=".6"/></g>')
    return o

# ---------------- PARTE 3 ----------------
def parte3(tripod):
    o=[]
    G='M0 440H604V600H952V466H1080L1380 252H1440V900H0Z'
    o.append('<clipPath id="chao3"><path d="'+G+'"/></clipPath>')
    o.append(sol(820,130))
    o.append(nuvem(1050,150,.7)); o.append(nuvem(1340,190,.55)); o.append(nuvem(600,190,.5))
    o.append(morros_longe())
    o.append(morros_medios())
    o.append('<g class="sobe" style="animation-delay: 0.08s"><path d="M604 446Q780 440 952 452V600H604Z" fill="#a04a28"/><path d="M604 446Q780 440 952 452V600H604Z" fill="url(#ver2)" opacity=".5"/>'
             '<path d="M604 520Q780 514 952 524M604 560Q780 556 952 564" stroke="#7d3519" stroke-width="3" fill="none" opacity=".35"/>'
             +graos(39,40,610,945,456,596,1.2,3,'#6e2c13',.35)+'<path d="M604 446Q780 440 952 452" stroke="#5c9a45" stroke-width="6" fill="none"/></g>')
    # soil body clipped
    body=('<rect y="200" width="1440" height="700" fill="url(#ver)"/>'
          '<path d="M0 520H700L1440 360V900H0Z" fill="url(#ver2)" opacity=".55"/>'
          '<path d="M0 570Q400 580 720 574T1100 560Q1300 520 1440 500V900H0Z" fill="url(#are)"/>'
          '<path d="M0 572Q400 582 720 576T1100 562Q1300 522 1440 502" stroke="#c4893c" stroke-width="5" fill="none" opacity=".5"/>'
          +graos(31,160,0,1440,250,566,1.5,4,'#7e3317',.42)+graos(32,140,0,1440,580,660,1.2,3,'#b9803a',.55)
          +'<path d="M0 664Q400 676 720 668T1440 640V900H0Z" fill="url(#arg)"/>'+laminas(684,750,16,'#6a4853',.5)
          +'<path d="M0 772Q400 784 720 778T1440 764V900H0Z" fill="url(#roc)"/>'+fendas(33,8,0,1440,786,830)
          +'<path d="M1100 470C1200 400 1300 330 1440 300M1110 520C1210 450 1310 380 1440 350" stroke="#8e3d1e" stroke-width="4" fill="none" opacity=".3"/>'
          +seixos(34,14,0,1440,470,560,.45,.8,['#c79b75','#a77756','#d3b08a']))
    o.append('<g class="sobe" style="animation-delay: 0.1s"><g clip-path="url(#chao3)">'+body+'</g></g>')
    o.append('<path d="M0 444H604M952 470H1080L1380 256H1440" stroke="url(#gra)" stroke-width="14" fill="none" stroke-linejoin="round"/>')
    o.append(borda('M0 452H598M960 478H1084L1384 264H1440','#8e3d1e',5,.4))
    # excavation floor
    o.append('<path d="M612 600H938" stroke="#8f421f" stroke-width="8"/>'+seixos(35,10,620,930,598,606,.35,.55,['#9b958f','#c79b75']))
    o.append('<g class="surge" style="animation-delay: 0.8s">'+tufos(36,16,10,590,lambda x:442)+tufos(37,4,960,1070,lambda x:468)+tufos(38,12,1090,1430,lambda x: 466-(x-1080)*0.713 if x<1380 else 254)+'</g>')
    o.append(arvore(80,444,1.15,1.1)+arvore(1412,256,.95,1.2)+arvore(1018,470,.75,1.3))
    # tie-back and sheet pile
    o.append('<g class="surge" style="animation-delay: 1.0s"><path d="M604 484L446 548" stroke="#3c4a57" stroke-width="5"/><path d="M604 484L446 548" stroke="#6d7d8b" stroke-width="2"/><ellipse cx="438" cy="552" rx="40" ry="12" transform="rotate(-22 438 552)" fill="#8a96a1"/><ellipse cx="434" cy="550" rx="30" ry="6" transform="rotate(-22 434 550)" fill="#a9b4bd"/><rect x="606" y="476" width="10" height="16" rx="2" fill="#3c4a57"/></g>')
    pile='<rect x="598" y="430" width="14" height="300" fill="url(#aco)"/>'
    for y in range(440,730,22): pile+='<path d="M598 %dh14" stroke="#4a5866" stroke-width="2" opacity=".6"/>'%y
    o.append('<g class="desce2" style="animation-delay: 0.8s">'+pile+'<path d="M598 430v300M612 430v300" stroke="#3c4a57" stroke-width="2"/><rect x="588" y="420" width="34" height="16" rx="2" fill="#3c4a57"/><rect x="588" y="420" width="34" height="5" rx="2" fill="#56677a"/></g>')
    arrows=''
    for y in range(452,600,24):
        Lg=18+(y-452)*0.62
        arrows+='M%s %dH588M580 %dl8 6M580 %dl8 -6'%(f(596-Lg-10),y,y-6,y+6)
    o.append('<g class="empx" style="animation-delay: 1.4s" stroke="#fff1e4" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M574 452L482 596Z M574 452V596H482" fill="#ffe1c9" fill-opacity=".22" stroke="none"/><path d="'+arrows+'"/><path d="M572 452L482 596" stroke-dasharray="8 7" stroke-width="3"/></g>')
    # cantilever wall
    o.append('<g class="desce2" style="animation-delay: 0.9s"><rect x="902" y="598" width="154" height="26" rx="2" fill="url(#conc)"/><path d="M936 452H962V600H936Z" fill="url(#conc)"/><rect x="936" y="452" width="7" height="148" fill="#eef1f3"/><rect x="932" y="446" width="34" height="8" rx="2" fill="#9aa4ad"/>'
             '<circle cx="949" cy="520" r="4.5" fill="#3c4a57"/><circle cx="949" cy="566" r="4.5" fill="#3c4a57"/><path d="M902 624h154" stroke="#8d969e" stroke-width="2"/></g>')
    o.append('<g class="surge" style="animation-delay: 1.6s"><path class="flui" d="M944 520q-14 6 -18 26M944 566q-12 6 -16 30" stroke="#8fd0f2" stroke-width="4" stroke-dasharray="6 6" fill="none"/><path d="M962 470V600" stroke="#c9a06a" stroke-width="8" opacity=".55" stroke-dasharray="3 5"/></g>')
    # nails
    nails=''
    for (x,y) in [(1160,409),(1236,355),(1312,301)]:
        nails+='<path d="M%d %dl104 38" stroke="#3c4a57" stroke-width="5" stroke-linecap="round"/><path d="M%d %dl104 38" stroke="#7d8b97" stroke-width="1.8"/><rect x="%d" y="%d" width="8" height="18" rx="2" transform="rotate(-35 %d %d)" fill="#56677a"/>'%(x,y,x,y,x-4,y-9,x,y)
    o.append('<g class="surge" style="animation-delay: 1.2s">'+nails+'</g>')
    o.append('<g class="surge" style="animation-delay: 1.5s"><path d="M1352 266Q1262 560 1094 472" stroke="#ffffff" stroke-width="10" fill="none" opacity=".18"/><path class="flui" d="M1352 266Q1262 560 1094 472" stroke="#ffffff" stroke-width="5" stroke-dasharray="13 9" fill="none"/></g>')
    # tripod (shifted) + pulley, winch, hammer
    tp=tripod.replace('<g class="desce2" style="animation-delay: 1.0s">','<g class="desce2" style="animation-delay: 1.0s"><g transform="translate(-46 0)">',1)
    tp=tp[:-4]+'</g></g>'
    o.append(tp)
    o.append('<g class="surge" style="animation-delay: 1.3s"><circle cx="240" cy="306" r="8" fill="#e79a12"/><circle cx="240" cy="306" r="3" fill="#3c4a57"/><path d="M248 306L300 430" stroke="#3c4a57" stroke-width="2"/>'
             '<circle cx="304" cy="438" r="6" fill="#3c4a57"/></g>')
    o.append('<g class="martelo"><rect x="226" y="380" width="28" height="24" rx="3" fill="#ffb52e"/><rect x="226" y="380" width="28" height="6" rx="3" fill="#ffc95e"/></g>')
    o.append('<g class="surge" style="animation-delay: 1.8s" font-size="15" font-weight="700" fill="#ffffff" stroke="#00000055" stroke-width="3" paint-order="stroke"><text x="262" y="480">N</text><text x="262" y="532">4</text><text x="262" y="592">9</text><text x="262" y="652">17</text><text x="262" y="712">28</text></g>')
    return o

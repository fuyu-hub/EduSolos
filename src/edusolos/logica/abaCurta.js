/**
 * Rótulo curto para a aba de uma foto, tirado do nome dela: o começo, antes do lugar, da data
 * ou do detalhe ("Granito da Colina do Horto, em Juazeiro" vira "Granito da Colina do Horto").
 * No máximo quatro palavras; se o corte deixar uma palavra só, corta menos.
 */
const PALAVRA_FIM = /^(de|da|do|das|dos|e|a|o|um|uma|ao|à|no|na|num|numa|em|com|por|pelo|pela|sob|sobre)$/;
const FORTE =
  / (?:com|em|usad[oa]s?|sobre|sob|para|onde|que|depois|antes|durante|perto|ao|num|numa|no|na|nos|nas|pelo|pela|por|vista|visto|sendo|subindo|drenando|protegendo|compactando|moldando|cravando|instalad[oa]s?|encaixad[oa]s?|empilhad[oa]s?|examinad[oa]s?|abert[oa]s?|partid[oa]|rompid[oa]|inclinad[oa]s|tombad[oa]|trincad[oa]|rachad[oa]) /;
const FRACO = / (?:com|em|usad[oa]s?|sobre|sob|para|onde|que|depois|antes|durante|perto|ao|num|numa|vista|sendo) /;

function corta(texto, re) {
  let w = texto.split(re)[0].trim().split(' ');
  if (w.length > 4) w = w.slice(0, 4);
  while (w.length > 1 && PALAVRA_FIM.test(w[w.length - 1])) w.pop();
  return w.join(' ');
}

export function abaCurta(nome) {
  const base = String(nome || '').split(/[,(:;]| — | – /)[0].trim();
  const a = corta(base, FORTE);
  return a.split(' ').length >= 2 ? a : corta(base, FRACO);
}

/** Rótulos das abas de um cartão; se dois saírem iguais, o cartão usa "Foto 1", "Foto 2"... */
export function abasDe(nomes) {
  const r = nomes.map(abaCurta);
  return new Set(r).size === r.length && r.every(Boolean) ? r : nomes.map((_, i) => 'Foto ' + (i + 1));
}

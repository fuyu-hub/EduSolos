import { apagarRascunho, gravarRascunho, gravarSalvos, lerRascunho, lerSalvos } from './armazenamento.ts';
import { avisar } from './avisos.ts';

const sj = (o) => JSON.stringify(o);
const recorta = (o, chaves) => Object.fromEntries(chaves.map((k) => [k, o[k]]));

/**
 * Dá a uma tela de ferramenta rascunho automático e exemplos guardados que sobrevivem ao recarregar.
 *  ferr: nome da ferramenta (chave no armazenamento)
 *  chaves: partes do estado que são dados digitados
 *  inicio: a função inicio(props) da ferramenta
 * Só restaura quando a ferramenta abre vazia (exemplo "nada"); quem abre um exemplo vê o exemplo.
 */
export function comRascunho(Base, { ferr, chaves, inicio }) {
  return class extends Base {
    constructor(props) {
      super(props);
      const salvos = lerSalvos(ferr);
      const base = inicio(props || {});
      let rest = null;
      if ((props || {}).exemplo === 'nada') {
        const r = lerRascunho(ferr);
        if (r && typeof r === 'object' && chaves.every((k) => k in r)) rest = recorta(r, chaves);
      }
      this._i = { ...base, ...(rest || {}), meus: salvos };
      this._vazio = sj(recorta(inicio({ exemplo: 'nada' }), chaves));
      this._restaurou = !!rest;
      this._timer = null;
    }
    componentDidMount() {
      if (super.componentDidMount) super.componentDidMount();
      if (this._restaurou) avisar('Rascunho restaurado. Use Limpar para começar do zero.', 2600);
    }
    componentDidUpdate(prevProps, prevState) {
      if (super.componentDidUpdate) super.componentDidUpdate(prevProps, prevState);
      const atual = { ...this._i, ...this.state },
        ant = { ...this._i, ...prevState };
      if (chaves.some((k) => atual[k] !== ant[k])) {
        clearTimeout(this._timer);
        this._timer = setTimeout(() => {
          const d = recorta({ ...this._i, ...this.state }, chaves);
          if (sj(d) === this._vazio) apagarRascunho(ferr);
          else gravarRascunho(ferr, d);
        }, 400);
      }
      if (atual.meus !== ant.meus) {
        gravarSalvos(ferr, atual.meus);
        const a = ant.meus.length,
          n = atual.meus.length;
        if (n > a) avisar('Guardado como “' + atual.meus[n - 1].nome + '”.');
        else if (n < a) avisar('Exemplo excluído.');
        else avisar('Exemplo atualizado.');
      }
    }
    componentWillUnmount() {
      if (this._timer) {
        clearTimeout(this._timer);
        const d = recorta({ ...this._i, ...this.state }, chaves);
        if (sj(d) === this._vazio) apagarRascunho(ferr);
        else gravarRascunho(ferr, d);
      }
      if (super.componentWillUnmount) super.componentWillUnmount();
    }
    renderVals() {
      const t = super.renderVals(),
        meus = { ...this._i, ...this.state }.meus,
        n = meus.length;
      if (!n || !t.exemplos) return { ...t, salvos: [] };
      const lista = t.exemplos.slice(t.exemplos.length - n);
      return {
        ...t,
        exemplos: t.exemplos.slice(0, t.exemplos.length - n),
        salvos: lista.map((x, i) => ({
          nome: x.nome,
          txt: x.txt,
          cor: x.cor,
          ir: x.ir,
          edita: (info) => this.setState({ meus: meus.map((m, j) => (j === i ? { ...m, nome: info.nome, txt: info.txt, cor: info.cor } : m)) }),
          apaga: () => this.setState({ meus: meus.filter((_, j) => j !== i) }),
        })),
      };
    }
  };
}

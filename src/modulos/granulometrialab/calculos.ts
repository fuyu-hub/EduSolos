/**
 * Módulo para Análise Granulométrica de Solos
 * Calcula curva granulométrica, parâmetros característicos e classificação
 * 
 * Referências:
 * - NBR 7181 - Análise Granulométrica
 * - ASTM D422 - Particle-Size Analysis of Soils
 */

import type {
  GranulometriaInput,
  GranulometriaOutput,
  PontoGranulometrico,
  PeneiramentoGrosso,
  PeneiramentoFino,
} from './types';
import { classificarUSCS } from '@/lib/calculations/classificacao-uscs';
import { classificarHRB } from '@/lib/calculations/classificacao-hrb';

const EPSILON = 1e-9;

// Limites de tamanho de partículas (mm) - ABNT NBR 7181
const LIMITE_PENEIRA_4 = 4.8; // Separação pedregulho/areia (Nº 4)
const LIMITE_PENEIRA_200 = 0.075; // Separação areia/finos (Nº 200)

/**
 * Calcula os resultados do peneiramento grosso
 * PR = (MR/MTS).100
 * PP = 100 - PR
 */
/**
 * Calcula os resultados do peneiramento grosso (até #10)
 * PR = (MR/MTS_Grosso).100
 * PP = 100 - PR
 */
function calcularPeneiramentoGrosso(grosso: PeneiramentoGrosso): PontoGranulometrico[] {
  // Ordenar peneiras por abertura (decrescente)
  const peneiras_ordenadas = [...grosso.peneiras].sort((a, b) => b.abertura - a.abertura);

  // Calcular porcentagens retidas e passantes
  const dados_granulometricos: PontoGranulometrico[] = [];
  let massa_acumulada = 0.0;

  for (const peneira of peneiras_ordenadas) {
    massa_acumulada += peneira.massa_retida;

    // PR = (MR_Acumulada/MTS_Grosso).100
    // PP = 100 - PR
    const porc_retida_acum = (massa_acumulada / grosso.massa_total_seca) * 100;
    const porc_retida = (peneira.massa_retida / grosso.massa_total_seca) * 100;
    const porc_passante = 100 - porc_retida_acum;

    dados_granulometricos.push({
      peneira: peneira.peneira,
      abertura: peneira.abertura,
      massa_retida: peneira.massa_retida,
      porc_retida: Number(porc_retida.toFixed(2)),
      porc_retida_acum: Number(porc_retida_acum.toFixed(2)),
      porc_passante: Number(porc_passante.toFixed(2)),
    });
  }

  return dados_granulometricos;
}

/**
 * Calcula os resultados do peneiramento fino
 * Pr = (Mr/MSPF).100
 * Pp = (100 - Pr).N
 */
/**
 * Calcula os resultados do peneiramento fino (passando #10)
 * Pp_Fino = 100 - (MR_Acumulada_Fino / MTS_Fino * 100)
 * Pp_Total = Pp_Fino * (N10 / 100)
 */
function calcularPeneiramentoFino(fino: PeneiramentoFino, fator_n: number): PontoGranulometrico[] {
  // Ordenar peneiras por abertura (decrescente)
  const peneiras_ordenadas = [...fino.peneiras].sort((a, b) => b.abertura - a.abertura);

  // Calcular porcentagens retidas e passantes
  const dados_granulometricos: PontoGranulometrico[] = [];
  let massa_acumulada = 0.0;

  // Usar massa_total_seca do fino se disponível, senão massa_fina_seca (compatibilidade)
  const massa_total_fino = fino.massa_total_seca || fino.massa_fina_seca || 0;

  if (massa_total_fino <= EPSILON) {
    return [];
  }

  for (const peneira of peneiras_ordenadas) {
    massa_acumulada += peneira.massa_retida;

    // Pr_Fino = (Mr/MTS_Fino).100
    const porc_retida_fina = (peneira.massa_retida / massa_total_fino) * 100;
    const porc_retida_acum_fina = (massa_acumulada / massa_total_fino) * 100;

    // Pp_Fino = 100 - Pr_Acum_Fino
    const porc_passante_fina = 100 - porc_retida_acum_fina;

    // Pp_Total = Pp_Fino * N (fator_n já é fração passante na #10)
    // Harmonizar retida e retida acumulada para a base total (mesma base do passante)
    const porc_retida_total = porc_retida_fina * fator_n;
    const porc_passante_total = Math.max(0, porc_passante_fina * fator_n);
    const porc_retida_acum_total = Math.max(0, 100 - porc_passante_total);

    dados_granulometricos.push({
      peneira: peneira.peneira,
      abertura: peneira.abertura,
      massa_retida: peneira.massa_retida,
      porc_retida: Number(porc_retida_total.toFixed(2)),
      porc_retida_acum: Number(porc_retida_acum_total.toFixed(2)),
      porc_passante: Number(porc_passante_total.toFixed(2)),
    });
  }

  return dados_granulometricos;
}

/**
 * Calcula o fator N (fração que a massa fina representa do total)
 * N = porcentagem passante na peneira #10 / 100
 */
function calcularFatorN(dados_grosso: PontoGranulometrico[]): number {
  // Encontrar a porcentagem passante na peneira #10 (2.0mm)
  for (const ponto of dados_grosso) {
    if (Math.abs(ponto.abertura - 2.0) < 0.1) {
      return ponto.porc_passante / 100;
    }
  }

  // Se não encontrar exatamente, interpolar
  return interpolarPassante(dados_grosso, 2.0) / 100;
}

/**
 * Calcula o teor de umidade se não fornecido
 * w = ((MTU - MTS) / MTS) * 100
 */
function calcularTeorUmidade(mtu: number, mts: number): number {
  return ((mtu - mts) / mts) * 100;
}

export function calcularGranulometria(dados: GranulometriaInput): GranulometriaOutput {
  try {
    // Validação básica
    if (dados.peneiramento_grosso.massa_total_seca <= EPSILON) {
      throw new Error('Erro: Massa total seca deve ser maior que zero.');
    }

    // Calcular teor de umidade se não fornecido
    let teor_umidade = dados.peneiramento_grosso.teor_umidade;
    if (teor_umidade === undefined) {
      teor_umidade = calcularTeorUmidade(
        dados.peneiramento_grosso.massa_total_umida,
        dados.peneiramento_grosso.massa_total_seca
      );
    }

    // Calcula o peneiramento grosso
    const dados_grosso = calcularPeneiramentoGrosso(dados.peneiramento_grosso);

    // Calcula o fator N (fração que a massa fina representa do total)
    const fator_n = calcularFatorN(dados_grosso);

    // Calcula o peneiramento fino se existir
    let dados_fino: PontoGranulometrico[] = [];
    if (dados.peneiramento_fino) {
      const n_efetivo = dados.peneiramento_fino.fator_n ?? fator_n;
      const fino_com_n = {
        ...dados.peneiramento_fino,
        fator_n: n_efetivo,
      };
      dados_fino = calcularPeneiramentoFino(fino_com_n, n_efetivo);
    }

    // Combina e reordena os dados do peneiramento grosso e fino por abertura decrescente
    const dados_granulometricos = [...dados_grosso, ...dados_fino].sort(
      (a, b) => b.abertura - a.abertura
    );

    // Calcular percentuais de pedregulho, areia e finos
    const percentagens = calcularPercentuaisGranulometricos(dados_granulometricos);

    // Calcular D10, D30, D60 por interpolação
    const d10 = calcularDiametroCaracteristico(dados_granulometricos, 10);
    const d30 = calcularDiametroCaracteristico(dados_granulometricos, 30);
    const d60 = calcularDiametroCaracteristico(dados_granulometricos, 60);

    // Calcular coeficientes de uniformidade e curvatura
    const [cu, cc] = calcularCoeficientes(d10, d30, d60);

    // Integração com classificação USCS
    let classificacao_uscs: string | undefined;
    let descricao_uscs: string | undefined;

    // Integração com classificação HRB
    let classificacao_hrb: string | undefined;
    let grupo_hrb: string | undefined;
    let subgrupo_hrb: string | undefined;
    let indice_grupo_hrb: number | undefined;
    let descricao_hrb: string | undefined;
    let avaliacao_subleito_hrb: string | undefined;

    if (percentagens.finos !== undefined) {
      // Calcular IP se LL e LP foram fornecidos
      let ip: number | undefined;
      if (dados.ll !== undefined && dados.lp !== undefined) {
        // Sanitização: Se LP = 0 (usuário indica NP) ou LP > LL (impossível fisicamente), IP = 0
        if (dados.lp === 0 || dados.lp > dados.ll) {
          ip = 0;
        } else {
          ip = dados.ll - dados.lp;
          if (ip < 0) ip = 0;
        }
      }

      // Classificação USCS
      try {
        const resultado_uscs = classificarUSCS({
          pass_peneira_200: percentagens.finos,
          pass_peneira_4: (percentagens.finos ?? 0) + (percentagens.areia ?? 0),
          ll: dados.ll,
          ip,
          Cu: cu,
          Cc: cc,
          is_organico_fino: false,
          is_altamente_organico: false,
        });

        if (!resultado_uscs.erro) {
          classificacao_uscs = resultado_uscs.classificacao;
          descricao_uscs = resultado_uscs.descricao;
        }
      } catch (e) {
        console.warn('Não foi possível classificar USCS:', e);
      }

      // Classificação HRB
      try {
        const min_abertura = dados_granulometricos.length > 0
          ? dados_granulometricos[dados_granulometricos.length - 1].abertura
          : Infinity;
        const max_abertura = dados_granulometricos.length > 0
          ? dados_granulometricos[0].abertura
          : -Infinity;

        const pass_10 = max_abertura < 2.0 - 0.1
          ? 100.0
          : min_abertura <= 2.0 + 0.1
            ? interpolarPassante(dados_granulometricos, 2.0)
            : undefined; // Peneira #10 não atingida

        const pass_40 = max_abertura < 0.42 - 0.05
          ? 100.0
          : min_abertura <= 0.42 + 0.05
            ? interpolarPassante(dados_granulometricos, 0.42)
            : undefined; // Peneira #40 não atingida

        const resultado_hrb = classificarHRB({
          pass_peneira_200: percentagens.finos,
          pass_peneira_40: pass_40,
          pass_peneira_10: pass_10,
          ll: dados.ll,
          ip,
        });

        if (!resultado_hrb.erro) {
          classificacao_hrb = resultado_hrb.classificacao;
          grupo_hrb = resultado_hrb.grupo_principal;
          subgrupo_hrb = resultado_hrb.subgrupo;
          indice_grupo_hrb = resultado_hrb.indice_grupo;
          descricao_hrb = resultado_hrb.descricao;
          avaliacao_subleito_hrb = resultado_hrb.avaliacao_subleito;
        }
      } catch (e) {
        console.warn('Não foi possível classificar HRB:', e);
      }
    }

    return {
      dados_granulometricos,
      percentagem_pedregulho: percentagens.pedregulho,
      percentagem_areia: percentagens.areia,
      percentagem_finos: percentagens.finos,
      d10,
      d30,
      d60,
      coef_uniformidade: cu,
      coef_curvatura: cc,
      classificacao_uscs,
      descricao_uscs,
      classificacao_hrb,
      grupo_hrb,
      subgrupo_hrb,
      indice_grupo_hrb,
      descricao_hrb,
      avaliacao_subleito_hrb,
    };
  } catch (error) {
    return {
      dados_granulometricos: [],
      erro: error instanceof Error ? error.message : 'Erro: Erro na análise granulométrica',
    };
  }
}

function calcularPercentuaisGranulometricos(dados: PontoGranulometrico[]): {
  pedregulho: number | undefined;
  areia: number | undefined;
  finos: number | undefined;
} {
  // Encontrar porcentagem passante na peneira #4 (4.76mm)
  let passante_4: number | undefined;
  for (const ponto of dados) {
    if (Math.abs(ponto.abertura - LIMITE_PENEIRA_4) < 0.1) {
      passante_4 = ponto.porc_passante;
      break;
    }
  }

  // Interpolar se necessário (não assumir menor peneira grossa como #4 se não alcançou #4)
  if (passante_4 === undefined) {
    if (dados.every((p) => p.abertura > LIMITE_PENEIRA_4)) {
      passante_4 = undefined;
    } else if (dados.every((p) => p.abertura < LIMITE_PENEIRA_4)) {
      passante_4 = 100.0;
    } else {
      passante_4 = interpolarPassante(dados, LIMITE_PENEIRA_4);
    }
  }

  // Encontrar porcentagem passante na peneira #200 (0.075mm)
  let passante_200: number | undefined;
  for (const ponto of dados) {
    if (Math.abs(ponto.abertura - LIMITE_PENEIRA_200) < 0.01) {
      passante_200 = ponto.porc_passante;
      break;
    }
  }

  if (passante_200 === undefined) {
    if (dados.every((p) => p.abertura > LIMITE_PENEIRA_200)) {
      // Não assumir a menor peneira grossa como #200
      passante_200 = undefined;
    } else if (dados.every((p) => p.abertura < LIMITE_PENEIRA_200)) {
      passante_200 = 100.0;
    } else {
      passante_200 = interpolarPassante(dados, LIMITE_PENEIRA_200);
    }
  }

  // Calcular percentuais
  const perc_pedregulho =
    passante_4 !== undefined ? Number((100.0 - passante_4).toFixed(2)) : undefined;
  const perc_finos = passante_200 !== undefined ? Number(passante_200.toFixed(2)) : undefined;

  let perc_areia: number | undefined;
  if (passante_4 !== undefined && passante_200 !== undefined) {
    perc_areia = Number((passante_4 - passante_200).toFixed(2));
  }

  return {
    pedregulho: perc_pedregulho,
    areia: perc_areia,
    finos: perc_finos,
  };
}

function interpolarPassante(dados: PontoGranulometrico[], abertura_alvo: number): number {
  if (dados.length === 0) {
    return 100.0;
  }

  const ordenados = [...dados].sort((a, b) => b.abertura - a.abertura);

  if (abertura_alvo > ordenados[0].abertura) {
    return 100.0;
  }
  if (Math.abs(abertura_alvo - ordenados[0].abertura) < EPSILON) {
    return ordenados[0].porc_passante;
  }
  const ultimo = ordenados[ordenados.length - 1];
  if (abertura_alvo <= ultimo.abertura) {
    return ultimo.porc_passante;
  }

  for (let i = 0; i < ordenados.length - 1; i++) {
    const p1 = ordenados[i];
    const p2 = ordenados[i + 1];

    // Verifica se a abertura alvo está entre os dois pontos
    if (p1.abertura >= abertura_alvo && abertura_alvo >= p2.abertura) {
      if (
        Math.abs(p1.abertura - p2.abertura) < EPSILON ||
        p1.abertura <= EPSILON ||
        p2.abertura <= EPSILON ||
        abertura_alvo <= EPSILON
      ) {
        return p1.porc_passante;
      }

      // Interpolação logarítmica em log10(D)
      const log_d1 = Math.log10(p1.abertura);
      const log_d2 = Math.log10(p2.abertura);
      const log_alvo = Math.log10(abertura_alvo);

      const passante =
        p2.porc_passante +
        ((p1.porc_passante - p2.porc_passante) * (log_alvo - log_d2)) /
        (log_d1 - log_d2);

      return passante;
    }
  }

  return ultimo.porc_passante;
}

function calcularDiametroCaracteristico(
  dados: PontoGranulometrico[],
  percentual_passante: number
): number | undefined {
  if (dados.length < 2) {
    return undefined;
  }

  for (let i = 0; i < dados.length - 1; i++) {
    const p1 = dados[i];
    const p2 = dados[i + 1];

    // Verifica se o percentual está entre os dois pontos
    if (p1.porc_passante >= percentual_passante && percentual_passante >= p2.porc_passante) {
      // Interpolação logarítmica
      if (Math.abs(p1.porc_passante - p2.porc_passante) < EPSILON) {
        return Number(Math.sqrt(p1.abertura * p2.abertura).toFixed(4));
      }

      // Converter aberturas para escala logarítmica
      const log_d1 = Math.log10(p1.abertura);
      const log_d2 = Math.log10(p2.abertura);

      // Interpolação linear no espaço logarítmico
      const log_diametro =
        log_d2 +
        ((log_d1 - log_d2) * (percentual_passante - p2.porc_passante)) /
        (p1.porc_passante - p2.porc_passante);

      const diametro = Math.pow(10, log_diametro);

      return Number(diametro.toFixed(4));
    }
  }

  return undefined;
}

function calcularCoeficientes(
  d10: number | undefined,
  d30: number | undefined,
  d60: number | undefined
): [number | undefined, number | undefined] {
  let cu: number | undefined;
  let cc: number | undefined;

  // Calcular Cu
  if (d10 !== undefined && d60 !== undefined && d10 > EPSILON) {
    cu = Number((d60 / d10).toFixed(2));
  }

  // Calcular Cc
  if (d10 !== undefined && d30 !== undefined && d60 !== undefined) {
    if (d10 > EPSILON && d60 > EPSILON) {
      cc = Number(((d30 * d30) / (d10 * d60)).toFixed(2));
    }
  }

  return [cu, cc];
}


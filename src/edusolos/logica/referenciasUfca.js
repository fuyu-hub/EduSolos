/*
 * Trabalhos da Profa. Ana Patrícia Nunes Bandeira (UFCA), dela ou com orientação dela, mostrados nas Referências de cada tópico.
 * Título, autoria e ano conferidos na folha de rosto, na página da revista ou no registro do DOI em 26/12/2026.
 * Exceção: caracterizacao2012 e fundacoes2015 vêm da lista de referências de Xavier (2018), sem link.
 */
const UFCA = 'https://proder.ufca.edu.br/wp-content/uploads/sites/19/';

const TRABALHOS = {
  camaragibe2003: {
    texto: 'Bandeira, A. P. N. Mapa de risco de erosão e escorregamento das encostas com ocupações desordenadas no município de Camaragibe-PE. Dissertação (Mestrado). Recife: UFPE, 2003.',
    link: 'https://repositorio.ufpe.br/bitstream/123456789/5797/1/arquivo6627_1.pdf',
  },
  recife2010: {
    texto: 'Bandeira, A. P. N. Parâmetros técnicos para gerenciamento de áreas de riscos de escorregamentos de encostas na região metropolitana do Recife. Tese (Doutorado). Recife: UFPE, 2010.',
    link: 'https://repositorio.ufpe.br/bitstream/123456789/5126/1/arquivo2391_1.pdf',
  },
  caracterizacao2012: {
    texto: 'Bandeira, A. P. N.; Souza Neto, J. B.; Melo, C. E.; Moreira, E. B. Caracterização de solos colapsíveis no município de Juazeiro do Norte, interior do Ceará. Em: XVI COBRAMSEG. Porto de Galinhas, 2012.',
  },
  chuva2015: {
    texto: 'Bandeira, A. P. N.; Coutinho, R. Q. Critical rainfall parameters: proposed landslide warning system for the Metropolitan Region of Recife, PE, Brazil. Soils and Rocks, v. 38, n. 1, p. 27-48, 2015.',
    link: 'https://doi.org/10.28927/sr.381027',
  },
  fundacoes2015: {
    texto: 'Bandeira, A. P. N.; Souza Neto, J. B.; Melo, C. E. Avaliação do colapso de solos não saturados para dimensionamento de fundações superficiais. Fundações e Obras Geotécnicas, v. 53, p. 50-56, 2015.',
  },
  crato2016: {
    texto: 'Rolim, J. I. D.; Bandeira, A. P. N. Estudo de um solo colapsível no município do Crato-CE. Em: XVIII COBRAMSEG. Belo Horizonte, 2016.',
    link: 'https://doi.org/10.20906/cps/cb-02-0034',
  },
  cinturao2016: {
    texto: 'Barbosa, H. T.; Guilherme, L. C.; Bandeira, A. P. N. Identificação de potenciais de colapso de solos de um trecho da obra do Cinturão das Águas do Ceará. Em: XVIII COBRAMSEG. Belo Horizonte, 2016.',
    link: 'https://doi.org/10.20906/cps/cb-02-0024',
  },
  riscos2016: {
    texto: 'Bandeira, A. P. N.; Nunes, P. H. S.; Lima, M. G. S. Gerenciamento de riscos ambientais em municípios da região metropolitana do Cariri (Ceará). Ambiente & Sociedade, v. 19, n. 4, p. 81-100, 2016.',
  },
  xavier2018: {
    texto: 'Xavier, J. M. Estudo do comportamento geotécnico de um solo colapsível voltado para fundações superficiais. Dissertação (Mestrado). Recife: UFPE, 2018. Coorientação de A. P. N. Bandeira.',
    link: 'https://repositorio.ufpe.br/handle/123456789/32583',
  },
  macedo2019: {
    texto: 'Macêdo, C. C. A. Diagnóstico da erodibilidade e da qualidade hídrica em uma unidade de conservação municipal. Dissertação (Mestrado). Crato: UFCA, 2019. Orientação de A. P. N. Bandeira.',
    link: 'https://sites.ufca.edu.br/proder/wp-content/uploads/sites/19/2020/11/CICERA-CAMILA-ALVES-MACEDO.pdf',
  },
  timbaubas2021: {
    texto: 'Bandeira, A. P. N.; Macedo, C. C. A.; Clarindo, G. S.; Lima, M. G. S.; Souza Neto, J. B. Assessment of potential surface degradation resulting from erosion processes in environmentally protected area. Soils and Rocks, v. 44, n. 1, 2021.',
    link: 'https://doi.org/10.28927/sr.2021.052420',
  },
  juazeiro2021: {
    texto: 'Pinto, S. L. Mapa de suscetibilidade à erosão do município de Juazeiro do Norte/CE. Dissertação (Mestrado). Crato: UFCA, 2021. Orientação de A. P. N. Bandeira.',
    link: UFCA + '2022/12/2021_PINTO_S.L._Dissertacao_Mestrado_Carta_Suscetibilidade_JDO_compressed.pdf',
  },
  moreira2022: {
    texto: 'Moreira, P. B. A. Degradação de ambientes aquáticos: impactos da erosão na qualidade da água em uma unidade de conservação. Dissertação (Mestrado). Crato: UFCA, 2022. Coorientação de A. P. N. Bandeira.',
    link: UFCA + '2023/10/DISSERTACAO_PB_COMPLETA.pdf',
  },
  conhecimento2024: {
    texto: 'Pinto, J. A.; Bandeira, A. P. N.; Carvalho, J. C. Conhecimento do engenheiro e da comunidade sobre os solos colapsíveis e expansivos. Em: XXI COBRAMSEG. Balneário Camboriú, 2024.',
    link: 'https://doi.org/10.47094/cobramseg2024/742',
  },
  ce292: {
    texto: 'Freitas, R. R.; Pinto, J. A.; Bandeira, A. P. N. Análise do potencial de erodibilidade de solo de um talude da rodovia CE-292. International Journal of Professional Business Review, v. 10, n. 4, e05443, 2025.',
    link: 'https://doi.org/10.26668/businessreview/2025.v10i4.5443',
  },
  naoSaturados2025: {
    texto: 'Gitirana, G. F. N.; Bandeira, A. P. N. et al. Advances in unsaturated soils mechanics and technology in Brazil. Soils and Rocks, v. 48, n. 3, e2025009625, 2025.',
    link: 'https://doi.org/10.28927/sr.2025.009625',
  },
};

/** Trabalhos que tratam do assunto de cada tópico. */
const POR_TOPICO = {
  origem: ['juazeiro2021', 'recife2010'],
  indices: ['caracterizacao2012', 'xavier2018'],
  classificacao: ['caracterizacao2012', 'timbaubas2021'],
  consistencia: ['conhecimento2024', 'moreira2022'],
  investigacao: ['xavier2018', 'recife2010'],
  compactacao: ['cinturao2016', 'crato2016'],
  tensoes: ['naoSaturados2025', 'ce292'],
  hidraulica: ['xavier2018', 'macedo2019'],
  recalques: ['fundacoes2015', 'crato2016', 'xavier2018'],
  cisalhamento: ['ce292', 'recife2010'],
  tipos: ['conhecimento2024', 'crato2016', 'naoSaturados2025'],
  empuxo: ['camaragibe2003'],
  muros: ['camaragibe2003', 'recife2010'],
  taludes: ['timbaubas2021', 'ce292', 'juazeiro2021', 'riscos2016', 'chuva2015', 'recife2010', 'camaragibe2003'],
};

export const referenciasUfca = (topico) => (POR_TOPICO[topico] ?? []).map((k) => TRABALHOS[k]);

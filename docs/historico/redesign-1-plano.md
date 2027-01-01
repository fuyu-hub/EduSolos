> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# Plano do redesign

## 1. Objetivo

O EduSolos passa a ser um app para aprender Mecânica dos Solos, sem perder o uso em laboratório e em aula. Público: alunos, professores e quem precisa tratar dados de ensaio.

## 2. Decisões

| Modo | Para quê | Como é |
|---|---|---|
| **Aprender** | Entender | Resumo curto e uma figura para mexer |
| **Calcular** | Resolver com dados próprios | Dados de um lado, resultado e gráfico do outro |
| **Ensaiar** | Praticar | Bancada vista de cima, com os gestos feitos pela pessoa |

- Os modos são escolhidos no Início e ficam no menu.
- O Início sorteia uma de seis perguntas a cada visita, sem repetir a anterior.
- **Nenhuma tela mostra contas nem como são feitas.**
- **Gráficos acompanham a largura do cartão e nunca ficam comprimidos.**
- Granulometria tem versão simplificada e completa.
- Compactação usa sempre a parábola com todos os pontos.
- Tema claro e escuro.
- Livros, normas e conteúdo do Aprender: o Samuel vai reunir.
- Fora do escopo: gerador de exercícios, cenários A/B e atividades de prática.

## 3. Mapa das telas

```
/                       Início                      pronta
/aprender               13 tópicos em 3 partes      pronta
/aprender/indices       Índices e limites           pronta
/aprender/...           Outros 11 tópicos           a fazer
/calcular               Conta rápida e ferramentas  pronta
/indices-limites        Ferramenta                  pronta
/granulometria          Ferramenta                  pronta
/compactacao            Ferramenta                  pronta
/tensoes                Ferramenta                  pronta
/acrescimo-tensoes      Ferramenta                  pronta
/recalque-adensamento   Ferramenta                  pronta
(novo)                  Cisalhamento                a fazer
/ensaiar                Laboratório 3D              pronta
(sem rota)            Ensaios dentro do 3D        1 e 2 jogáveis
```

## 4. Ordem sugerida

| Etapa | O que fazer | Termina quando |
|---|---|---|
| 1 | Colocar as telas no projeto atual | Dá para usar as seis ferramentas pelo menu novo |
| 2 | Guardar no navegador o que a pessoa digita | Recarregar a página não apaga nada |
| 3 | Ligar Tensões, Acréscimo e Recalque | O Recalque usa o perfil e a carga da pessoa |
| 4 | Testar com colegas e um professor | Os problemas encontrados foram corrigidos |
| 5 | Aprender, um assunto por vez | Cada assunto tem resumo e figura |
| 6 | Cisalhamento | Os sete assuntos estão em Calcular |
| 7 | Ligar o solo escolhido à bancada e criar Peneiramento e Proctor | Um solo passa por quatro ensaios |
| 8 | Permeabilidade e redes de fluxo | – |

## 5. Plano futuro

| Ferramenta | O que a pessoa faz |
|---|---|
| **SPT** | Crava o amostrador, conta os golpes a cada 15 cm e monta o perfil |
| **Erros de ensaio** | Liga um erro (tara trocada, solo mal seco, golpe a menos) e vê o resultado mudar |
| **Modo projetor** | Usa a tela em aula, com letras grandes e controle por teclado |
| **Estabilidade de taludes** | Talude infinito, Culmann e fatias |

## 6. Decisões em aberto

1. Recalque: dividir sozinho as camadas grossas ou deixar no botão.
2. Tensões: as quatro escolhas de cálculo (`4-decisoes-redesign.md`, seção 5).
3. Acréscimo: se as quatro cargas são as feitas no site.
4. Símbolo do app. O ícone atual é do visual antigo.
5. Como a bancada 3D entra no app: página à parte, como está, ou componente React.

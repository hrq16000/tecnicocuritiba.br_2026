# Status de execução

Registro incremental conforme AGENTS.md. Atualizar o delta ao retomar; evidências históricas não provam publicação atual.

## Rodada 20 — checkpoint de continuidade (30/11/2026)

### Feito / evidências
- AGENTS.md e contrato do motor/CRM integrados à main. Main consultada: `7f491abc8d3616fdc48ccbd941df055218f470f4` (continuidade documental).
- Localidade digitável no funil existente implementada na [PR #86](https://github.com/hrq16000/tecnicocuritiba.br_2026/pull/86), HEAD `a394de57a7e79cba1d771a5b3870e2a84d1b5ff6`. Homologação dirigida anterior em 390/768/1440 com busca e seleção de localidade; [unit + integration PASS](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46303563303). Evidência histórica complementar: [registro da PR](https://github.com/hrq16000/tecnicocuritiba.br_2026/pull/86#issuecomment-7267406310).

### Em andamento / bloqueios
- PR #86 aberta, não integrada. Build bloqueado no passo Freeze V2 (20 drifts residuais registrados anteriormente); Lighthouse/E2E dependentes ficaram skipped. [Gate /empresas mobile](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46303563406) falhou; amostras anteriores 3544,68 / 3613,44 / 3540,62 ms contra o teto obrigatório de 3500 ms.
- Próxima ação: identificar os drifts efetivos e reconciliar apenas alterações justificadas; medir /empresas e remover a causa de LCP sem reduzir threshold, sacrificar apresentação ou resselar alterações desconhecidas. Reexecutar somente gates afetados, validar merge e domínio oficial/produção. Preservar PRs #83–85 e não sobrepor trabalho paralelo.
- Produção: sem confirmação de publicação da #86; não houve novo deploy nesta etapa. Rollback: manter a versão publicada anterior até aprovação de todos os gates. Não iniciar M1–M6 antes do fechamento visual.

### Delta de diagnóstico dirigido — 30/11/2026

- [Log do Lighthouse /empresas](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46303563406): 16/16 testes de SSR/CTAs e 3/3 testes de localidade (390/768/1440) passaram antes da falha LCP. O diagnóstico Playwright identificou o parágrafo da proposta de triagem empresarial (`P.text-muted-foreground.text-lg.mb-6`) como maior elemento visível, não uma fotografia. Investigar caminho crítico de estilos/fontes/SSR, sem esconder texto nem reduzir legibilidade. LCP do diagnóstico sem throttling não deve ser confundido com o gate Lighthouse de 3500 ms.
- [Artefato freeze-v2-drift](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46303563303/artifacts/15327418204): 20 mudanças públicas sem registro no selo. Lista íntegra registrada no log:
- ALTERADO src/components/cidade/CidadeLandingLayout.tsx
- ALTERADO src/components/home/HeroPremium.tsx
- ADICIONADO src/components/servico/RespostasConversacionais.tsx
- ALTERADO src/components/servico/ServicoLandingLayout.tsx
- ALTERADO src/components/servico/SuporteEmpresarialBlocos.tsx
- ALTERADO src/components/servico/SuporteModalidadesSection.tsx
- ALTERADO src/data/blogPostsContent.tsx
- ALTERADO src/lib/bairroLinks.ts
- ADICIONADO src/lib/conversacional.ts
- ADICIONADO src/lib/enrichmentStatus.ts
- ALTERADO src/lib/fichaComercial.ts
- ALTERADO src/lib/funnel/triageConfig.ts
- ALTERADO src/lib/funnel/triageMachine.ts
- ALTERADO src/lib/politicaComercial.ts
- ALTERADO src/lib/precosConfig.ts
- ALTERADO src/lib/triagePreset.ts
- ALTERADO src/pages/ArrumarPC.tsx
- ALTERADO src/pages/PrecosEPoliticas.tsx
- ALTERADO src/pages/Servicos.tsx
- ALTERADO src/pages/servicos/ServicoCore.tsx
- Reconciliar cada mudança com o histórico e a intervenção legítima, incluindo regras comerciais/preços; não resselar em lote. Nenhum arquivo funcional modificado neste delta.

### Origem dos 20 drifts — 30/11/2026

- Conferência incremental: nenhum dos vinte caminhos consta no diff integral da PR #86 (HEAD `a394de57a7e79cba1d771a5b3870e2a84d1b5ff6`). São mudanças preexistentes na base/histórico da main, não introduzidas pelo trabalho de localidade. Último commit localizado por arquivo na main:
- [`b1d79bff`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/b1d79bffc8547f6adffc632bd49d0515f8ef1c47): `src/components/cidade/CidadeLandingLayout.tsx`.
- [`1a22a3a8`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/1a22a3a829204db220694a8da943432ae7a9f95d): `src/components/home/HeroPremium.tsx`.
- [`bfda0104`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/bfda0104976fbd03155ac99ef6bb8e692b56f71d): `src/components/servico/RespostasConversacionais.tsx`, `src/components/servico/ServicoLandingLayout.tsx`, `src/lib/conversacional.ts`, `src/pages/servicos/ServicoCore.tsx`.
- [`5747f1c1`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/5747f1c1fdb98d6c35978ebfa68e803a3544eec4): `src/components/servico/SuporteEmpresarialBlocos.tsx`, `src/components/servico/SuporteModalidadesSection.tsx`, `src/lib/politicaComercial.ts`, `src/pages/PrecosEPoliticas.tsx`.
- [`16106c47`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/16106c473a8d1bc8ac9811f3cfdbaefe01ac802c): `src/data/blogPostsContent.tsx`.
- [`20ef2d5d`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/20ef2d5d8884c66220af9fb52f74ced6abbc279a): `src/lib/bairroLinks.ts`.
- [`990b743a`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/990b743ab70f05c415578d5f11a38dc57e493a32): `src/lib/enrichmentStatus.ts`, `src/lib/fichaComercial.ts`, `src/lib/triagePreset.ts`, `src/pages/ArrumarPC.tsx`, `src/pages/Servicos.tsx`.
- [`18ad18ec`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/18ad18ecefcfdd6cbdde03511c577f9a6ca33b61): `src/lib/funnel/triageConfig.ts`, `src/lib/funnel/triageMachine.ts`.
- [`073e6402`](https://github.com/hrq16000/tecnicocuritiba.br_2026/commit/073e64023ed970a61b335f4aae0e207386656ce2): `src/lib/precosConfig.ts`.
- Conclusão de escopo: manter a PR #86 e seu QA; a legitimação desses 20 drifts exige revisão dos responsáveis pelas mudanças originais, especialmente preços, modalidades, conteúdo comercial e triagem. Não resselar em lote, não desligar Freeze V2 e não elevar o teto LCP. Gate /empresas permanece separado. Sem alteração de runtime ou promoção de produção neste registro.

### Perfil Lighthouse empresarial — 30/11/2026
- Recuperado [artefato 15327151380](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46303563406/artifacts/15327151380) do HEAD `a394de57a7e79cba1d771a5b3870e2a84d1b5ff6`; ZIP SHA-256 conferido, três LHR reais. LCP /empresas 3.544,68 / 3.613,44 / 3.540,62 ms; TBT 339,04 / 322,98 / 371 ms. Bundle inicial ~803–826 ms CPU, tags Google ~582–590 ms CPU combinados; stylesheet externo Rajdhani/Sora, duas fontes externas e dois WOFF2 locais no carregamento. Lighthouse 12.1 não forneceu detalhes do elemento LCP (auditoria notApplicable), portanto não atribuir causalidade a fontes ou analytics sem trace real. Root já promove stylesheet após load, fallback local; conteúdo do hero está visível SSR. Não alterar identidade/Consent Mode/tracking por hipótese. Próxima ação: trace Chromium móvel com PerformanceObserver/LCP, identificar elemento e atraso por fase; mudança localizada e revalidação mantendo 3.500 ms, 390/768/1440 e rastreamento. 20 drifts de Freeze permanecem rastreados à main; reconciliação individual pelos contratos e evidências, nunca resselar em lote. PR aberta, sem merge/publicação.


### R21 — reconciliação territorial individual / ECO-20261130-TC86-INTERLINK (30/11/2026 BRT)
- **Feito:** PR #85, HEAD `22795c3c0b3184bd411dc4f9ac51d9b4f62461db`, unit+integration do [CI 46359548009](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46359548009) passou após correção do selo. Build ainda falhou em paridade JSON-LD; Lighthouse continuou reprovado. PR #83 já tem a solução da paridade e seu CI histórico validou 769 FAQs e 1 Offer, porém falhou no E-E-A-T por caminho estático legado. A #86 já contém a correção do gate (40 páginas aprovadas em CI 46303563303), e compartilha 16 caminhos da #83. #79 também contém correções correlatas. Solução local alternativa não enviada para evitar concorrência; não duplicar FAQ ou gate.
- **Feito nesta micro-rodada:** um único drift herdado de `src/components/cidade/CidadeLandingLayout.tsx` revisado. Origem `b1d79bffc8547f6adffc632bd49d0515f8ef1c47`, hash anterior igual ao selo `34fe1c489e508f6076de85d71abab86f`, hash atual `df8fffd5310b3944ac8b0c5072fd341d`, blob `278a46bc4efd5178a5bda568732764941eb770b8` idêntico à main e à #86. Diff integral limitado às duas seções de links para diagnósticos e outras cidades, sem alterar preços, modalidade, schema ou CTA. 11 slugs de cidades iguais em ambas as árvores, 15/15 destinos existentes e sem redirect. CI anterior da #86 [46303563303](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46303563303): interlink local, E-E-A-T 40 páginas e orphan-trend sem regressão. 4/4 testes originais do gate Freeze V2 e 5/5 verificações locais de hashes/selo; demais 53 registros preservados integralmente. Nenhum código público ou selo regravado.
- **Em andamento:** #86 reconciliada com a main documental `738b27743c38810640d2d29433668961660361c6`. Projeção 20 → 19 drifts não registrados; aguardar artefato do novo CI para confirmação. Não modificar `bairroLinks.ts` sem revisar três aliases amplos de Winston Churchill: catálogo atual contém menções em Pinheirinho e Fazendinha, enquanto o resolvedor aponta para Portão. Não declarar correspondência territorial inequívoca; preservar revisão separada. Sem alteração de dados ou claim de oferta.
- **Pendente/HOLD:** confirmar gate Freeze V2 e Lighthouse /empresas (limite 3500 ms), E2E e revisão individual dos 19 drifts remanescentes previstos. #83/#79/#85 mantidas sem merge concorrente; comparar soluções após integração elegível (não perder correção OG #85). API Vercel não encontrou o domínio/projeto oficial deste repo no team consultado; não presumir hosting/READY nem criar infraestrutura. Nenhum deploy ou merge em produção nesta micro-rodada.

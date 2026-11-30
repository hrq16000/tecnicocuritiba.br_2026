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

### R21 — conciliação focal da imagem social (#85) — 30/11/2026
- **Feito:** os contratos documentais antigos da #85 já estão na main `738b27743c38810640d2d29433668961660361c6` (AGENTS contém o bloco de continuidade adicional; os dois contratos têm blobs idênticos). A própria PR mantém só o delta funcional histórico, sem reintroduzir documentos nem sobrescrever #86: `src/routes/__root.tsx` corrige og:image:height 630 → 640, e `e2e/assistencia-tecnica-curitiba-social.spec.ts` compara assinatura PNG e dimensões reais. Fonte `public/og-image.png` da main (blob d9089ca8bf89f55ca8b32cd3c384feb3052b74ed): PNG IHDR 1200×640, 858.249 bytes, verificados localmente a partir do Git. Canonical, URL, largura, copy, src de imagem, preço e demais runtime preservados.
- **Em andamento:** candidato reconciliado na branch existente, histórico original preservado. HEAD anterior `80423bac1ad775b53b19785e718d083396c77c7e` tinha CI/Lighthouse reprovados; nova execução e E2E ainda pendentes, sem reaproveitar PASS histórico. #86 continua frente independente, usa altura 630 no checkpoint, incorporar somente o delta #85 após aprovação; não repetir implementação.
- **Pendente:** validar CI e Lighthouse, SSR/OG e imagem HTTP 200, confirmar publicação e SHA no host oficial já existente. Consulta Vercel para o domínio retornou 404; não presume indisponibilidade do site, não cria hospedagem nem muda DNS. Nenhum deploy, Lovable, banco ou mudança de custo. Não promover sem gates; preservar produção anterior.


### 2026-11-30 — Continuidade PR #85 / ECO-20261130-TC85-SELO

- Base main verificada `738b27743c38810640d2d29433668961660361c6`; HEAD anterior `b0b50a1b2e3050848dc30f55b249ead6f7378bc7`. A alteração funcional permanece restrita à altura Open Graph (630 → 640), confirmada no PNG versionado de 1200 × 640; teste E2E de metadados permanece na PR #85.
- CI anterior [46356155142](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46356155142): 666/667 testes unitários passaram; o único erro unitário foi a divergência de hash de `src/routes/__root.tsx` no selo de privacidade. Registrada revisão exata no manifesto de reconciliação já existente, de `c54d13eda7370255ce5e0c5e4de40f18` para `3c620764136143d708a137b9ad1c6c83`. Oito asserções locais verificaram o hash real antes/depois, a alteração exata da altura, o histórico preservado, rejeição de novo drift e igualdade das demais entradas. Não foi modificado o selo histórico, o verificador ou qualquer outra proteção.
- Pendente: confirmar o novo CI, inclusive teste E2E de OG; build anterior acusou 38 divergências JSON-LD (FAQ/Offer, frente #83). Lighthouse [46356155118](https://github.com/hrq16000/tecnicocuritiba.br_2026/actions/runs/46356155118) ainda acusou desempenho 0,44, SEO 0,69 e LCP 11,0 s em /empresas; não duplicar a frente #86. As frentes #83 e #86 não foram alteradas nesta rodada.
- Próxima ação executável: ler os resultados do commit novo e conciliar as frentes existentes somente após integração das correções pertinentes; exigir gates verdes antes de merge e verificar produção após deploy. **HOLD** de merge/publicação enquanto gates obrigatórios estiverem vermelhos ou não executados. Não há novo deploy nesta rodada.

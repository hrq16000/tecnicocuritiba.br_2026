#!/usr/bin/env node
/**
 * ETAPA 3 — GATE FAIL-CLOSED DE RECONCILIAÇÃO DAS COORTES
 *
 * Toda URL curada pertence a exatamente uma coorte. Se alguma sumir, aparecer
 * em duas ou ficar sem classificação, a leitura do D14 vira ficção — então o
 * gate falha antes de qualquer análise.
 *
 *   node scripts/check-cohort-reconciliation.mjs
 */
import { existsSync, readFileSync } from "node:fs";
import { CURATED_PATHS } from "./lib/curated-urls.mjs";

const LEDGER = "public/intervencoes-d0.json";
// O selo histórico registra INT-2026-08-25-001..005. O evento 005 transferiu
// /tecnico-informatica-curitiba de descoberta indireta para intervenção direta.
// A partição é congelada em 91/29/10; não alteramos o ledger nem seu selo.
const ESPERADO = { CLEAN_COHORT: 91, INTERVENTION_COHORT: 29, INDIRECT_DISCOVERY_COHORT: 10 };

if (!existsSync(LEDGER)) {
  console.error(`❌ Ledger ausente (${LEDGER}). Rode: npm run intervencao:registrar`);
  process.exit(1);
}

const ledger = JSON.parse(readFileSync(LEDGER, "utf8"));
const erros = [];
const url = (u) => (typeof u === "string" ? u : u.url);

const coortes = {
  CLEAN_COHORT: (ledger.coortes?.CLEAN_COHORT?.urls ?? []).map(url),
  INTERVENTION_COHORT: (ledger.coortes?.INTERVENTION_COHORT?.urls ?? []).map(url),
  INDIRECT_DISCOVERY_COHORT: (ledger.coortes?.INDIRECT_DISCOVERY_COHORT?.urls ?? []).map(url),
};

// Além da contagem, confira identidade com os eventos históricos registrados.
// Uma URL que sofreu intervenção direta não pode permanecer na coorte indireta.
const eventos = (ledger.eventos ?? []).filter((e) => e.tipo === "PUBLIC_INTERVENTION");
const diretas = new Set(eventos.flatMap((e) => e.urlsDiretas ?? []));
const indiretas = new Set(eventos.flatMap((e) => e.urlsIndiretas ?? []).filter((u) => !diretas.has(u)));
for (const [nome, esperadas] of [["INTERVENTION_COHORT", diretas], ["INDIRECT_DISCOVERY_COHORT", indiretas]]) {
  const urls = new Set(coortes[nome]);
  for (const u of esperadas) if (!urls.has(u)) erros.push(`${nome}: URL registrada nos eventos ausente na coorte: ${u}`);
  for (const u of urls) if (!esperadas.has(u)) erros.push(`${nome}: URL sem respaldo nos eventos: ${u}`);
}

const pertence = new Map();
for (const [nome, urls] of Object.entries(coortes)) {
  if (urls.length !== ESPERADO[nome])
    erros.push(`${nome}: ${urls.length} URL(s), esperado ${ESPERADO[nome]}`);
  if (new Set(urls).size !== urls.length) erros.push(`${nome}: URLs duplicadas dentro da coorte`);
  for (const u of urls) {
    if (pertence.has(u)) erros.push(`URL em duas coortes mutuamente exclusivas: ${u} (${pertence.get(u)} + ${nome})`);
    else pertence.set(u, nome);
  }
}

for (const p of CURATED_PATHS) if (!pertence.has(p)) erros.push(`URL curada sem classificação de coorte: ${p}`);
for (const u of pertence.keys()) if (!CURATED_PATHS.includes(u)) erros.push(`URL classificada fora do conjunto curado: ${u}`);

const total = Object.values(coortes).reduce((a, u) => a + u.length, 0);
if (total !== CURATED_PATHS.length) erros.push(`Total reconciliado ${total} ≠ ${CURATED_PATHS.length} URLs curadas`);

console.log("Reconciliação de coortes");
for (const [nome, urls] of Object.entries(coortes)) console.log(`  ${nome.padEnd(26)} ${urls.length}`);
console.log(`  ${"TOTAL".padEnd(26)} ${total}/${CURATED_PATHS.length}`);

if (erros.length) {
  console.error(`\n❌ Reconciliação inválida (${erros.length}):`);
  for (const e of erros) console.error(`  • ${e}`);
  process.exit(1);
}
console.log("✅ 91 + 29 + 10 = 130 — coortes íntegras e mutuamente exclusivas.");

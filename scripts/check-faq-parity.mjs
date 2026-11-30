#!/usr/bin/env node
/**
 * GATE — Paridade 1:1 entre FAQPage (JSON-LD) e a FAQ visível.
 *
 * Cobre todas as páginas estáticas que declaram FAQPage e todas as rotas
 * serviço × local, incluindo SSR dinâmico, e exige:
 *   • cada pergunta do JSON-LD presente no conteúdo visível;
 *   • cada resposta (trecho inicial) presente no conteúdo visível;
 *   • nenhuma pergunta visível fora do JSON-LD (1:1 nos dois sentidos)
 *     nas famílias localizadas (serviço × cidade/bairro);
 *   • no máximo um nó FAQPage por página e perguntas sem duplicatas.
 *
 * Uso: node scripts/check-faq-parity.mjs [dist]
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { CATEGORIES, LOCAIS, localizedFaqs } from "./lib/category-local.mjs";
import { createFaqSource, analyzeFaq } from "./lib/faq-parity.mjs";

const DIST = path.resolve(process.argv[2] || "dist");
if (!existsSync(DIST)) {
  console.error(`BLOQUEADO: ${DIST} não existe — rode "npm run build" antes.`);
  process.exit(1);
}

// Mapa das FAQs esperadas por rota localizada (fonte única).
const expectedByRoute = new Map();
for (const cat of CATEGORIES) {
  for (const local of LOCAIS) {
    expectedByRoute.set(`/${cat.slug}/${local.slug}`, localizedFaqs(cat, local));
  }
}

const errors = [];
let pages = 0;
let questions = 0;

const source = createFaqSource(DIST);
const checked = new Set();
let localizedStatic = 0;
let localizedSSR = 0;

async function check(route, file) {
  try {
    const result = await source.load(route, file);
    const expected = expectedByRoute.get(route);
    const analysis = analyzeFaq(result.html, expected);
    if (expected) {
      checked.add(route);
      if (result.source === "SSR") localizedSSR++;
      else localizedStatic++;
    }
    if (analysis.nodes) pages++;
    questions += analysis.questions;
    for (const error of [...result.errors, ...analysis.errors]) errors.push(`${route}: ${error}`);
  } catch (error) {
    errors.push(`${route}: HTML indisponível (${error.message})`);
  }
}
for (const { route, file } of source.staticPages()) await check(route, file);
for (const route of expectedByRoute.keys()) if (!checked.has(route)) await check(route);

if (errors.length) {
  console.error(`BLOQUEADO — ${errors.length} divergência(s) de FAQ 1:1:`);
  errors.slice(0, 40).forEach((e) => console.error(`  • ${e}`));
  if (errors.length > 40) console.error(`  … +${errors.length - 40}`);
  process.exit(1);
}

console.log(`OK — ${questions} perguntas em ${pages} FAQPage(s) com paridade 1:1 com o conteúdo visível. Rotas localizadas: ${localizedStatic} estáticas, ${localizedSSR} SSR.`);

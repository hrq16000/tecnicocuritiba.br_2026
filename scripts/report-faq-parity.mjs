#!/usr/bin/env node
/**
 * RELATÓRIO PÚBLICO — divergências entre a FAQ visível e o FAQPage (JSON-LD).
 *
 * Gera:
 *   • public/reports/faq-parity.csv — uma linha por localidade;
 *   • public/reports/faq-parity.md  — resumo legível com status de correção.
 *
 * Não bloqueia o build (o gate check:faq-parity faz isso); serve como
 * evidência pública e auditável do estado de cada localidade.
 *
 * Uso: node scripts/report-faq-parity.mjs [dist]
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CATEGORIES, LOCAIS, localizedFaqs, cityLabel } from "./lib/category-local.mjs";
import { createFaqSource, analyzeFaq } from "./lib/faq-parity.mjs";

const DIST = path.resolve(process.argv[2] || "dist");
const OUT = path.resolve("public/reports");
if (!existsSync(DIST)) {
  console.error(`Relatório FAQ: ${DIST} não existe — rode "npm run build" antes.`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const source = createFaqSource(DIST);
const rows = [];
for (const cat of CATEGORIES) {
  for (const local of LOCAIS) {
    const route = `/${cat.slug}/${local.slug}`;
    const row = { route, categoria: cat.titlePrefix, local: cityLabel(local) };
    try {
      const result = await source.load(route);
      const analysis = analyzeFaq(result.html, localizedFaqs(cat, local));
      const divergencias = [...result.errors, ...analysis.errors];
      rows.push({
        ...row, jsonld: analysis.questions, visiveis: analysis.visibleCount,
        divergencias, status: divergencias.length ? "divergente" : "ok",
      });
    } catch (error) {
      rows.push({ ...row, jsonld: 0, visiveis: 0, divergencias: [`HTML indisponível: ${error.message}`], status: "pendente" });
    }
  }
}

const csvEsc = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csv = [
  "rota,categoria,localidade,perguntas_jsonld,perguntas_visiveis,divergencias,detalhe,status",
  ...rows.map((r) =>
    [r.route, r.categoria, r.local, r.jsonld, r.visiveis, r.divergencias.length, r.divergencias.join(" | "), r.status]
      .map(csvEsc)
      .join(","),
  ),
].join("\n");
writeFileSync(path.join(OUT, "faq-parity.csv"), csv + "\n");

const ruins = rows.filter((r) => r.status !== "ok");
const md = [
  "# Paridade FAQ visível × FAQPage (JSON-LD)",
  "",
  `Gerado a partir do build em \`${path.relative(process.cwd(), DIST)}\`.`,
  "",
  `- Localidades auditadas: **${rows.length}**`,
  `- Sem divergência: **${rows.length - ruins.length}**`,
  `- Com divergência: **${ruins.length}**`,
  "",
  "## Localidades com inconsistência",
  "",
  ruins.length ? "| Rota | Localidade | Divergências | Status |\n| --- | --- | --- | --- |" : "Nenhuma inconsistência encontrada — paridade 1:1 em todas as localidades.",
  ...ruins.map((r) => `| \`${r.route}\` | ${r.local} | ${r.divergencias.join("; ")} | ${r.status} |`),
  "",
  "## Status de correção",
  "",
  ruins.length
    ? "Divergências pendentes: o gate `check:faq-parity` bloqueia o deploy até a correção."
    : "Todas as localidades corrigidas e validadas pelo gate `check:faq-parity`.",
  "",
  "CSV completo: [`/reports/faq-parity.csv`](/reports/faq-parity.csv)",
  "",
].join("\n");
writeFileSync(path.join(OUT, "faq-parity.md"), md);

console.log(`Relatório FAQ gerado: ${rows.length} localidades, ${ruins.length} com divergência → public/reports/faq-parity.{csv,md}`);

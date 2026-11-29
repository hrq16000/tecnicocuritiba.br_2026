// HTML real do build: prerender curado ou handler SSR compilado.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CURATED_ROUTES } from "../curated-routes-meta.mjs";

const SITE = "https://tecnico.curitiba.br";
const curated = new Set(CURATED_ROUTES.map((r) => r.path));

export function createFaqSource(dist) {
  const client = existsSync(path.join(dist, "client")) ? path.join(dist, "client") : dist;
  let handler;
  const staticPages = () => {
    const pages = [];
    function walk(dir) {
      for (const entry of readdirSync(dir).sort()) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) {
          if (full !== path.join(dist, "server")) walk(full);
        } else if (entry.endsWith(".html")) {
          const route = ("/" + path.relative(client, full).replace(/\\/g, "/").replace(/(^|\/)index\.html$/, "$1")).replace(/\/$/, "") || "/";
          pages.push({ route, file: full });
        }
      }
    }
    walk(client);
    return pages;
  };

  async function load(route, file = path.join(client, route, "index.html")) {
    if (existsSync(file)) return { html: readFileSync(file, "utf8"), source: "estática", errors: [] };
    if (curated.has(route)) throw new Error("HTML estático curado ausente");
    handler ??= (await import(pathToFileURL(path.join(dist, "server/index.mjs")).href)).default;
    const res = await handler.fetch(new Request(SITE + route), {}, { waitUntil() {} });
    if (res.status !== 200) throw new Error(`SSR HTTP ${res.status} (esperado 200)`);
    const html = await res.text();
    const robots = html.match(/<meta\b[^>]*\bname="robots"[^>]*>/i)?.[0] ?? "";
    const errors = /\bcontent="noindex,\s*follow"/i.test(robots) ? [] : ["SSR fora da política noindex, follow"];
    return { html, source: "SSR", errors };
  }
  return { staticPages, load };
}

// O React SSR escapa apóstrofos como &#x27;, além de entidades decimais.
const entities = { nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" };
const decodeEntities = (s) => s.replace(/&(?:#(x[0-9a-f]+|[0-9]+)|(nbsp|amp|quot|apos|lt|gt));/gi, (raw, numeric, named) => {
  if (named) return entities[named.toLowerCase()];
  const cp = numeric[0].toLowerCase() === "x" ? Number.parseInt(numeric.slice(1), 16) : Number.parseInt(numeric, 10);
  return cp <= 0x10ffff ? String.fromCodePoint(cp) : raw;
});
const norm = (s) =>
  decodeEntities(String(s ?? ""))
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const flatten = (n) =>
  Array.isArray(n) ? n.flatMap(flatten)
    : n && typeof n === "object"
      ? Array.isArray(n["@graph"]) ? n["@graph"].flatMap(flatten) : [n]
      : [];

const typesOf = (n) => Array.isArray(n?.["@type"]) ? n["@type"] : n?.["@type"] ? [n["@type"]] : [];

export function analyzeFaq(html, expected) {
  const errors = [];
  const text = norm(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));
  const nodes = [...html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
    .filter(Boolean).flatMap(flatten).filter((n) => typesOf(n).includes("FAQPage"));
  const entries = nodes.flatMap((n) => [].concat(n.mainEntity ?? []));
  const seen = new Set();
  if (!nodes.length && expected) errors.push("FAQPage ausente");
  if (nodes.length > 1) errors.push(`${nodes.length} nós FAQPage (esperado 1)`);
  for (const q of entries) {
    const name = norm(q?.name);
    if (!name) { errors.push("Question sem name"); continue; }
    if (seen.has(name)) errors.push(`pergunta duplicada "${q.name}"`);
    seen.add(name);
    if (!text.includes(name)) errors.push(`pergunta fora do conteúdo visível — "${q.name}"`);
    const answer = norm(q?.acceptedAnswer?.text).split(" ").slice(0, 12).join(" ");
    if (!answer) errors.push(`resposta ausente para "${q.name}"`);
    else if (!text.includes(answer)) errors.push(`resposta fora do conteúdo visível — "${q.name}"`);
  }
  let visibleCount = 0;
  if (expected) {
    const expectedNames = expected.map((f) => norm(f.q));
    if (entries.length !== expected.length) errors.push(`FAQPage com ${entries.length} perguntas (esperado ${expected.length})`);
    for (const f of expected) {
      const name = norm(f.q);
      if (text.includes(name)) visibleCount++;
      else errors.push(`pergunta esperada ausente do conteúdo visível — "${f.q}"`);
      if (!seen.has(name)) errors.push(`pergunta esperada ausente do JSON-LD — "${f.q}"`);
      const answer = norm(f.a).split(" ").slice(0, 8).join(" ");
      if (answer && !text.includes(answer)) errors.push(`resposta divergente — "${f.q}"`);
    }
    for (const name of seen) if (!expectedNames.includes(name)) errors.push(`pergunta extra no JSON-LD — "${name}"`);
  }
  return { errors, nodes: nodes.length, questions: entries.length, visibleCount };
}

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { CATEGORIES, LOCAIS, localizedFaqs } from "./lib/category-local.mjs";
import { createFaqSource, analyzeFaq } from "./lib/faq-parity.mjs";

const scripts = path.dirname(fileURLToPath(import.meta.url));
const routes = CATEGORIES.flatMap((cat) => LOCAIS.map((local) => [
  `/${cat.slug}/${local.slug}`, localizedFaqs(cat, local),
]));
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
function page(faqs, { robots = "noindex, follow", omitAnswer = false, duplicate = false } = {}) {
  const schema = { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ name: f.q, acceptedAnswer: { text: f.a } })) };
  const script = `<script type="application/ld+json">${JSON.stringify(schema)}</script>`;
  return `<meta name="robots" content="${robots}">${script}${duplicate ? script : ""}${faqs.map((f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${omitAnswer ? "" : escapeHtml(f.a)}</p></details>`).join("")}`;
}

function fixture(t, { broken = null, staticOne = false, flat = false } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "faq-parity-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  symlinkSync(path.join(scripts, "../src"), path.join(root, "src"), "dir");
  const dist = path.join(root, "dist");
  const client = flat ? dist : path.join(dist, "client");
  mkdirSync(client, { recursive: true });
  mkdirSync(path.join(dist, "server"), { recursive: true });
  const map = Object.fromEntries(routes.map(([route, faqs]) => [route, { html: page(faqs), status: 200 }]));
  const [first, faqs] = routes[0];
  if (broken === "http") map[first].status = 503;
  if (broken === "robots") map[first].html = page(faqs, { robots: "index, follow" });
  if (broken === "answer") map[first].html = page(faqs, { omitAnswer: true });
  if (broken === "missing") map[first].html = "<meta name=\"robots\" content=\"noindex, follow\">";
  if (staticOne) {
    const dir = path.join(client, first);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "index.html"), map[first].html);
    delete map[first];
  }
  writeFileSync(path.join(dist, "server/index.mjs"), `const pages = ${JSON.stringify(map)}; export default { fetch(request) { const p = pages[new URL(request.url).pathname]; return new Response(p?.html, { status: p?.status ?? 404 }); } };`);
  writeFileSync(path.join(dist, "server", "ignored.html"), page(faqs, { duplicate: true }));
  return {
    dist, first,
    run(script) { return spawnSync(process.execPath, [path.join(scripts, script), dist], { cwd: root, encoding: "utf8" }); },
    report() { return readFileSync(path.join(root, "public/reports/faq-parity.csv"), "utf8"); },
  };
}

test("gate e relatório cobrem as 76 rotas SSR sem confundir dist/client ou arquivos do servidor", (t) => {
  assert.equal(routes.length, 76);
  const f = fixture(t, { staticOne: true });
  const gate = f.run("check-faq-parity.mjs");
  assert.equal(gate.status, 0, gate.stderr);
  assert.match(gate.stdout, /380 perguntas em 76 FAQPage/);
  assert.match(gate.stdout, /1 estáticas, 75 SSR/);
  const report = f.run("report-faq-parity.mjs");
  assert.equal(report.status, 0, report.stderr);
  assert.match(report.stdout, /76 localidades, 0 com divergência/);
  assert.equal(f.report().trim().split("\n").length, 77);
});

test("dist plano mantém a rota estática correta", async (t) => {
  const f = fixture(t, { staticOne: true, flat: true });
  const source = createFaqSource(f.dist);
  assert.deepEqual(source.staticPages().map((p) => p.route), [f.first]);
  assert.equal((await source.load(f.first)).source, "estática");
  await assert.rejects(source.load("/"), /HTML estático curado ausente/);
});

for (const [broken, message] of [
  ["http", /SSR HTTP 503/], ["robots", /noindex, follow/],
  ["answer", /resposta fora do conteúdo visível/], ["missing", /FAQPage ausente/],
]) {
  test(`gate bloqueia ${broken}; relatório registra a mesma divergência`, (t) => {
    const f = fixture(t, { broken });
    const gate = f.run("check-faq-parity.mjs");
    assert.equal(gate.status, 1, gate.stdout);
    assert.match(gate.stderr, message);
    const report = f.run("report-faq-parity.mjs");
    assert.equal(report.status, 0, report.stderr);
    assert.match(report.stdout, /76 localidades, 1 com divergência/);
    assert.match(f.report(), message);
  });
}

test("comparador detecta nós/perguntas duplicados, extras e resposta esperada ausente", () => {
  const [, faqs] = routes[0];
  const extra = { q: "Pergunta extra?", a: "Resposta extra, que não consta na fonte esperada." };
  const result = analyzeFaq(page([...faqs.slice(1), extra], { duplicate: true }), faqs);
  assert.match(result.errors.join("\n"), /2 nós FAQPage/);
  assert.match(result.errors.join("\n"), /pergunta duplicada/);
  assert.match(result.errors.join("\n"), /pergunta esperada ausente do JSON-LD/);
  assert.match(result.errors.join("\n"), /pergunta extra no JSON-LD/);
  assert.match(result.errors.join("\n"), /resposta divergente/);
});

test("paridade reconhece entidades HTML emitidas pelo React SSR", () => {
  const faqs = [{ q: "Atendem oxidação após queda d'água?", a: "Sim, avaliamos o dispositivo com oxidação após queda d'água e informamos o laudo." }];
  const html = page(faqs);
  assert.match(html, /d&#x27;água/);
  assert.deepEqual(analyzeFaq(html, faqs).errors, []);
  assert.deepEqual(analyzeFaq(html.replaceAll("&#x27;", "&#39;"), faqs).errors, []);
});

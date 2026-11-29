import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { classificarArquivo, impressaoDigitalRepo } from "./lib/superficie-publica.mjs";

const gate = fileURLToPath(new URL("./check-seo-freeze-v2.mjs", import.meta.url));

test("classifica observabilidade, integrações autenticadas e testes fora do HTML curado", () => {
  assert.equal(classificarArquivo("public/reports/faq-parity.csv"), "OBSERVABILITY_CHANGE");
  assert.equal(classificarArquivo("public/reports/faq-parity.md"), "OBSERVABILITY_CHANGE");
  assert.equal(classificarArquivo("public/85fad1bb57c44507a97ed5bc051f6da8.txt"), "OBSERVABILITY_CHANGE");
  assert.equal(classificarArquivo("src/lib/funnelAnalytics.ts"), "OBSERVABILITY_CHANGE");
  assert.equal(classificarArquivo("src/lib/mcp/index.ts"), "ADMIN_CHANGE");
  assert.equal(classificarArquivo("src/lib/mcp/tools/validate-seo.ts"), "ADMIN_CHANGE");
  assert.equal(classificarArquivo("src/lib/mcp/__tests__/mcp-auth-audit.test.ts"), "CI_CHANGE");
  assert.equal(classificarArquivo("src/lib/funnelAnalytics.test.ts"), "CI_CHANGE");
  assert.equal(classificarArquivo("src/lib/precosConfig.ts"), "PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/lib/redirectMatrix.ts"), "NON_CURATED_PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/pages/NotFound.tsx"), "NON_CURATED_PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/pages/Empresas.tsx"), "NON_CURATED_PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/routes/empresas.tsx"), "NON_CURATED_PUBLIC_CHANGE");
  assert.equal(classificarArquivo("public/reports/faq-parity-page.html"), "PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/components/LocalFAQSection.tsx"), "PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/__tests__/equipmentIcons.test.ts"), "CI_CHANGE");
  assert.equal(classificarArquivo("src/__tests__/localidade-filter.test.ts"), "CI_CHANGE");
});

test("aliases e páginas noindex permanecem fora do universo SEO curado", () => {
  const freeze = JSON.parse(readFileSync("public/freeze-v2.json", "utf8"));
  const curated = new Set(freeze.urls.map((item) => item.path));

  const redirectsSource = readFileSync("src/lib/redirectMatrix.ts", "utf8");
  const redirectSources = [...redirectsSource.matchAll(/\{\s*from:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(
    redirectSources.filter((route) => curated.has(route)),
    [],
    "nenhuma URL curada pode virar origem de redirect",
  );

  const empresaRoute = readFileSync("src/routes/empresas.tsx", "utf8");
  assert.match(empresaRoute, /noindex:\s*true/);
  assert.equal(curated.has("/empresas"), false);

  const notFound = readFileSync("src/pages/NotFound.tsx", "utf8");
  assert.match(notFound, /robots\.setAttribute\("content", "noindex, nofollow"\)/);
});

test("mantém bloqueio e registra todos os drifts públicos com hashes, sem truncar relatório", () => {
  const root = mkdtempSync(path.join(tmpdir(), "freeze-evidence-"));
  const write = (rel, content) => {
    const target = path.join(root, rel);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  };
  const run = () => spawnSync(process.execPath, [gate], { cwd: root, encoding: "utf8" });
  const readReport = () => JSON.parse(readFileSync(path.join(root, "reports/freeze-v2-drift.json"), "utf8"));
  try {
    write("src/components/FixtureAlterado.tsx", "antes");
    write("src/components/FixtureRemovido.tsx", "antes");
    write("public/reports/faq-parity.csv", "antes");
    write("public/reports/faq-parity.md", "antes");
    const superficie = impressaoDigitalRepo(root);
    write("public/freeze-v2.json", JSON.stringify({ selo: "fixture-seal", seladoEm: "2026-08-25T00:00:00Z", superficie }));
    write("public/reports/faq-parity.csv", "depois");
    write("public/reports/faq-parity.md", "depois");
    write("src/__tests__/fixture.test.ts", "teste");
    assert.equal(run().status, 0, "relatórios e teste não mudam HTML curado");
    write("src/components/FixtureAlterado.tsx", "depois");
    rmSync(path.join(root, "src/components/FixtureRemovido.tsx"));
    for (let i = 0; i < 24; i++) write("src/components/FixtureNovo" + i + ".tsx", "novo");
    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /PRE_D14_PUBLIC_INTERVENTION_DETECTED/);
    const report = readReport();
    assert.equal(report.publicChangeNaoRegistrado, 26);
    assert.equal(report.naoRegistrados.length, 26);
    const altered = report.naoRegistrados.find((d) => d.arquivo.endsWith("FixtureAlterado.tsx"));
    assert.equal(altered.hashAntes, superficie[altered.arquivo].hash);
    assert.notEqual(altered.hashAtual, altered.hashAntes);
    const removed = report.naoRegistrados.find((d) => d.arquivo.endsWith("FixtureRemovido.tsx"));
    assert.equal(removed.hashAtual, null);
    assert.ok(removed.hashAntes);
    assert.ok(report.naoRegistrados.filter((d) => d.tipo === "ADICIONADO").every((d) => d.hashAntes === null && d.hashAtual));
    assert.equal(report.diffs.filter((d) => d.classe === "PUBLIC_CHANGE").length, 26);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});


test("reconciliação exata de um arquivo alterado e um adicionado não libera novos hashes, selo diferente ou outros drifts", () => {
  const root = mkdtempSync(path.join(tmpdir(), "freeze-reconciliation-"));
  const write = (rel, content) => {
    const target = path.join(root, rel);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  };
  const run = () => spawnSync(process.execPath, [gate], { cwd: root, encoding: "utf8" });
  const recPath = "scripts/data/route-freeze-reconciliation.json";
  const changed = "src/components/FixtureAlterado.tsx";
  const added = "src/components/FixtureNovo.tsx";
  const unrelated = "src/components/FixtureIndependente.tsx";
  try {
    write(changed, "versão anterior");
    const superficie = impressaoDigitalRepo(root);
    write("public/freeze-v2.json", JSON.stringify({ selo: "fixture-seal", seladoEm: "2026-08-25T00:00:00Z", superficie }));
    write(changed, "versão revisada");
    write(added, "novo revisado");
    const atual = impressaoDigitalRepo(root);
    const rec = { freezeSelo: "fixture-seal", files: {
      [changed]: { before: superficie[changed].hash, after: atual[changed].hash },
      [added]: { beforeState: "ABSENT_AT_FREEZE", after: atual[added].hash },
    } };
    write(recPath, JSON.stringify(rec));
    assert.equal(run().status, 0, "somente hashes e ausência exatos aprovados");
    write(added, "outro hash");
    assert.equal(run().status, 1, "novo hash de arquivo adicionado deve falhar");
    write(added, "novo revisado");
    write(changed, "outro hash");
    assert.equal(run().status, 1, "novo hash de arquivo alterado deve falhar");
    write(changed, "versão revisada");
    write(unrelated, "não revisado");
    assert.equal(run().status, 1, "arquivo sem reconciliação deve falhar");
    rmSync(path.join(root, unrelated));
    write(recPath, JSON.stringify({ ...rec, freezeSelo: "outro-selo" }));
    assert.equal(run().status, 1, "reconciliação de outro selo deve falhar");
    write(recPath, JSON.stringify(rec));
    write("public/freeze-v2.json", JSON.stringify({ selo: "fixture-seal", seladoEm: "2026-08-25T00:00:00Z", superficie: { ...superficie, [added]: { hash: "hash-anterior", classe: "PUBLIC_CHANGE" } } }));
    assert.equal(run().status, 1, "ausência declarada não pode liberar arquivo existente no selo");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

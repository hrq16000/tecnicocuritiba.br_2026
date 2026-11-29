import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { classificarArquivo, impressaoDigitalRepo } from "./lib/superficie-publica.mjs";

const gate = fileURLToPath(new URL("./check-seo-freeze-v2.mjs", import.meta.url));

test("classifica apenas os dois relatórios gerados de FAQ como observabilidade", () => {
  assert.equal(classificarArquivo("public/reports/faq-parity.csv"), "OBSERVABILITY_CHANGE");
  assert.equal(classificarArquivo("public/reports/faq-parity.md"), "OBSERVABILITY_CHANGE");
  assert.equal(classificarArquivo("public/reports/faq-parity-page.html"), "PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/components/LocalFAQSection.tsx"), "PUBLIC_CHANGE");
  assert.equal(classificarArquivo("src/__tests__/equipmentIcons.test.ts"), "CI_CHANGE");
  assert.equal(classificarArquivo("src/__tests__/localidade-filter.test.ts"), "CI_CHANGE");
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

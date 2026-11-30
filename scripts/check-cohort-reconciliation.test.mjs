import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const script = fileURLToPath(new URL("./check-cohort-reconciliation.mjs", import.meta.url));
const ledgerPath = new URL("../public/intervencoes-d0.json", import.meta.url);
const ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));

function runFixture(mutator = () => {}) {
  const cwd = mkdtempSync(join(tmpdir(), "cohort-gate-"));
  try {
    const copy = structuredClone(ledger);
    mutator(copy);
    mkdirSync(join(cwd, "public"));
    writeFileSync(join(cwd, "public/intervencoes-d0.json"), JSON.stringify(copy));
    return spawnSync(process.execPath, [script], { cwd, encoding: "utf8" });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test("reconcilia as 130 URLs pelo selo e o evento 005 sem reescrever o ledger", () => {
  const result = runFixture();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /91 \+ 29 \+ 10 = 130/);
});

test("rejeita troca de URLs entre coortes mesmo quando os totais permanecem iguais", () => {
  const result = runFixture((copy) => {
    const direct = copy.coortes.INTERVENTION_COHORT.urls;
    const indirect = copy.coortes.INDIRECT_DISCOVERY_COHORT.urls;
    const a = direct[0].url;
    direct[0].url = indirect[0].url;
    indirect[0].url = a;
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /URL sem respaldo nos eventos/);
});

test("rejeita URL removida da partição", () => {
  const result = runFixture((copy) => copy.coortes.CLEAN_COHORT.urls.pop());
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /URL curada sem classificação/);
});

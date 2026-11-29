/**
 * CLASSIFICAÇÃO DE SUPERFÍCIE PARA O FREEZE DO EXPERIMENTO
 *
 * Nem toda mudança de código é uma intervenção de SEO. O experimento D0→D14 só
 * é contaminado quando muda o HTML público de uma URL curada. Este módulo é a
 * fonte única dessa distinção.
 *
 *  ADMIN_CHANGE               → painéis e integrações autenticadas, fora do HTML curado.
 *  CI_CHANGE                  → scripts, gates, workflows, dependências e testes.
 *  OBSERVABILITY_CHANGE       → relatórios, snapshots, ledger, documentação e telemetria.
 *  NON_CURATED_PUBLIC_CHANGE  → rotas públicas fora do conjunto curado.
 *  PUBLIC_CHANGE              → superfície pública curada: afeta o experimento.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const IGNORAR = new Set([
  "node_modules", ".git", "dist", ".output", ".vite", ".cache", "coverage",
  "playwright-report", "test-results", "merged-report", "all-blob-reports", ".nitro",
]);

/** Rotas públicas que existem fora do conjunto curado (não entram no sitemap). */
const PUBLICO_NAO_CURADO = [
  "src/pages/OrdemDeServico",
  "src/pages/admin/",
  "src/lib/os/",
  "src/routes/ordem-de-servico",
  "src/routes/api/",
  // Registro de cobertura/backlog de bairros baseline (não renderiza URL curada).
  "src/lib/bairrosBaseline.ts",
  // 404, aliases/redirects e landing B2B noindex não integram o universo curado.
  "src/lib/redirectMatrix.ts",
  "src/pages/NotFound.tsx",
  "src/pages/Empresas.tsx",
  "src/routes/empresas.tsx",
];

const ADMIN = [
  "src/pages/admin/",
  "src/components/admin/",
  "src/routes/admin",
  "src/hooks/useAdminAuth",
  // MCP OAuth-protegido, somente leitura e sem alteração do HTML público.
  "src/lib/mcp/",
];
const CI = [
  ".github/",
  "scripts/",
  "e2e/",
  "src/__tests__/",
  "src/test/",
  "src/lib/mcp/__tests__/",
  "src/lib/funnelAnalytics.test.ts",
  "src/routeTree.gen.ts",
  "playwright",
  "vitest",
  "package.json",
  "package-lock.json",
  "bun.lockb",
  "tsconfig",
  "eslint",
  "lighthouserc",
  "vite.config",
  "supabase/",
];
const OBSERVABILIDADE = [
  "reports/",
  "docs/",
  ".lovable/",
  "public/fotos/manifest",
  // Chave de verificação IndexNow: não representa página ou conteúdo curado.
  "public/85fad1bb57c44507a97ed5bc051f6da8.txt",
  // Telemetria do funil: registra eventos, sem alterar HTML, metadata ou links.
  "src/lib/funnelAnalytics.ts",
];

// Produtos do script report-faq-parity: evidência da auditoria, não HTML curado.
const RELATORIOS_FAQ = new Set(["public/reports/faq-parity.csv", "public/reports/faq-parity.md"]);

const ehJsonArtefato = (rel) => rel.startsWith("public/") && rel.endsWith(".json") && !rel.includes("/fotos/");

/**
 * Página de bairro em baseline (`noindex` explícito / `indexavel: false`) não
 * entra no índice nem no sitemap curado — logo não contamina o experimento.
 */
function ehBairroBaseline(p) {
  const ehRota = /^src\/routes\/bairros\.[a-z0-9-]+\.tsx$/.test(p);
  const ehPagina = /^src\/pages\/bairros\/[A-Za-z0-9]+\.tsx$/.test(p);
  if (!ehRota && !ehPagina) return false;
  try {
    const src = readFileSync(path.join(process.cwd(), p), "utf8");
    return src.includes("noindex: true") || src.includes("indexavel: false");
  } catch {
    return false;
  }
}

/** @returns {"ADMIN_CHANGE"|"CI_CHANGE"|"OBSERVABILITY_CHANGE"|"NON_CURATED_PUBLIC_CHANGE"|"PUBLIC_CHANGE"|"IGNORED"} */
export function classificarArquivo(rel) {
  const p = rel.replace(/\\/g, "/");
  if (PUBLICO_NAO_CURADO.some((a) => p.startsWith(a))) return "NON_CURATED_PUBLIC_CHANGE";
  if (ehBairroBaseline(p)) return "NON_CURATED_PUBLIC_CHANGE";
  if (CI.some((a) => p.startsWith(a) || p.includes(a))) return "CI_CHANGE";
  if (ADMIN.some((a) => p.startsWith(a) || p.includes(a))) return "ADMIN_CHANGE";
  if (OBSERVABILIDADE.some((a) => p.startsWith(a)) || RELATORIOS_FAQ.has(p) || ehJsonArtefato(p)) return "OBSERVABILITY_CHANGE";
  if (p.startsWith("src/") || p.startsWith("public/") || p === "index.html") return "PUBLIC_CHANGE";
  return "IGNORED";
}

/** Percorre o repositório e devolve `{ rel: { hash, classe } }` (determinístico). */
export function impressaoDigitalRepo(raiz = process.cwd()) {
  const saida = {};
  const andar = (dir) => {
    for (const nome of readdirSync(dir).sort()) {
      if (IGNORAR.has(nome) || nome.startsWith(".DS")) continue;
      const abs = path.join(dir, nome);
      const st = statSync(abs);
      if (st.isDirectory()) { andar(abs); continue; }
      const rel = path.relative(raiz, abs).replace(/\\/g, "/");
      const classe = classificarArquivo(rel);
      if (classe === "IGNORED") continue;
      saida[rel] = {
        hash: createHash("sha256").update(readFileSync(abs)).digest("hex").slice(0, 32),
        classe,
      };
    }
  };
  andar(raiz);
  return saida;
}

export default { classificarArquivo, impressaoDigitalRepo };

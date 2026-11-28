import { test, expect } from "@playwright/test";

/**
 * Guarda de SEO: canônicos self-referentes nas rotas internas e alias
 * (termos, PF/PJ, suporte empresarial) apontando para a URL canônica.
 * Evita duplicidade e regressão silenciosa de indexação.
 */

const BASE = "https://tecnico.curitiba.br";

/** Rotas que devem ter canônico self-referente. */
const SELF_CANONICAL = [
  "/",
  "/servicos",
  "/como-funciona",
  "/precos-e-politicas",
  "/atendimento-domicilio",
  "/atendimento-remoto",
  "/empresa-de-ti-curitiba",
  "/tecnico-informatica-curitiba",
  "/servicos/formatacao",
  "/servicos/suporte-tecnico-empresarial",
];

/** Alias → canônico esperado (não pode ser self-referente). */
const ALIASES: [string, string][] = [
  ["/termos-e-condicoes", "/precos-e-politicas"],
];

/** Rotas que redirecionam (alias PF/PJ herdados). */
const REDIRECTS: [string, string][] = [
  ["/suporte-empresas", "/servicos/suporte-tecnico-empresarial"],
  ["/assistencia-tecnica-empresas-curitiba", "/servicos/suporte-tecnico-empresarial"],
];

const canonicalOf = async (page: import("@playwright/test").Page) =>
  page.locator('link[rel="canonical"]').first().getAttribute("href");

test.describe("canônicos e alias PF/PJ", () => {
  for (const path of SELF_CANONICAL) {
    test(`canônico self-referente em ${path}`, async ({ page }) => {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      expect(await canonicalOf(page)).toBe(`${BASE}${path === "/" ? "/" : path}`);
      // Nunca pode ficar noindex em rota comercial indexável.
      const robots = await page.locator('meta[name="robots"]').first().getAttribute("content");
      expect(robots ?? "index").not.toContain("noindex");
    });
  }

  for (const [alias, canonical] of ALIASES) {
    test(`alias ${alias} aponta para ${canonical}`, async ({ page }) => {
      await page.goto(alias, { waitUntil: "domcontentloaded" });
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      expect(await canonicalOf(page)).toBe(`${BASE}${canonical}`);
    });
  }

  for (const [from, to] of REDIRECTS) {
    test(`${from} redireciona para ${to}`, async ({ page }) => {
      await page.goto(from, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(new RegExp(`${to.replace(/\//g, "\\/")}$`));
      expect(await canonicalOf(page)).toBe(`${BASE}${to}`);
    });
  }

  test("aliases editoriais conhecidos retornam 301 sem expor rascunhos", async ({ request }) => {
    for (const [from, to] of [
      ["/blog/erros-comuns-upgrade-computador", "/servicos/upgrade-ssd-ram"],
      ["/blog/como-saber-se-pc-tem-virus-malware", "/servicos/remocao-de-virus"],
      ["/blog/notebook-superaquecendo-o-que-fazer", "/problemas/notebook-superaquecendo"],
    ]) {
      const response = await request.get(`${from}?origem=qa-alias`, { maxRedirects: 0 });
      expect(response.status(), from).toBe(301);
      const location = new URL(response.headers().location, BASE);
      expect(location.pathname).toBe(to);
      expect(location.search).toBe("?origem=qa-alias");
    }
    const unknown = await request.get("/blog/artigo-sem-aprovacao-e-sem-alias-qa", { maxRedirects: 0 });
    expect(unknown.status()).toBe(404);
  });

  test("destinos dos aliases institucionais têm canonical no HTML SSR", async ({ request }) => {
    for (const [path, target] of [
      ["/blog/preciso-de-um-plataforma-prestadores", "/seja-parceiro"],
      ["/blog/como-cadastrar-preciso-de-um", "/seja-parceiro"],
      ["/blog/preciso-de-um-todos-os-ramos", "/seja-parceiro"],
      ["/blog/preciso-de-um-vagas-oportunidades", "/seja-parceiro"],
      ["/privacidade", "/politica-de-privacidade"],
    ]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/gi) ?? [];
      expect(canonical, path).toHaveLength(1);
      expect(canonical[0]).toContain(`href="${BASE}${target}"`);
    }
    const price = await request.get("/precos-e-politicas");
    expect(price.status()).toBe(200);
    const html = await price.text();
    expect(html).toContain('"@type":"WebPage"');
    expect(html).toContain(`"@id":"${BASE}/precos-e-politicas#webpage"`);
  });

  test("um único H1 e um único canonical por rota comercial", async ({ page }) => {
    for (const path of SELF_CANONICAL) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1"), `h1 em ${path}`).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]'), `canonical em ${path}`).toHaveCount(1);
    }
  });
});

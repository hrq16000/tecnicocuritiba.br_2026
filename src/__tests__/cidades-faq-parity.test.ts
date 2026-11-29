import { describe, expect, it } from "vitest";
import { CIDADES } from "@/lib/cidadesData";
import { CIDADES_FAQS } from "@/lib/cidadesFaqs";
import { seoHead } from "@/lib/seo/routeHead";

const faqFromHead = (path: string, faq?: Array<{ question: string; answer: string }>) => {
  const head = seoHead({ path, title: "Título de teste", description: "Descrição de teste", faq });
  const slot = head.scripts.find((script) => script["data-schema-key"] === "faq");
  return slot ? JSON.parse(String(slot.children)).mainEntity.map((entry: { name: string; acceptedAnswer: { text: string } }) => ({
    question: entry.name,
    answer: entry.acceptedAnswer.text,
  })) : undefined;
};

describe("FAQ por cidade: catálogo único e head SSR", () => {
  it("mantém as mesmas perguntas e respostas em todas as cidades", () => {
    expect(Object.keys(CIDADES_FAQS)).toEqual(Object.keys(CIDADES));
    for (const [slug, city] of Object.entries(CIDADES)) {
      expect(city.faqs).toBe(CIDADES_FAQS[slug]);
      expect(faqFromHead("/tecnico-informatica-" + slug)).toEqual(city.faqs);
    }
  });

  it("respeita FAQ explícito em vez do fallback da cidade", () => {
    const faq = [{ question: "Pergunta explícita?", answer: "Resposta explícita." }];
    expect(faqFromHead("/tecnico-informatica-curitiba", faq)).toEqual(faq);
  });

  it("não injeta FAQs de cidade em rotas não correspondentes", () => {
    expect(faqFromHead("/empresas")).toBeUndefined();
    expect(faqFromHead("/tecnico-informatica-inexistente")).toBeUndefined();
    expect(faqFromHead("/tecnico-informatica-constructor")).toBeUndefined();
  });
});

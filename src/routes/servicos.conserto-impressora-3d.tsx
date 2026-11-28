import { createFileRoute } from "@tanstack/react-router";
import { seoHead } from "@/lib/seo/routeHead";
import { isNoindexByEnrichment } from "@/lib/enrichmentStatus";
import ServicoCore from "@/pages/servicos/ServicoCore";

const PATH = "/servicos/conserto-impressora-3d";

export const Route = createFileRoute("/servicos/conserto-impressora-3d")({
  // Carrega o catálogo apenas quando esta rota é acessada; o head continua SSR-first.
  loader: async () => {
    const { SERVICOS_CORE } = await import("@/lib/servicosCore");
    const data = SERVICOS_CORE["conserto-impressora-3d"];
    return { title: data.metaTitle, description: data.metaDescription, faq: data.faqs };
  },
  head: ({ loaderData }) =>
    loaderData ? seoHead({
      path: PATH,
      ...loaderData,
      // Fail-closed: sem galeria de prova visual aprovada a rota fica SHALLOW.
      noindex: isNoindexByEnrichment(PATH),
    }) : { meta: [{ name: "robots", content: "noindex, follow" }] },
  component: () => <ServicoCore slug="conserto-impressora-3d" />,
});

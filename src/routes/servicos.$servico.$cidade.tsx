import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import ServicoCidadePage from "@/pages/servico-bairro/ServicoBairroGerado";
import { seoHead } from "@/lib/seo/routeHead";
import { CURATED_DYNAMIC_HEAD } from "@/lib/seo/curatedDynamicHead.generated";
import { getConsolidatedTarget } from "@/lib/consolidatedLocalUrls";

export const Route = createFileRoute("/servicos/$servico/$cidade")({
  beforeLoad: ({ params }) => {
    // Fase Final: URLs consolidadas respondem 301 para a página-pilar.
    const consolidada = getConsolidatedTarget(`/servicos/${params.servico}/${params.cidade}`);
    if (consolidada) throw redirect({ to: consolidada, statusCode: 301 });
  },
  loader: async ({ params }) => {
    // O catálogo local só precisa ser lido nas rotas serviço × localidade.
    const [{ buildServicoBairroData }, { getCidade, getServico }] = await Promise.all([
      import("@/lib/servicoBairroFactory"),
      import("@/lib/servicoCidadeData"),
    ]);
    const servico = getServico(params.servico);
    const cidade = getCidade(params.cidade);
    if (!buildServicoBairroData(params.servico, params.cidade) && (!servico || !cidade)) throw notFound();
    return { servico: servico?.nome ?? "Assistência técnica", cidade: cidade?.nome ?? "Curitiba" };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ name: "robots", content: "noindex, follow" }] };
    const path = `/servicos/${params.servico}/${params.cidade}`;
    const curated = CURATED_DYNAMIC_HEAD[path];
    if (curated) return seoHead(curated);
    const { servico, cidade } = loaderData;
    return seoHead({
      path,
      title: `${servico} em ${cidade} | Técnico em Curitiba`,
      description: `${servico} em ${cidade} e região: diagnóstico primeiro, valor combinado antes da execução e atendimento pelo WhatsApp.`,
    });
  },
  component: ServicoCidadePage,
});

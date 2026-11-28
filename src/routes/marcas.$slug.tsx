import { createFileRoute, notFound } from "@tanstack/react-router";
import { seoHead } from "@/lib/seo/routeHead";
import MarcaPage from "@/pages/MarcaPage";

export const Route = createFileRoute("/marcas/$slug")({
  // Fail-closed: marca inexistente devolve 404 HTTP real.
  loader: async ({ params }) => {
    const { brandsData } = await import("@/lib/brandsData");
    const brand = brandsData.find((b) => b.slug === params.slug);
    if (!brand) throw notFound();
    // Não serializa o catálogo inteiro no SSR, só os campos do head.
    return { name: brand.name, services: brand.servicos.slice(0, 3).join(", ") };
  },
  head: ({ params, loaderData: brand }) => {
    return seoHead({
      path: `/marcas/${params.slug}`,
      title: `Assistência Técnica ${brand?.name ?? params.slug} em Curitiba | Conserto e Manutenção`,
      description: `Assistência técnica para equipamentos ${brand?.name ?? params.slug} em Curitiba e região: ${brand?.services || "diagnóstico, reparo e manutenção"}. Atendimento combinado pelo WhatsApp.`,
      // Mantém a política atual (páginas de marca seguem fora do índice).
      noindex: true,
    });
  },
  component: MarcaPage,
});

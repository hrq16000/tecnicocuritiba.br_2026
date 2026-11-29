import { createFileRoute, notFound } from "@tanstack/react-router";
import ProblemaPage from "@/pages/ProblemaPage";
import { seoHead } from "@/lib/seo/routeHead";
import { getProblemaPage } from "@/lib/problemaPage.functions";

export const Route = createFileRoute("/procedimentos/$slug")({
  // Fail-closed: procedimento inexistente devolve 404 HTTP real.
  beforeLoad: async ({ params }) => {
    // O índice editorial só é necessário ao navegar para esta rota.
    const { getProblemaRouteMeta } = await import("@/lib/seo/problemaRouteMeta");
    if (!getProblemaRouteMeta(params.slug)) throw notFound();
  },
  loader: async ({ params }) => {
    const data = await getProblemaPage({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ params, loaderData: data }) => {
    return seoHead({
      path: `/procedimentos/${params.slug}`,
      title: data
        ? `Procedimento técnico: ${data.h1} | Técnico em Curitiba`
        : "Procedimento técnico | Técnico em Curitiba",
      description:
        data?.metaDescription ??
        "Como o procedimento técnico é executado, o que é verificado antes do reparo e quando ele compensa.",
      noindex: true,
    });
  },
  component: ProblemaPage,
});

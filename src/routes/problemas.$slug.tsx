import { createFileRoute, notFound } from "@tanstack/react-router";
import ProblemaPage from "@/pages/ProblemaPage";
import { seoHead } from "@/lib/seo/routeHead";
import { getProblemaPage } from "@/lib/problemaPage.functions";

export const Route = createFileRoute("/problemas/$slug")({
  // Fail-closed: slug fora da base real responde 404 HTTP de verdade (sem soft-404).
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
      path: `/problemas/${params.slug}`,
      title: data?.title ?? "Problema técnico | Técnico em Curitiba",
      description:
        data?.metaDescription ??
        "Diagnóstico técnico do problema, causas prováveis e quando o reparo compensa, com atendimento em Curitiba e região.",
      // Preserva a política vigente: cluster /problemas segue noindex, follow.
      noindex: true,
    });
  },
  component: ProblemaPage,
});

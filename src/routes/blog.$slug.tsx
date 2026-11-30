import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { seoHead } from "@/lib/seo/routeHead";
import { getBlogPostMeta } from "@/lib/seo/blogPostsMeta";
import BlogPost from "@/pages/BlogPost";
import { resolveRedirect } from "@/lib/redirectMatrix";

export const Route = createFileRoute("/blog/$slug")({
  // Fail-closed: artigo fora da lista aprovada responde 404 HTTP real (nunca 200 + noindex).
  beforeLoad: ({ params, location }) => {
    // Aliases históricos declarados preservam link equity sem publicar artigos em revisão.
    const target = resolveRedirect(`/blog/${params.slug}`);
    if (target) throw redirect({ href: `${target}${location.searchStr ?? ""}`, statusCode: 301 });
    if (!getBlogPostMeta(params.slug)) throw notFound();
  },

  head: ({ params }) => {
    const meta = getBlogPostMeta(params.slug);
    return seoHead({
      path: `/blog/${params.slug}`,
      title: meta?.title ?? "Blog | Técnico em Curitiba",
      description:
        meta?.description ??
        "Conteúdo técnico sobre manutenção, suporte e infraestrutura de informática em Curitiba.",
      localBusiness: false,
      ogType: "article",
      // Fail-closed: artigo fora da lista aprovada não é indexável.
      noindex: !meta,
    });
  },
  component: BlogPost,
});

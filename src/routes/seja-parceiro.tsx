import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "@/lib/siteConfig";
import SejaParceiro from "@/pages/SejaParceiro";

export const Route = createFileRoute("/seja-parceiro")({
  // Canonical SSR em paridade com o canonical gerenciado no cliente.
  head: () => ({ links: [{ rel: "canonical", href: absoluteUrl("/seja-parceiro") }] }),
  component: SejaParceiro,
});

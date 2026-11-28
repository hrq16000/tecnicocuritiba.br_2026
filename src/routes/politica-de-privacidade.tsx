import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "@/lib/siteConfig";
import PoliticaPrivacidade from "@/pages/PoliticaPrivacidade";

export const Route = createFileRoute("/politica-de-privacidade")({
  // Canonical SSR em paridade com o canonical gerenciado no cliente.
  head: () => ({ links: [{ rel: "canonical", href: absoluteUrl("/politica-de-privacidade") }] }),
  component: PoliticaPrivacidade,
});

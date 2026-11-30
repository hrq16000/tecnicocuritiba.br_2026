// Start the same TanStack/Nitro preview used by the index-health and E2E gates.
import { once } from "node:events";
import { createBuiltPreview } from "../preview-built.mjs";

export async function startOriginalityPreview(distDir, { port = 0 } = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("ORIGINALITY_PORT inválida");
  const server = await createBuiltPreview({ distDir });
  const close = async () => {
    if (!server.listening) return;
    const done = once(server, "close");
    server.close();
    server.closeAllConnections();
    await done;
  };
  try {
    const listening = once(server, "listening");
    server.listen(port, "127.0.0.1");
    await listening;
    const base = `http://127.0.0.1:${server.address().port}`;
    const response = await fetch(`${base}/`, { redirect: "manual", signal: AbortSignal.timeout(10000) });
    await response.body?.cancel();
    if (!response.ok) throw new Error(`preview retornou HTTP ${response.status} na home`);
    return { base, close };
  } catch (error) {
    await close();
    throw error;
  }
}

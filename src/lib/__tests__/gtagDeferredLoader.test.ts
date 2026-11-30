// @vitest-environment node
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { GTAG_DEFERRED_LOADER } from "../gtagDeferredLoader";

function bootstrap(readyState = "loading") {
  const listeners = new Map<string, () => void>();
  const timers = new Map<number, { fn: () => void; delay: number }>();
  const scripts: { async?: boolean; src?: string; attrs: Record<string, string> }[] = [];
  let seq = 0;
  const window = {
    dataLayer: [["consent", "default"], ["event", "wa_click"]],
    addEventListener: (type: string, fn: () => void) => listeners.set(type, fn),
    removeEventListener: (type: string) => listeners.delete(type),
    setTimeout: (fn: () => void, delay: number) => {
      timers.set(++seq, { fn, delay });
      return seq;
    },
    clearTimeout: (id: number) => timers.delete(id),
  };
  const document = {
    readyState,
    querySelector: () => scripts[0] ?? null,
    createElement: () => ({
      attrs: {} as Record<string, string>,
      setAttribute(key: string, value: string) { this.attrs[key] = value; },
    }),
    head: { appendChild: (script: (typeof scripts)[number]) => scripts.push(script) },
  };
  runInNewContext(GTAG_DEFERRED_LOADER, { window, document });
  const fire = (type: string) => listeners.get(type)?.();
  const advance = (delay: number) => {
    const pending = [...timers].find(([, timer]) => timer.delay === delay);
    if (pending) {
      timers.delete(pending[0]);
      pending[1].fn();
    }
  };
  return { window, scripts, listeners, timers, fire, advance };
}

describe("carregamento diferido do Google tag", () => {
  it("espera a página carregar e preserva a fila de consentimento e eventos", () => {
    const env = bootstrap();
    expect(env.scripts).toHaveLength(0);
    env.fire("load");
    expect(env.scripts).toHaveLength(0);
    env.advance(1000);
    expect(env.scripts).toHaveLength(1);
    expect(env.scripts[0]).toMatchObject({
      async: true,
      src: "https://www.googletagmanager.com/gtag/js?id=G-B9VPHCZC10",
    });
    expect(env.window.dataLayer).toEqual([["consent", "default"], ["event", "wa_click"]]);
    expect(env.listeners.size).toBe(0);
    expect(env.timers.size).toBe(0);
  });

  it("antecipa o SDK na primeira interação sem duplicá-lo", () => {
    const env = bootstrap();
    env.fire("pointerdown");
    env.fire("load");
    env.fire("keydown");
    env.advance(2500);
    expect(env.scripts).toHaveLength(1);
  });

  it("limita a espera mesmo sem load e funciona se load já ocorreu", () => {
    const slow = bootstrap();
    slow.advance(2500);
    expect(slow.scripts).toHaveLength(1);
    const complete = bootstrap("complete");
    complete.advance(1000);
    expect(complete.scripts).toHaveLength(1);
  });
});

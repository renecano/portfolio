import { afterEach, describe, expect, it, vi } from "vitest";

// El interruptor se fija al compilar: cada caso recarga los módulos con el valor que quiere probar.
async function load(value: string | undefined) {
  vi.resetModules();
  if (value === undefined) vi.stubEnv("NEXT_PUBLIC_CHAT_ENABLED", "");
  else vi.stubEnv("NEXT_PUBLIC_CHAT_ENABLED", value);
  return {
    flag: await import("../chat-flag"),
    status: await import("../../app/api/chat/status/route"),
    chat: await import("../../app/api/chat/route"),
    transcribe: await import("../../app/api/chat/transcribe/route"),
    speech: await import("../../app/api/chat/speech/[id]/route"),
    sitemap: (await import("../../app/sitemap")).default,
  };
}

afterEach(() => vi.unstubAllEnvs());

describe("interruptor del chat · apagado (por defecto)", () => {
  for (const value of [undefined, "", "false", "1", "TRUE"]) {
    it(`NEXT_PUBLIC_CHAT_ENABLED=${JSON.stringify(value)} deja el chat apagado`, async () => {
      const m = await load(value);
      expect(m.flag.CHAT_ENABLED).toBe(false);
    });
  }

  it("todas las rutas /api/chat* responden 404 sin cuerpo", async () => {
    const m = await load(undefined);
    const req = new Request("http://localhost/api/chat/status");
    const responses = await Promise.all([
      m.status.GET(req),
      m.chat.POST(new Request("http://localhost/api/chat", { method: "POST", body: "{}" })),
      m.transcribe.POST(new Request("http://localhost/api/chat/transcribe", { method: "POST" })),
      m.speech.GET(req, { params: Promise.resolve({ id: "x" }) }),
    ]);
    for (const r of responses) {
      expect(r.status).toBe(404);
      expect(await r.text()).toBe("");
    }
  });

  it("el sitemap no incluye la página del chat", async () => {
    const m = await load(undefined);
    const urls = m.sitemap().map((e) => e.url);
    expect(urls.some((u) => /como-funciona-el-chat|how-the-chat-works/.test(u))).toBe(false);
    expect(urls.length).toBeGreaterThan(10);
  });
});

describe("interruptor del chat · prendido", () => {
  it("NEXT_PUBLIC_CHAT_ENABLED=true prende el chat", async () => {
    const m = await load("true");
    expect(m.flag.CHAT_ENABLED).toBe(true);
  });

  it("las rutas ya no responden 404 (sin llaves informan que el chat no está configurado)", async () => {
    const m = await load("true");
    const res = await m.status.GET(new Request("http://localhost/api/chat/status", { headers: { host: "localhost" } }));
    expect(res.status).not.toBe(404);
    const post = await m.chat.POST(new Request("http://localhost/api/chat", { method: "POST", body: "{}" }));
    expect(post.status).not.toBe(404);
  });

  it("el sitemap incluye la página del chat en ambos idiomas", async () => {
    const m = await load("true");
    const urls = m.sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/es/como-funciona-el-chat"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/en/how-the-chat-works"))).toBe(true);
  });
});

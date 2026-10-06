import { describe, expect, it } from "vitest";
import { switchLocalePath } from "../locale-path";

describe("switchLocalePath", () => {
  it("traduce el inicio", () => {
    expect(switchLocalePath("/es", "en")).toBe("/en");
    expect(switchLocalePath("/en/", "es")).toBe("/es");
  });
  it("traduce el segmento y conserva el slug", () => {
    expect(switchLocalePath("/es/proyectos/urbanmindx", "en")).toBe("/en/projects/urbanmindx");
    expect(switchLocalePath("/en/projects/cesvi-rat", "es")).toBe("/es/proyectos/cesvi-rat");
  });
  it("acepta la ruta interna que reporta usePathname tras la reescritura", () => {
    expect(switchLocalePath("/es/projects/urbanmindx", "en")).toBe("/en/projects/urbanmindx");
    expect(switchLocalePath("/en/projects/livhire", "es")).toBe("/es/proyectos/livhire");
  });
  it("conserva el hash", () => {
    expect(switchLocalePath("/es#projects", "en")).toBe("/en#projects");
  });
  it("una ruta desconocida va al inicio del otro idioma", () => {
    expect(switchLocalePath("/es/algo/raro", "en")).toBe("/en");
    expect(switchLocalePath("/otra", "es")).toBe("/es");
  });
});

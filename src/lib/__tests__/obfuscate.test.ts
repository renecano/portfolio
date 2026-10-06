import { describe, expect, it } from "vitest";
import { decodeEmail, encodeEmail } from "../obfuscate";

describe("ofuscación del correo", () => {
  const email = "renecano.f@gmail.com";

  it("es reversible", () => {
    expect(decodeEmail(encodeEmail(email))).toBe(email);
  });

  it("el texto codificado no contiene el correo ni la arroba", () => {
    const enc = encodeEmail(email);
    expect(enc).not.toContain("@");
    expect(enc).not.toContain("renecano");
    expect(enc).not.toContain("gmail");
  });

  it("funciona con caracteres no ASCII", () => {
    expect(decodeEmail(encodeEmail("rené+test@ejemplo.mx"))).toBe("rené+test@ejemplo.mx");
  });
});

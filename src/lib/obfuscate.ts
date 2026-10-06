// Codifica el correo para que no aparezca en el HTML ni en el payload de React:
// los bots que leen el HTML no lo encuentran; el navegador lo arma al hacer clic.
export function encodeEmail(email: string): string {
  return Array.from(email)
    .map((ch) => (ch.charCodeAt(0) + 7).toString(36))
    .reverse()
    .join(".");
}

export function decodeEmail(encoded: string): string {
  return encoded
    .split(".")
    .reverse()
    .map((code) => String.fromCharCode(parseInt(code, 36) - 7))
    .join("");
}

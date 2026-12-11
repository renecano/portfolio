// Compila el sitio con el chat prendido en .next-chat (NEXT_PUBLIC_CHAT_ENABLED=true). Lo usan las e2e del
// chat: el build normal lo deja apagado. Uso: npm run build:chat
import { spawnSync } from "node:child_process";

const env = { ...process.env, NEXT_PUBLIC_CHAT_ENABLED: "true", NEXT_DIST_DIR: ".next-chat" };
const r = spawnSync("npx", ["next", "build"], { stdio: "inherit", env, shell: true });
process.exit(r.status ?? 1);

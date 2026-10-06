// Genera public/cv/rene-cano-cv-{es,en}.pdf desde content/. No hay texto propio aquí:
// todo sale de profile, projects, certifications y ui, así el CV nunca se desincroniza del sitio.
import { readFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import React from "react";
import { Document, Font, Link, Page, StyleSheet, Text, View, renderToFile } from "@react-pdf/renderer";

const root = resolve(import.meta.dirname, "..", "..");
const json = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const font = (file) => join(root, "assets", "fonts", file);

Font.register({
  family: "Plex Sans",
  fonts: [
    { src: font("IBMPlexSans-Regular.ttf"), fontWeight: 400 },
    { src: font("IBMPlexSans-SemiBold.ttf"), fontWeight: 600 },
  ],
});
Font.register({ family: "Plex Mono", src: font("IBMPlexMono-Regular.ttf") });
Font.registerHyphenationCallback((word) => [word]);

const C = { ink: "#111417", muted: "#4a5560", line: "#d5dbdf", accent: "#0b6e4c" };
const s = StyleSheet.create({
  page: { paddingVertical: 40, paddingHorizontal: 46, fontFamily: "Plex Sans", fontSize: 9.5, color: C.ink, lineHeight: 1.4 },
  name: { fontSize: 26, fontWeight: 600, letterSpacing: -0.5, lineHeight: 1.15 },
  role: { marginTop: 6, fontFamily: "Plex Mono", fontSize: 8.5, color: C.muted },
  tagline: { marginTop: 8, fontSize: 10.5 },
  contact: { marginTop: 8, flexDirection: "row", flexWrap: "wrap", gap: 12, fontFamily: "Plex Mono", fontSize: 8.5 },
  link: { color: C.accent, textDecoration: "none" },
  h2: { marginTop: 16, paddingBottom: 3, borderBottomWidth: 1, borderBottomColor: C.ink, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8 },
  item: { marginTop: 7 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  strong: { fontWeight: 600 },
  meta: { fontFamily: "Plex Mono", fontSize: 8, color: C.muted },
  muted: { color: C.muted },
  bullet: { flexDirection: "row", marginTop: 2 },
  dot: { width: 10, color: C.accent },
  small: { fontSize: 8.5 },
  footer: { position: "absolute", bottom: 22, left: 46, right: 46, fontFamily: "Plex Mono", fontSize: 7, color: C.muted, flexDirection: "row", justifyContent: "space-between" },
});

const h = React.createElement;
const Bullet = (text) => h(View, { style: s.bullet, key: text }, h(Text, { style: s.dot }, "–"), h(Text, { style: { flex: 1 } }, text));

function Cv({ locale }) {
  const profile = json(`content/profile.${locale}.json`);
  const projects = json(`content/projects.${locale}.json`);
  const ui = json(`content/ui.${locale}.json`).cv;
  const certs = json("content/certifications.json").items.filter((c) => c.show && c.tier === "certification");
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://renecano.github.io").replace(/^https?:\/\//, "");

  return h(
    Document,
    { title: ui.title, author: profile.hero.name, language: locale, subject: profile.meta.description },
    h(
      Page,
      { size: "A4", style: s.page },
      h(Text, { style: s.name }, profile.hero.name),
      h(Text, { style: s.role }, profile.hero.role),
      h(Text, { style: s.tagline }, profile.hero.tagline),
      h(
        View,
        { style: s.contact },
        h(Link, { src: `mailto:${profile.contact.email}`, style: s.link }, profile.contact.email),
        h(Link, { src: profile.contact.linkedin, style: s.link }, profile.contact.linkedin.replace("https://www.", "")),
        h(Link, { src: profile.contact.github, style: s.link }, profile.contact.github.replace("https://", "")),
        h(Link, { src: `https://${site}`, style: s.link }, site),
      ),

      h(Text, { style: s.h2, minPresenceAhead: 60 }, ui.projects),
      ...projects.projects.filter((p) => p.size === "large").map((p) =>
        h(
          View,
          { style: s.item, key: p.slug, wrap: false },
          h(View, { style: s.row }, h(Text, { style: s.strong }, `${p.title} · ${p.subtitle}`), h(Text, { style: s.meta }, p.period)),
          h(Text, { style: s.muted }, `${p.role} · ${p.badge}`),
          h(Text, null, p.summary),
          h(Text, { style: s.meta }, p.tags.join(" · ")),
        ),
      ),

      h(Text, { style: s.h2, minPresenceAhead: 60 }, ui.experience),
      ...profile.experience.map((e) =>
        h(
          View,
          { style: s.item, key: e.title + e.org, wrap: false },
          h(View, { style: s.row }, h(Text, { style: s.strong }, e.title), h(Text, { style: s.meta }, e.period)),
          h(Text, { style: s.muted }, e.org),
          ...e.bullets.map((b) => Bullet(b.text)),
        ),
      ),

      h(Text, { style: s.h2, minPresenceAhead: 60 }, ui.education),
      ...profile.education.map((ed) =>
        h(View, { style: s.item, key: ed.degree }, h(Text, { style: s.strong }, ed.degree), h(Text, { style: s.muted }, `${ed.institution} · ${ed.campus} · ${ed.status}`)),
      ),

      h(Text, { style: s.h2, minPresenceAhead: 60 }, ui.achievements),
      ...profile.achievements.map((a) => h(View, { style: s.item, key: a.title }, h(View, { style: s.row }, h(Text, { style: s.strong }, a.title), h(Text, { style: s.meta }, a.date)), h(Text, { style: s.muted }, a.detail))),

      h(Text, { style: s.h2, minPresenceAhead: 60 }, ui.skills),
      ...profile.skills.map((g) => h(Text, { style: [s.item, s.small], key: g.group }, h(Text, { style: s.strong }, `${g.group}: `), g.items.join(", "))),

      h(Text, { style: s.h2, minPresenceAhead: 60 }, ui.certifications),
      ...certs
        .sort((a, b) => (b.issued ?? "").localeCompare(a.issued ?? ""))
        .map((c) => h(View, { style: [s.row, { marginTop: 3 }], key: c.id }, h(Text, { style: [s.small, { flex: 1 }] }, `${c.name} · ${c.issuer}`), h(Text, { style: s.meta }, c.issued ?? ""))),

      h(View, { style: s.footer, fixed: true }, h(Text, null, `${ui.generated} ${site}`), h(Text, { render: ({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}` })),
    ),
  );
}

mkdirSync(join(root, "public", "cv"), { recursive: true });
for (const locale of ["es", "en"]) {
  const file = json(`content/ui.${locale}.json`).cv.fileName;
  await renderToFile(h(Cv, { locale }), join(root, "public", "cv", file));
  console.log(`ok  public/cv/${file}`);
}

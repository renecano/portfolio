// Motor de diagramas: lee un flujo en sintaxis Mermaid (content/diagrams/*.mmd, la fuente de verdad),
// lo coloca con ELK y lo dibuja como SVG propio. El mismo SVG sirve de archivo (public/diagrams) y se
// inserta en la página (inline) para que se pueda recorrer: cada paso y cada flecha llevan data-*.
// Sin navegador: no hay foreignObject ni scripts dentro del SVG.
import ELK from "elkjs/lib/elk.bundled.js";

const elk = new ELK();

// ───────────────────────── 1. Lectura ─────────────────────────

const stripTags = (s) => s.replace(/<\/?(b|i|strong|em)>/g, "");
const splitLabel = (raw) =>
  stripTags(raw.replace(/^"|"$/g, ""))
    .split(/<br\s*\/?>/i)
    .map((l) => l.trim())
    .filter(Boolean);

const NODE_RE = /^([A-Za-z_][\w-]*)(?:\(\[(.*?)\]\)|\[\(\s*(.*?)\s*\)\]|\[(.*?)\]|\{(.*?)\}|\((.*?)\))?(?::::([\w-]+))?/;
const EDGE_RE = /^(?:(<-->|-->|-\.->|---|==>)(?:\|("[^"]*"|[^|]*)\|)?|--\s*("[^"]*"|[^-]*?)\s*(-->|-\.->|---))/;

/** @returns {{dir:'LR'|'TB', nodes:Map, edges:any[], groups:Map, legend:any[]}} */
export function parseMmd(src) {
  const nodes = new Map();
  const groups = new Map();
  const edges = [];
  const stack = [];
  let dir = "LR";
  const legend = [];

  const touch = (id, def) => {
    let n = nodes.get(id);
    if (!n) {
      n = { id, lines: [id], shape: "rect", cls: null, group: null };
      nodes.set(id, n);
    }
    if (def) {
      const [, , stad, cyl, rect, dec, round, cls] = def;
      const raw = stad ?? cyl ?? rect ?? dec ?? round;
      if (raw !== undefined) {
        n.lines = splitLabel(raw);
        n.shape = stad !== undefined ? "terminal" : cyl !== undefined ? "db" : dec !== undefined ? "decision" : "rect";
      }
      if (cls) n.cls = cls;
    }
    if (!n.group && stack.length) n.group = stack[stack.length - 1];
    return n;
  };

  const readRef = (s) => {
    const m = s.match(NODE_RE);
    if (!m) return null;
    // Un grupo usado como extremo de una flecha: se expande a sus pasos al terminar de leer.
    if (groups.has(m[1]) && !m[0].slice(m[1].length)) return { node: { id: m[1], isGroup: true }, rest: s.slice(m[0].length).trimStart() };
    const n = touch(m[1], m);
    return { node: n, rest: s.slice(m[0].length).trimStart() };
  };

  for (let line of src.split(/\r?\n/)) {
    line = line.replace(/%%.*$/, "").trim();
    if (!line) continue;
    let m;
    if ((m = line.match(/^(?:flowchart|graph)\s+(LR|RL|TB|TD|BT)/))) {
      dir = m[1] === "LR" || m[1] === "RL" ? "LR" : "TB";
      continue;
    }
    if (/^(classDef|class|style|linkStyle|direction)\b/.test(line)) continue;
    if ((m = line.match(/^subgraph\s+([\w-]+)(?:\s*\[\s*"?([^"\]]*)"?\s*\])?/))) {
      groups.set(m[1], { id: m[1], title: (m[2] ?? m[1]).trim(), parent: stack[stack.length - 1] ?? null });
      stack.push(m[1]);
      continue;
    }
    if (line === "end") {
      stack.pop();
      continue;
    }
    // Enunciado: referencias unidas por & y flechas, encadenadas.
    let rest = line;
    let prev = null;
    let pendingEdge = null;
    while (rest) {
      const group = [];
      for (;;) {
        const r = readRef(rest);
        if (!r) throw new Error(`No entiendo «${rest.slice(0, 40)}» en: ${line}`);
        group.push(r.node);
        rest = r.rest;
        if (rest.startsWith("&")) {
          rest = rest.slice(1).trimStart();
          continue;
        }
        break;
      }
      if (prev && pendingEdge) for (const a of prev) for (const b of group) edges.push({ from: a.id, to: b.id, ...pendingEdge });
      prev = group;
      pendingEdge = null;
      if (!rest) break;
      const e = rest.match(EDGE_RE);
      if (!e) throw new Error(`Flecha no reconocida «${rest.slice(0, 30)}» en: ${line}`);
      const op = e[1] ?? e[4];
      const label = (e[2] ?? e[3] ?? "").replace(/^"|"$/g, "").trim();
      pendingEdge = { label: label ? stripTags(label) : "", dashed: op === "-.->", both: op === "<-->", plain: op === "---" };
      rest = rest.slice(e[0].length).trimStart();
    }
  }

  // La «Leyenda» no es parte del flujo: se dibuja aparte.
  for (const id of [...groups.keys()]) {
    if (/^legend$/i.test(id)) {
      for (const n of [...nodes.values()]) {
        if (n.group === id) {
          legend.push({ cls: n.cls, lines: n.lines });
          nodes.delete(n.id);
        }
      }
      groups.delete(id);
    }
  }
  const members = (id) => [...nodes.values()].filter((n) => {
    for (let g = n.group; g; g = groups.get(g)?.parent) if (g === id) return true;
    return false;
  });
  const expanded = edges.flatMap((e) => {
    const froms = groups.has(e.from) && !nodes.has(e.from) ? members(e.from).map((n) => n.id) : [e.from];
    const tos = groups.has(e.to) && !nodes.has(e.to) ? members(e.to).map((n) => n.id) : [e.to];
    return froms.flatMap((f) => tos.map((t) => ({ ...e, from: f, to: t })));
  });
  return { dir, nodes, edges: expanded.filter((e) => nodes.has(e.from) && nodes.has(e.to)), groups, legend };
}

// ───────────────────────── 2. Medidas de texto ─────────────────────────

const NARROW = new Set("iljtfrI.,:;'|!()[]/ -·".split(""));
const WIDE = new Set("mwMW@%".split(""));
export function textWidth(s, size, weight = 400) {
  let w = 0;
  for (const ch of s) {
    if (NARROW.has(ch)) w += 0.34;
    else if (WIDE.has(ch)) w += 0.88;
    else if (ch >= "A" && ch <= "Z") w += 0.66;
    else if (ch >= "0" && ch <= "9") w += 0.58;
    else w += 0.55;
  }
  return w * size * (weight >= 600 ? 1.07 : 1);
}

const F = {
  title: { size: 14.5, weight: 600, lh: 19 },
  sub: { size: 12.5, weight: 400, lh: 17 },
  edge: { size: 12, weight: 500 },
  group: { size: 11.5, weight: 600 },
  legend: { size: 12.5, weight: 400 },
};

function measureNode(n) {
  const [title, ...sub] = n.lines;
  const wTitle = textWidth(title, F.title.size, F.title.weight);
  const wSub = Math.max(0, ...sub.map((l) => textWidth(l, F.sub.size)));
  const padX = n.shape === "terminal" ? 26 : n.shape === "db" ? 22 : n.shape === "decision" ? 30 : 18;
  const w = Math.max(96, Math.ceil(Math.max(wTitle, wSub) + padX * 2));
  const h = Math.max(46, 14 + F.title.lh + sub.length * F.sub.lh + 12) + (n.shape === "db" ? 12 : 0);
  return { w, h };
}

// ───────────────────────── 3. Colocación (ELK) ─────────────────────────

async function layoutOnce(g, dir, wrap = false) {
  const size = new Map([...g.nodes.values()].map((n) => [n.id, measureNode(n)]));
  const children = new Map();
  const add = (parent, child) => {
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent).push(child);
  };
  for (const gr of g.groups.values()) add(gr.parent, { kind: "group", id: gr.id });
  for (const n of g.nodes.values()) add(n.group, { kind: "node", id: n.id });
  const build = (parent) =>
    (children.get(parent) ?? []).map((c) => {
      if (c.kind === "node") {
        const s = size.get(c.id);
        return { id: "n:" + c.id, width: s.w, height: s.h };
      }
      const gr = g.groups.get(c.id);
      return {
        id: "g:" + c.id,
        labels: [{ text: gr.title, width: textWidth(gr.title.toUpperCase(), F.group.size, 600) + 24, height: 16 }],
        layoutOptions: { "elk.padding": "[top=40,left=20,bottom=20,right=20]", "elk.nodeLabels.placement": "H_LEFT V_TOP INSIDE" },
        children: build(c.id),
      };
    });
  const graph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": dir === "LR" ? "RIGHT" : "DOWN",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.spacing.nodeNodeBetweenLayers": "48",
      "elk.spacing.nodeNode": "30",
      "elk.layered.spacing.edgeNodeBetweenLayers": "22",
      "elk.layered.spacing.edgeEdgeBetweenLayers": "14",
      "elk.spacing.edgeNode": "18",
      "elk.spacing.edgeEdge": "14",
      "elk.spacing.edgeLabel": "6",
      "elk.padding": "[top=20,left=20,bottom=20,right=20]",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      ...(wrap ? { "elk.aspectRatio": "1.75", "elk.layered.wrapping.strategy": "MULTI_EDGE", "elk.layered.wrapping.correctionFactor": "1.2" } : {}),
    },
    children: build(null),
    edges: g.edges.map((e, i) => ({
      id: "e" + i,
      sources: ["n:" + e.from],
      targets: ["n:" + e.to],
      labels: e.label
        ? [{ text: e.label, width: textWidth(e.label, F.edge.size, 500) + 16, height: 20, layoutOptions: { "elk.edgeLabels.placement": "CENTER" } }]
        : [],
    })),
  };
  return elk.layout(graph);
}

/** Elige la orientación cuya proporción se acerque más a la de una columna de texto (~1.75:1). */
async function layoutBest(g) {
  const tries = g.dir === "LR" ? ["LR", "TB"] : ["TB", "LR"];
  let best = null;
  const consider = (out, penalty) => {
    const score = Math.abs(Math.log(out.width / out.height / 1.75)) + penalty;
    if (!best || score < best.score) best = { out, score };
  };
  for (const [i, dir] of tries.entries()) consider(await layoutOnce(g, dir), i === 0 ? 0 : 0.18);
  return best.out;
}

// ───────────────────────── 4. Dibujo ─────────────────────────

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const INK = "#1d2735";
const MUTED = "#4b5767";
const LINE = "#64748b";
const HOT = "#1d4ed8";
const THEME = {
  mine: { fill: "#e6f6ee", stroke: "#1f7a52", bar: "#1f7a52", title: "#0b3d27", sub: "#25533c" },
  team: { fill: "#ffffff", stroke: "#c3ccd8", bar: "#8a94a3", title: INK, sub: MUTED },
};
const nodeTheme = (n) => (n.cls === "mine" ? THEME.mine : THEME.team);

function roundedPath(pts, r = 9) {
  if (pts.length < 2) return "";
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
    if (!l1 || !l2) continue;
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const p1 = { x: b.x - ((b.x - a.x) / l1) * rr, y: b.y - ((b.y - a.y) / l1) * rr };
    const p2 = { x: b.x + ((c.x - b.x) / l2) * rr, y: b.y + ((c.y - b.y) / l2) * rr };
    d += ` L${p1.x},${p1.y} Q${b.x},${b.y} ${p2.x},${p2.y}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${last.x},${last.y}`;
}

function nodeSvg(n, box) {
  const th = nodeTheme(n);
  const { x, y, width: w, height: h } = box;
  const [title, ...sub] = n.lines;
  const sw = n.cls === "mine" ? 1.8 : 1.3;
  let shape;
  if (n.shape === "terminal") {
    shape = `<rect class="dg-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${th.fill}" stroke="${th.stroke}" stroke-width="${sw}"/>`;
  } else if (n.shape === "db") {
    const ry = 8;
    shape =
      `<path class="dg-box" d="M${x},${y + ry} a${w / 2},${ry} 0 0 1 ${w},0 v${h - 2 * ry} a${w / 2},${ry} 0 0 1 ${-w},0 z" fill="${th.fill}" stroke="${th.stroke}" stroke-width="${sw}"/>` +
      `<path d="M${x},${y + ry} a${w / 2},${ry} 0 0 0 ${w},0" fill="none" stroke="${th.stroke}" stroke-width="${sw}"/>`;
  } else if (n.shape === "decision") {
    const k = 16;
    const pts = [[x + k, y], [x + w - k, y], [x + w, y + h / 2], [x + w - k, y + h], [x + k, y + h], [x, y + h / 2]].map((p) => p.join(",")).join(" ");
    shape = `<polygon class="dg-box" points="${pts}" fill="${th.fill}" stroke="${th.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  } else {
    shape = `<rect class="dg-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${th.fill}" stroke="${th.stroke}" stroke-width="${sw}"/>`;
  }
  const cx = x + w / 2;
  const total = F.title.lh + sub.length * F.sub.lh;
  let ty = y + (h - total) / 2 + F.title.lh - 5 + (n.shape === "db" ? 6 : 0);
  let text = `<text x="${cx}" y="${ty}" text-anchor="middle" font-size="${F.title.size}" font-weight="${F.title.weight}" fill="${th.title}">${esc(title)}</text>`;
  for (const l of sub) {
    ty += F.sub.lh;
    text += `<text x="${cx}" y="${ty}" text-anchor="middle" font-size="${F.sub.size}" fill="${th.sub}">${esc(l)}</text>`;
  }
  return `<g class="dg-node" data-node="${esc(n.id)}" data-cls="${n.cls ?? ""}" tabindex="0" role="button" aria-label="${esc(n.lines.join(". "))}">${shape}${text}</g>`;
}

/** @returns {Promise<{svg:string, width:number, height:number}>} */
export async function renderDiagram(src, { idPrefix = "dg" } = {}) {
  const g = parseMmd(src);
  const out = await layoutBest(g);
  const byId = new Map();
  // ELK da la posición de cada caja relativa a su grupo: se pasa a coordenadas absolutas.
  const walk = (node, ox, oy) => {
    for (const c of node.children ?? []) {
      const abs = { ...c, x: c.x + ox, y: c.y + oy };
      byId.set(c.id, abs);
      walk(c, abs.x, abs.y);
    }
  };
  walk(out, 0, 0);

  const legendW = g.legend.reduce((a, it) => a + 24 + textWidth(it.lines.join(" "), F.legend.size) + 28, 20);
  const legendH = g.legend.length ? 40 : 0;
  const W = Math.max(Math.ceil(out.width), Math.ceil(legendW));
  const H = Math.ceil(out.height) + legendH;
  const arrow = `${idPrefix}-arrow`;
  const parts = [];

  const depth = (gr) => (gr.parent ? 1 + depth(g.groups.get(gr.parent)) : 0);
  const groupBoxes = [...g.groups.values()].map((gr) => ({ gr, box: byId.get("g:" + gr.id) })).sort((a, b) => depth(a.gr) - depth(b.gr));
  for (const { gr, box } of groupBoxes) {
    parts.push(
      `<g class="dg-group" data-group="${esc(gr.id)}"><rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="18" fill="#eef2f7" fill-opacity=".8" stroke="#c3ccd8" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round"/>` +
        `<text x="${box.x + 18}" y="${box.y + 25}" font-size="${F.group.size}" font-weight="600" letter-spacing=".9" fill="#4b5767">${esc(gr.title.toUpperCase())}</text></g>`,
    );
  }

  const labelParts = [];
  out.edges.forEach((e) => {
    const s = g.edges[Number(e.id.slice(1))];
    const sec = e.sections?.[0];
    if (!sec) return;
    // Las coordenadas de cada flecha son relativas a su contenedor (el grupo que contiene sus dos extremos).
    const box = e.container && e.container !== "root" ? byId.get(e.container) : null;
    const ox = box?.x ?? 0, oy = box?.y ?? 0;
    const mv = (p) => ({ x: p.x + ox, y: p.y + oy });
    const pts = [sec.startPoint, ...(sec.bendPoints ?? []), sec.endPoint].map(mv);
    parts.push(
      `<g class="dg-edge" data-from="${esc(s.from)}" data-to="${esc(s.to)}"><path d="${roundedPath(pts)}" fill="none" stroke="${LINE}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${s.dashed ? ' stroke-dasharray="6 5"' : ""}${s.plain ? "" : ` marker-end="url(#${arrow})"`}${s.both ? ` marker-start="url(#${arrow}-s)"` : ""}/></g>`,
    );
    const lab = e.labels?.[0];
    if (lab && s.label) {
      const lx = lab.x + ox, ly = lab.y + oy;
      labelParts.push(
        `<g class="dg-edge-label" data-from="${esc(s.from)}" data-to="${esc(s.to)}"><rect x="${lx}" y="${ly}" width="${lab.width}" height="${lab.height}" rx="${lab.height / 2}" fill="#ffffff" stroke="#c3ccd8" stroke-width="1"/>` +
          `<text x="${lx + lab.width / 2}" y="${ly + lab.height / 2 + 4.2}" text-anchor="middle" font-size="${F.edge.size}" font-weight="500" fill="${INK}">${esc(s.label)}</text></g>`,
      );
    }
  });
  for (const n of g.nodes.values()) parts.push(nodeSvg(n, byId.get("n:" + n.id)));
  parts.push(...labelParts);

  if (g.legend.length) {
    let lx = 20;
    const ly = Math.ceil(out.height) + 4;
    const items = [];
    for (const it of g.legend) {
      const th = it.cls === "mine" ? THEME.mine : THEME.team;
      const txt = it.lines.join(" ");
      items.push(
        `<rect x="${lx}" y="${ly + 3}" width="16" height="16" rx="5" fill="${th.fill}" stroke="${th.stroke}" stroke-width="${it.cls === "mine" ? 1.8 : 1.3}"/>` +
          `<text x="${lx + 24}" y="${ly + 16}" font-size="${F.legend.size}" fill="${MUTED}">${esc(txt)}</text>`,
      );
      lx += 24 + textWidth(txt, F.legend.size) + 28;
    }
    parts.push(`<g class="dg-legend">${items.join("")}</g>`);
  }

  const defs =
    `<defs><marker id="${arrow}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1,1.5 L9,5 L1,8.5 z" fill="${LINE}"/></marker>` +
    `<marker id="${arrow}-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1,1.5 L9,5 L1,8.5 z" fill="${HOT}"/></marker>` +
    `<marker id="${arrow}-s" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M9,1.5 L1,5 L9,8.5 z" fill="${LINE}"/></marker></defs>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Geist, 'Segoe UI', system-ui, -apple-system, sans-serif" class="dg" data-prefix="${idPrefix}">` +
    defs +
    parts.join("") +
    `</svg>`;
  return { svg, width: W, height: H, graph: g };
}

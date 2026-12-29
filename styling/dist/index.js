(function(){try{if(typeof document<`u`){var e=document.createElement(`style`);e.appendChild(document.createTextNode(`.shapes{height:100dvh;color:var(--foreground);background:var(--canvas);font:13px/1.35 var(--font-sans,system-ui);-webkit-user-select:none;user-select:none;flex-direction:column;display:flex}.shapes header,.shapes footer{background:var(--background);flex-wrap:wrap;align-items:center;gap:4px;padding:8px 12px;display:flex}.shapes header{border-bottom:1px solid var(--border)}.shapes footer{border-top:1px solid var(--border);color:var(--muted-foreground);gap:12px;font-size:12px}.shapes button,.shapes select,.shapes input{color:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:7px;place-items:center;height:32px;padding:5px;display:grid}.shapes button:hover{background:var(--hover)}.shapes button[aria-pressed=true]{background:var(--pressed);color:var(--primary);border-color:var(--border)}.shapes :disabled{opacity:.35;cursor:default}.shapes input{width:32px;padding:3px}.shapes i{border-left:1px solid var(--border);height:20px;margin:0 4px}.shapes main{flex:1;min-height:0;position:relative;overflow:hidden}.shapes canvas,.shapes main>svg{touch-action:none;width:100%;height:100%;position:absolute;inset:0}.shapes canvas{object-fit:contain}.shapes main>div{transform-origin:0 0;position:absolute;inset:0}.shapes main>div>svg{touch-action:none;width:100%;height:100%;position:absolute;overflow:visible}.shapes aside{background:var(--canvas);place-items:center;display:grid;position:absolute;inset:0}.shapes [role=status]{margin-left:auto}.shapes [role=alert]{color:var(--foreground)}.shapes input.label-editor{z-index:2;cursor:text;-webkit-user-select:text;user-select:text;background:var(--background);border:1px solid var(--border);outline:2px solid var(--primary);width:min(260px,95vw);height:auto;padding:5px 8px;font-family:inherit;position:fixed;transform:translate(-8px,-50%)}.shapes select{min-width:76px;font:inherit;font-variant-numeric:tabular-nums;border-color:var(--node-border,var(--border));background-color:var(--muted,var(--background));color:var(--foreground);padding:0 8px;font-weight:500;display:block}.shapes select option{color:var(--foreground);background-color:var(--background)}.shapes select:hover{border-color:var(--muted-foreground)}.shapes :is(button,input,select):focus-visible{outline:2px solid var(--ring,var(--foreground));outline-offset:2px}.shapes button[aria-pressed=true]{color:var(--foreground);border-color:var(--muted-foreground)}.shapes input[type=color]{border-color:var(--node-border,var(--border))}.shapes button{font:inherit}.shapes main>div>svg:focus{outline:none}.shapes main:has(svg:focus-visible){outline:2px solid var(--ring,var(--foreground));outline-offset:-2px}.shapes .styling-bar{background:var(--sidebar,var(--background));border-bottom:1px solid var(--border);flex-wrap:wrap;align-items:center;gap:12px;padding:7px 12px;display:flex}.shapes .styling-bar label{color:var(--muted-foreground);align-items:center;gap:6px;font-size:12px;display:flex}.shapes .styling-bar select,.shapes .styling-bar input{background:var(--background);height:29px}.shapes .styling-bar button{height:29px;font-size:12px}.shapes .styling-bar select[aria-label=Style\\ scope]{min-width:135px}.shapes header button:last-child{background:var(--primary);color:var(--primary-foreground);padding:0 12px;font-weight:500}.shapes header button:last-child:hover{background:var(--primary-hover)}.shapes main svg text{-webkit-user-select:none;user-select:none}@media (max-width:940px){.shapes header{gap:2px;padding:6px}.shapes header button{padding:3px}.shapes header i,.shapes .styling-bar i{display:none}.shapes .styling-bar{gap:6px;padding:6px}.shapes .styling-bar label{gap:3px}.shapes select{min-width:60px;padding:0 4px}.shapes .styling-bar select[aria-label=Style\\ scope]{min-width:110px}}/*$vite$:1*/`)),document.head.appendChild(e)}}catch(e){console.error(`vite-plugin-css-injected-by-js`,e)}})();
import { useEffect as e, useMemo as t, useRef as n, useState as r, useSyncExternalStore as i } from "react";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
//#region src/model.ts
var c = [
	"Ring",
	"Ellipse",
	"Rectangle",
	"Line",
	"Arrow"
];
function l(e, t, n) {
	if (e !== "Ring") return n;
	let r = Math.max(Math.abs(n.x - t.x), Math.abs(n.y - t.y));
	return {
		x: t.x + (n.x < t.x ? -r : r),
		y: t.y + (n.y < t.y ? -r : r)
	};
}
function u({ a: e, b: t, kind: n }, r) {
	let i = Math.min(e.x, t.x), a = Math.min(e.y, t.y), o = Math.abs(t.x - e.x), s = Math.abs(t.y - e.y);
	if (n === "Rectangle") {
		let e = Math.min(10 * r, o / 2, s / 2);
		return `M${i + e} ${a} H${i + o - e} q${e} 0 ${e} ${e} V${a + s - e} q0 ${e} ${-e} ${e} H${i + e} q${-e} 0 ${-e} ${-e} V${a + e} q0 ${-e} ${e} ${-e}Z`;
	}
	if (n === "Ring" || n === "Ellipse") return `M${i} ${a + s / 2}a${o / 2} ${s / 2} 0 1 0 ${o} 0a${o / 2} ${s / 2} 0 1 0 ${-o} 0Z`;
	let c = `M${e.x} ${e.y}L${t.x} ${t.y}`;
	if (n === "Line") return c;
	let l = Math.atan2(t.y - e.y, t.x - e.x), u = Math.min(14 * r, Math.hypot(o, s) * .45);
	return c + [-.52, .52].map((e) => `M${t.x} ${t.y}l${-u * Math.cos(l + e)} ${-u * Math.sin(l + e)}`).join("");
}
function d(e) {
	return !!e && typeof e == "object" && "x" in e && "y" in e && Number.isFinite(e.x) && Number.isFinite(e.y);
}
function f(e) {
	return e && (e.kind === "Text" ? typeof e.text == "string" && !!e.text.trim() && e.text.length <= 500 : c.includes(e.kind)) && d(e.a) && d(e.b) && [
		2,
		4,
		6
	].includes(e.width) && /^#[a-f0-9]{6}$/i.test(e.color);
}
function p(e) {
	if (e === void 0) return [];
	if (e && typeof e == "object" && "version" in e && e.version === 1 && "items" in e && Array.isArray(e.items) && e.items.every(f)) return e.items;
	throw Error("Unsupported Shapes data");
}
//#endregion
//#region src/styles.ts
var m = [
	"Rounded",
	"Rectangle",
	"Ellipse",
	"Diamond"
], h = [
	"Curved",
	"Straight",
	"Orthogonal"
], g = [
	"Closed",
	"Open",
	"Circle",
	"None"
], _ = [
	"Solid",
	"Dashed",
	"Dotted"
];
function v() {
	return {
		node: {},
		edge: {},
		nodes: [],
		edges: [],
		positions: []
	};
}
function y(e, t) {
	return !e || typeof e != "object" || Array.isArray(e) ? !1 : Object.entries(e).every(([e, n]) => e === "weight" ? [
		1,
		2,
		3,
		4,
		6
	].includes(n) : (t ? ["fill", "border"].includes(e) : e === "line") ? typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n) : t ? e === "shape" && m.includes(n) : e === "route" ? h.includes(n) : e === "marker" ? g.includes(n) : e === "pattern" && _.includes(n));
}
function ee(e) {
	if (e === void 0) return {
		styles: v(),
		items: []
	};
	let t = p(e), n = e.styles;
	if (n && y(n.node, !0) && y(n.edge, !1) && Array.isArray(n.positions) && n.positions.every((e) => e && typeof e.id == "string" && Number.isFinite(e.x) && Number.isFinite(e.y)) && ["nodes", "edges"].every((e) => Array.isArray(n[e]) && n[e].every((t) => t && typeof t.id == "string" && y(t.style, e === "nodes")))) return {
		items: t,
		styles: n
	};
	throw Error("Unsupported styling data");
}
function b(e, t, n) {
	let r = t.type === "node" ? "nodes" : "edges", i = t.id === void 0 ? e[t.type] : e[r].find((e) => e.id === t.id)?.style, a = n ? {
		...i,
		...n
	} : {};
	if (t.id === void 0) return {
		...e,
		[t.type]: a
	};
	let o = e[r].filter((e) => e.id !== t.id);
	return {
		...e,
		[r]: n ? [...o, {
			id: t.id,
			style: a
		}] : o
	};
}
function te(e, t, n) {
	let r = e.positions.filter((e) => e.id !== t);
	return {
		...e,
		positions: n ? [...r, {
			id: t,
			...n
		}] : r
	};
}
function x(e) {
	let t = Math.max(1, Math.ceil(Math.sqrt(e.concepts.length * 1.5)));
	return new Map(e.concepts.map((e, n) => [e.id, e.position ?? {
		x: n % t * 230,
		y: Math.floor(n / t) * 146
	}]));
}
function S({ x: e, y: t, w: n, h: r, shape: i }) {
	let a = e - n, o = e + n, s = t - r, c = t + r;
	if (i === "Ellipse") return `M${a} ${t}a${n} ${r} 0 1 0 ${2 * n} 0a${n} ${r} 0 1 0 ${-2 * n} 0Z`;
	if (i === "Diamond") return `M${a} ${t}L${e} ${s}L${o} ${t}L${e} ${c}Z`;
	let l = i === "Rounded" ? 10 : 0;
	return `M${a + l} ${s}H${o - l}Q${o} ${s} ${o} ${s + l}V${c - l}Q${o} ${c} ${o - l} ${c}H${a + l}Q${a} ${c} ${a} ${c - l}V${s + l}Q${a} ${s} ${a + l} ${s}Z`;
}
function C(e, t) {
	let n = Math.abs(t.x / e.w), r = Math.abs(t.y / e.h), i = e.shape === "Ellipse" ? Math.hypot(n, r) : e.shape === "Diamond" ? n + r : Math.max(n, r);
	return {
		x: e.x + t.x / (i || 1),
		y: e.y + t.y / (i || 1)
	};
}
var w = (e) => e.x + " " + e.y;
function T(e, t, n, r = 0, i = !1) {
	let a = t.x - e.x, o = t.y - e.y, s = Math.hypot(a, o), c = i ? -1 : 1, l = {
		x: (e.x + t.x) / 2,
		y: (e.y + t.y) / 2
	};
	if (!s) {
		let n = e.y - e.h - 40 - Math.abs(r) - (r < 0 ? 22 : 0), i = {
			x: e.x + e.w,
			y: e.y
		}, a = {
			x: t.x,
			y: t.y - t.h
		}, o = i.x + 34 + Math.abs(r);
		return {
			d: `M${w(i)}H${o}V${n}H${t.x}V${a.y}`,
			end: a,
			angle: Math.PI / 2,
			label: {
				x: o,
				y: n
			}
		};
	}
	if (n === "Orthogonal") {
		let n = Math.abs(a) > Math.abs(o), i = n ? {
			x: a,
			y: 0
		} : {
			x: 0,
			y: o
		}, s = C(e, i), c = C(t, {
			x: -i.x,
			y: -i.y
		}), l = (s.x + c.x) / 2 + (n ? r : 0), u = (s.y + c.y) / 2 + (n ? 0 : r);
		return r && (a === 0 || o === 0) ? {
			d: n ? `M${w(s)}V${u + r}H${c.x}V${c.y}` : `M${w(s)}H${l + r}V${c.y}H${c.x}`,
			end: c,
			angle: n ? Math.atan2(-r, 0) : Math.atan2(0, -r),
			label: n ? {
				x: l,
				y: u + r
			} : {
				x: l + r,
				y: u
			}
		} : {
			d: n ? `M${w(s)}H${l}V${c.y}H${c.x}` : `M${w(s)}V${u}H${c.x}V${c.y}`,
			end: c,
			angle: Math.atan2(i.y, i.x),
			label: {
				x: l,
				y: u
			}
		};
	}
	if (n === "Straight" && r) {
		let n = Math.max(-.78, Math.min(.78, r / 65)) * c, i = (e, t) => C(e, {
			x: a / s * t - o / s * n,
			y: o / s * t + a / s * n
		}), l = i(e, 1), u = i(t, -1);
		return {
			d: "M" + w(l) + "L" + w(u),
			end: u,
			angle: Math.atan2(u.y - l.y, u.x - l.x),
			label: {
				x: (l.x + u.x) / 2,
				y: (l.y + u.y) / 2
			}
		};
	}
	let u = n === "Straight" ? 0 : r * c || Math.min(46, s * .15), d = {
		x: l.x - o / s * u,
		y: l.y + a / s * u
	}, f = C(e, {
		x: d.x - e.x,
		y: d.y - e.y
	}), p = C(t, {
		x: d.x - t.x,
		y: d.y - t.y
	});
	return {
		d: `M${w(f)}Q${w(d)} ${w(p)}`,
		end: p,
		angle: Math.atan2(p.y - d.y, p.x - d.x),
		label: {
			x: (f.x + 2 * d.x + p.x) / 4,
			y: (f.y + 2 * d.y + p.y) / 4 + (n === "Straight" ? r : 0)
		}
	};
}
function ne(e, t, n, r) {
	if (n === "None") return "";
	let i = 8 + r, a = (n, r) => w({
		x: e.x - n * Math.cos(t) - r * Math.sin(t),
		y: e.y - n * Math.sin(t) + r * Math.cos(t)
	});
	return n === "Circle" ? `M${a(0, 0)}a${i / 2} ${i / 2} ${t * 180 / Math.PI} 1 1 ${-i * Math.cos(t)} ${-i * Math.sin(t)}a${i / 2} ${i / 2} 0 1 1 ${i * Math.cos(t)} ${i * Math.sin(t)}Z` : `M${a(i, i * .47)}L${w(e)}L${a(i, -i * .47)}${n === "Open" ? "" : "Z"}`;
}
//#endregion
//#region src/Diagram.tsx
function re(e, t) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) return t.foreground;
	let n = [
		1,
		3,
		5
	].map((t) => parseInt(e.slice(t, t + 2), 16) / 255).map((e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4);
	return n[0] * .2126 + n[1] * .7152 + n[2] * .0722 > .179 ? "#111318" : "#ffffff";
}
function E(e, t) {
	let n = [], r = "";
	for (let i of e) (i === "\n" || t.measureText(r + i).width > 156) && (n.push(r), r = ""), i !== "\n" && (r += i);
	return n.push(r), n;
}
function ie({ graph: e, styles: n, theme: r, target: i, active: a }) {
	let c = t(() => document.createElement("canvas").getContext("2d"), []), l = x(e);
	for (let e of n.positions) l.set(e.id, e);
	let u = new Map(n.nodes.map((e) => [e.id, e.style])), d = new Map(n.edges.map((e) => [e.id, e.style])), f = new Map(e.relationTypes.map((e) => [e.id, e.label])), p = e.concepts.map((e) => {
		let t = {
			...n.node,
			...u.get(e.id)
		}, i = t.shape ?? "Rounded";
		c.font = (e.bold ? "bold " : "") + "15px system-ui";
		let a = E(e.label, c), o = Math.max(44, ...a.map((e) => c.measureText(e).width)), s = i === "Diamond" ? 1.8 : i === "Ellipse" ? 1.29 : 1;
		return {
			box: {
				...l.get(e.id),
				w: (o / 2 + 17) * s,
				h: (10 * a.length + 12) * s,
				shape: i
			},
			c: e,
			lines: a,
			fill: t.fill ?? (e.color?.startsWith("#") ? e.color : r["preset-" + e.color] ?? r.background),
			style: t
		};
	}), m = new Map(p.map((e) => [e.c.id, e.box])), h = /* @__PURE__ */ new Map();
	for (let t of e.relations) {
		let e = JSON.stringify([t.source, t.target].sort()), n = h.get(e) ?? [];
		n.push(t.id), h.set(e, n);
	}
	return /* @__PURE__ */ s("g", {
		style: {
			fontFamily: "system-ui",
			pointerEvents: a ? "auto" : "none"
		},
		children: [e.relations.map((e) => {
			let t = m.get(e.source), c = m.get(e.target);
			if (!t || !c) return null;
			let l = h.get(JSON.stringify([e.source, e.target].sort())), u = (l.indexOf(e.id) - (l.length - 1) / 2) * 46, p = {
				...n.edge,
				...d.get(e.id)
			}, g = p.line ?? r.edge, _ = p.weight ?? 2, { d: v, end: y, angle: ee, label: b } = T(t, c, p.route, l.length > 1 ? u : p.route === "Straight" || p.route === "Orthogonal" ? 0 : e.bend, l.length > 1 && e.source > e.target), te = ne(y, ee, p.marker, _), x = i.type === "edge" && i.id === e.id;
			return /* @__PURE__ */ s("g", {
				"data-edge": e.id,
				style: { cursor: a ? "pointer" : "inherit" },
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					x && /* @__PURE__ */ o("path", {
						"data-ui": "",
						d: v,
						stroke: r.ring,
						opacity: ".22",
						strokeWidth: _ + 7,
						fill: "none"
					}),
					/* @__PURE__ */ o("path", {
						d: v,
						fill: "none",
						stroke: g,
						strokeWidth: _,
						strokeDasharray: p.pattern === "Dashed" ? "9 6" : p.pattern === "Dotted" ? "1 " + (_ + 4) : void 0
					}),
					te && /* @__PURE__ */ o("path", {
						d: te,
						fill: p.marker === "Open" ? "none" : g,
						stroke: g,
						strokeWidth: Math.max(1, _ * .65)
					}),
					/* @__PURE__ */ o("path", {
						"data-ui": "",
						d: v,
						stroke: "transparent",
						fill: "none",
						strokeWidth: 18
					}),
					/* @__PURE__ */ o("text", {
						x: b.x,
						y: b.y,
						fontSize: 12,
						fontWeight: 500,
						fill: r.foreground,
						textAnchor: "middle",
						dominantBaseline: "central",
						stroke: r.canvas,
						strokeWidth: 5,
						paintOrder: "stroke",
						children: f.get(e.predicate) ?? ""
					})
				]
			}, e.id);
		}), p.map(({ box: e, c: t, lines: n, fill: c, style: l }) => /* @__PURE__ */ s("g", {
			"data-node": t.id,
			style: { cursor: a ? "move" : "inherit" },
			children: [
				i.type === "node" && i.id === t.id && /* @__PURE__ */ o("path", {
					"data-ui": "",
					d: S(e),
					stroke: r.ring,
					strokeWidth: (l.weight ?? 1) + 8,
					opacity: ".23"
				}),
				/* @__PURE__ */ o("path", {
					d: S(e),
					fill: c,
					stroke: l.border ?? r["node-border"],
					strokeWidth: l.weight ?? 1,
					strokeLinejoin: "round"
				}),
				n.map((i, a) => /* @__PURE__ */ o("text", {
					x: e.x,
					y: e.y + (a - (n.length - 1) / 2) * 20,
					textAnchor: "middle",
					dominantBaseline: "central",
					fontSize: 15,
					fontWeight: t.bold ? 700 : 400,
					fontStyle: t.italic ? "italic" : "normal",
					textDecoration: t.strikethrough ? "line-through" : "none",
					fill: l.fill || t.color?.startsWith("#") ? re(c, r) : r.foreground,
					children: i
				}, a))
			]
		}, t.id))]
	});
}
function ae({ target: e, styles: t, theme: n, choose: r, update: i }) {
	let c = e.type === "node", l = e.id !== void 0, u = {
		...t.node,
		...t.nodes.find((t) => t.id === e.id)?.style
	}, d = {
		...t.edge,
		...t.edges.find((t) => t.id === e.id)?.style
	}, f = (n, r) => i(b(t, e, { [n]: r })), p = (e, t, n, r) => /* @__PURE__ */ s("label", { children: [e, /* @__PURE__ */ o("select", {
		"aria-label": e,
		value: r ?? n[0],
		onChange: (e) => f(t, e.target.value),
		children: n.map((e) => /* @__PURE__ */ o("option", { children: e }, e))
	})] }), v = (e, t, n) => /* @__PURE__ */ s("label", { children: [e, /* @__PURE__ */ o("input", {
		type: "color",
		"aria-label": e,
		value: n.slice(0, 7),
		onChange: (e) => f(t, e.target.value)
	})] });
	return /* @__PURE__ */ s("div", {
		className: "styling-bar",
		children: [
			/* @__PURE__ */ s("select", {
				"aria-label": "Style scope",
				value: l ? "single" : e.type,
				onChange: (e) => r({ type: e.target.value === "node" ? "node" : "edge" }),
				children: [
					l && /* @__PURE__ */ o("option", {
						value: "single",
						children: c ? "Selected node" : "Selected link"
					}),
					/* @__PURE__ */ o("option", {
						value: "node",
						children: "All nodes"
					}),
					/* @__PURE__ */ o("option", {
						value: "edge",
						children: "All links"
					})
				]
			}),
			/* @__PURE__ */ o("i", {}),
			c ? /* @__PURE__ */ s(a, { children: [
				p("Shape", "shape", m, u.shape),
				v("Fill", "fill", u.fill ?? n.background),
				v("Border", "border", u.border ?? n["node-border"])
			] }) : /* @__PURE__ */ s(a, { children: [
				p("Path", "route", h, d.route),
				p("End", "marker", g, d.marker),
				p("Pattern", "pattern", _, d.pattern),
				v("Color", "line", d.line ?? n.edge)
			] }),
			/* @__PURE__ */ s("label", { children: ["Width", /* @__PURE__ */ o("select", {
				"aria-label": "Width",
				value: c ? u.weight ?? 1 : d.weight ?? 2,
				onChange: (e) => f("weight", Number(e.target.value)),
				children: [
					1,
					2,
					3,
					4,
					6
				].map((e) => /* @__PURE__ */ s("option", {
					value: e,
					children: [e, " px"]
				}, e))
			})] }),
			/* @__PURE__ */ o("button", {
				title: l ? "Remove this override" : "Restore defaults, keeping individual overrides",
				onClick: () => i(b(t, e, null)),
				children: "Reset style"
			}),
			c && l && t.positions.some((t) => t.id === e.id) && /* @__PURE__ */ o("button", {
				onClick: () => i(te(t, e.id)),
				children: "Reset position"
			})
		]
	});
}
//#endregion
//#region src/png.ts
async function oe(e, t, n, r) {
	let i = [...e.querySelectorAll("path:not([data-ui]),text")].filter((e) => e.getAttribute("stroke") !== "transparent" && e.getAttribute("fill") !== "transparent"), a = e.viewBox.baseVal, o = r ? 0 : Infinity, s = o, c = r ? a.width : -Infinity, l = r ? a.height : -Infinity;
	for (let e of i) {
		let t = e.getBBox();
		o = Math.min(o, t.x), c = Math.max(c, t.x + t.width), s = Math.min(s, t.y), l = Math.max(l, t.y + t.height);
	}
	let u = c - o + 64, d = l - s + 64, f = Math.min(3, 8192 / u, 8192 / d, Math.sqrt(16777216 / (u * d)));
	if (!(f > 0 && Number.isFinite(f))) throw Error("Empty canvas");
	let p = document.createElement("canvas");
	p.width = Math.ceil(u * f), p.height = Math.ceil(d * f);
	let m = p.getContext("2d");
	m.fillStyle = t, m.fillRect(0, 0, p.width, p.height), m.scale(f, f), m.translate(32 - o, 32 - s), r && m.drawImage(r, 0, 0, a.width, a.height);
	for (let e of i) {
		let t = getComputedStyle(e);
		if (m.save(), m.fillStyle = t.fill, m.strokeStyle = t.stroke, m.lineWidth = parseFloat(t.strokeWidth), m.lineCap = t.strokeLinecap, m.lineJoin = t.strokeLinejoin, t.strokeDasharray !== "none" && m.setLineDash(t.strokeDasharray.split(",").map((e) => parseFloat(e))), e instanceof SVGPathElement) {
			let n = new Path2D(e.getAttribute("d"));
			t.fill !== "none" && m.fill(n), t.stroke !== "none" && m.stroke(n);
		} else {
			let n = Number(e.getAttribute("x")), r = Number(e.getAttribute("y")), i = e.textContent ?? "";
			if (m.font = t.fontStyle + " " + t.fontWeight + " " + t.fontSize + " " + t.fontFamily, m.textAlign = t.textAnchor === "middle" ? "center" : "left", m.textBaseline = "middle", t.stroke !== "none" && m.strokeText(i, n, r), m.fillText(i, n, r), t.textDecorationLine === "line-through") {
				let e = m.measureText(i).width;
				m.fillRect(n - e / 2, r, e, 1);
			}
		}
		m.restore();
	}
	let h = p.toDataURL("image/png").split(",")[1];
	if (!h || h.length > 22369624) throw Error("PNG exceeds file limit");
	return n.save({
		name: "styling.png",
		mediaType: "image/png",
		base64: h
	});
}
//#endregion
//#region src/Shapes.tsx
var se = [
	"#4779db",
	"#129880",
	"#db8440",
	"#d35376",
	"#9364d9"
], ce = (e) => e === 2 ? 16 : e === 4 ? 22 : 30, le = {
	Text: "M4 7V4H20V7M12 4V20M8 20H16",
	Select: "M4 3L19 13L12 14L8 20Z",
	Ring: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0",
	Ellipse: "M2 12a10 6 0 1 0 20 0a10 6 0 1 0 -20 0",
	Rectangle: "M5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16V8Q2 5 5 5Z",
	Line: "M4 20L20 4",
	Arrow: "M4 20L20 4M10 4H20V14",
	Undo: "M9 5L3 11L9 17M3 11H15Q21 11 21 20",
	Redo: "M15 5L21 11L15 17M21 11H9Q3 11 3 20",
	Delete: "M3 6H21M9 3H15M6 6L7 21H17L18 6M10 10V17M14 10V17",
	Refresh: "M21 4V10H15M21 10A9 9 0 1 0 20 16"
};
function ue(e) {
	let [t, i] = r(!0), a = n(Promise.resolve());
	return /* @__PURE__ */ o(de, {
		...e,
		styled: t,
		switchView: i,
		queue: a
	}, String(t));
}
function de({ document: t, images: a, storage: d, signal: f, files: m, styled: h, switchView: g, queue: _ }) {
	let y = i(t.subscribe, t.getState), b = y.mapGraph, [S, C] = r(v), [w, T] = r({ type: "node" }), [ne, re] = r(""), [E, ue] = r(!1), [de, fe] = r("0 0 1000 600"), D = n(null), pe = h ? "styling" : "shapes", me = JSON.stringify([y.colorScheme, y.theme]), he = y.colorScheme === "dark", O = (e) => se.includes(e) ? "color-mix(in srgb, " + e + " 72%, " + (he ? "white" : "black") + ")" : e, k = n(0), A = y.targetMapId, ge = A === null ? void 0 : {
		kind: "map",
		id: A
	}, _e = n(null), j = n(null), [ve, ye] = r(600), [M, N] = r(h ? "Select" : "Ring"), [P, be] = r(se[0]), [F, xe] = r(2), [I, L] = r([]), [R, z] = r(-1), [B, Se] = r([]), [V, Ce] = r([]), [H, U] = r("Opening map…"), [W, we] = r(""), [G, Te] = r(1), [K, Ee] = r({
		x: 0,
		y: 0
	}), [q, De] = r(1), J = n(null), Y = I[R], [X, Oe] = r(null), ke = M === "Text" || Y?.kind === "Text";
	function Ae(e, t) {
		let n = new DOMPoint(e.x, e.y).matrixTransform(j.current.getScreenCTM());
		Oe({
			at: e,
			index: t,
			left: n.x,
			top: n.y
		});
	}
	function je(e) {
		if (!X) return;
		Oe(null);
		let t = e.trim(), { at: n, index: r } = X;
		if (!t || I[r]?.text === t) return;
		let i = {
			kind: "Text",
			text: t,
			color: P,
			width: F,
			a: n,
			b: n
		};
		Q(r < 0 ? [...I, i] : I.map((e, t) => t === r ? i : e)), z(r < 0 ? I.length : r), N("Select");
	}
	function Me(e, t) {
		let n = x(b);
		for (let t of e.positions) n.has(t.id) && n.set(t.id, t);
		let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
		for (let e of [...n.values(), ...t.flatMap((e) => [e.a, e.b])]) r = Math.min(r, e.x), i = Math.min(i, e.y), a = Math.max(a, e.x), o = Math.max(o, e.y);
		if (!Number.isFinite(r)) return;
		let s = Math.max(520, a - r + 360), c = Math.max(310, o - i + 184);
		fe([
			(a + r - s) / 2,
			(o + i - c) / 2,
			s,
			c
		].join(" "));
	}
	function Ne() {
		h && Me(S, I), Ee({
			x: 0,
			y: 0
		}), Te(1);
	}
	async function Pe(e = !0) {
		if (h) {
			e && Ne(), U(b.concepts.length ? "" : "Add a concept to start styling.");
			return;
		}
		let n = ++k.current;
		U("Rendering…");
		try {
			if (!t.getState().mapGraph.concepts.length) {
				U("Add a concept, then refresh.");
				return;
			}
			let r = await a.renderCanvas({
				format: "png",
				scale: 2
			}), i = Uint8Array.from(atob(r.base64), (e) => e.charCodeAt(0)), o = await createImageBitmap(new Blob([i], { type: "image/png" })), s = _e.current;
			s && !f.aborted && n === k.current && (s.width = o.width, s.height = o.height, s.getContext("2d").drawImage(o, 0, 0), ye(1e3 * o.height / o.width), e && Ne(), U("")), o.close();
		} catch {
			n === k.current && !f.aborted && U("Could not render this canvas. Try a smaller map or refresh.");
		}
	}
	let [Z, Fe] = r(!1);
	e(() => (Z && Pe(!1), () => {
		k.current++;
	}), [
		me,
		Z,
		b
	]), e(() => {
		let e = !0;
		return _.current.then(() => d.list()).then((t) => {
			if (!e) return;
			let n = t.find((e) => e.key === pe && (A === null ? !e.scope : e.scope?.kind === "map" && e.scope.id === A));
			if (h) {
				let e = ee(n?.value);
				C(e.styles), L(e.items), Me(e.styles, e.items);
			} else L(p(n?.value));
			Fe(!0);
		}).catch(() => {
			e && U("Could not open saved data. Reopen this tab.");
		}), () => {
			e = !1;
		};
	}, [d, A]), e(() => {
		let e = j.current, t = () => De(1 / (e.getScreenCTM()?.a || 1)), n = new ResizeObserver(t);
		return n.observe(e), t(), () => n.disconnect();
	}, [
		ve,
		G,
		de
	]);
	function Ie(e) {
		re(""), L(e.items), C(e.styles), we("Saving…");
		let t = _.current.then(async () => {
			if (!f.aborted) try {
				await d.set(pe, h ? {
					version: 1,
					...e
				} : {
					version: 1,
					items: e.items
				}, ge), _.current === t && we("Saved");
			} catch {
				we("Unsaved. Reopen Styling to reload");
			}
		});
		_.current = t;
	}
	function Q(e, t = I, n = S, r = S) {
		Se([...B.slice(-49), {
			items: t,
			styles: r
		}]), Ce([]), Ie({
			items: e,
			styles: n
		});
	}
	function Le(e = !1) {
		let t = e ? V : B;
		!t.length || J.current || D.current || (z(-1), Se(e ? [...B, {
			items: I,
			styles: S
		}] : B.slice(0, -1)), Ce(e ? V.slice(0, -1) : [...V, {
			items: I,
			styles: S
		}]), Ie(t.at(-1)));
	}
	function Re() {
		Y && (Q(I.filter((e, t) => t !== R)), z(-1));
	}
	function ze(e, t) {
		be(e), xe(t), Y && Q(I.map((n, r) => r === R ? {
			...n,
			color: e,
			width: t
		} : n));
	}
	function Be(e) {
		let t = new DOMPoint(e.clientX, e.clientY).matrixTransform(j.current.getScreenCTM().inverse());
		return {
			x: t.x,
			y: t.y
		};
	}
	function Ve(e) {
		if (H || J.current || D.current || e.button > 1) return;
		if (M === "Text" && e.button === 0) {
			e.preventDefault(), Ae(Be(e), -1);
			return;
		}
		e.currentTarget.setPointerCapture(e.pointerId);
		let t = Be(e), n = e.target;
		if (h && M === "Select" && e.button === 0) {
			let r = "[data-node],[data-edge]", i = e.altKey ? document.elementsFromPoint(e.clientX, e.clientY).map((e) => e.closest(r)).find(Boolean) : n.closest(r);
			if (i) {
				z(-1);
				let e = i.dataset.node;
				if (e !== void 0) {
					T({
						type: "node",
						id: e
					});
					let n = S.positions.find((t) => t.id === e) ?? x(b).get(e);
					D.current = {
						id: e,
						origin: {
							x: n.x,
							y: n.y
						},
						start: t,
						base: S
					};
				} else T({
					type: "edge",
					id: i.dataset.edge
				});
				return;
			}
			T({ type: "node" });
		}
		let r = Number(n.dataset.index ?? -1), i = e.button === 1 ? "pan" : M === "Select" ? r < 0 ? "pan" : n.dataset.handle === "a" ? "a" : n.dataset.handle === "b" ? "b" : "move" : "draw", a = i === "draw" ? I.length : r;
		J.current = {
			start: i === "pan" ? {
				x: e.clientX,
				y: e.clientY
			} : t,
			index: a,
			base: I,
			mode: i,
			origin: K
		}, z(a), i === "draw" && M !== "Select" && M !== "Text" ? L([...I, {
			kind: M,
			color: P,
			width: F,
			a: t,
			b: t
		}]) : I[a] && (be(I[a].color), xe(I[a].width));
	}
	function He(e) {
		let t = D.current;
		if (t) {
			let n = Be(e);
			C(te(t.base, t.id, {
				x: t.origin.x + n.x - t.start.x,
				y: t.origin.y + n.y - t.start.y
			}));
			return;
		}
		let n = J.current;
		if (!n) return;
		if (n.mode === "pan") {
			Ee({
				x: n.origin.x + e.clientX - n.start.x,
				y: n.origin.y + e.clientY - n.start.y
			});
			return;
		}
		let r = Be(e), i = (e) => ({
			x: e.x + r.x - n.start.x,
			y: e.y + r.y - n.start.y
		});
		L((e) => e.map((e, t) => {
			if (t !== n.index) return e;
			if (n.mode === "move") {
				let e = n.base[t];
				return {
					...e,
					a: i(e.a),
					b: i(e.b)
				};
			}
			return n.mode === "a" ? {
				...e,
				a: l(e.kind, e.b, r)
			} : {
				...e,
				b: l(e.kind, e.a, r)
			};
		}));
	}
	function Ue(e = !1) {
		let t = D.current;
		if (t) {
			D.current = null, e ? C(t.base) : S !== t.base && Q(I, I, S, t.base);
			return;
		}
		let n = J.current;
		if (!n || (J.current = null, n.mode === "pan")) return;
		let r = I[n.index], i = Math.abs(r.b.x - r.a.x), a = Math.abs(r.b.y - r.a.y);
		e || r.kind !== "Text" && (r.kind === "Line" || r.kind === "Arrow" ? Math.hypot(i, a) : Math.min(i, a)) < 4 * q ? (L(n.base), z(-1)) : (I !== n.base && Q(I, n.base), N("Select"));
	}
	function $(e, t, n = !1, r) {
		return /* @__PURE__ */ o("button", {
			title: e,
			"aria-label": e,
			"aria-pressed": r,
			disabled: n,
			onClick: t,
			children: /* @__PURE__ */ o("svg", {
				width: "19",
				height: "19",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.7",
				strokeLinejoin: "round",
				strokeLinecap: "round",
				children: /* @__PURE__ */ o("path", { d: le[e] })
			})
		}, e);
	}
	function We(e) {
		let t = Math.max(.25, Math.min(8, e));
		Ee({
			x: K.x * t / G,
			y: K.y * t / G
		}), Te(t);
	}
	return /* @__PURE__ */ s("section", {
		className: "shapes",
		style: { colorScheme: he ? "dark" : "light" },
		onKeyDown: (e) => {
			e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || (e.key === "Escape" && (Ue(!0), z(-1), N("Select")), !(J.current || D.current) && ((e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), Re()), (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && (e.preventDefault(), Le(e.shiftKey))));
		},
		children: [
			/* @__PURE__ */ s("header", { children: [
				/* @__PURE__ */ s("select", {
					"aria-label": "View",
					disabled: !Z && !H.startsWith("Could not") || E || W === "Saving…",
					value: h ? "Styled" : "Original",
					onChange: (e) => g(e.target.value === "Styled"),
					children: [/* @__PURE__ */ o("option", { children: "Styled" }), /* @__PURE__ */ o("option", { children: "Original" })]
				}),
				/* @__PURE__ */ o("i", {}),
				[
					"Select",
					...c,
					"Text"
				].map((e) => $(e, () => {
					T({ type: "node" }), N(e), z(-1);
				}, !1, M === e)),
				/* @__PURE__ */ o("i", {}),
				se.map((e) => /* @__PURE__ */ o("button", {
					"aria-label": "Ink " + e,
					"aria-pressed": P === e,
					onClick: () => ze(e, F),
					children: /* @__PURE__ */ o("span", { style: {
						width: 15,
						height: 15,
						borderRadius: "50%",
						background: O(e)
					} })
				}, e)),
				/* @__PURE__ */ o("input", {
					type: "color",
					title: "Custom ink",
					"aria-label": "Custom ink",
					value: P,
					onChange: (e) => ze(e.target.value, F)
				}),
				/* @__PURE__ */ o("select", {
					"aria-label": ke ? "Font size" : "Stroke width",
					value: F,
					onChange: (e) => ze(P, Number(e.target.value)),
					children: [
						2,
						4,
						6
					].map((e) => /* @__PURE__ */ s("option", {
						value: e,
						children: [ke ? ce(e) : e, " px"]
					}, e))
				}),
				/* @__PURE__ */ o("i", {}),
				$("Undo", () => Le(), !B.length),
				$("Redo", () => Le(!0), !V.length),
				$("Delete", Re, !Y),
				/* @__PURE__ */ o("span", { style: { flex: 1 } }),
				!h && $("Refresh", () => void Pe(), !Z || H === "Rendering…"),
				/* @__PURE__ */ o("button", {
					disabled: !!H || E,
					onClick: async () => {
						if (j.current) {
							ue(!0);
							try {
								let e = await oe(j.current, y.theme.canvas, m, h ? void 0 : _e.current);
								re(e.saved ? "PNG saved" : "Export cancelled");
							} catch {
								re("PNG failed. Check size or file access.");
							} finally {
								ue(!1);
							}
						}
					},
					children: E ? "Saving..." : "Export PNG"
				})
			] }),
			h && Z && /* @__PURE__ */ o(ae, {
				target: w,
				styles: S,
				theme: y.theme,
				choose: (e) => {
					T(e), z(-1), N("Select");
				},
				update: (e) => Q(I, I, e)
			}),
			/* @__PURE__ */ s("main", {
				onWheel: (e) => {
					!X && !J.current && !D.current && We(G * Math.exp(-e.deltaY * .001));
				},
				children: [
					/* @__PURE__ */ s("div", {
						style: {
							transformOrigin: "center",
							transform: `translate(${K.x}px,${K.y}px) scale(${G})`
						},
						children: [!h && /* @__PURE__ */ o("canvas", { ref: _e }), /* @__PURE__ */ s("svg", {
							ref: j,
							tabIndex: 0,
							"aria-label": "Drawing surface",
							viewBox: h ? de : `0 0 1000 ${ve}`,
							style: { cursor: M === "Select" ? "grab" : "crosshair" },
							onPointerDown: (e) => {
								X ? document.activeElement?.blur() : (e.currentTarget.focus({ preventScroll: !0 }), Ve(e));
							},
							onDoubleClick: () => {
								Y?.kind === "Text" && Ae(Y.a, R);
							},
							onPointerMove: He,
							onPointerUp: () => Ue(),
							onPointerCancel: () => Ue(!0),
							onLostPointerCapture: () => Ue(!0),
							children: [
								h && /* @__PURE__ */ o(ie, {
									graph: b,
									styles: S,
									theme: y.theme,
									target: w,
									active: M === "Select"
								}),
								I.map((e, t) => e.kind === "Text" || e.kind === "Line" || e.kind === "Arrow" ? null : /* @__PURE__ */ o("path", {
									d: u(e, q),
									fill: "transparent",
									pointerEvents: "fill",
									"data-index": t,
									style: { cursor: M === "Select" ? "move" : "crosshair" }
								}, t)),
								I.map((e, t) => e.kind === "Text" ? null : /* @__PURE__ */ s("g", {
									fill: "none",
									strokeLinecap: "round",
									strokeLinejoin: "round",
									children: [/* @__PURE__ */ o("path", {
										d: u(e, q),
										stroke: O(e.color),
										strokeWidth: e.width * q,
										pointerEvents: "none"
									}), /* @__PURE__ */ o("path", {
										d: u(e, q),
										stroke: "transparent",
										strokeWidth: 20 * q,
										pointerEvents: "stroke",
										"data-index": t,
										style: { cursor: M === "Select" ? "move" : "crosshair" }
									})]
								}, t)),
								I.map((e, t) => e.kind !== "Text" || X?.index === t ? null : /* @__PURE__ */ o("text", {
									"data-index": t,
									x: e.a.x,
									y: e.a.y,
									dominantBaseline: "central",
									fontSize: ce(e.width) * q,
									fontWeight: 500,
									fill: O(e.color),
									stroke: "var(--canvas)",
									strokeWidth: 2 * q,
									paintOrder: "stroke",
									pointerEvents: "bounding-box",
									style: {
										whiteSpace: "pre",
										cursor: M === "Select" ? "move" : "crosshair",
										textDecoration: R === t ? "underline" : "none"
									},
									children: e.text
								}, t)),
								Y && Y.kind !== "Text" && ["a", "b"].map((e) => /* @__PURE__ */ o("circle", {
									"data-index": R,
									"data-handle": e,
									cx: Y[e].x,
									cy: Y[e].y,
									r: 5 * q,
									strokeWidth: 2 * q,
									stroke: O(Y.color),
									fill: "var(--background)",
									style: { cursor: "crosshair" }
								}, e))
							]
						})]
					}),
					X && /* @__PURE__ */ o("input", {
						className: "label-editor",
						"aria-label": "Floating text",
						autoFocus: !0,
						maxLength: 500,
						placeholder: "Type a label",
						defaultValue: I[X.index]?.text ?? "",
						style: {
							left: X.left,
							top: X.top,
							color: O(P),
							fontSize: ce(F)
						},
						onBlur: (e) => je(e.currentTarget.value),
						onKeyDown: (e) => {
							e.stopPropagation(), !e.nativeEvent.isComposing && (e.key === "Enter" && (e.preventDefault(), e.currentTarget.blur(), j.current?.focus({ preventScroll: !0 })), e.key === "Escape" && (e.preventDefault(), e.currentTarget.value = "", e.currentTarget.blur(), j.current?.focus({ preventScroll: !0 })));
						}
					}),
					H && /* @__PURE__ */ o("aside", { children: H })
				]
			}),
			/* @__PURE__ */ s("footer", { children: [
				/* @__PURE__ */ o("button", {
					"aria-label": "Zoom out",
					onClick: () => We(G / 1.25),
					children: "−"
				}),
				/* @__PURE__ */ s("button", {
					title: "Fit canvas",
					onClick: Ne,
					children: [Math.round(G * 100), "%"]
				}),
				/* @__PURE__ */ o("button", {
					"aria-label": "Zoom in",
					onClick: () => We(G * 1.25),
					children: "+"
				}),
				X ? "Enter to save / Esc to cancel" : ke ? Y ? "Drag to move / Double-click to edit" : "Click to place text" : h && M === "Select" && !Y ? "Click to style. Drag nodes to move. Alt-click through drawings." : M === "Select" ? Y ? "Drag shape to move / Drag handles to resize" : "Drag a shape to move / Drag empty space to pan" : "Drag to draw / Esc to select",
				/* @__PURE__ */ o("span", {
					role: W.startsWith("Unsaved") ? "alert" : "status",
					children: W.startsWith("Unsaved") ? W : ne || W
				})
			] })
		]
	});
}
//#endregion
//#region src/index.ts
var fe = () => ({ panels: [{
	id: "shapes",
	component: ue
}] });
//#endregion
export { fe as create };

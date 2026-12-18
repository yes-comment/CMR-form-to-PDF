/* Headless layout regression test for cmr_files/basic.js.
   Runs the real generatePDF() under Node with an instrumented jsPDF and asserts,
   for each of the 4 PDF pages and for three data sets (sample / empty / stress):
     - no text extends beyond the physical A4 page
     - no two text runs overlap
     - no text crosses any drawn rectangle or line (field rules)
   Run with: node test/layout.test.js   (or: npm test)
*/
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const J = require(path.join(ROOT, "cmr_files/jspdf.umd.min.js"));
const RealJsPDF = J.jsPDF || J;

const SAMPLE = {
    senderaddress: "ACME GmbH\nMusterstraße 12\n80331 München\nGermany",
    cmrnumber: "AB123456",
    consigneename: "Beta Kft.\nFő utca 1\n1011 Budapest\nHungary",
    carrieraddress: "TransLog AG\nHauptstraße 5\n10115 Berlin\nGermany",
    vehiclereg: "B-XY 1234",
    deliveryplace: "Budapest, Hungary",
    nextcarriers: "Relay Freight SRL, Cluj, Romania",
    takingoverplace: "München",
    datepicker: "2026-12-18",
    carrierobservations: "No damage observed at handover.",
    documents: "Invoice 2026/12, Packing list",
    "6marks1": "PKG-001", "7number1": "10", "8method1": "Box", "9nature1": "Machine parts",
    "10number1": "8471.30", "11kg1": "120", "12volume1": "0.8",
    "6marks2": "PKG-002", "7number2": "4", "8method2": "Pallet", "9nature2": "Spare parts",
    "10number2": "8471.30", "11kg2": "55", "12volume2": "0.4",
    "6marks3": "PKG-003", "7number3": "2", "8method3": "Box", "9nature3": "Machine parts",
    "10number3": "", "11kg3": "30", "12volume3": "0.2",
    "6marks4": "", "7number4": "", "8method4": "", "9nature4": "",
    "10number4": "", "11kg4": "", "12volume4": "",
    "6class": "6.1", "7number": "1520", "8letter": "B", "9adr": "UN 1263, Paint",
    sendersinstructions: "Call consignee before delivery.",
    specialagreements: "Delivery window 08:00-12:00.",
    carriageinstructions: "Freight prepaid by sender.",
    carriagepaid: "120.00", carriageforward: "20.00",
    paidby_sender: "100.00", paidby_consignee: "20.00", currency: "EUR",
    carriagecharges: "100.00", deductions: "5.00", balance: "95.00",
    supplcharges: "10.00", miscellaneous: "2.00", insurance: "3.00", totalpaid: "115.00",
    establishedin: "München", datepicker2: "2026-12-17", cashondelivery: "500.00",
    goodsreceivedplace: "Budapest", goodsreceiveddate: "2026-12-18"
};

function stressSample() {
    const out = {};
    const LONG = "Sehr lange Beispieladresse mit vielen Worten die umbrechen müssen 1234567890";
    for (const key of Object.keys(SAMPLE)) {
        if (/date/.test(key)) out[key] = "2026-12-18";
        else if (/^6marks|^8method|^9nature/.test(key)) out[key] = "ABCDEFGHIJKLMNOP";
        else if (/^7number|^11kg|^12volume/.test(key)) out[key] = "28000";
        else if (/^10number/.test(key)) out[key] = "8471.30.00.00";
        else if (key === "cmrnumber") out[key] = "AB123456CD78";
        else if (/^(paidby|carriagepaid|carriageforward|currency|carriagecharges|deductions|balance|supplcharges|miscellaneous|insurance|totalpaid|cashondelivery)/.test(key)) out[key] = "9999.99";
        else out[key] = LONG + " Mittel langer Beispieltext 12345";
    }
    return out;
}

function emptySample() {
    const out = {};
    for (const key of Object.keys(SAMPLE)) out[key] = "";
    return out;
}

function setFormValues(sample) {
    globalThis.document = {
        getElementById: (id) => ({
            value: Object.prototype.hasOwnProperty.call(sample, id) ? sample[id] : "",
            addEventListener: () => {},
            setAttribute: () => {},
            textContent: ""
        }),
        querySelectorAll: () => [],
        documentElement: {}
    };
}

function loadGlobals() {
    setFormValues({});
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, "cmr_files/font.js"), "utf8"), { filename: "font.js" });
    const uiPath = path.join(ROOT, "cmr_files/ui.js");
    if (fs.existsSync(uiPath)) {
        vm.runInThisContext(fs.readFileSync(uiPath, "utf8"), { filename: "ui.js" });
    } else {
        const htm = fs.readFileSync(path.join(ROOT, "cmr.htm"), "utf8");
        const inlineScripts = [...htm.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
        for (const script of inlineScripts) {
            vm.runInThisContext(script, { filename: "cmr.htm#inline" });
        }
    }
    if (!globalThis.translations) throw new Error("translations not loaded");
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, "cmr_files/basic.js"), "utf8"), { filename: "basic.js" });
    if (typeof globalThis.generatePDF !== "function") throw new Error("generatePDF not loaded");
}


const EM = 0.3528;
const ASCENT = 0.95, DESCENT = 0.25;

function textBBox(doc, x, y, text, size, angle) {
    const w = doc.getTextWidth(text);
    const em = size * EM;
    const a = ASCENT * em, d = DESCENT * em;
    const norm = ((angle % 360) + 360) % 360;
    if (norm === 90) return { x0: x - a, x1: x + d, y0: y - w, y1: y };
    if (norm === 270 || norm === -90) return { x0: x - d, x1: x + a, y0: y, y1: y + w };
    if (norm === 180) return { x0: x - w, x1: x, y0: y - d, y1: y + a };
    return { x0: x, x1: x + w, y0: y - a, y1: y + d };
}

function runOnce(sample) {
    const texts = [];
    const rules = [];

    class Instrumented extends RealJsPDF {
        constructor(...args) {
            super(...args);
            const self = this;
            const origText = this.text;
            this.text = function (x, y, text, ...rest) {
                const angle = typeof rest[0] === "number" ? rest[0] : (typeof rest[1] === "number" ? rest[1] : 0);
                const page = self.internal.getCurrentPageInfo().pageNumber;
                const size = self.getFontSize();
                texts.push({ page, bbox: textBBox(self, x, y, String(text), size, angle), text: String(text) });
                return origText.call(self, x, y, text, ...rest);
            };
            const origRect = this.rect;
            this.rect = function (x, y, w, h, ...rest) {
                const page = self.internal.getCurrentPageInfo().pageNumber;
                rules.push({ page, edges: [
                    { x0: x, y0: y, x1: x + w, y1: y },
                    { x0: x + w, y0: y, x1: x + w, y1: y + h },
                    { x0: x, y0: y + h, x1: x + w, y1: y + h },
                    { x0: x, y0: y, x1: x, y1: y + h }
                ] });
                return origRect.call(self, x, y, w, h, ...rest);
            };
            const origLine = this.line;
            this.line = function (x1, y1, x2, y2, ...rest) {
                const page = self.internal.getCurrentPageInfo().pageNumber;
                rules.push({ page, edges: [{ x0: x1, y0: y1, x1: x2, y1: y2 }] });
                return origLine.call(self, x1, y1, x2, y2, ...rest);
            };
            this.save = function () { return self; };
        }
    }
    globalThis.jspdf = { jsPDF: Instrumented };
    setFormValues(sample);
    globalThis.generatePDF();
    return { texts, rules };
}

function segIntersectsBBox(b, seg) {
    const minX = Math.min(seg.x0, seg.x1), maxX = Math.max(seg.x0, seg.x1);
    const minY = Math.min(seg.y0, seg.y1), maxY = Math.max(seg.y0, seg.y1);
    if (maxX < b.x0 || minX > b.x1 || maxY < b.y0 || minY > b.y1) return false;
    const inside = (px, py) => px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1;
    if (inside(seg.x0, seg.y0) || inside(seg.x1, seg.y1)) return true;
    const edges = [
        [b.x0, b.y0, b.x1, b.y0], [b.x1, b.y0, b.x1, b.y1],
        [b.x0, b.y1, b.x1, b.y1], [b.x0, b.y0, b.x0, b.y1]
    ];
    const segInt = (p1, p2, p3, p4) => {
        const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
        if (Math.abs(d) < 1e-12) return false;
        const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
        const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
        return t >= 0 && t <= 1 && u >= 0 && u <= 1;
    };
    return edges.some((e) => segInt([seg.x0, seg.y0], [seg.x1, seg.y1], e.slice(0, 2), e.slice(2, 4)));
}

function audit({ texts, rules }) {
    const problems = [];
    const pages = new Set(texts.map((t) => t.page));
    for (const page of pages) {
        const pageTexts = texts.filter((t) => t.page === page);
        const pageRules = rules.filter((r) => r.page === page);
        for (const t of pageTexts) {
            const b = t.bbox;
            if (b.x0 < -0.1 || b.x1 > 210.1 || b.y0 < -0.1 || b.y1 > 297.1) {
                problems.push({ page, kind: "page-bounds", text: t.text, bbox: b });
            }
        }
        const eps = 0.15;
        for (let i = 0; i < pageTexts.length; i++) {
            for (let j = i + 1; j < pageTexts.length; j++) {
                const a = pageTexts[i].bbox, c = pageTexts[j].bbox;
                const ox = Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0);
                const oy = Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0);
                if (ox > eps && oy > eps) {
                    problems.push({ page, kind: "text-overlap", ox: +ox.toFixed(2), oy: +oy.toFixed(2), a: pageTexts[i], b: pageTexts[j] });
                }
            }
        }
        for (const t of pageTexts) {
            for (const r of pageRules) {
                for (const e of r.edges) {
                    if (segIntersectsBBox(t.bbox, e)) {
                        problems.push({ page, kind: "rule-crossing", text: t.text, bbox: t.bbox, rule: e });
                        break;
                    }
                }
            }
        }
        const SAFE = 5, MEAS_EPS = 0.1;
        for (const t of pageTexts) {
            const b = t.bbox;
            const margins = [b.x0, 210 - b.x1, b.y0, 297 - b.y1];
            if (Math.min(...margins) < SAFE - MEAS_EPS) {
                problems.push({ page, kind: "printer-margin", text: t.text, bbox: b, margins: margins.map((m) => +m.toFixed(2)) });
            }
        }
        for (const r of pageRules) {
            for (const e of r.edges) {
                const margins = [Math.min(e.x0, e.x1), 210 - Math.max(e.x0, e.x1), Math.min(e.y0, e.y1), 297 - Math.max(e.y0, e.y1)];
                if (Math.min(...margins) < SAFE - MEAS_EPS) {
                    problems.push({ page, kind: "printer-margin", rule: e, margins: margins.map((m) => +m.toFixed(2)) });
                }
            }
        }
    }
    return problems;
}

loadGlobals();

const modes = { sample: SAMPLE, empty: emptySample(), stress: stressSample() };
let failed = 0;

for (const [mode, sample] of Object.entries(modes)) {
    const { texts, rules } = runOnce(sample);
    const problems = audit({ texts, rules });
    const pages = new Set(texts.map((t) => t.page)).size;
    console.log(`mode=${mode}: pages=${pages} texts=${texts.length} rules=${rules.length} problems=${problems.length}`);
    for (const p of problems.filter((x) => x.page === 1).slice(0, 10)) {
        if (p.kind === "text-overlap") {
            console.log(`  p1 OVERLAP ox=${p.ox} oy=${p.oy} "${p.a.text.slice(0, 40)}" vs "${p.b.text.slice(0, 40)}"`);
        } else if (p.kind === "rule-crossing") {
            console.log(`  p1 RULE "${p.text.slice(0, 40)}" bbox=(${p.bbox.x0.toFixed(1)},${p.bbox.y0.toFixed(1)})-(${p.bbox.x1.toFixed(1)},${p.bbox.y1.toFixed(1)}) rule=(${p.rule.x0.toFixed(1)},${p.rule.y0.toFixed(1)})-(${p.rule.x1.toFixed(1)},${p.rule.y1.toFixed(1)})`);
        } else {
            console.log(`  p1 ${p.kind} "${p.text.slice(0, 40)}"`, p.bbox);
        }
    }
    if (pages !== 4) { console.log("  expected 4 pages"); failed++; }
    if (problems.length) failed++;
}

console.log(failed ? "FAIL" : "PASS");
process.exit(failed ? 1 : 0);

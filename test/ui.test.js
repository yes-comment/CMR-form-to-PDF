/* UI smoke test: cmr_files/ui.js wires the language selector and surfaces
   generatePDF() validation errors in the #form-error box instead of throwing
   silently. Run with: node test/ui.test.js */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const ROOT = path.join(__dirname, "..");

vm.runInThisContext(fs.readFileSync(path.join(ROOT, "cmr_files/font.js"), "utf8"), { filename: "font.js" });

const elements = {};
const listeners = {};

const makeEl = (id) => ({
    id,
    value: "",
    textContent: "",
    hidden: true,
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(type, fn) { listeners[`${id}:${type}`] = fn; }
});

for (const id of ["lang-select", "btn-pdf", "form-error"]) elements[id] = makeEl(id);

const queried = [];
globalThis.document = {
    getElementById: (id) => elements[id] ?? null,
    querySelectorAll: (selector) => queried,
    documentElement: {}
};

vm.runInThisContext(fs.readFileSync(path.join(ROOT, "cmr_files/ui.js"), "utf8"), { filename: "ui.js" });
vm.runInThisContext(fs.readFileSync(path.join(ROOT, "cmr_files/basic.js"), "utf8"), { filename: "basic.js" });

let failures = 0;
const check = (label, condition) => {
    console.log(`${condition ? "ok" : "NOT OK"} - ${label}`);
    if (!condition) failures++;
};

check("translations loaded for en/de/hu", ["en", "de", "hu"].every((l) => globalThis.translations?.[l]?.f1));
check("lang-select change listener registered", typeof listeners["lang-select:change"] === "function");
check("btn-pdf click listener registered", typeof listeners["btn-pdf:click"] === "function");

// invalid input -> error shown, no throw
const badValues = { "11kg1": "99999" };
elements["btn-pdf"].value = "";
globalThis.document.getElementById = (id) => {
    const el = elements[id] ?? makeEl(id);
    if (id in badValues) el.value = badValues[id];
    return el;
};
let threw = false;
try {
    listeners["btn-pdf:click"]();
} catch {
    threw = true;
}
check("invalid form does not throw out of the click handler", !threw);
check("validation error shown in #form-error", elements["form-error"].hidden === false && /11kg1/.test(elements["form-error"].textContent));

// valid input -> error hidden again
for (const id of Object.keys(badValues)) delete badValues[id];
globalThis.jspdf = { jsPDF: class { constructor() { this.internal = { getCurrentPageInfo: () => ({ pageNumber: 1 }) }; } addFileToVFS() {} addFont() {} setFont() {} setLineHeightFactor() {} addPage() {} setDrawColor() {} setLineWidth() {} rect() {} line() {} setTextColor() {} setFontSize() {} text() {} getTextWidth() { return 1; } splitTextToSize(t) { return [t]; } save() {} } };
listeners["btn-pdf:click"]();
check("valid form hides #form-error", elements["form-error"].hidden === true);

console.log(failures ? "FAIL" : "PASS");
process.exit(failures ? 1 : 0);

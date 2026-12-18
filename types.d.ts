/* Ambient declarations for the browser globals the scripts rely on.
   jsPDF is intentionally typed loosely (any) — the layout code only uses a
   small, stable subset of its API and is covered by test/layout.test.js. */

/** Minimal jsPDF surface used by cmr_files/basic.js */
declare class JsPDF {
    constructor(options?: { orientation?: string; unit?: string; format?: string });
    internal: any;
    addFileToVFS(file: string, data: string): void;
    addFont(file: string, family: string, style: string): void;
    setFont(family: string, style: string): void;
    setFontSize(size: number): void;
    getFontSize(): number;
    setTextColor(r: number, g: number, b: number): void;
    setDrawColor(r: number, g: number, b: number): void;
    setLineWidth(width: number): void;
    getLineWidth(): number;
    setLineHeightFactor(factor: number): void;
    text(x: number, y: number, text: string, options?: any, angle?: number): void;
    rect(x: number, y: number, w: number, h: number, style?: string): void;
    line(x1: number, y1: number, x2: number, y2: number, style?: string): void;
    getTextWidth(text: string): number;
    splitTextToSize(text: string, maxWidth: number): string[];
    addPage(): void;
    save(filename: string): void;
    output(type: string): ArrayBuffer;
    getNumberOfPages(): number;
}

declare namespace jspdf {
    const jsPDF: typeof JsPDF;
}

interface Window {
    jspdf?: { jsPDF: typeof JsPDF };
    translations?: Record<string, Record<string, string>>;
    CMR_FONT_NORMAL_B64?: string;
    CMR_FONT_BOLD_B64?: string;
    generatePDF?: () => JsPDF;
    jsPDF?: typeof JsPDF;
}

declare var jspdf: { jsPDF: typeof JsPDF } | undefined;
declare var translations: Record<string, Record<string, string>> | undefined;
declare var CMR_FONT_NORMAL_B64: string | undefined;
declare var CMR_FONT_BOLD_B64: string | undefined;
declare var generatePDF: (() => JsPDF) | undefined;

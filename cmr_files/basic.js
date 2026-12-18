(() => {
    "use strict";

    const PAGE = Object.freeze({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const LANGUAGES = Object.freeze(["en", "de", "hu"]);

    const COLORS = Object.freeze({
        sender: [237, 23, 72],
        consignee: [0, 130, 200],
        carrier: [0, 169, 79],
        extra: [34, 30, 31],
        value: [0, 0, 0]
    });

    const LINE_WIDTHS = Object.freeze({
        thin: 0.1,
        fat: 0.6
    });

    const TEXT_METRICS = Object.freeze({
        pointToMm: 0.3528,
        ascenderRatio: 0.95,
        descenderRatio: 0.25,
        sizeStep: 0.25,
        numberGutter: 1.2,
        ellipsis: "…"
    });

    const lineStep = (size) => size * TEXT_METRICS.pointToMm * FONT.lineHeightFactor;

    const FONT = Object.freeze({
        family: "CMR",
        normalFile: "CMR.ttf",
        boldFile: "CMR-Bold.ttf",
        lineHeightFactor: 1.15,
        sizes: Object.freeze({
            copyNumber: 28,
            copyLabel: 6.5,
            documentTitle: 5.5,
            convention: 5,
            cmrTitle: 14,
            cmrNumberLabel: 10,
            fieldNumber: 13,
            marker: 11,
            label: 5.5,
            smallLabel: 5,
            vertical: 4.5,
            value: 8,
            smallValue: 6,
            minValue: 4.5,
            minLabel: 4
        })
    });

    const COPIES = Object.freeze([
        Object.freeze({
            number: 1,
            color: COLORS.sender,
            labels: Object.freeze({
                en: "Copy for sender",
                de: "Exemplar für den Absender",
                hu: "Feladó példánya"
            })
        }),
        Object.freeze({
            number: 2,
            color: COLORS.consignee,
            labels: Object.freeze({
                en: "Copy for consignee",
                de: "Exemplar für den Empfänger",
                hu: "Átvevő példánya"
            })
        }),
        Object.freeze({
            number: 3,
            color: COLORS.carrier,
            labels: Object.freeze({
                en: "Copy for carrier",
                de: "Exemplar für den Frachtführer",
                hu: "Fuvarozó példánya"
            })
        }),
        Object.freeze({
            number: 4,
            color: COLORS.extra,
            labels: Object.freeze({
                en: "Extra copy",
                de: "Zusätzliches Exemplar",
                hu: "További példány"
            })
        })
    ]);

    const RECTS = Object.freeze({
        main: [14, 25, 182, 262],
        documentHeader: [105, 25, 91, 24],
        sender: [14, 25, 91, 24],
        consignee: [14, 49, 91, 24],
        delivery: [14, 73, 91, 24],
        takingOver: [14, 97, 91, 15],
        documents: [14, 112, 91, 15],
        goods: [14, 127, 113, 53],
        adr: [14, 180, 113, 7],
        statisticalNumber: [127, 127, 23, 53],
        grossWeight: [150, 127, 23, 53],
        volume: [173, 127, 23, 53],
        senderInstructions: [14, 187, 88, 42],
        paymentInstructions: [14, 229, 88, 14],
        cashOnDelivery: [102, 243, 94, 9],
        carrierOuter: [105, 49, 91, 78],
        carrierInner: [105, 49, 91, 24],
        successiveCarriers: [105, 73, 91, 24],
        carrierReservations: [105, 97, 91, 30],
        specialAgreements: [102, 187, 94, 22],
        chargesOuter: [102, 209, 94, 34],
        chargesHeader: [102, 209, 94, 7],
        chargesLabelRule: [135, 209, 135, 243],
        chargesSenderRule: [155, 209, 155, 216],
        chargesConsigneeRule: [175, 209, 175, 216],
        established: [14, 243, 88, 9],
        senderSignature: [14, 252, 60, 35],
        carrierSignature: [74, 252, 60, 35],
        consigneeSignature: [134, 252, 62, 35]
    });

    const RECT_LAYOUT = Object.freeze([
        Object.freeze({ rect: RECTS.documentHeader, width: "thin" }),
        Object.freeze({ rect: RECTS.sender, width: "thin" }),
        Object.freeze({ rect: RECTS.consignee, width: "thin" }),
        Object.freeze({ rect: RECTS.delivery, width: "thin" }),
        Object.freeze({ rect: RECTS.takingOver, width: "thin" }),
        Object.freeze({ rect: RECTS.documents, width: "thin" }),
        Object.freeze({ rect: RECTS.goods, width: "thin" }),
        Object.freeze({ rect: RECTS.adr, width: "thin" }),
        Object.freeze({ rect: RECTS.statisticalNumber, width: "thin" }),
        Object.freeze({ rect: RECTS.grossWeight, width: "thin" }),
        Object.freeze({ rect: RECTS.volume, width: "thin" }),
        Object.freeze({ rect: RECTS.senderInstructions, width: "thin" }),
        Object.freeze({ rect: RECTS.paymentInstructions, width: "thin" }),
        Object.freeze({ rect: RECTS.cashOnDelivery, width: "thin" }),
        Object.freeze({ rect: RECTS.carrierOuter, width: "fat" }),
        Object.freeze({ rect: RECTS.carrierInner, width: "thin" }),
        Object.freeze({ rect: RECTS.successiveCarriers, width: "thin" }),
        Object.freeze({ rect: RECTS.carrierReservations, width: "thin" }),
        Object.freeze({ rect: RECTS.specialAgreements, width: "thin" }),
        Object.freeze({ rect: RECTS.chargesOuter, width: "fat" }),
        Object.freeze({ rect: RECTS.chargesHeader, width: "thin" }),
        Object.freeze({ line: RECTS.chargesLabelRule, width: "thin" }),
        Object.freeze({ line: RECTS.chargesSenderRule, width: "thin" }),
        Object.freeze({ line: RECTS.chargesConsigneeRule, width: "thin" }),
        Object.freeze({ rect: RECTS.established, width: "thin" }),
        Object.freeze({ rect: RECTS.senderSignature, width: "thin" }),
        Object.freeze({ rect: RECTS.carrierSignature, width: "fat" }),
        Object.freeze({ rect: RECTS.consigneeSignature, width: "thin" })
    ]);

    const HEADER_LAYOUT = Object.freeze({
        copyNumberAt: Object.freeze([7, 25]),
        copyLabelX: 14,
        copyLabelY: 18.5,
        documentTitleX: 108,
        documentTitleY: 27,
        documentTitleWidth: 86,
        documentTitleHeight: 3,
        convention: Object.freeze({
            x: 108,
            y: 37.6,
            maxWidth: 86,
            maxHeight: 11.4,
            gap: 0.2,
            maxLinesPerLanguage: 2,
            firstSize: 5,
            minSize: 4.25
        }),
        cmrTitleAt: Object.freeze([145, 31.5]),
        cmrNumberLabelAt: Object.freeze([159, 31])
    });

    const PDF_TEXT = Object.freeze({
        on: Object.freeze({ en: "on", de: "am", hu: "időpontja" }),
        goodsReceived: Object.freeze({
            en: "Goods received",
            de: "Gut empfangen",
            hu: "Áru átvétele"
        }),
        responsibility: Object.freeze({
            en: "To be completed on the sender's responsibility",
            de: "Auszufüllen unter der Verantwortung des Absenders",
            hu: "A feladó felelősségére kitöltendő"
        }),
        including: Object.freeze({
            en: "including and",
            de: "einschließlich",
            hu: "beleértve és"
        }),
        carrierFields: Object.freeze({
            en: "The spaces framed with heavy lines must be filled by the carrier.",
            de: "Die mit fett gedruckten Linien eingerahmten Rubriken müssen vom Frachtführer ausgefüllt werden.",
            hu: "A vastag vonallal keretezett mezők kitöltése a fuvarozó kötelezettsége."
        }),
        adrNote: Object.freeze({
            en: "* In case of dangerous goods mention, besides the possible certification, on the last line of the column the particulars of the class, the number and the letter, if any.",
            de: "* Bei gefährlichen Gütern ist, außer der eventuellen Bescheinigung, auf der letzten Linie der Rubrik anzugeben: die Klasse, die Ziffer, sowie gegebenenfalls der Buchstabe.",
            hu: "* Veszélyes áruk esetén a lehetséges tanúsítványon kívül a legutolsó sorban meg kell adni: az osztályt, a számot és esetleg a betűt."
        })
    });

    const VERTICAL_LAYOUT = Object.freeze({
        leftX: 4.6,
        columnStep: 2,
        leftAngle: 90,
        blocks: Object.freeze([
            Object.freeze({ key: "responsibility", y: 231 }),
            Object.freeze({ key: "including", y: 177 }),
            Object.freeze({ key: "carrierFields", y: 132 })
        ]),
        adrX: 202,
        adrY: 90,
        adrAngle: -90,
        markerX: 12.9,
        markers: Object.freeze([
            Object.freeze({ text: "1 - 15", top: 25, bottom: 252 }),
            Object.freeze({ text: "19 + 20 + 22", top: 187, bottom: 287 })
        ])
    });

    const label = (key, y, maxWidth, size = FONT.sizes.label, extra = {}) => ({
        key,
        y,
        maxWidth,
        size,
        ...extra
    });

    const labelAt = (key, x, y, maxWidth, size = FONT.sizes.label, extra = {}) => ({
        key,
        x,
        y,
        maxWidth,
        size,
        ...extra
    });

    const FIELDS = Object.freeze([
        Object.freeze({ number: 1, at: [17, 30], labels: [label("f1", 27, 80)] }),
        Object.freeze({ number: 2, at: [17, 54], labels: [label("f2", 51, 80)] }),
        Object.freeze({ number: 3, at: [17, 78], labels: [label("f3", 75, 80)] }),
        Object.freeze({ number: 4, at: [17, 102], labels: [label("f4", 99, 78)] }),
        Object.freeze({ number: 5, at: [17, 117], labels: [label("f5", 114, 80)] }),
        Object.freeze({
            number: 6,
            at: [17, 133],
            labels: [label("f6", 130, 24, FONT.sizes.smallLabel)],
            additionalLabels: [labelAt("classLabel", 17, 182, 25, FONT.sizes.smallLabel)]
        }),
        Object.freeze({
            number: 7,
            at: [46, 133],
            labels: [label("f7", 130, 23, FONT.sizes.smallLabel)],
            additionalLabels: [labelAt("numberLabel", 46, 182, 25, FONT.sizes.smallLabel)]
        }),
        Object.freeze({
            number: 8,
            at: [75, 133],
            labels: [label("f8", 130, 20, FONT.sizes.smallLabel)],
            additionalLabels: [labelAt("letterLabel", 75, 182, 22, FONT.sizes.smallLabel)]
        }),
        Object.freeze({
            number: 9,
            at: [101, 133],
            labels: [label("f9", 130, 20, FONT.sizes.smallLabel)],
            additionalLabels: [labelAt("adrLabel", 101, 182, 24, FONT.sizes.smallLabel, { languages: ["en"] })]
        }),
        Object.freeze({ number: 10, at: [128, 133], labels: [label("f10", 130, 14, FONT.sizes.smallLabel)] }),
        Object.freeze({ number: 11, at: [151, 133], labels: [label("f11", 130, 14, FONT.sizes.smallLabel)] }),
        Object.freeze({ number: 12, at: [174, 133], labels: [label("f12", 130, 14, FONT.sizes.smallLabel)] }),
        Object.freeze({ number: 13, at: [15, 192], labels: [label("f13", 189, 79)] }),
        Object.freeze({
            number: 14,
            at: [15, 234],
            labels: [label("f14", 231.2, 79)],
            additionalLabels: [
                labelAt("carriagePaid", 22.6, 237.8, 79, FONT.sizes.smallLabel, { mode: "join" }),
                labelAt("carriageForward", 22.6, 240.6, 79, FONT.sizes.smallLabel, { mode: "join" })
            ]
        }),
        Object.freeze({ number: 15, at: [103, 248], labels: [label("f15", 246, 84)] }),
        Object.freeze({
            number: 16,
            at: [106, 54],
            labels: [label("f16", 51, 82)],
            additionalLabels: [
                labelAt("vehicleReg", 113.6, 69.3, 32, FONT.sizes.smallLabel, { mode: "join", suffix: " :", bold: true, maxLines: 2, maxHeight: 4.2 })
            ]
        }),
        Object.freeze({ number: 17, at: [106, 78], labels: [label("f17", 75, 82)] }),
        Object.freeze({ number: 18, at: [106, 102], labels: [label("f18", 99, 82)] }),
        Object.freeze({ number: 19, at: [103, 192], labels: [label("f19", 189, 84)] }),
        Object.freeze({
            number: 20,
            at: [103, 214],
            labels: [label("f20", 211, 23, FONT.sizes.smallLabel)],
            additionalLabels: [
                labelAt("paidBySender", 137, 211.2, 16, 4.5, { mode: "join", maxLines: 2, maxHeight: 4 }),
                labelAt("currencyLabel", 157, 211.2, 16, 4.5, { mode: "join", maxLines: 2, maxHeight: 4 }),
                labelAt("paidByConsignee", 177, 211.2, 18, 4.5, { mode: "join", maxLines: 2, maxHeight: 4 })
            ]
        }),
        Object.freeze({
            number: 21,
            at: [15, 248],
            labels: [label("f21", 244.8, 20, FONT.sizes.smallLabel)],
            additionalLabels: [labelAt("on", 73, 244.8, 10, FONT.sizes.smallLabel, { source: "pdf" })]
        }),
        Object.freeze({ number: 22, at: [15, 257], labels: [label("f22", 281.6, 50)] }),
        Object.freeze({ number: 23, at: [75, 257], labels: [label("f23", 281.6, 50)] }),
        Object.freeze({
            number: 24,
            at: [136, 257],
            labels: [label("f24", 281.6, 51)],
            additionalLabels: [
                labelAt("goodsReceived", 143.6, 254.5, 51, FONT.sizes.smallLabel, { source: "pdf", mode: "join" }),
                labelAt("goodsReceivedPlace", 136, 260.3, 26, FONT.sizes.smallLabel),
                labelAt("goodsReceivedDate", 164, 260.3, 30, FONT.sizes.smallLabel)
            ]
        })
    ]);

    const SECTION20_LAYOUT = Object.freeze({
        labelX: 103.5,
        labelWidth: 30.5,
        valueX: 137,
        valueWidth: 57,
        rowsTop: 216,
        rowsBottom: 243,
        rowGap: 0.4,
        minRowHeight: 3.4,
        firstSize: 5,
        minSize: 4.25
    });

    const SECTION20_ROWS = Object.freeze([
        Object.freeze({ key: "carriageCharges", id: "carriagecharges" }),
        Object.freeze({ key: "deductionsLabel", id: "deductions" }),
        Object.freeze({ key: "balanceLabel", id: "balance" }),
        Object.freeze({ key: "supplCharges", id: "supplcharges" }),
        Object.freeze({ key: "miscellaneousLabel", id: "miscellaneous" }),
        Object.freeze({ key: "insuranceLabel", id: "insurance" }),
        Object.freeze({ key: "totalPaid", id: "totalpaid" })
    ]);

    const valueField = (id, x, y, maxWidth, maxHeight, maxLines = 1, rules = {}) => ({
        id,
        x,
        y,
        maxWidth,
        maxHeight,
        maxLines,
        ...rules
    });

    const VALUE_FIELDS = Object.freeze([
        valueField("senderaddress", 22.6, 35, 80, 12, 6),
        valueField("cmrnumber", 168.5, 31, 26, 4, 1, { maxLength: 12 }),
        valueField("consigneename", 22.6, 59, 80, 12, 6),
        valueField("carrieraddress", 113.6, 58.5, 81, 8.5, 4),
        valueField("vehiclereg", 149, 70.6, 45, 3),
        valueField("deliveryplace", 22.6, 83, 80, 12, 6),
        valueField("nextcarriers", 113.6, 83, 81, 12, 6),
        valueField("takingoverplace", 21, 107, 47, 4, 2),
        valueField("datepicker", 70, 107, 30, 4, 1, { date: true }),
        valueField("carrierobservations", 113.6, 107, 81, 18, 7),
        valueField("documents", 22.6, 122, 77, 3, 2),
        ...[1, 2, 3, 4].flatMap((row) => {
            const y = 139 + (row - 1) * 7;
            return [
                valueField(`6marks${row}`, 21, y, 25, 6, 2, { maxLength: 16 }),
                valueField(`7number${row}`, 50, y, 21, 6, 2, { min: 1, max: 99999 }),
                valueField(`8method${row}`, 79, y, 22, 6, 2, { maxLength: 16 }),
                valueField(`9nature${row}`, 105, y, 20, 6, 2, { maxLength: 16 }),
                valueField(`10number${row}`, 134, y, 14, 6, 2),
                valueField(`11kg${row}`, 157, y, 14, 6, 2, { min: 1, max: 28000 }),
                valueField(`12volume${row}`, 180, y, 14, 6, 2, { min: 0.001, max: 28000 })
            ];
        }),
        valueField("6class", 25, 184.5, 21, 2),
        valueField("7number", 54, 184.5, 23, 2, 1, { min: 1, max: 99999 }),
        valueField("8letter", 85, 184.5, 16, 2),
        valueField("9adr", 109, 184.5, 17, 2),
        valueField("sendersinstructions", 22.6, 197, 77, 28, 10),
        valueField("specialagreements", 112, 197, 82, 8, 3),
        valueField("carriageinstructions", 62, 232.5, 38, 3),
        valueField("carriagepaid", 82, 237.8, 18, 3, 1, { size: 6.5 }),
        valueField("carriageforward", 82, 240.6, 18, 1, 1, { size: 6.5 }),
        valueField("paidby_sender", 137, 215.4, 16, 2, 1, { size: FONT.sizes.smallValue }),
        valueField("currency", 157, 215.4, 16, 2, 1, { size: FONT.sizes.smallValue }),
        valueField("paidby_consignee", 177, 215.4, 18, 2, 1, { size: FONT.sizes.smallValue }),
        ...SECTION20_ROWS.map((row) => valueField(row.id, SECTION20_LAYOUT.valueX, 0, SECTION20_LAYOUT.valueWidth, 3, 1, { section20: row.id, size: 6.5 })),
        valueField("establishedin", 44, 247.5, 26, 2, 1, { size: FONT.sizes.smallValue }),
        valueField("datepicker2", 84, 247.5, 16, 2, 1, { date: true, size: FONT.sizes.smallValue }),
        valueField("cashondelivery", 129, 248, 63, 2),
        valueField("goodsreceivedplace", 136, 267.8, 26, 4),
        valueField("goodsreceiveddate", 164, 267.8, 30, 4, 1, { date: true })
    ]);

    const I18N_KEYS = Object.freeze([
        "docTitle",
        "conventionText",
        ...Array.from({ length: 24 }, (_, index) => `f${index + 1}`),
        "classLabel",
        "numberLabel",
        "letterLabel",
        "adrLabel",
        "vehicleReg",
        "carriagePaid",
        "carriageForward",
        "paidBySender",
        "currencyLabel",
        "paidByConsignee",
        "carriageCharges",
        "deductionsLabel",
        "balanceLabel",
        "supplCharges",
        "miscellaneousLabel",
        "insuranceLabel",
        "totalPaid",
        "goodsReceivedPlace",
        "goodsReceivedDate"
    ]);

    const createTranslator = () => {
        const dictionaries = globalThis.translations;
        const missing = [];

        if (!dictionaries) {
            throw new Error("CMR translations are unavailable; ensure cmr.htm is loaded before generating the PDF.");
        }

        for (const language of LANGUAGES) {
            for (const key of I18N_KEYS) {
                if (typeof dictionaries[language]?.[key] !== "string") {
                    missing.push(`${language}.${key}`);
                }
            }
        }

        if (missing.length > 0) {
            throw new Error(`Missing CMR translations: ${missing.join(", ")}`);
        }

        return (language, key) => dictionaries[language][key];
    };

    const formatDate = (value) => {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        return match ? `${match[3]}.${match[2]}.${match[1]}` : value;
    };

    const readFormValues = () => {
        const values = {};
        const errors = [];

        for (const field of VALUE_FIELDS) {
            const element = document.getElementById(field.id);

            if (!element) {
                errors.push(`${field.id}: element not found`);
                continue;
            }

            const rawValue = String(element.value ?? "").replace(/\r\n?/g, "\n");

            if (field.maxLength && rawValue.length > field.maxLength) {
                errors.push(`${field.id}: maximum length is ${field.maxLength} characters`);
            }

            if (rawValue && (field.min !== undefined || field.max !== undefined)) {
                const numericValue = Number(rawValue);

                if (!Number.isFinite(numericValue)) {
                    errors.push(`${field.id}: expected a number`);
                } else if (field.min !== undefined && numericValue < field.min) {
                    errors.push(`${field.id}: minimum value is ${field.min}`);
                } else if (field.max !== undefined && numericValue > field.max) {
                    errors.push(`${field.id}: maximum value is ${field.max}`);
                }
            }

            values[field.id] = field.date ? formatDate(rawValue) : rawValue;
        }

        if (errors.length > 0) {
            throw new Error(`CMR form validation failed:\n${errors.map((error) => `- ${error}`).join("\n")}`);
        }

        return values;
    };

    const getJsPDFConstructor = () => {
        const Constructor = globalThis.jspdf?.jsPDF ?? globalThis.jsPDF;

        if (typeof Constructor !== "function") {
            throw new Error("jsPDF is unavailable; ensure cmr_files/jspdf.umd.min.js is loaded.");
        }

        return Constructor;
    };

    const registerFonts = (doc) => {
        const normalFont = globalThis.CMR_FONT_NORMAL_B64;
        const boldFont = globalThis.CMR_FONT_BOLD_B64;

        if (typeof normalFont !== "string" || typeof boldFont !== "string") {
            throw new Error("CMR fonts are unavailable; ensure cmr_files/font.js loads both normal and bold fonts.");
        }

        doc.addFileToVFS(FONT.normalFile, normalFont);
        doc.addFont(FONT.normalFile, FONT.family, "normal");
        doc.addFileToVFS(FONT.boldFile, boldFont);
        doc.addFont(FONT.boldFile, FONT.family, "bold");
        doc.setFont(FONT.family, "normal");

        return FONT.family;
    };

    const splitLongLine = (doc, line, maxWidth) => {
        const pieces = [];
        let remaining = line;

        while (remaining && doc.getTextWidth(remaining) > maxWidth) {
            let low = 1;
            let high = remaining.length;
            let fit = 1;

            while (low <= high) {
                const middle = Math.floor((low + high) / 2);

                if (doc.getTextWidth(remaining.slice(0, middle)) <= maxWidth) {
                    fit = middle;
                    low = middle + 1;
                } else {
                    high = middle - 1;
                }
            }

            pieces.push(remaining.slice(0, fit));
            remaining = remaining.slice(fit);
        }

        if (remaining) {
            pieces.push(remaining);
        }

        return pieces;
    };

    const wrapText = (doc, text, maxWidth) => text
        .split("\n")
        .flatMap((paragraph) => {
            if (!paragraph) {
                return [""];
            }

            return doc.splitTextToSize(paragraph, maxWidth)
                .flatMap((line) => splitLongLine(doc, line, maxWidth));
        });

    const ellipsize = (doc, line, maxWidth) => {
        const suffix = TEXT_METRICS.ellipsis;

        if (doc.getTextWidth(`${line}${suffix}`) <= maxWidth) {
            return `${line}${suffix}`;
        }

        let low = 0;
        let high = line.length;
        let fit = 0;

        while (low <= high) {
            const middle = Math.floor((low + high) / 2);

            if (doc.getTextWidth(`${line.slice(0, middle)}${suffix}`) <= maxWidth) {
                fit = middle;
                low = middle + 1;
            } else {
                high = middle - 1;
            }
        }

        return fit > 0 ? `${line.slice(0, fit)}${suffix}` : "";
    };

    const layoutText = (doc, text, options) => {
        const normalizedText = String(text ?? "").replace(/\r\n?/g, "\n").trim();

        if (!normalizedText) {
            return null;
        }

        const minimumSize = options.minSize ?? FONT.sizes.minValue;
        let selected = null;

        for (let size = options.size; size >= minimumSize; size -= TEXT_METRICS.sizeStep) {
            doc.setFontSize(size);
            const lines = wrapText(doc, normalizedText, options.maxWidth);
            const fontHeight = size * TEXT_METRICS.pointToMm;
            const lineHeight = fontHeight * FONT.lineHeightFactor;
            const heightLimitedLines = Math.max(
                1,
                Math.floor((options.maxHeight - fontHeight * TEXT_METRICS.descenderRatio) / lineHeight) + 1
            );
            const allowedLines = Math.min(options.maxLines ?? lines.length, heightLimitedLines);

            selected = { size, lines, lineHeight, allowedLines };

            if (lines.length <= allowedLines) {
                break;
            }
        }

        if (selected.lines.length > selected.allowedLines) {
            doc.setFontSize(selected.size);
            selected.lines = selected.lines.slice(0, selected.allowedLines);
            const lastIndex = selected.lines.length - 1;
            selected.lines[lastIndex] = ellipsize(doc, selected.lines[lastIndex], options.maxWidth);
        }

        return selected;
    };

    const drawTextFit = (doc, text, options) => {
        doc.setFont(options.fontFamily ?? FONT.family, options.bold ? "bold" : "normal");
        doc.setTextColor(...(options.color ?? COLORS.value));

        const layout = layoutText(doc, text, options);

        if (!layout) {
            return;
        }

        doc.setFontSize(layout.size);

        layout.lines.forEach((line, index) => {
            doc.text(options.x, options.y + index * layout.lineHeight, line);
        });
    };

    const fitTextGroup = (doc, items, options) => {
        const bold = options.bold ?? false;
        const maxLines = options.maxLines ?? 1;
        const minSize = options.minSize ?? FONT.sizes.minLabel;
        let chosen = null;

        for (let size = options.size; size >= minSize - 1e-9; size -= TEXT_METRICS.sizeStep) {
            doc.setFont(FONT.family, bold ? "bold" : "normal");
            doc.setFontSize(size);
            const step = lineStep(size);
            const fontHeight = size * TEXT_METRICS.pointToMm * (TEXT_METRICS.ascenderRatio + TEXT_METRICS.descenderRatio);
            const wrapped = items.map((item) => ({
                ...item,
                lines: wrapText(doc, item.text, item.maxWidth)
            }));
            const fits = wrapped.every((item) => {
                if (item.lines.length > (item.maxLines ?? maxLines)) {
                    return false;
                }

                const blockHeight = (item.lines.length - 1) * step + fontHeight;

                return !item.maxHeight || blockHeight <= item.maxHeight;
            });

            if (fits) {
                chosen = { size, step, items: wrapped };
                break;
            }
        }

        if (!chosen) {
            doc.setFont(FONT.family, bold ? "bold" : "normal");
            doc.setFontSize(minSize);
            chosen = {
                size: minSize,
                step: lineStep(minSize),
                items: items.map((item) => ({ ...item, lines: wrapText(doc, item.text, item.maxWidth) }))
            };
        }

        return chosen;
    };

    const drawRects = (doc, copy) => {
        doc.setDrawColor(...copy.color);
        doc.setLineWidth(LINE_WIDTHS.thin);
        doc.rect(...RECTS.main);

        for (const item of RECT_LAYOUT) {
            doc.setLineWidth(LINE_WIDTHS[item.width]);

            if (item.line) {
                doc.line(...item.line);
            } else {
                doc.rect(...item.rect);
            }
        }
    };

    const drawHeader = (doc, copy, translate) => {
        doc.setTextColor(...copy.color);
        doc.setFont(FONT.family, "bold");
        doc.setFontSize(FONT.sizes.copyNumber);
        doc.text(...HEADER_LAYOUT.copyNumberAt, String(copy.number));

        const copyStep = lineStep(FONT.sizes.copyLabel);
        doc.setFont(FONT.family, "normal");
        LANGUAGES.forEach((language, index) => {
            doc.setFontSize(FONT.sizes.copyLabel);
            doc.text(
                HEADER_LAYOUT.copyLabelX,
                HEADER_LAYOUT.copyLabelY + index * copyStep,
                copy.labels[language]
            );
        });

        const titleStep = lineStep(FONT.sizes.documentTitle);
        LANGUAGES.forEach((language, index) => {
            drawTextFit(doc, translate(language, "docTitle"), {
                x: HEADER_LAYOUT.documentTitleX,
                y: HEADER_LAYOUT.documentTitleY + index * titleStep,
                maxWidth: HEADER_LAYOUT.documentTitleWidth,
                maxHeight: HEADER_LAYOUT.documentTitleHeight,
                maxLines: 1,
                size: FONT.sizes.documentTitle,
                minSize: FONT.sizes.minLabel,
                color: copy.color
            });
        });

        const conv = HEADER_LAYOUT.convention;
        let convFit = null;

        for (let size = conv.firstSize; size >= conv.minSize - 1e-9; size -= TEXT_METRICS.sizeStep) {
            doc.setFont(FONT.family, "normal");
            doc.setFontSize(size);
            const step = lineStep(size);
            const ascent = TEXT_METRICS.ascenderRatio * size * TEXT_METRICS.pointToMm;
            const descent = TEXT_METRICS.descenderRatio * size * TEXT_METRICS.pointToMm;
            const items = LANGUAGES.map((language) => ({
                lines: wrapText(doc, translate(language, "conventionText"), conv.maxWidth)
            }));
            const fitsLines = items.every((item) => item.lines.length <= conv.maxLinesPerLanguage);
            const total = items.reduce(
                (sum, item) => sum + (item.lines.length - 1) * step + ascent + descent + conv.gap,
                -conv.gap
            );

            if (fitsLines && total <= conv.maxHeight) {
                convFit = { size, step, ascent, items };
                break;
            }
        }

        if (!convFit) {
            doc.setFont(FONT.family, "normal");
            doc.setFontSize(conv.minSize);
            const step = lineStep(conv.minSize);
            const ascent = TEXT_METRICS.ascenderRatio * conv.minSize * TEXT_METRICS.pointToMm;
            convFit = {
                size: conv.minSize,
                step,
                ascent,
                items: LANGUAGES.map((language) => ({
                    lines: wrapText(doc, translate(language, "conventionText"), conv.maxWidth)
                }))
            };
        }

        doc.setFont(FONT.family, "normal");
        doc.setTextColor(...copy.color);
        doc.setFontSize(convFit.size);

        let convCursor = conv.y;

        for (const item of convFit.items) {
            item.lines.forEach((line, index) => {
                doc.text(conv.x, convCursor + convFit.ascent + index * convFit.step, line);
            });
            convCursor += (item.lines.length - 1) * convFit.step + convFit.ascent
                + TEXT_METRICS.descenderRatio * convFit.size * TEXT_METRICS.pointToMm + conv.gap;
        }

        doc.setFont(FONT.family, "bold");
        doc.setFontSize(FONT.sizes.cmrTitle);
        doc.text(...HEADER_LAYOUT.cmrTitleAt, "CMR");
        doc.setFontSize(FONT.sizes.cmrNumberLabel);
        doc.text(...HEADER_LAYOUT.cmrNumberLabelAt, "No:");
    };

    const drawLabel = (doc, spec, copy, translate, x) => {
        const languages = spec.languages ?? LANGUAGES;
        const source = spec.source === "pdf" ? PDF_TEXT : null;
        const read = (language) => source ? source[spec.key][language] : translate(language, spec.key);
        const bold = spec.bold ?? false;
        const maxLines = spec.maxLines ?? 1;

        if (spec.mode === "join") {
            drawTextFit(doc, `${spec.prefix ?? ""}${languages.map(read).join(" / ")}${spec.suffix ?? ""}`, {
                x,
                y: spec.y,
                maxWidth: spec.maxWidth,
                maxHeight: spec.maxHeight ?? lineStep(spec.size) + spec.size * TEXT_METRICS.pointToMm,
                maxLines,
                size: spec.size,
                minSize: FONT.sizes.minLabel,
                color: copy.color,
                bold
            });
            return;
        }

        const fit = fitTextGroup(
            doc,
            languages.map((language) => ({
                text: `${spec.prefix ?? ""}${read(language)}${spec.suffix ?? ""}`,
                maxWidth: spec.maxWidth,
                maxHeight: spec.maxHeight,
                maxLines
            })),
            { size: spec.size, minSize: FONT.sizes.minLabel, maxLines, bold }
        );

        doc.setFont(FONT.family, bold ? "bold" : "normal");
        doc.setTextColor(...copy.color);
        doc.setFontSize(fit.size);

        let cursor = spec.y;

        for (const item of fit.items) {
            item.lines.forEach((line, index) => {
                doc.text(x, cursor + index * fit.step, line);
            });
            cursor += item.lines.length * fit.step;
        }
    };

    const drawSection20 = (doc, copy, translate) => {
        const layout = SECTION20_LAYOUT;
        const available = layout.rowsBottom - layout.rowsTop;
        const rowHeight = (block) => Math.max(block + layout.rowGap, layout.minRowHeight);
        let chosen = null;

        for (let size = layout.firstSize; size >= layout.minSize - 1e-9; size -= TEXT_METRICS.sizeStep) {
            doc.setFont(FONT.family, "normal");
            doc.setFontSize(size);
            const step = lineStep(size);
            const ascent = TEXT_METRICS.ascenderRatio * size * TEXT_METRICS.pointToMm;
            const descent = TEXT_METRICS.descenderRatio * size * TEXT_METRICS.pointToMm;
            const items = SECTION20_ROWS.map((row) => ({
                id: row.id,
                lines: wrapText(doc, LANGUAGES.map((language) => translate(language, row.key)).join(" / "), layout.labelWidth)
            }));
            const fits = items.every((item) => item.lines.length <= 3);
            const total = items.reduce((sum, item) => sum + rowHeight((item.lines.length - 1) * step + ascent + descent), 0);

            if (fits && total <= available) {
                chosen = { size, step, ascent, descent, items };
                break;
            }
        }

        if (!chosen) {
            doc.setFont(FONT.family, "normal");
            doc.setFontSize(layout.minSize);
            const step = lineStep(layout.minSize);
            const ascent = TEXT_METRICS.ascenderRatio * layout.minSize * TEXT_METRICS.pointToMm;
            const descent = TEXT_METRICS.descenderRatio * layout.minSize * TEXT_METRICS.pointToMm;
            chosen = {
                size: layout.minSize,
                step,
                ascent,
                descent,
                items: SECTION20_ROWS.map((row) => ({
                    id: row.id,
                    lines: wrapText(doc, LANGUAGES.map((language) => translate(language, row.key)).join(" / "), layout.labelWidth)
                }))
            };
        }

        doc.setFont(FONT.family, "normal");
        doc.setTextColor(...copy.color);
        doc.setFontSize(chosen.size);

        let cursor = layout.rowsTop;
        const rows = [];

        chosen.items.forEach((item, index) => {
            const block = (item.lines.length - 1) * chosen.step + chosen.ascent + chosen.descent;
            const height = rowHeight(block);
            const top = cursor;
            const bottom = index === chosen.items.length - 1 ? layout.rowsBottom : top + height;

            item.lines.forEach((line, lineIndex) => {
                doc.text(layout.labelX, top + (height - block) / 2 + chosen.ascent + lineIndex * chosen.step, line);
            });

            if (index < chosen.items.length - 1) {
                doc.setLineWidth(LINE_WIDTHS.thin);
                doc.line(102, bottom, 196, bottom);
            }

            rows.push({ id: item.id, top, bottom, valueY: bottom - 0.7 });
            cursor = bottom;
        });

        return rows;
    };

    const drawFields = (doc, copy, translate) => {
        doc.setTextColor(...copy.color);

        for (const field of FIELDS) {
            doc.setFont(FONT.family, "bold");
            doc.setFontSize(FONT.sizes.fieldNumber);
            const numberText = String(field.number);
            doc.text(field.at[0], field.at[1], numberText);
            const labelX = field.at[0] + doc.getTextWidth(numberText) + TEXT_METRICS.numberGutter;
            doc.setFont(FONT.family, "normal");

            for (const spec of field.labels) {
                drawLabel(doc, spec, copy, translate, labelX);
            }

            for (const spec of field.additionalLabels ?? []) {
                drawLabel(doc, spec, copy, translate, spec.x);
            }
        }
    };

    const drawVerticalText = (doc, copy) => {
        doc.setTextColor(...copy.color);
        doc.setFont(FONT.family, "normal");
        doc.setFontSize(FONT.sizes.vertical);

        for (const block of VERTICAL_LAYOUT.blocks) {
            LANGUAGES.forEach((language, index) => {
                doc.text(
                    VERTICAL_LAYOUT.leftX + index * VERTICAL_LAYOUT.columnStep,
                    block.y,
                    PDF_TEXT[block.key][language],
                    null,
                    VERTICAL_LAYOUT.leftAngle
                );
            });
        }

        LANGUAGES.forEach((language, index) => {
            doc.text(
                VERTICAL_LAYOUT.adrX - index * VERTICAL_LAYOUT.columnStep,
                VERTICAL_LAYOUT.adrY,
                PDF_TEXT.adrNote[language],
                null,
                VERTICAL_LAYOUT.adrAngle
            );
        });

        doc.setFont(FONT.family, "bold");
        doc.setFontSize(FONT.sizes.marker);

        for (const marker of VERTICAL_LAYOUT.markers) {
            const width = doc.getTextWidth(marker.text);
            const centerY = (marker.top + marker.bottom) / 2;
            doc.text(VERTICAL_LAYOUT.markerX, centerY + width / 2, marker.text, null, VERTICAL_LAYOUT.leftAngle);
        }
    };

    const drawValues = (doc, values, section20Rows) => {
        const section20ById = new Map((section20Rows ?? []).map((row) => [row.id, row]));

        for (const field of VALUE_FIELDS) {
            const row = field.section20 ? section20ById.get(field.section20) : null;

            drawTextFit(doc, values[field.id], {
                x: field.x,
                y: row ? row.valueY : field.y,
                maxWidth: field.maxWidth,
                maxHeight: row ? row.bottom - row.top - 0.2 : field.maxHeight,
                maxLines: field.maxLines,
                size: field.size ?? FONT.sizes.value,
                minSize: FONT.sizes.minValue,
                color: COLORS.value
            });
        }
    };

    const drawCopy = (doc, copy, values, translate) => {
        drawRects(doc, copy);
        drawHeader(doc, copy, translate);
        const section20Rows = drawSection20(doc, copy, translate);
        drawFields(doc, copy, translate);
        drawVerticalText(doc, copy);
        drawValues(doc, values, section20Rows);
    };

    const generatePDF = () => {
        const translate = createTranslator();
        const values = readFormValues();
        const JsPDFConstructor = getJsPDFConstructor();
        const doc = new JsPDFConstructor(PAGE);

        registerFonts(doc);
        doc.setLineHeightFactor(FONT.lineHeightFactor);

        COPIES.forEach((copy, index) => {
            if (index > 0) {
                doc.addPage();
            }

            drawCopy(doc, copy, values, translate);
        });

        const cmrNumber = values.cmrnumber.trim().replace(/[^A-Za-z0-9_-]/g, "");
        doc.save(cmrNumber ? `CMR_${cmrNumber}.pdf` : "CMR_Consignment_Note.pdf");

        return doc;
    };

    globalThis.generatePDF = generatePDF;
})();

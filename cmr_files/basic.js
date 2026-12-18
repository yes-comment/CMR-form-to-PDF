// @ts-check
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
            cmrTitle: 14,
            cmrNumberLabel: 10,
            fieldNumber: 13,
            rangeNote: 6.5,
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

    const edge = Object.freeze({
        left: (r) => r[0],
        top: (r) => r[1],
        right: (r) => r[0] + r[2],
        bottom: (r) => r[1] + r[3]
    });

    /** @type {readonly RectLayoutItem[]} */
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
        leftNote: Object.freeze({
            en: Object.freeze({
                prefix: "To be completed on the sender's responsibility: ",
                mid: " including / and ",
                suffix: ". The spaces framed with heavy lines must be filled by the carrier."
            }),
            de: Object.freeze({
                prefix: "Auszufüllen unter der Verantwortung des Absenders: ",
                mid: " einschließlich / und ",
                suffix: ". Die mit fett gedruckten Linien eingerahmten Rubriken müssen vom Frachtführer ausgefüllt werden."
            }),
            hu: Object.freeze({
                prefix: "A feladó felelősségére kitöltendő: ",
                mid: " beleértve és ",
                suffix: ". A vastag vonallal keretezett mezők kitöltése a fuvarozó kötelezettsége."
            })
        }),
        leftNoteRanges: Object.freeze(["1 - 15", "19 + 21 + 22"]),
        adrNote: Object.freeze({
            en: "* In case of dangerous goods mention, besides the possible certification, on the last line of the column the particulars of the class, the number and the letter, if any.",
            de: "* Bei gefährlichen Gütern ist, außer der eventuellen Bescheinigung, auf der letzten Linie der Rubrik anzugeben: die Klasse, die Ziffer, sowie gegebenenfalls der Buchstabe.",
            hu: "* Veszélyes áruk esetén a lehetséges tanúsítványon kívül a legutolsó sorban meg kell adni: az osztályt, a számot és esetleg a betűt."
        })
    });

    const VERTICAL_LAYOUT = Object.freeze({
        leftX: 7.3,
        noteStep: (TEXT_METRICS.ascenderRatio + TEXT_METRICS.descenderRatio) * FONT.sizes.rangeNote * TEXT_METRICS.pointToMm + 0.2,
        columnStep: 1.9,
        leftAngle: 90,
        noteTop: edge.top(RECTS.main),
        noteBottom: edge.bottom(RECTS.main),
        adrX: 201,
        adrY: 90,
        adrAngle: -90
    });

    /** @typedef {{rect: number[], width: string} | {line: number[], width: string}} RectLayoutItem */
    /** @typedef {{number: number, at: number[], labels: LabelSpec[], additionalLabels?: LabelSpec[]}} Field */
    /** @typedef {{key: string, gutter?: boolean, x?: number, y: number, maxWidth: number, size: number, languages?: string[], source?: string, mode?: string, prefix?: string, suffix?: string, bold?: boolean, maxLines?: number, maxHeight?: number}} LabelSpec */
    /** @typedef {{id: string, x: number, y: number, maxWidth: number, maxHeight: number, maxLines: number, maxLength?: number, min?: number, max?: number, date?: boolean, size?: number, section20?: string}} ValueField */

    const GUTTER = Object.freeze({ gutter: true });

    /**
     * @param {string} key
     * @param {{x: number} | {gutter: true}} position
     * @param {number} y
     * @param {number} maxWidth
     * @param {number} [size]
     * @param {Partial<LabelSpec>} [extra]
     * @returns {LabelSpec}
     */
    const label = (key, position, y, maxWidth, size = FONT.sizes.label, extra = {}) => ({
        key,
        ...position,
        y,
        maxWidth,
        size,
        ...extra
    });

    /** @type {readonly Field[]} */
    const FIELDS = Object.freeze([
        Object.freeze({ number: 1, at: [edge.left(RECTS.sender) + 3, edge.top(RECTS.sender) + 5], labels: [label("f1", GUTTER, edge.top(RECTS.sender) + 2, 80)] }),
        Object.freeze({ number: 2, at: [edge.left(RECTS.consignee) + 3, edge.top(RECTS.consignee) + 5], labels: [label("f2", GUTTER, edge.top(RECTS.consignee) + 2, 80)] }),
        Object.freeze({ number: 3, at: [edge.left(RECTS.delivery) + 3, edge.top(RECTS.delivery) + 5], labels: [label("f3", GUTTER, edge.top(RECTS.delivery) + 2, 80)] }),
        Object.freeze({ number: 4, at: [edge.left(RECTS.takingOver) + 3, edge.top(RECTS.takingOver) + 5], labels: [label("f4", GUTTER, edge.top(RECTS.takingOver) + 2, 78)] }),
        Object.freeze({ number: 5, at: [edge.left(RECTS.documents) + 3, edge.top(RECTS.documents) + 5], labels: [label("f5", GUTTER, edge.top(RECTS.documents) + 2, 80)] }),
        Object.freeze({
            number: 6,
            at: [edge.left(RECTS.goods) + 3, edge.top(RECTS.goods) + 6],
            labels: [label("f6", GUTTER, edge.top(RECTS.goods) + 3, 24, FONT.sizes.smallLabel)],
            additionalLabels: [label("classLabel", { x: edge.left(RECTS.goods) + 3 }, edge.top(RECTS.adr) + 2, 25, FONT.sizes.smallLabel)]
        }),
        Object.freeze({
            number: 7,
            at: [edge.left(RECTS.goods) + 32, edge.top(RECTS.goods) + 6],
            labels: [label("f7", GUTTER, edge.top(RECTS.goods) + 3, 23, FONT.sizes.smallLabel)],
            additionalLabels: [label("numberLabel", { x: edge.left(RECTS.goods) + 32 }, edge.top(RECTS.adr) + 2, 25, FONT.sizes.smallLabel)]
        }),
        Object.freeze({
            number: 8,
            at: [edge.left(RECTS.goods) + 61, edge.top(RECTS.goods) + 6],
            labels: [label("f8", GUTTER, edge.top(RECTS.goods) + 3, 20, FONT.sizes.smallLabel)],
            additionalLabels: [label("letterLabel", { x: edge.left(RECTS.goods) + 61 }, edge.top(RECTS.adr) + 2, 22, FONT.sizes.smallLabel)]
        }),
        Object.freeze({
            number: 9,
            at: [edge.left(RECTS.goods) + 87, edge.top(RECTS.goods) + 6],
            labels: [label("f9", GUTTER, edge.top(RECTS.goods) + 3, 20, FONT.sizes.smallLabel)],
            additionalLabels: [label("adrLabel", { x: edge.left(RECTS.goods) + 87 }, edge.top(RECTS.adr) + 2, 24, FONT.sizes.smallLabel, { languages: ["en"] })]
        }),
        Object.freeze({ number: 10, at: [edge.left(RECTS.statisticalNumber) + 1, edge.top(RECTS.goods) + 6], labels: [label("f10", GUTTER, edge.top(RECTS.goods) + 3, 14, FONT.sizes.smallLabel)] }),
        Object.freeze({ number: 11, at: [edge.left(RECTS.grossWeight) + 1, edge.top(RECTS.goods) + 6], labels: [label("f11", GUTTER, edge.top(RECTS.goods) + 3, 14, FONT.sizes.smallLabel)] }),
        Object.freeze({ number: 12, at: [edge.left(RECTS.volume) + 1, edge.top(RECTS.goods) + 6], labels: [label("f12", GUTTER, edge.top(RECTS.goods) + 3, 14, FONT.sizes.smallLabel)] }),
        Object.freeze({ number: 13, at: [edge.left(RECTS.senderInstructions) + 1, edge.top(RECTS.senderInstructions) + 5], labels: [label("f13", GUTTER, edge.top(RECTS.senderInstructions) + 2, 79)] }),
        Object.freeze({
            number: 14,
            at: [edge.left(RECTS.paymentInstructions) + 1, edge.top(RECTS.paymentInstructions) + 5],
            labels: [label("f14", GUTTER, edge.top(RECTS.paymentInstructions) + 2.2, 79)],
            additionalLabels: [
                label("carriagePaid", { x: edge.left(RECTS.paymentInstructions) + 8.6 }, edge.top(RECTS.paymentInstructions) + 8.8, 79, FONT.sizes.smallLabel, { mode: "join" }),
                label("carriageForward", { x: edge.left(RECTS.paymentInstructions) + 8.6 }, edge.top(RECTS.paymentInstructions) + 11.6, 79, FONT.sizes.smallLabel, { mode: "join" })
            ]
        }),
        Object.freeze({ number: 15, at: [edge.left(RECTS.cashOnDelivery) + 1, edge.top(RECTS.cashOnDelivery) + 5], labels: [label("f15", GUTTER, edge.top(RECTS.cashOnDelivery) + 3, 84)] }),
        Object.freeze({
            number: 16,
            at: [edge.left(RECTS.carrierInner) + 1, edge.top(RECTS.carrierInner) + 5],
            labels: [label("f16", GUTTER, edge.top(RECTS.carrierInner) + 2, 82)],
            additionalLabels: [
                label("vehicleReg", { x: edge.left(RECTS.carrierInner) + 8.6 }, edge.bottom(RECTS.carrierInner) - 3.7, 32, FONT.sizes.smallLabel, { mode: "join", suffix: " :", bold: true, maxLines: 2, maxHeight: 4.2 })
            ]
        }),
        Object.freeze({ number: 17, at: [edge.left(RECTS.successiveCarriers) + 1, edge.top(RECTS.successiveCarriers) + 5], labels: [label("f17", GUTTER, edge.top(RECTS.successiveCarriers) + 2, 82)] }),
        Object.freeze({ number: 18, at: [edge.left(RECTS.carrierReservations) + 1, edge.top(RECTS.carrierReservations) + 5], labels: [label("f18", GUTTER, edge.top(RECTS.carrierReservations) + 2, 82)] }),
        Object.freeze({ number: 19, at: [edge.left(RECTS.specialAgreements) + 1, edge.top(RECTS.specialAgreements) + 5], labels: [label("f19", GUTTER, edge.top(RECTS.specialAgreements) + 2, 84)] }),
        Object.freeze({
            number: 20,
            at: [edge.left(RECTS.chargesHeader) + 1, edge.top(RECTS.chargesHeader) + 5],
            labels: [label("f20", GUTTER, edge.top(RECTS.chargesHeader) + 2, 23, FONT.sizes.smallLabel)],
            additionalLabels: [
                label("paidBySender", { x: RECTS.chargesLabelRule[0] + 2 }, edge.top(RECTS.chargesHeader) + 2.2, 16, 4.5, { mode: "join", maxLines: 2, maxHeight: 4 }),
                label("currencyLabel", { x: RECTS.chargesSenderRule[0] + 2 }, edge.top(RECTS.chargesHeader) + 2.2, 16, 4.5, { mode: "join", maxLines: 2, maxHeight: 4 }),
                label("paidByConsignee", { x: RECTS.chargesConsigneeRule[0] + 2 }, edge.top(RECTS.chargesHeader) + 2.2, 18, 4.5, { mode: "join", maxLines: 2, maxHeight: 4 })
            ]
        }),
        Object.freeze({
            number: 21,
            at: [edge.left(RECTS.established) + 1, edge.top(RECTS.established) + 5],
            labels: [label("f21", GUTTER, edge.top(RECTS.established) + 1.8, 20, FONT.sizes.smallLabel)],
            additionalLabels: [label("on", { x: edge.left(RECTS.established) + 59 }, edge.top(RECTS.established) + 1.8, 10, FONT.sizes.smallLabel, { source: "pdf" })]
        }),
        Object.freeze({ number: 22, at: [edge.left(RECTS.senderSignature) + 1, edge.top(RECTS.senderSignature) + 5], labels: [label("f22", GUTTER, edge.bottom(RECTS.senderSignature) - 5.4, 50)] }),
        Object.freeze({ number: 23, at: [edge.left(RECTS.carrierSignature) + 1, edge.top(RECTS.carrierSignature) + 5], labels: [label("f23", GUTTER, edge.bottom(RECTS.carrierSignature) - 5.4, 50)] }),
        Object.freeze({
            number: 24,
            at: [edge.left(RECTS.consigneeSignature) + 2, edge.top(RECTS.consigneeSignature) + 5],
            labels: [label("f24", GUTTER, edge.bottom(RECTS.consigneeSignature) - 5.4, 51)],
            additionalLabels: [
                label("goodsReceived", { x: edge.left(RECTS.consigneeSignature) + 9.6 }, edge.top(RECTS.consigneeSignature) + 2.5, 51, FONT.sizes.smallLabel, { source: "pdf", mode: "join" }),
                label("goodsReceivedPlace", { x: edge.left(RECTS.consigneeSignature) + 2 }, edge.top(RECTS.consigneeSignature) + 8.3, 26, FONT.sizes.smallLabel),
                label("goodsReceivedDate", { x: edge.left(RECTS.consigneeSignature) + 30 }, edge.top(RECTS.consigneeSignature) + 8.3, 30, FONT.sizes.smallLabel)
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

    /**
     * @param {string} id
     * @param {number} x
     * @param {number} y
     * @param {number} maxWidth
     * @param {number} maxHeight
     * @param {number} [maxLines]
     * @param {Partial<ValueField>} [rules]
     * @returns {ValueField}
     */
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
        valueField("senderaddress", edge.left(RECTS.sender) + 8.6, edge.top(RECTS.sender) + 10, 80, 12, 6),
        valueField("cmrnumber", edge.left(RECTS.documentHeader) + 63.5, edge.top(RECTS.documentHeader) + 6, 26, 4, 1, { maxLength: 12 }),
        valueField("consigneename", edge.left(RECTS.consignee) + 8.6, edge.top(RECTS.consignee) + 10, 80, 12, 6),
        valueField("carrieraddress", edge.left(RECTS.carrierInner) + 8.6, edge.top(RECTS.carrierInner) + 9.5, 81, 8.5, 4),
        valueField("vehiclereg", edge.right(RECTS.carrierInner) - 47, edge.bottom(RECTS.carrierInner) - 2.4, 45, 3),
        valueField("deliveryplace", edge.left(RECTS.delivery) + 8.6, edge.top(RECTS.delivery) + 10, 80, 12, 6),
        valueField("nextcarriers", edge.left(RECTS.successiveCarriers) + 8.6, edge.top(RECTS.successiveCarriers) + 10, 81, 12, 6),
        valueField("takingoverplace", edge.left(RECTS.takingOver) + 7, edge.top(RECTS.takingOver) + 10, 47, 4, 2),
        valueField("datepicker", edge.left(RECTS.takingOver) + 56, edge.top(RECTS.takingOver) + 10, 30, 4, 1, { date: true }),
        valueField("carrierobservations", edge.left(RECTS.carrierReservations) + 8.6, edge.top(RECTS.carrierReservations) + 10, 81, 18, 7),
        valueField("documents", edge.left(RECTS.documents) + 8.6, edge.top(RECTS.documents) + 10, 77, 3, 2),
        ...[1, 2, 3, 4].flatMap((row) => {
            const y = edge.top(RECTS.goods) + 12 + (row - 1) * 7;
            return [
                valueField(`6marks${row}`, edge.left(RECTS.goods) + 7, y, 25, 6, 2, { maxLength: 16 }),
                valueField(`7number${row}`, edge.left(RECTS.goods) + 36, y, 21, 6, 2, { min: 1, max: 99999 }),
                valueField(`8method${row}`, edge.left(RECTS.goods) + 65, y, 22, 6, 2, { maxLength: 16 }),
                valueField(`9nature${row}`, edge.left(RECTS.goods) + 91, y, 20, 6, 2, { maxLength: 16 }),
                valueField(`10number${row}`, edge.left(RECTS.statisticalNumber) + 7, y, 14, 6, 2),
                valueField(`11kg${row}`, edge.left(RECTS.grossWeight) + 7, y, 14, 6, 2, { min: 1, max: 28000 }),
                valueField(`12volume${row}`, edge.left(RECTS.volume) + 7, y, 14, 6, 2, { min: 0.001, max: 28000 })
            ];
        }),
        valueField("6class", edge.left(RECTS.goods) + 11, edge.top(RECTS.adr) + 4.5, 21, 2),
        valueField("7number", edge.left(RECTS.goods) + 40, edge.top(RECTS.adr) + 4.5, 23, 2, 1, { min: 1, max: 99999 }),
        valueField("8letter", edge.left(RECTS.goods) + 71, edge.top(RECTS.adr) + 4.5, 16, 2),
        valueField("9adr", edge.left(RECTS.goods) + 95, edge.top(RECTS.adr) + 4.5, 17, 2),
        valueField("sendersinstructions", edge.left(RECTS.senderInstructions) + 8.6, edge.top(RECTS.senderInstructions) + 10, 77, 28, 10),
        valueField("specialagreements", edge.left(RECTS.specialAgreements) + 10, edge.top(RECTS.specialAgreements) + 10, 82, 8, 3),
        valueField("carriageinstructions", edge.left(RECTS.paymentInstructions) + 48, edge.top(RECTS.paymentInstructions) + 3.5, 38, 3),
        valueField("carriagepaid", edge.left(RECTS.paymentInstructions) + 68, edge.top(RECTS.paymentInstructions) + 8.8, 18, 3, 1, { size: 6.5 }),
        valueField("carriageforward", edge.left(RECTS.paymentInstructions) + 68, edge.top(RECTS.paymentInstructions) + 11.6, 18, 1, 1, { size: 6.5 }),
        valueField("paidby_sender", RECTS.chargesLabelRule[0] + 2, edge.top(RECTS.chargesHeader) + 6.4, 16, 2, 1, { size: FONT.sizes.smallValue }),
        valueField("currency", RECTS.chargesSenderRule[0] + 2, edge.top(RECTS.chargesHeader) + 6.4, 16, 2, 1, { size: FONT.sizes.smallValue }),
        valueField("paidby_consignee", RECTS.chargesConsigneeRule[0] + 2, edge.top(RECTS.chargesHeader) + 6.4, 18, 2, 1, { size: FONT.sizes.smallValue }),
        ...SECTION20_ROWS.map((row) => valueField(row.id, SECTION20_LAYOUT.valueX, 0, SECTION20_LAYOUT.valueWidth, 3, 1, { section20: row.id, size: 6.5 })),
        valueField("establishedin", edge.left(RECTS.established) + 30, edge.top(RECTS.established) + 4.5, 26, 2, 1, { size: FONT.sizes.smallValue }),
        valueField("datepicker2", edge.left(RECTS.established) + 70, edge.top(RECTS.established) + 4.5, 16, 2, 1, { date: true, size: FONT.sizes.smallValue }),
        valueField("cashondelivery", edge.left(RECTS.cashOnDelivery) + 27, edge.top(RECTS.cashOnDelivery) + 5, 63, 2),
        valueField("goodsreceivedplace", edge.left(RECTS.consigneeSignature) + 2, edge.top(RECTS.consigneeSignature) + 15.8, 26, 4),
        valueField("goodsreceiveddate", edge.left(RECTS.consigneeSignature) + 30, edge.top(RECTS.consigneeSignature) + 15.8, 30, 4, 1, { date: true })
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
            const element = /** @type {HTMLInputElement | null} */ (document.getElementById(field.id));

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

    const wrapCache = new Map();

    const wrapCached = (doc, text, maxWidth, size, bold) => {
        const key = `${bold ? "b" : "n"}|${size}|${maxWidth}|${text}`;
        let lines = wrapCache.get(key);

        if (!lines) {
            doc.setFont(FONT.family, bold ? "bold" : "normal");
            doc.setFontSize(size);
            lines = wrapText(doc, text, maxWidth);
            wrapCache.set(key, lines);
        }

        return lines;
    };

    const widthCache = new Map();

    const textWidth = (doc, text, size, bold) => {
        const key = `${bold ? "b" : "n"}|${size}|${text}`;
        let width = widthCache.get(key);

        if (width === undefined) {
            doc.setFont(FONT.family, bold ? "bold" : "normal");
            doc.setFontSize(size);
            width = doc.getTextWidth(text);
            widthCache.set(key, width);
        }

        return width;
    };

    const withText = (doc, style, fn) => {
        doc.setFont(FONT.family, style.bold ? "bold" : "normal");

        if (style.size !== undefined) {
            doc.setFontSize(style.size);
        }

        if (style.color) {
            doc.setTextColor(...style.color);
        }

        return fn();
    };

    const blockHeight = (size, lineCount, step) => (lineCount - 1) * step
        + (TEXT_METRICS.ascenderRatio + TEXT_METRICS.descenderRatio) * size * TEXT_METRICS.pointToMm;

    const fitTextBlocks = (doc, items, options) => {
        const minSize = options.minSize ?? FONT.sizes.minLabel;
        const maxLines = options.maxLines ?? 1;
        const bold = options.bold ?? false;
        const gap = options.gap ?? 0;
        const rowHeight = options.rowHeight ?? ((block) => block + gap);
        const totalMaxHeight = options.totalMaxHeight ?? Infinity;

        for (let size = options.size; size >= minSize - 1e-9; size -= TEXT_METRICS.sizeStep) {
            const step = lineStep(size);
            const wrapped = items.map((item) => ({
                ...item,
                lines: wrapCached(doc, item.text, item.maxWidth, size, bold)
            }));
            const fits = wrapped.every((item) => {
                const lines = item.lines.length;

                return lines <= (item.maxLines ?? maxLines)
                    && (!item.maxHeight || blockHeight(size, lines, step) <= item.maxHeight);
            });
            const total = wrapped.reduce((sum, item) => sum + rowHeight(blockHeight(size, item.lines.length, step)), 0);

            if (fits && total <= totalMaxHeight) {
                return { size, step, items: wrapped };
            }
        }

        const size = minSize;

        return {
            size,
            step: lineStep(size),
            items: items.map((item) => ({ ...item, lines: wrapCached(doc, item.text, item.maxWidth, size, bold) }))
        };
    };

    const layoutText = (doc, text, options) => {
        const normalizedText = String(text ?? "").replace(/\r\n?/g, "\n").trim();

        if (!normalizedText) {
            return null;
        }

        const minimumSize = options.minSize ?? FONT.sizes.minValue;
        const bold = options.bold ?? false;
        let selected = null;

        for (let size = options.size; size >= minimumSize; size -= TEXT_METRICS.sizeStep) {
            const lines = wrapCached(doc, normalizedText, options.maxWidth, size, bold);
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
            doc.setFont(FONT.family, bold ? "bold" : "normal");
            doc.setFontSize(selected.size);
            selected.lines = selected.lines.slice(0, selected.allowedLines);
            const lastIndex = selected.lines.length - 1;
            selected.lines[lastIndex] = ellipsize(doc, selected.lines[lastIndex], options.maxWidth);
        }

        return selected;
    };

    const drawTextFit = (doc, text, options) => withText(doc, { bold: options.bold, color: options.color ?? COLORS.value }, () => {
        const layout = layoutText(doc, text, options);

        if (!layout) {
            return;
        }

        doc.setFontSize(layout.size);

        layout.lines.forEach((line, index) => {
            doc.text(options.x, options.y + index * layout.lineHeight, line);
        });
    });

    const drawRects = (doc, copy) => {
        doc.setDrawColor(...copy.color);
        doc.setLineWidth(LINE_WIDTHS.thin);
        doc.rect(...RECTS.main);

        for (const item of RECT_LAYOUT) {
            doc.setLineWidth(LINE_WIDTHS[item.width]);

            if ("line" in item) {
                doc.line(...item.line);
            } else {
                doc.rect(...item.rect);
            }
        }
    };

    const drawHeader = (doc, copy, translate) => {
        withText(doc, { bold: true, size: FONT.sizes.copyNumber, color: copy.color }, () => {
            doc.text(...HEADER_LAYOUT.copyNumberAt, String(copy.number));
        });

        const copyStep = lineStep(FONT.sizes.copyLabel);
        withText(doc, { size: FONT.sizes.copyLabel, color: copy.color }, () => {
            LANGUAGES.forEach((language, index) => {
                doc.text(
                    HEADER_LAYOUT.copyLabelX,
                    HEADER_LAYOUT.copyLabelY + index * copyStep,
                    copy.labels[language]
                );
            });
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
        const convFit = fitTextBlocks(
            doc,
            LANGUAGES.map((language) => ({
                text: translate(language, "conventionText"),
                maxWidth: conv.maxWidth,
                maxLines: conv.maxLinesPerLanguage
            })),
            {
                size: conv.firstSize,
                minSize: conv.minSize,
                maxLines: conv.maxLinesPerLanguage,
                gap: conv.gap,
                totalMaxHeight: conv.maxHeight + conv.gap
            }
        );

        withText(doc, { size: convFit.size, color: copy.color }, () => {
            const ascent = TEXT_METRICS.ascenderRatio * convFit.size * TEXT_METRICS.pointToMm;
            const descent = TEXT_METRICS.descenderRatio * convFit.size * TEXT_METRICS.pointToMm;
            let convCursor = conv.y;

            for (const item of convFit.items) {
                item.lines.forEach((line, index) => {
                    doc.text(conv.x, convCursor + ascent + index * convFit.step, line);
                });
                convCursor += (item.lines.length - 1) * convFit.step + ascent + descent + conv.gap;
            }
        });

        withText(doc, { bold: true, size: FONT.sizes.cmrTitle, color: copy.color }, () => {
            doc.text(...HEADER_LAYOUT.cmrTitleAt, "CMR");
        });
        withText(doc, { bold: true, size: FONT.sizes.cmrNumberLabel, color: copy.color }, () => {
            doc.text(...HEADER_LAYOUT.cmrNumberLabelAt, "No:");
        });
    };

    const drawLabel = (doc, spec, copy, translate, gutterX) => {
        const languages = spec.languages ?? LANGUAGES;
        const source = spec.source === "pdf" ? PDF_TEXT : null;
        const read = (language) => source ? source[spec.key][language] : translate(language, spec.key);
        const bold = spec.bold ?? false;
        const maxLines = spec.maxLines ?? 1;
        const x = spec.gutter ? gutterX : spec.x;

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

        const fit = fitTextBlocks(
            doc,
            languages.map((language) => ({
                text: `${spec.prefix ?? ""}${read(language)}${spec.suffix ?? ""}`,
                maxWidth: spec.maxWidth,
                maxHeight: spec.maxHeight,
                maxLines
            })),
            { size: spec.size, minSize: FONT.sizes.minLabel, maxLines, bold }
        );

        withText(doc, { bold, size: fit.size, color: copy.color }, () => {
            let cursor = spec.y;

            for (const item of fit.items) {
                item.lines.forEach((line, index) => {
                    doc.text(x, cursor + index * fit.step, line);
                });
                cursor += item.lines.length * fit.step;
            }
        });
    };

    const drawSection20 = (doc, copy, translate) => {
        const layout = SECTION20_LAYOUT;
        const rowHeight = (block) => Math.max(block + layout.rowGap, layout.minRowHeight);
        const chosen = fitTextBlocks(
            doc,
            SECTION20_ROWS.map((row) => ({
                id: row.id,
                text: LANGUAGES.map((language) => translate(language, row.key)).join(" / "),
                maxWidth: layout.labelWidth
            })),
            {
                size: layout.firstSize,
                minSize: layout.minSize,
                maxLines: 3,
                rowHeight,
                totalMaxHeight: layout.rowsBottom - layout.rowsTop
            }
        );

        return withText(doc, { size: chosen.size, color: copy.color }, () => {
            const ascent = TEXT_METRICS.ascenderRatio * chosen.size * TEXT_METRICS.pointToMm;
            const descent = TEXT_METRICS.descenderRatio * chosen.size * TEXT_METRICS.pointToMm;
            let cursor = /** @type {number} */ (layout.rowsTop);
            const rows = [];

            chosen.items.forEach((item, index) => {
                const block = (item.lines.length - 1) * chosen.step + ascent + descent;
                const height = rowHeight(block);
                const top = cursor;
                const bottom = index === chosen.items.length - 1 ? layout.rowsBottom : top + height;

                item.lines.forEach((line, lineIndex) => {
                    doc.text(layout.labelX, top + (height - block) / 2 + ascent + lineIndex * chosen.step, line);
                });

                if (index < chosen.items.length - 1) {
                    doc.setLineWidth(LINE_WIDTHS.thin);
                    doc.line(102, bottom, 196, bottom);
                }

                rows.push({ id: item.id, top, bottom, valueY: bottom - 0.7 });
                cursor = bottom;
            });

            return rows;
        });
    };

    const drawFields = (doc, copy, translate) => {
        for (const field of FIELDS) {
            const numberText = String(field.number);

            withText(doc, { bold: true, size: FONT.sizes.fieldNumber, color: copy.color }, () => {
                doc.text(field.at[0], field.at[1], numberText);
            });

            const labelX = field.at[0] + textWidth(doc, numberText, FONT.sizes.fieldNumber, true) + TEXT_METRICS.numberGutter;

            for (const spec of [...field.labels, ...(field.additionalLabels ?? [])]) {
                drawLabel(doc, spec, copy, translate, labelX);
            }
        }
    };

    const drawVerticalText = (doc, copy) => {
        withText(doc, { size: FONT.sizes.vertical, color: copy.color }, () => {
            const note = PDF_TEXT.leftNote;
            const ranges = PDF_TEXT.leftNoteRanges;
            const centerY = (VERTICAL_LAYOUT.noteTop + VERTICAL_LAYOUT.noteBottom) / 2;

            LANGUAGES.forEach((language, index) => {
                const parts = note[language];
                const segments = [
                    { text: parts.prefix, size: FONT.sizes.vertical, bold: false },
                    { text: ranges[0], size: FONT.sizes.rangeNote, bold: true },
                    { text: parts.mid, size: FONT.sizes.vertical, bold: false },
                    { text: ranges[1], size: FONT.sizes.rangeNote, bold: true },
                    { text: parts.suffix, size: FONT.sizes.vertical, bold: false }
                ];
                const widths = segments.map((segment) => textWidth(doc, segment.text, segment.size, segment.bold));
                const total = widths.reduce((sum, width) => sum + width, 0);
                const x = VERTICAL_LAYOUT.leftX + index * VERTICAL_LAYOUT.noteStep;
                let anchor = centerY + total / 2;

                segments.forEach((segment, segmentIndex) => {
                    doc.setFont(FONT.family, segment.bold ? "bold" : "normal");
                    doc.setFontSize(segment.size);
                    doc.text(x, anchor, segment.text, null, VERTICAL_LAYOUT.leftAngle);
                    anchor -= widths[segmentIndex];
                });
            });

            LANGUAGES.forEach((language, index) => {
                doc.text(
                    VERTICAL_LAYOUT.adrX - index * VERTICAL_LAYOUT.columnStep,
                    VERTICAL_LAYOUT.adrY,
                    PDF_TEXT.adrNote[language],
                    null,
                    VERTICAL_LAYOUT.adrAngle
                );
            });
        });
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

    const drawComplianceNote = (doc, copy, translate) => {
        const size = 4;
        const step = lineStep(size);
        withText(doc, { size, color: copy.color }, () => {
            const right = edge.right(RECTS.main);
            const top = edge.top(RECTS.main);
            LANGUAGES.forEach((language, index) => {
                const text = translate(language, "complianceNote");
                doc.text(right - textWidth(doc, text, size), top - 0.7 - (LANGUAGES.length - 1 - index) * step, text);
            });
        });
    };

    const drawCopy = (doc, copy, values, translate) => {
        drawRects(doc, copy);
        drawHeader(doc, copy, translate);
        const section20Rows = drawSection20(doc, copy, translate);
        drawFields(doc, copy, translate);
        drawVerticalText(doc, copy);
        drawValues(doc, values, section20Rows);
        drawComplianceNote(doc, copy, translate);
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

/* ═══════════════════════════════════════════════════════════
   CMR International Consignment Note — PDF generator
   Data-driven single page renderer, repeated for 4 A4 copies.
   All DOM access happens inside functions (load-time safe).
   ═══════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var THIN = 0.1;
  var FAT = 0.6;
  var PAGE = { x: 14, y: 25, w: 182, h: 262 };

  var COPIES = [
    { num: '1', color: [237, 23, 72], label: ['Copy for sender', 'Exemplar für den Absender', 'Feladó példánya'] },
    { num: '2', color: [0, 130, 200], label: ['Copy for consignee', 'Exemplar für den Empfänger', 'Átvevő példánya'] },
    { num: '3', color: [0, 169, 79], label: ['Copy for carrier', 'Exemplar für den Frachtführer', 'Fuvarozó példánya'] },
    { num: '4', color: [34, 30, 31], label: ['Extra copy', 'Zusätzliches Exemplar', 'További példány'] }
  ];

  var TITLE = ['INTERNATIONAL CONSIGNMENT', 'INTERNATIONALER FRACHTBRIEF', 'NEMZETKÖZI FUVARLEVÉL'];

  /* Trilingual field labels (single source of truth for the PDF). */
  var L = {
    f1: ['Sender (name, address, country)', 'Absender (Name, Anschrift, Land)', 'Feladó (név, cím, ország)'],
    f2: ['Consignee (name, address, country)', 'Empfänger (Name, Anschrift, Land)', 'Átvevő (név, cím, ország)'],
    f3: ['Place of delivery of the goods (place, country)', 'Auslieferungsort des Gutes (Ort, Land)', 'Az áru kiszolgáltatási helye (hely, ország)'],
    f4: ['Place and date taking over the goods (place, country, date)', 'Ort und Tag der Übernahme des Gutes (Ort, Land, Datum)', 'Áru átvételének helye és időpontja (hely, ország, időpont)'],
    f5: ['Documents attached', 'Beigefügte Dokumente', 'Mellékelt okmányok'],
    f6: ['Marks and Nos', 'Kennzeichen und Nummern', 'Jelzés és számok'],
    f7: ['Number of packages', 'Anzahl der Packstücke', 'Csomagok száma'],
    f8: ['Method of packing', 'Art der Verpackung', 'Csomagolás módja'],
    f9: ['Nature of the goods', 'Bezeichnung des Gutes', 'Áru megnevezése'],
    f10: ['Statistical number', 'Statistiknummer', 'Statisztikai szám'],
    f11: ['Gross weight in kg', 'Bruttogewicht in kg', 'Bruttó súly (kg)'],
    f12: ['Volume in m3', 'Umfang m3', 'Térfogat (m3)'],
    f13: ['Senders instructions', 'Anweisungen des Absenders', 'A feladó rendelkezései'],
    f14: ['Instruction as to payment for carriage', 'Frachtzahlungsanweisungen', 'Fuvardíjfizetési rendelkezések'],
    f15: ['Cash on delivery', 'Rückerstattung', 'Visszatérítés'],
    f16: ['Carrier (name, address, country)', 'Frachtführer (Name, Anschrift, Land)', 'Fuvarozó (név, cím, ország)'],
    f17: ['Successive carriers (name, address, country)', 'Nachfolgende Frachtführer (Name, Anschrift, Land)', 'További fuvarozók (név, cím, ország)'],
    f18: ["Carrier's reservations and observations", 'Vorbehalte und Bemerkungen des Frachtführers', 'Fuvarozó megjegyzései és fenntartásai'],
    f19: ['Special agreements', 'Besondere Vereinbarungen', 'Különleges megállapodások'],
    f20: ['To be paid by', 'Zu zahlen vom', 'Fizetendő'],
    f21: ['Established in', 'Ausgefertigt in', 'Kiállítás helye'],
    f22: ['Signature and stamp of the sender', 'Unterschrift und Stempel des Absenders', 'Feladó aláírása és bélyegzője'],
    f23: ['Signature and stamp of the carrier', 'Unterschrift und Stempel des Frachtführers', 'Fuvarozó aláírása és bélyegzője'],
    f24: ['Signature and stamp of the consignee', 'Unterschrift und Stempel des Empfängers', 'Átvevő aláírása és bélyegzője'],
    adrClass: ['Class', 'Klasse', 'Osztály'],
    adrNumber: ['Number', 'Ziffer', 'Szám'],
    adrLetter: ['Letter', 'Buchstabe', 'Betű'],
    regNo: ['REG. NO. / Kennzeichen / Rendszám :', '', ''],
    on: ['on', 'am', 'időpontja'],
    paid: ['Carriage paid / Frei / Bérmentve', '', ''],
    forward: ['Carriage forward / Unfrei / Bérmentesítés nélkül', '', ''],
    sender: ['Sender', 'Absender', 'Feladó'],
    currency: ['Currency', 'Währung', 'Pénznem'],
    consignee: ['Consignee', 'Empfänger', 'Átvevő'],
    goodsReceived: ['Goods received / Gut empfangen', '/ Áru átvétele', ''],
    place: ['Place', 'Ort', 'Hely']
  };

  var CHARGES = [
    { id: 'carriagecharges', label: ['Carriage charges', 'Fracht', 'Fuvarozási díj'] },
    { id: 'deductions', label: ['Deductions', 'Ermäßigungen', 'Kedvezmények'] },
    { id: 'balance', label: ['Balance', 'Zuschläge', 'Egyenleg'] },
    { id: 'supplcharges', label: ['Suppl. charges', 'Nebengebühren', 'Egyéb költség'] },
    { id: 'miscellaneous', label: ['Miscellaneous', 'Sonstiges', 'Toldalékok'] },
    { id: 'insurance', label: ['Insurance', 'Versicherung', 'Biztosítás'] },
    { id: 'totalpaid', label: ['Total to be paid', 'Gesamtsumme', 'Végösszeg'] }
  ];
  var CHARGE_Y = [219.5, 223.2, 227.3, 230.5, 233.8, 236.8, 241.7];

  var FIELD_IDS = [
    'senderaddress', 'cmrnumber', 'consigneename', 'carrieraddress', 'vehiclereg',
    'deliveryplace', 'nextcarriers', 'takingoverplace', 'datepicker', 'carrierobservations',
    'documents', '6marks1', '7number1', '8method1', '9nature1', '10number1', '11kg1', '12volume1',
    '6marks2', '7number2', '8method2', '9nature2', '10number2', '11kg2', '12volume2',
    '6marks3', '7number3', '8method3', '9nature3', '10number3', '11kg3', '12volume3',
    '6marks4', '7number4', '8method4', '9nature4', '10number4', '11kg4', '12volume4',
    '6class', '7number', '8letter', '9adr', 'sendersinstructions', 'specialagreements',
    'carriageinstructions', 'carriagepaid', 'carriageforward',
    'paidby_sender', 'paidby_consignee', 'currency', 'carriagecharges', 'deductions',
    'balance', 'supplcharges', 'miscellaneous', 'insurance', 'totalpaid',
    'establishedin', 'datepicker2', 'cashondelivery', 'goodsreceivedplace', 'goodsreceiveddate'
  ];

  var REQUIRED = ['senderaddress', 'consigneename', 'carrieraddress', 'cmrnumber'];
  var NUMERIC = ['7number1', '7number2', '7number3', '7number4', '7number',
    '11kg1', '11kg2', '11kg3', '11kg4', '12volume1', '12volume2', '12volume3', '12volume4'];

  /* Characters outside WinAnsi (not renderable by the core helvetica font). */
  var GLYPH_MAP = {
    'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z',
    'ő': 'o', 'ű': 'u', 'ř': 'r', 'č': 'c', 'ď': 'd', 'ě': 'e', 'ň': 'n', 'š': 's', 'ť': 't',
    'ž': 'z', 'đ': 'd', 'ğ': 'g', 'ı': 'i', '’': "'", '‘': "'", '“': '"', '”': '"',
    '–': '-', '—': '-', '³': '3', '²': '2', '€': 'EUR'
  };

  function pdfSafe(value) {
    return String(value == null ? '' : value).replace(/[^\x00-\xFF]/g, function (ch) {
      if (GLYPH_MAP[ch]) return GLYPH_MAP[ch];
      var lower = ch.toLowerCase();
      if (GLYPH_MAP[lower]) return GLYPH_MAP[lower].toUpperCase();
      return '';
    });
  }

  function textWidth(doc, s) {
    return doc.getStringUnitWidth(s) * doc.internal.getFontSize() / doc.internal.scaleFactor;
  }

  /* Draw a (possibly wrapped, possibly shrunk) value inside a box.
     x/y = baseline of first line, w/h = max width/height in mm. */
  function drawValue(doc, raw, x, y, w, h, align) {
    var text = pdfSafe(raw);
    if (!text) return;
    var size = 8, min = 4.5, lh = 2.8;
    var lines;
    for (;;) {
      doc.setFontSize(size);
      lines = doc.splitTextToSize(text, w);
      if (lines.length * lh <= h + 0.01 || size <= min) break;
      size -= 0.5;
    }
    doc.setFontType('normal');
    doc.setTextColor(1, 1, 1);
    for (var i = 0; i < lines.length; i++) {
      var tx = x;
      if (align === 'right') tx = x + w - textWidth(doc, lines[i]);
      doc.text(tx, y + i * lh, lines[i]);
    }
  }

  /* Draw up to 3 stacked trilingual label lines. */
  function drawLabel(doc, lines, x, y, size, gap) {
    doc.setFontSize(size);
    doc.setFontType('normal');
    for (var i = 0; i < lines.length; i++) {
      if (lines[i]) doc.text(x, y + i * gap, pdfSafe(lines[i]));
    }
  }

  function drawNum(doc, n, x, y) {
    doc.setFontSize(13);
    doc.setFontType('bold');
    doc.text(x, y, n);
  }

  function drawBox(doc, x, y, w, h, width) {
    doc.setLineWidth(width || THIN);
    doc.rect(x, y, w, h);
  }

  /* ── Form reading, validation, error display ───────────── */

  function validateForm() {
    var docEl = global.document;
    var errors = [];
    REQUIRED.forEach(function (id) {
      var el = docEl.getElementById(id);
      if (!el || !String(el.value).trim()) errors.push(id);
    });
    var cmr = docEl.getElementById('cmrnumber');
    if (cmr && String(cmr.value).trim() && !/^\d{1,12}$/.test(String(cmr.value).trim())) {
      if (errors.indexOf('cmrnumber') === -1) errors.push('cmrnumber');
    }
    NUMERIC.forEach(function (id) {
      var el = docEl.getElementById(id);
      if (!el || el.value === '') return;
      var v = Number(el.value);
      if (!isFinite(v)) { errors.push(id); return; }
      if (el.min !== '' && el.min !== undefined && v < Number(el.min)) errors.push(id);
      if (el.max !== '' && el.max !== undefined && v > Number(el.max)) errors.push(id);
    });
    return errors;
  }

  function clearInvalid() {
    var docEl = global.document;
    var marked = docEl.querySelectorAll('.field-error');
    for (var i = 0; i < marked.length; i++) marked[i].classList.remove('field-error');
    var msg = docEl.getElementById('form-error');
    if (msg) msg.style.display = 'none';
  }

  function showInvalid(ids) {
    var docEl = global.document;
    ids.forEach(function (id) {
      var el = docEl.getElementById(id);
      if (el) el.classList.add('field-error');
    });
    var first = docEl.getElementById(ids[0]);
    if (first && first.scrollIntoView) first.scrollIntoView({ block: 'center' });
    var msg = docEl.getElementById('form-error');
    if (msg) msg.style.display = 'block';
  }

  function readValues() {
    var docEl = global.document;
    var values = {};
    FIELD_IDS.forEach(function (id) {
      var el = docEl.getElementById(id);
      values[id] = el ? el.value : '';
    });
    return values;
  }

  /* ── One CMR page ───────────────────────────────────────── */

  function renderCopy(doc, copy, v) {
    var color = copy.color;
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(THIN);
    drawBox(doc, PAGE.x, PAGE.y, PAGE.w, PAGE.h);

    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFontSize(28);
    doc.setFontType('bold');
    doc.text(7, 25, copy.num);
    doc.setFontSize(6.5);
    doc.setFontType('normal');
    for (var i = 0; i < 3; i++) doc.text(14, 20 + i * 2, pdfSafe(copy.label[i]));

    /* Title box */
    drawBox(doc, 105, 25, 91, 24);
    doc.setFontSize(5.5);
    doc.setFontType('normal');
    for (i = 0; i < 3; i++) doc.text(108, 27 + i * 2, pdfSafe(TITLE[i]));
    doc.setFontSize(5);
    doc.text(108, 45.6, pdfSafe('A fuvarozásra eltérő megállapodás esetén is a Nemzetközi Árufuvarozási Egyezmény (CMR)'));
    doc.text(108, 47.4, pdfSafe('rendelkezései az irányadók.'));
    doc.text(154, 37.5, pdfSafe('Diese Beförderung unterliegt trotz einer gegenteiligen Abmachung den Bestimmungen des'));
    doc.text(154, 39.3, pdfSafe('Übereinkommens über den Beförderungsvertrag'));
    doc.text(154, 41.1, pdfSafe('im internationalen Straßengüterverkehr (CMR)'));
    doc.text(108, 37.5, 'This carriage is subject notwithstanding any');
    doc.text(108, 39.3, 'clause to the contrary, to the Convention on');
    doc.text(108, 41.1, 'the Contract for the international Carriage of');
    doc.text(108, 42.9, 'goods by road (CMR)');
    doc.setFontSize(14);
    doc.setFontType('bold');
    doc.text(145, 33.5, 'CMR');
    doc.setFontSize(10);
    doc.text(159, 33, 'No:');

    /* Numbered field boxes + labels (positions preserved) */
    drawBox(doc, 14, 25, 91, 24);  drawNum(doc, '1', 17, 30);  drawLabel(doc, L.f1, 21, 27, 5.5, 1.8);
    drawBox(doc, 14, 49, 91, 24);  drawNum(doc, '2', 17, 54);  drawLabel(doc, L.f2, 21, 51, 5.5, 1.8);
    drawBox(doc, 14, 73, 91, 24);  drawNum(doc, '3', 17, 78);  drawLabel(doc, L.f3, 21, 75, 5.5, 1.8);
    drawBox(doc, 14, 97, 91, 15);  drawNum(doc, '4', 17, 102); drawLabel(doc, L.f4, 21, 99, 5.5, 1.8);
    drawBox(doc, 14, 112, 91, 15); drawNum(doc, '5', 17, 117); drawLabel(doc, L.f5, 21, 114, 5.5, 1.8);

    /* Goods table 6–9 + ADR row */
    drawBox(doc, 14, 127, 113, 53);
    drawBox(doc, 14, 180, 113, 7);
    drawNum(doc, '6', 17, 133);  drawLabel(doc, L.f6, 21, 130, 5, 1.8);
    drawNum(doc, '7', 46, 133);  drawLabel(doc, L.f7, 50, 130, 5, 1.8);
    drawNum(doc, '8', 75, 133);  drawLabel(doc, L.f8, 79, 130, 5, 1.8);
    drawNum(doc, '9', 101, 133); drawLabel(doc, L.f9, 105, 130, 5, 1.8);
    drawLabel(doc, L.adrClass, 17, 182, 5, 1.8);
    drawLabel(doc, L.adrNumber, 46, 182, 5, 1.8);
    drawLabel(doc, L.adrLetter, 75, 182, 5, 1.8);
    doc.setFontSize(5);
    doc.setFontType('normal');
    doc.text(101, 182, '(ADR*)');

    drawBox(doc, 127, 127, 23, 53); drawNum(doc, '10', 128, 133); drawLabel(doc, L.f10, 134, 130, 5, 1.8);
    drawBox(doc, 150, 127, 23, 53); drawNum(doc, '11', 151, 133); drawLabel(doc, L.f11, 157, 130, 5, 1.8);
    drawBox(doc, 173, 127, 23, 53); drawNum(doc, '12', 174, 133); drawLabel(doc, L.f12, 180, 130, 5, 1.8);

    drawBox(doc, 14, 187, 88, 42);  drawNum(doc, '13', 15, 192); drawLabel(doc, L.f13, 21, 189, 5.5, 1.8);
    drawBox(doc, 14, 229, 88, 14);  drawNum(doc, '14', 15, 234); drawLabel(doc, L.f14, 21, 231, 5.5, 1.8);
    drawLabel(doc, L.paid, 21, 239.2, 5.5, 1.8);
    drawLabel(doc, L.forward, 21, 241, 5.5, 1.8);

    drawBox(doc, 102, 243, 94, 9);  drawNum(doc, '15', 103, 248); drawLabel(doc, L.f15, 110, 246, 5.5, 1.8);

    /* Carrier block 16 (heavy frame) + 17 + 18 */
    drawBox(doc, 105, 49, 91, 78, FAT);
    drawBox(doc, 105, 49, 91, 24);
    drawNum(doc, '16', 106, 54);
    drawLabel(doc, L.f16, 112, 51, 5.5, 1.8);
    doc.setFontSize(5.5);
    doc.text(112, 71.5, pdfSafe(L.regNo[0]));

    drawBox(doc, 105, 73, 91, 24);  drawNum(doc, '17', 106, 78); drawLabel(doc, L.f17, 112, 75, 5.5, 1.8);
    drawBox(doc, 105, 97, 91, 30);  drawNum(doc, '18', 106, 102); drawLabel(doc, L.f18, 112, 99, 5.5, 1.8);

    drawBox(doc, 102, 187, 94, 22); drawNum(doc, '19', 103, 192); drawLabel(doc, L.f19, 110, 189, 5.5, 1.8);

    /* Field 20 grid (heavy outer frame) */
    drawBox(doc, 102, 209, 94, 34, FAT);
    drawBox(doc, 102, 209, 94, 7);
    drawBox(doc, 102, 216, 94, 8);
    drawBox(doc, 102, 224, 94, 10.5);
    drawBox(doc, 102, 234.5, 94, 3.5);
    drawBox(doc, 127, 209, 14, 34);
    drawBox(doc, 127, 216, 69, 4);
    drawBox(doc, 127, 224, 69, 3.5);
    drawBox(doc, 127, 227.5, 69, 3.5);
    drawBox(doc, 141, 209, 9, 34);
    drawBox(doc, 150, 209, 24, 34, FAT);
    drawBox(doc, 174, 209, 14, 34);
    drawBox(doc, 150, 216, 12, 27);
    drawNum(doc, '20', 103, 214);
    drawLabel(doc, L.f20, 110, 211, 5.5, 1.8);
    drawLabel(doc, L.sender, 130, 211, 5.5, 1.8);
    drawLabel(doc, L.currency, 158, 211, 5.5, 1.8);
    drawLabel(doc, L.consignee, 176, 211, 5.5, 1.8);

    /* Charge sub-labels: EN line above, DE / HU line on the value baseline */
    for (i = 0; i < CHARGES.length; i++) {
      var vy = CHARGE_Y[i];
      doc.setFontSize(5);
      doc.setFontType('normal');
      doc.text(103.5, vy - 1.5, pdfSafe(CHARGES[i].label[0]));
      doc.setFontSize(4.5);
      doc.text(103.5, vy, pdfSafe(CHARGES[i].label[1] + ' / ' + CHARGES[i].label[2]));
    }

    drawBox(doc, 14, 243, 88, 9);   drawNum(doc, '21', 15, 248); drawLabel(doc, L.f21, 21, 245, 5.5, 1.8);
    drawLabel(doc, L.on, 67, 245, 5.5, 1.8);

    drawBox(doc, 14, 252, 60, 35);  drawNum(doc, '22', 15, 257); drawLabel(doc, L.f22, 16, 281.6, 5.5, 1.8);
    drawBox(doc, 74, 252, 60, 35, FAT); drawNum(doc, '23', 75, 257); drawLabel(doc, L.f23, 76, 281.6, 5.5, 1.8);
    drawBox(doc, 134, 252, 62, 35); drawNum(doc, '24', 136, 257);
    drawLabel(doc, L.goodsReceived, 142, 255, 5.5, 1.8);
    drawLabel(doc, L.place, 136, 261, 5.5, 1.8);
    drawLabel(doc, L.on, 164, 261, 5.5, 1.8);
    drawLabel(doc, L.f24, 136, 281.6, 5.5, 1.8);

    /* Vertical margin notes */
    doc.setFontSize(4.5);
    doc.setFontType('normal');
    doc.text(8.5, 231, pdfSafe("To be completed on the sender's responsibility"), null, 90);
    doc.text(10.3, 231, pdfSafe('Auszufüllen unter der Verantwortung des Absenders'), null, 90);
    doc.text(12.1, 231, pdfSafe('A feladó felelősségére kitöltendő'), null, 90);
    doc.text(8.5, 177, 'including and', null, 90);
    doc.text(10.3, 177, 'einschließlich', null, 90);
    doc.text(12.1, 177, pdfSafe('beleértve és'), null, 90);
    doc.text(8.5, 132, 'The spaces framed with heavy lines must be filled by the carrier.', null, 90);
    doc.text(10.3, 132, pdfSafe('Die mit fett gedruckten Linien eingerahmten Rubriken müssen vom Frachtführer ausgefüllt werden.'), null, 90);
    doc.text(12.1, 132, pdfSafe('A vastag vonallal keretezett mezők kitöltése a fuvarozó kötelezettsége.'), null, 90);
    doc.text(202, 90, '* In case of dangerous goods mention, besides the possible certification, on the last line of the column the particulars of the class, the number and the letter, if any.', null, -90);
    doc.text(200.2, 90, pdfSafe('* Bei gefährlichen Gütern ist, außer der eventuellen Bescheinigung, auf der letzten Linie der Rubrik anzugeben: die Klasse, die Ziffer, sowie gegebenenfalls der Buchstabe.'), null, -90);
    doc.text(198.4, 90, pdfSafe('* Veszélyes áruk esetén a lehetséges tanúsítványon kívül a legutolsó sorban meg kell adni: az osztályt, a számot és esetleg a betűt.'), null, -90);
    doc.setFontSize(13);
    doc.setFontType('bold');
    doc.text(11.5, 191.5, '1 - 15', null, 90);
    doc.text(11.5, 163, '19 + 20 + 22', null, 90);

    /* ── Values (wrapped / shrunk to fit their boxes) ─────── */
    drawValue(doc, v.senderaddress, 21, 35, 82, 12);
    drawValue(doc, v.cmrnumber, 166, 33, 28, 4);
    drawValue(doc, v.consigneename, 21, 59, 82, 12);
    drawValue(doc, v.carrieraddress, 112, 59, 82, 12);

    doc.setFontSize(5.5);
    var regW = textWidth(doc, pdfSafe(L.regNo[0]));
    drawValue(doc, v.vehiclereg, 112 + regW + 2, 71.5, 196 - (112 + regW + 2) - 2, 4);

    drawValue(doc, v.deliveryplace, 21, 83, 82, 12);
    drawValue(doc, v.nextcarriers, 112, 83, 82, 12);
    drawValue(doc, v.takingoverplace, 21, 107, 47, 3);
    drawValue(doc, v.carrierobservations, 112, 107, 82, 18);
    drawValue(doc, v.datepicker, 70, 107, 33, 3);
    drawValue(doc, v.documents, 21, 122, 82, 3);

    var goodsX = [21, 50, 79, 105, 134, 157, 180];
    var goodsW = [23, 23, 20, 20, 14, 14, 14];
    var goodsIds = ['6marks', '7number', '8method', '9nature', '10number', '11kg', '12volume'];
    for (var row = 1; row <= 4; row++) {
      var gy = 132 + row * 7;
      for (var c = 0; c < 7; c++) {
        drawValue(doc, v[goodsIds[c] + row], goodsX[c], gy, goodsW[c], 6);
      }
    }

    drawValue(doc, v['6class'], 25, 184.5, 19, 2);
    drawValue(doc, v['7number'], 54, 184.5, 19, 2);
    drawValue(doc, v['8letter'], 85, 184.5, 14, 2);
    drawValue(doc, v['9adr'], 109, 184.5, 16, 2);

    drawValue(doc, v.sendersinstructions, 21, 197, 79, 30);
    drawValue(doc, v.specialagreements, 110, 197, 84, 10);
    drawValue(doc, v.carriageinstructions, 57, 234, 43, 4);
    drawValue(doc, v.carriagepaid, 67, 238, 33, 2);
    drawValue(doc, v.carriageforward, 67, 242, 33, 2);

    drawValue(doc, v.paidby_sender, 128.5, 217, 11.5, 4);
    drawValue(doc, v.paidby_consignee, 175.5, 217, 19.5, 4);
    drawValue(doc, v.currency, 151.5, 217, 21.5, 4);
    for (i = 0; i < CHARGES.length; i++) {
      vy = CHARGE_Y[i];
      doc.setFontSize(4.5);
      var line2 = pdfSafe(CHARGES[i].label[1] + ' / ' + CHARGES[i].label[2]);
      var labelEnd = 103.5 + textWidth(doc, line2);
      var vx = Math.max(112, labelEnd + 1);
      drawValue(doc, v[CHARGES[i].id], vx, vy, 126 - vx, 3, 'right');
    }

    drawValue(doc, v.establishedin, 38, 248, 27, 3);
    doc.setFontSize(5.5);
    var onW = Math.max(textWidth(doc, 'on'), textWidth(doc, 'am'), textWidth(doc, pdfSafe(L.on[2])));
    var dx = 67 + onW + 2;
    drawValue(doc, v.datepicker2, dx, 248, 102 - dx - 2, 3);
    drawValue(doc, v.cashondelivery, 129, 248, 65, 3);

    drawValue(doc, v.goodsreceivedplace, 136, 267, 26, 3);
    drawValue(doc, v.goodsreceiveddate, 164, 267, 30, 3);

    doc.setLineWidth(THIN);
  }

  /* ── Public entry point ─────────────────────────────────── */

  function generatePDF() {
    var errors = validateForm();
    clearInvalid();
    if (errors.length) {
      showInvalid(errors);
      return false;
    }
    var values = readValues();
    var doc = new jsPDF('p', 'mm', 'a4');
    doc.setFont('helvetica');
    for (var i = 0; i < COPIES.length; i++) {
      if (i > 0) doc.addPage();
      renderCopy(doc, COPIES[i], values);
    }
    doc.save('CMR_Consignment_Note.pdf');
    return true;
  }

  global.generatePDF = generatePDF;
  global.pdfSafe = pdfSafe;
})(typeof window !== 'undefined' ? window : this);

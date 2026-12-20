import type { jsPDF as JsPDFType } from 'jspdf';
import QRCode from 'qrcode';
import type { TeachingCardConfig } from '../types';

const CARD_W = 90; // mm estándar Perú (9 x 5 cm)
const CARD_H = 50; // mm

async function generateQrImage(card: TeachingCardConfig): Promise<string> {
  const target =
    card.qrTargetUrl.trim() ||
    (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}#tarjeta-docencia` : card.email);
  return QRCode.toDataURL(target, {
    margin: 1,
    width: 240,
    color: {
      dark: '#1B2D48',
      light: '#FFFFFF',
    },
  });
}

function drawCardFront(doc: JsPDFType, x: number, y: number, card: TeachingCardConfig) {
  const isDark = card.theme === 'indigo-gold';

  if (isDark) {
    doc.setFillColor(27, 45, 72);
  } else {
    doc.setFillColor(250, 248, 244);
  }
  doc.rect(x, y, CARD_W, CARD_H, 'F');

  doc.setFillColor(198, 155, 75);
  doc.rect(x, y, 2.8, CARD_H, 'F');

  doc.setDrawColor(198, 155, 75);
  doc.setLineWidth(0.25);
  doc.line(x + CARD_W - 22, y + 6, x + CARD_W - 6, y + 6);
  doc.line(x + CARD_W - 6, y + 6, x + CARD_W - 6, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(198, 155, 75);
  doc.text(card.brandTag.toUpperCase(), x + 7.5, y + 9.5);

  doc.setFont('times', 'bold');
  doc.setFontSize(13.5);
  if (isDark) {
    doc.setTextColor(255, 255, 255);
  } else {
    doc.setTextColor(27, 45, 72);
  }
  doc.text(card.fullName, x + 7.5, y + 17.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  if (isDark) {
    doc.setTextColor(220, 228, 240);
  } else {
    doc.setTextColor(70, 82, 98);
  }
  doc.text(card.roleTitle, x + 7.5, y + 22.3);

  doc.setFontSize(6.2);
  if (isDark) {
    doc.setTextColor(186, 198, 214);
  } else {
    doc.setTextColor(102, 112, 126);
  }
  const credLines = doc.splitTextToSize(card.credentials, CARD_W - 15).slice(0, 2);
  doc.text(credLines, x + 7.5, y + 27.5);

  doc.setDrawColor(198, 155, 75);
  doc.setLineWidth(0.2);
  doc.line(x + 7.5, y + 34.5, x + CARD_W - 7.5, y + 34.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  if (isDark) {
    doc.setTextColor(242, 245, 249);
  } else {
    doc.setTextColor(35, 45, 58);
  }
  doc.text(`WhatsApp / Tel: ${card.phoneDisplay}`, x + 7.5, y + 39.2);
  doc.text(`Correo: ${card.email}`, x + 7.5, y + 43.2);
  doc.setFontSize(6.2);
  if (isDark) {
    doc.setTextColor(194, 206, 222);
  } else {
    doc.setTextColor(96, 106, 118);
  }
  doc.text(card.location, x + 7.5, y + 47);
}

function drawCardBack(doc: JsPDFType, x: number, y: number, card: TeachingCardConfig, qrDataUrl: string) {
  const isDark = card.theme === 'indigo-gold';

  if (isDark) {
    doc.setFillColor(250, 248, 244);
  } else {
    doc.setFillColor(27, 45, 72);
  }
  doc.rect(x, y, CARD_W, CARD_H, 'F');

  doc.setFillColor(198, 155, 75);
  doc.rect(x, y, CARD_W, 1.8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(198, 155, 75);
  doc.text('CLASES, ASESORÍAS Y CAPACITACIÓN', x + 6.5, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  if (isDark) {
    doc.setTextColor(27, 45, 72);
  } else {
    doc.setTextColor(245, 247, 250);
  }

  let sy = y + 14.5;
  card.subjects.slice(0, 5).forEach((subj) => {
    const lines = doc.splitTextToSize(`• ${subj}`, CARD_W - 35);
    doc.text(lines, x + 6.5, sy);
    sy += lines.length * 3.8 + 1.2;
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  if (isDark) {
    doc.setTextColor(90, 102, 118);
  } else {
    doc.setTextColor(198, 208, 224);
  }
  const modLines = doc.splitTextToSize(`${card.modalities} · ${card.schedule}`, CARD_W - 35).slice(0, 2);
  doc.text(modLines, x + 6.5, y + 42.5);

  const qrSize = 21;
  const qrX = x + CARD_W - qrSize - 5.5;
  const qrY = y + 12.5;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(qrX - 1.2, qrY - 1.2, qrSize + 2.4, qrSize + 2.4, 1.2, 1.2, 'F');
  doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.5);
  if (isDark) {
    doc.setTextColor(27, 45, 72);
  } else {
    doc.setTextColor(232, 238, 246);
  }
  doc.text('ESCANEA PARA', qrX + qrSize / 2, qrY + qrSize + 4.3, { align: 'center' });
  doc.text('CONTACTO DIGITAL', qrX + qrSize / 2, qrY + qrSize + 7.2, { align: 'center' });
}

function drawCropMarks(doc: JsPDFType, x: number, y: number, w: number, h: number) {
  doc.setDrawColor(130, 130, 130);
  doc.setLineWidth(0.15);
  const len = 3;
  const off = 1;
  doc.line(x - off - len, y, x - off, y);
  doc.line(x, y - off - len, x, y - off);
  doc.line(x + w + off, y, x + w + off + len, y);
  doc.line(x + w, y - off - len, x + w, y - off);
  doc.line(x - off - len, y + h, x - off, y + h);
  doc.line(x, y + h + off, x, y + h + off + len);
  doc.line(x + w + off, y + h, x + w + off + len, y + h);
  doc.line(x + w, y + h + off, x + w, y + h + off + len);
}

export async function downloadSingleTeachingCardPdf(card: TeachingCardConfig) {
  const { jsPDF } = await import('jspdf');
  const qrDataUrl = await generateQrImage(card);
  const pad = 8;
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [CARD_W + pad * 2, CARD_H + pad * 2],
  });

  drawCardFront(doc, pad, pad, card);
  drawCropMarks(doc, pad, pad, CARD_W, CARD_H);

  doc.addPage([CARD_W + pad * 2, CARD_H + pad * 2], 'landscape');
  drawCardBack(doc, pad, pad, card, qrDataUrl);
  drawCropMarks(doc, pad, pad, CARD_W, CARD_H);

  doc.save('Tarjeta_Docencia_Cesar_Florez_9x5cm.pdf');
}

export async function downloadA4SheetTeachingCardsPdf(card: TeachingCardConfig) {
  const { jsPDF } = await import('jspdf');
  const qrDataUrl = await generateQrImage(card);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const startX = (210 - CARD_W * 2 - 4) / 2;
  const startY = (297 - CARD_H * 5 - 12) / 2;
  const gapX = 4;
  const gapY = 3;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text('ANVERSO — Tarjeta Personal de Docencia (90 × 50 mm · 10 unidades por hoja A4)', 105, 10, {
    align: 'center',
  });

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 2; col++) {
      const x = startX + col * (CARD_W + gapX);
      const y = startY + row * (CARD_H + gapY);
      drawCardFront(doc, x, y, card);
      drawCropMarks(doc, x, y, CARD_W, CARD_H);
    }
  }

  doc.addPage('a4', 'portrait');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text('REVERSO — Impresión doble cara (volteo por borde largo · 90 × 50 mm)', 105, 10, {
    align: 'center',
  });

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 2; col++) {
      const x = startX + col * (CARD_W + gapX);
      const y = startY + row * (CARD_H + gapY);
      drawCardBack(doc, x, y, card, qrDataUrl);
      drawCropMarks(doc, x, y, CARD_W, CARD_H);
    }
  }

  doc.save('Pliego_A4_10_Tarjetas_Docencia_Cesar_Florez.pdf');
}

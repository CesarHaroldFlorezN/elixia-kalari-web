import QRCode from 'qrcode';
import type { BusinessConfig, PresaleOrder } from '../types';
import { DIVISION_META } from '../config/siteConfig';
import { buildWhatsappUrl, calculateOrderTotals, formatDatePE, formatPEN } from './format';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return [r, g, b];
}

export async function downloadOrderPdf(order: PresaleOrder, config: BusinessConfig) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  const meta = DIVISION_META[order.division];
  const primary = hexToRgb(meta.primaryHex);
  const gold: [number, number, number] = [198, 155, 75];
  const ink: [number, number, number] = [31, 36, 33];
  const muted: [number, number, number] = [100, 108, 104];
  const lightBg: [number, number, number] = [250, 248, 244];
  const borderGray: [number, number, number] = [225, 220, 210];

  const { total, deposit, balance, percentPaid } = calculateOrderTotals(order);

  // ================= ENCABEZADO SUPERIOR =================
  doc.setFillColor(...primary);
  doc.rect(0, 0, pageWidth, 36, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 36, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(meta.name.toUpperCase(), margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(235, 228, 215);
  doc.text(`Parte del ecosistema ${config.parentBrand} · ${meta.tagline}`, margin, 21);
  doc.text(
    `${config.address}, ${config.city}${config.whatsappNumber ? ` · WhatsApp: ${config.whatsappDisplay}` : ''}`,
    margin,
    26.5,
  );
  if (config.ruc) {
    doc.text(`RUC: ${config.ruc}`, margin, 31.5);
  } else {
    doc.text('Documento comercial de respaldo para reserva y control de pedido', margin, 31.5);
  }

  // Caja derecha de N° de Orden
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(pageWidth - margin - 58, 7, 58, 23, 2, 2, 'F');
  doc.setTextColor(...primary);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('ORDEN DE PEDIDO / RESERVA', pageWidth - margin - 29, 13, { align: 'center' });
  doc.setFontSize(12.5);
  doc.text(order.orderNumber || 'KD-2026-0001', pageWidth - margin - 29, 20.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...muted);
  doc.text(`Emitida: ${formatDatePE(order.issueDate)}`, pageWidth - margin - 29, 26.5, { align: 'center' });

  let y = 45;

  // ================= DATOS DEL CLIENTE Y ENTREGA =================
  doc.setFillColor(...lightBg);
  doc.setDrawColor(...borderGray);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...primary);
  doc.text('DATOS DEL CLIENTE', margin + 4, y + 6);
  doc.text('ENTREGA Y ESTADO', margin + contentWidth / 2 + 2, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...ink);
  doc.text(`Cliente: ${order.customerName || 'Por completar'}`, margin + 4, y + 12);
  doc.text(
    `DNI / RUC: ${order.customerDoc || 'No registrado'}   ·   Tel: ${order.customerPhone || 'No registrado'}`,
    margin + 4,
    y + 18,
  );
  doc.text(`Estado: ${order.status} (${percentPaid}% pagado)`, margin + 4, y + 23.5);

  doc.text(
    `Fecha entrega: ${formatDatePE(order.deliveryDate)}${order.deliveryTime ? ` · ${order.deliveryTime}` : ''}`,
    margin + contentWidth / 2 + 2,
    y + 12,
  );
  const modeLines = doc.splitTextToSize(`Modalidad: ${order.deliveryMode}`, contentWidth / 2 - 6);
  doc.text(modeLines, margin + contentWidth / 2 + 2, y + 18);

  y += 33;

  // ================= TABLA DE PRODUCTOS / QUÉ INCLUYE =================
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...primary);
  doc.text('DETALLE EXACTO DEL PEDIDO (LO QUE SÍ INCLUYE)', margin, y);
  y += 3.5;

  const colCant = 14;
  const colPUnit = 26;
  const colSub = 28;
  const colDesc = contentWidth - colCant - colPUnit - colSub;

  doc.setFillColor(...primary);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('CANT.', margin + colCant / 2, y + 5.3, { align: 'center' });
  doc.text('DESCRIPCIÓN Y ESPECIFICACIONES INCLUIDAS', margin + colCant + 3, y + 5.3);
  doc.text('P. UNIT.', margin + colCant + colDesc + colPUnit - 2, y + 5.3, { align: 'right' });
  doc.text('SUBTOTAL', margin + contentWidth - 2, y + 5.3, { align: 'right' });
  y += 8;

  order.items.forEach((item, index) => {
    const titleLines = doc.splitTextToSize(item.name || 'Producto / Servicio', colDesc - 5);
    const specLines = item.specifications
      ? doc.splitTextToSize(`Incluye: ${item.specifications}`, colDesc - 5)
      : [];
    const rowHeight = Math.max(12, titleLines.length * 4.5 + specLines.length * 4 + 5);

    if (y + rowHeight > pageHeight - 85) {
      doc.addPage();
      y = 20;
    }

    if (index % 2 === 1) {
      doc.setFillColor(250, 249, 246);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }
    doc.setDrawColor(...borderGray);
    doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight);

    doc.setTextColor(...ink);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(String(item.quantity), margin + colCant / 2, y + 6, { align: 'center' });
    doc.text(titleLines, margin + colCant + 3, y + 5.5);

    if (specLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text(specLines, margin + colCant + 3, y + 5.5 + titleLines.length * 4.4);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...ink);
    doc.text(formatPEN(item.unitPrice), margin + colCant + colDesc + colPUnit - 2, y + 6, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(formatPEN(item.quantity * item.unitPrice), margin + contentWidth - 2, y + 6, { align: 'right' });

    y += rowHeight;
  });

  y += 7;

  // ================= BLOQUE ANTI-CONFUSIONES: NO INCLUYE =================
  if (order.excludesList.length > 0) {
    const bulletLines: string[] = [];
    order.excludesList.forEach((ex) => {
      const wrapped = doc.splitTextToSize(`• ${ex}`, contentWidth - 10);
      bulletLines.push(...wrapped);
    });

    const boxHeight = Math.max(18, bulletLines.length * 4.2 + 11);
    if (y + boxHeight > pageHeight - 75) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(254, 246, 244);
    doc.setDrawColor(198, 120, 108);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(142, 62, 53);
    doc.text('ACLARACIONES IMPORTANTES — NO INCLUYE / CONDICIONES DE RESERVA', margin + 4, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(75, 42, 38);
    doc.text(bulletLines, margin + 4, y + 11);

    y += boxHeight + 7;
  }

  // ================= RESUMEN FINANCIERO + QR =================
  if (y > pageHeight - 72) {
    doc.addPage();
    y = 20;
  }

  const leftColWidth = contentWidth - 78;

  doc.setFillColor(...lightBg);
  doc.setDrawColor(...borderGray);
  doc.setLineWidth(0.25);
  doc.roundedRect(margin, y, leftColWidth, 38, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...primary);
  doc.text('DETALLE DEL ADELANTO Y COMPROBANTE', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...ink);
  doc.text(
    `Medio de pago: ${order.paymentMethod}${order.operationRef ? ` · N.° Op.: ${order.operationRef}` : ''}`,
    margin + 4,
    y + 11.5,
  );
  doc.text(`Fecha de adelanto: ${formatDatePE(order.depositDate)}`, margin + 4, y + 16.5);
  doc.text(
    `Comprobante SUNAT: ${order.sunatDocType}${order.sunatDocNumber ? ` (${order.sunatDocNumber})` : ''}`,
    margin + 4,
    y + 21.5,
  );

  if (order.customNotes) {
    const notesWrapped = doc.splitTextToSize(`Notas: ${order.customNotes}`, leftColWidth - 8).slice(0, 3);
    doc.setTextColor(...muted);
    doc.text(notesWrapped, margin + 4, y + 27);
  }

  const boxX = margin + leftColWidth + 5;
  const boxW = 73;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...primary);
  doc.setLineWidth(0.45);
  doc.roundedRect(boxX, y, boxW, 38, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...muted);
  doc.text('TOTAL ACORDADO', boxX + 4, y + 8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...ink);
  doc.text(formatPEN(total), boxX + boxW - 4, y + 8, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(28, 92, 62);
  doc.text(`ADELANTO RECIBIDO (${percentPaid}%)`, boxX + 4, y + 16);
  doc.setFont('helvetica', 'bold');
  doc.text(`- ${formatPEN(deposit)}`, boxX + boxW - 4, y + 16, { align: 'right' });

  doc.setDrawColor(...borderGray);
  doc.line(boxX + 4, y + 21, boxX + boxW - 4, y + 21);

  doc.setFillColor(...primary);
  doc.roundedRect(boxX + 3, y + 24, boxW - 6, 11, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('SALDO PENDIENTE', boxX + 6, y + 30.8);
  doc.setFontSize(10.5);
  doc.text(formatPEN(balance), boxX + boxW - 6, y + 31, { align: 'right' });

  y += 45;

  // ================= CONFORMIDAD + QR =================
  try {
    const qrUrl = config.whatsappNumber
      ? buildWhatsappUrl(
          config.whatsappNumber,
          `Hola, confirmo CONFORMIDAD de la Orden de Pedido ${order.orderNumber} (${meta.name}).`,
        )
      : config.websiteUrl || `ORDEN:${order.orderNumber}|TOTAL:${total.toFixed(2)}|ADELANTO:${deposit.toFixed(2)}|SALDO:${balance.toFixed(2)}`;

    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      margin: 1,
      width: 140,
      color: { dark: meta.primaryHex, light: '#FFFFFF' },
    });

    doc.addImage(qrDataUrl, 'PNG', margin, y, 22, 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...primary);
    doc.text('CONFIRMACIÓN DEL CLIENTE', margin + 26, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...muted);
    const confText = doc.splitTextToSize(
      'Al firmar esta constancia o responder "Conforme" vía WhatsApp, el cliente declara estar de acuerdo con las cantidades, especificaciones incluidas, exclusiones, monto total, adelanto entregado y saldo pendiente.',
      contentWidth - 88,
    );
    doc.text(confText, margin + 26, y + 9.5);

    doc.setDrawColor(...muted);
    doc.line(pageWidth - margin - 52, y + 17, pageWidth - margin, y + 17);
    doc.setFontSize(7.5);
    doc.text('Firma / Conformidad Cliente', pageWidth - margin - 26, y + 21.5, { align: 'center' });
  } catch {
    // Continuar sin QR si fallara
  }

  // ================= PIE LEGAL OBLIGATORIO =================
  const footerY = pageHeight - 14;
  doc.setDrawColor(...borderGray);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(120, 48, 42);
  doc.text(
    'DOCUMENTO DE CONTROL INTERNO — NO VÁLIDO COMO COMPROBANTE DE PAGO SUNAT.',
    pageWidth / 2,
    footerY,
    { align: 'center' },
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...muted);
  doc.text(
    'La Boleta o Factura Electrónica oficial se emite a través del Portal SUNAT SOL según el monto abonado y/o entregado.',
    pageWidth / 2,
    footerY + 4,
    { align: 'center' },
  );

  const safeOrderNo = (order.orderNumber || 'orden').replace(/[^a-zA-Z0-9-_]/g, '_');
  doc.save(`Orden_Pedido_${safeOrderNo}.pdf`);
}

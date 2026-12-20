import type { BusinessConfig, PresaleOrder, TeachingCardConfig } from '../types';
import { DIVISION_META } from '../config/siteConfig';

export function formatPEN(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `S/ ${safe.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDatePE(isoDate: string): string {
  if (!isoDate) return 'Por coordinar';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function calculateOrderTotals(order: PresaleOrder) {
  const total = order.items.reduce(
    (acc, item) => acc + Math.max(0, Number(item.quantity) || 0) * Math.max(0, Number(item.unitPrice) || 0),
    0,
  );
  const deposit = Math.max(0, Number(order.depositAmount) || 0);
  const balance = Math.max(0, total - deposit);
  const percentPaid = total > 0 ? Math.min(100, Math.round((deposit / total) * 100)) : 0;
  return { total, deposit, balance, percentPaid };
}

export function buildWhatsappUrl(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  if (!clean) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${clean}?text=${encoded}`;
}

export function buildOrderWhatsappMessage(order: PresaleOrder, config: BusinessConfig): string {
  const meta = DIVISION_META[order.division];
  const { total, deposit, balance } = calculateOrderTotals(order);

  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* × ${item.quantity} (${formatPEN(item.unitPrice)} c/u = ${formatPEN(
          item.quantity * item.unitPrice,
        )})${item.specifications ? `\n   • Incluye: ${item.specifications}` : ''}`,
    )
    .join('\n');

  const excludesText =
    order.excludesList.length > 0
      ? `\n*NO incluye / Condiciones:*\n${order.excludesList.map((e) => `• ${e}`).join('\n')}`
      : '';

  return [
    `Hola${order.customerName && !order.customerName.includes('editar') ? ` ${order.customerName}` : ''}, te envío la constancia de tu pedido en *${meta.name}* (${config.parentBrand}).`,
    '',
    `📄 *Orden de Pedido N.°:* ${order.orderNumber}`,
    `📅 *Fecha de emisión:* ${formatDatePE(order.issueDate)}`,
    `📦 *Entrega:* ${formatDatePE(order.deliveryDate)}${order.deliveryTime ? ` (${order.deliveryTime})` : ''} · ${order.deliveryMode}`,
    '',
    `*Detalle del pedido:*`,
    itemsText,
    excludesText,
    '',
    `💰 *Total acordado:* ${formatPEN(total)}`,
    `✅ *Adelanto registrado:* ${formatPEN(deposit)} (${order.paymentMethod}${order.operationRef ? ` · Op. ${order.operationRef}` : ''})`,
    `⏳ *Saldo pendiente:* ${formatPEN(balance)}`,
    order.customNotes ? `\n📝 *Nota:* ${order.customNotes}` : '',
    '',
    `Por favor revisa el PDF adjunto y respóndeme *"Conforme"* para dejar confirmado tu pedido. ¡Muchas gracias!`,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

export function generateTeachingVCard(card: TeachingCardConfig): string {
  const cleanPhone = card.whatsappNumber.replace(/\D/g, '');
  const telLine = cleanPhone ? `TEL;TYPE=CELL:+${cleanPhone}` : '';
  const noteText = `${card.roleTitle} (${card.brandTag}). Áreas: ${card.subjects.join('; ')}. ${card.modalities}.`;

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:Flórez Nieto;César Harold;;;`,
    `FN:${card.fullName}`,
    `ORG:${card.brandTag}`,
    `TITLE:${card.roleTitle}`,
    telLine,
    card.email ? `EMAIL;TYPE=INTERNET:${card.email}` : '',
    card.location ? `ADR;TYPE=WORK:;;${card.location};San Ramón;Junín;;Perú` : '',
    `NOTE:${noteText}`,
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\r\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportOrdersToCSV(orders: PresaleOrder[]) {
  const headers = [
    'Orden',
    'División',
    'Fecha Emisión',
    'Fecha Entrega',
    'Cliente',
    'DNI/RUC',
    'Teléfono',
    'Detalle',
    'Total (S/)',
    'Adelanto (S/)',
    'Saldo (S/)',
    'Medio Pago',
    'N° Operación',
    'Estado',
    'Comprobante SUNAT',
    'N° Comprobante SUNAT',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = orders.map((o) => {
    const { total, deposit, balance } = calculateOrderTotals(o);
    const detail = o.items.map((i) => `${i.quantity}x ${i.name}`).join(' | ');
    return [
      o.orderNumber,
      DIVISION_META[o.division].name,
      o.issueDate,
      o.deliveryDate,
      o.customerName,
      o.customerDoc,
      o.customerPhone,
      detail,
      total.toFixed(2),
      deposit.toFixed(2),
      balance.toFixed(2),
      o.paymentMethod,
      o.operationRef,
      o.status,
      o.sunatDocType,
      o.sunatDocNumber,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  downloadTextFile(`ordenes-elixia-kalari-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8;');
}

import type { PublicTeachingCard } from '../types';

export function formatPEN(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `S/ ${safe.toLocaleString('es-PE', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildWhatsappUrl(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return clean ? `https://wa.me/${clean}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function generateTeachingVCard(card: PublicTeachingCard): string {
  const cleanPhone = card.whatsappNumber.replace(/\D/g, '');
  const telLine = cleanPhone ? `TEL;TYPE=CELL:+${cleanPhone}` : '';
  const noteText = `${card.roleTitle} (${card.brandTag}). Áreas: ${card.subjects.join('; ')}. ${card.modalities}.`;

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Flórez Nieto;César Harold;;;',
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

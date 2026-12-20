import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  BookOpen,
  Check,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  UserPlus,
} from 'lucide-react';
import type { PublicTeachingCard } from '../types';
import { buildWhatsappUrl, downloadTextFile, generateTeachingVCard } from '../utils/format';

interface TeachingCardViewProps {
  card: PublicTeachingCard;
}

export function TeachingCardView({ card }: TeachingCardViewProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#docencia`;
    QRCode.toDataURL(shareUrl, {
      margin: 1,
      width: 200,
      color: { dark: '#1D3557', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, []);

  const handleSaveVCard = () => {
    downloadTextFile(
      'Cesar_Florez_Docente_Kalari_Aprende.vcf',
      generateTeachingVCard(card),
      'text/vcard;charset=utf-8;',
    );
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#docencia`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#F5F5F7] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-md overflow-hidden rounded-[36px] bg-white shadow-xl ring-1 ring-black/6">
        {/* Cabecera exclusiva de docencia */}
        <div className="bg-gradient-to-br from-[#162742] to-[#233E66] px-7 pt-9 pb-8 text-center text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#F3DDA8] uppercase">
            <GraduationCap className="h-3.5 w-3.5" />
            {card.brandTag}
          </span>
          <h1 className="font-editorial mt-4 text-3xl font-bold tracking-tight">{card.fullName}</h1>
          <p className="mt-1.5 text-xs font-medium text-[#D6E1F0]">{card.roleTitle}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-[#AABBD4]">{card.credentials}</p>
        </div>

        {/* Contenido */}
        <div className="space-y-6 p-7">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleSaveVCard}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D1D1F] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-black"
            >
              <UserPlus className="h-4 w-4 text-[#F3DDA8]" />
              Guardar contacto
            </button>
            <button
              type="button"
              onClick={() => {
                const url = buildWhatsappUrl(
                  card.whatsappNumber,
                  `Hola profesor ${card.fullName}, quisiera consultar por clases o asesoría académica.`,
                );
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F8A4C] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#19743F]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </button>
          </div>

          {/* Áreas de enseñanza */}
          <div className="rounded-2xl bg-[#F5F5F7] p-5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#1D3557] uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[#B89047]" />
              Áreas de enseñanza
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#424245]">
              {card.subjects.map((subject) => (
                <li key={subject} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B89047]" />
                  <span>{subject}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Datos de contacto docente */}
          <div className="space-y-3 text-xs text-[#424245]">
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#86868B]" />
              <span>{card.phoneDisplay}</span>
            </div>
            <a href={`mailto:${card.email}`} className="flex items-center gap-3 hover:text-[#1D1D1F] hover:underline">
              <Mail className="h-4 w-4 shrink-0 text-[#86868B]" />
              <span className="truncate">{card.email}</span>
            </a>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-[#86868B]" />
              <span>{card.location}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 shrink-0 text-[#86868B]" />
              <span>
                {card.modalities} · {card.schedule}
              </span>
            </div>
          </div>

          {/* QR + compartir */}
          <div className="flex items-center justify-between gap-4 border-t border-black/[0.06] pt-5">
            <div className="flex items-center gap-3">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="QR tarjeta docente"
                  className="h-14 w-14 rounded-xl border border-black/8 p-1"
                />
              )}
              <div className="text-[11px] leading-snug text-[#6E6E73]">
                <p className="font-semibold text-[#1D1D1F]">Tarjeta digital</p>
                <p>Comparte o escanea este QR</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#E8E8ED]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

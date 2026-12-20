import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  Edit3,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Plus,
  Printer,
  Share2,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type { TeachingCardConfig } from '../types';
import { buildWhatsappUrl, downloadTextFile, generateTeachingVCard } from '../utils/format';
import {
  downloadA4SheetTeachingCardsPdf,
  downloadSingleTeachingCardPdf,
} from '../utils/teachingCardPdf';

interface TeachingCardViewProps {
  card: TeachingCardConfig;
  onChangeCard: (updated: TeachingCardConfig) => void;
}

export function TeachingCardView({ card, onChangeCard }: TeachingCardViewProps) {
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [exporting, setExporting] = useState<'single' | 'sheet' | null>(null);

  const isDark = card.theme === 'indigo-gold';

  useEffect(() => {
    const target =
      card.qrTargetUrl.trim() ||
      (typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#tarjeta-docencia`
        : card.email);
    QRCode.toDataURL(target, {
      margin: 1,
      width: 220,
      color: { dark: '#1B2D48', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [card.qrTargetUrl, card.email]);

  const update = <K extends keyof TeachingCardConfig>(key: K, value: TeachingCardConfig[K]) => {
    onChangeCard({ ...card, [key]: value });
  };

  const handleAddSubject = () => {
    const trimmed = newSubject.trim();
    if (!trimmed) return;
    update('subjects', [...card.subjects, trimmed]);
    setNewSubject('');
  };

  const handleRemoveSubject = (index: number) => {
    update(
      'subjects',
      card.subjects.filter((_, i) => i !== index),
    );
  };

  const handleDownloadVCard = () => {
    const vcf = generateTeachingVCard(card);
    downloadTextFile('Cesar_Florez_Docente_Kalari_Aprende.vcf', vcf, 'text/vcard;charset=utf-8;');
  };

  const handleCopyShareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#tarjeta-docencia`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadSinglePdf = async () => {
    setExporting('single');
    try {
      await downloadSingleTeachingCardPdf(card);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadA4Pdf = async () => {
    setExporting('sheet');
    try {
      await downloadA4SheetTeachingCardsPdf(card);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#D8E0EB] bg-gradient-to-r from-[#1B2D48] to-[#28426A] p-7 text-white lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C69B4B]/20 px-3 py-1 text-[11px] font-semibold text-[#F3DDA8] uppercase">
            <GraduationCap className="h-3.5 w-3.5" />
            Exclusiva de Docencia · {card.brandTag}
          </span>
          <h1 className="font-serif-editorial text-3xl font-bold sm:text-4xl">
            Tarjeta Personal de Docencia
          </h1>
          <p className="max-w-2xl text-xs text-[#D5DFEE]">
            Diseñada <strong>únicamente para clases, asesorías y capacitación</strong> (sin mezclar decoraciones ni
            otras líneas). Incluye versión digital con QR y descarga PDF lista para imprenta (9 × 5 cm).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
              viewMode === 'preview'
                ? 'bg-[#C69B4B] text-[#172235]'
                : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Printer className="h-4 w-4" />
            Vista previa y Descargas
          </button>
          <button
            type="button"
            onClick={() => setViewMode('edit')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
              viewMode === 'edit'
                ? 'bg-[#C69B4B] text-[#172235]'
                : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Edit3 className="h-4 w-4" />
            Editar textos de tarjeta
          </button>
        </div>
      </div>

      {viewMode === 'preview' ? (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* ================= TARJETA FÍSICA 9x5 CM (ANVERSO Y REVERSO) ================= */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EAE0] pb-4">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#1B2D48]">
                    Arte listo para imprenta (90 × 50 mm)
                  </h2>
                  <p className="text-xs text-[#5C615D]">
                    Proporción estándar Perú (9 × 5 cm) con marcas de corte y QR vectorial.
                  </p>
                </div>

                {/* Selector de estilo */}
                <div className="inline-flex items-center gap-1 rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] p-1">
                  <button
                    type="button"
                    onClick={() => update('theme', 'indigo-gold')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                      isDark ? 'bg-[#1B2D48] text-white' : 'text-[#4A4E4B]'
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Índigo & Oro
                  </button>
                  <button
                    type="button"
                    onClick={() => update('theme', 'ivory-classic')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                      !isDark ? 'bg-[#1B2D48] text-white' : 'text-[#4A4E4B]'
                    }`}
                  >
                    Marfil Editorial
                  </button>
                </div>
              </div>

              {/* Previews 9:5 */}
              <div className="mt-6 space-y-6">
                {/* ANVERSO */}
                <div>
                  <span className="mb-2 block text-[11px] font-bold tracking-wider text-[#706B60] uppercase">
                    Anverso (Frente) — 9 × 5 cm
                  </span>
                  <div
                    className={`relative mx-auto aspect-[9/5] w-full max-w-[460px] overflow-hidden rounded-xl border shadow-md ${
                      isDark
                        ? 'border-[#1B2D48] bg-[#1B2D48] text-white'
                        : 'border-[#DDD5C7] bg-[#FAF8F4] text-[#1B2D48]'
                    }`}
                  >
                    {/* Franja lateral dorada */}
                    <div className="absolute inset-y-0 left-0 w-2.5 bg-[#C69B4B]" />
                    {/* Detalle esquina */}
                    <div className="absolute top-4 right-5 h-7 w-10 border-t border-r border-[#C69B4B]/70" />

                    <div className="flex h-full flex-col justify-between py-5 pr-6 pl-8">
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.2em] text-[#C69B4B] uppercase">
                          {card.brandTag}
                        </p>
                        <h3 className="font-serif-editorial mt-1.5 text-2xl leading-tight font-bold sm:text-[27px]">
                          {card.fullName}
                        </h3>
                        <p className={`mt-1 text-xs font-medium ${isDark ? 'text-[#DCE4F0]' : 'text-[#465262]'}`}>
                          {card.roleTitle}
                        </p>
                        <p
                          className={`mt-1.5 text-[10px] leading-snug ${
                            isDark ? 'text-[#B2C0D4]' : 'text-[#66707E]'
                          }`}
                        >
                          {card.credentials}
                        </p>
                      </div>

                      <div
                        className={`space-y-0.5 border-t pt-2.5 text-[11px] ${
                          isDark ? 'border-[#C69B4B]/40 text-[#EFF3F8]' : 'border-[#C69B4B]/50 text-[#232D3A]'
                        }`}
                      >
                        <p>
                          <strong>WhatsApp / Tel:</strong> {card.phoneDisplay}
                        </p>
                        <p>
                          <strong>Correo:</strong> {card.email}
                        </p>
                        <p className={`text-[10px] ${isDark ? 'text-[#B8C6DA]' : 'text-[#5E6876]'}`}>
                          {card.location}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* REVERSO */}
                <div>
                  <span className="mb-2 block text-[11px] font-bold tracking-wider text-[#706B60] uppercase">
                    Reverso (Dorso con materias y QR) — 9 × 5 cm
                  </span>
                  <div
                    className={`relative mx-auto aspect-[9/5] w-full max-w-[460px] overflow-hidden rounded-xl border shadow-md ${
                      isDark
                        ? 'border-[#DDD5C7] bg-[#FAF8F4] text-[#1B2D48]'
                        : 'border-[#1B2D48] bg-[#1B2D48] text-white'
                    }`}
                  >
                    <div className="h-1.5 w-full bg-[#C69B4B]" />
                    <div className="grid h-[calc(100%-6px)] grid-cols-12 items-center gap-3 px-6 py-4">
                      <div className="col-span-8 flex h-full flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-bold tracking-[0.16em] text-[#C69B4B] uppercase">
                            Clases, Asesorías y Capacitación
                          </p>
                          <ul className="mt-2.5 space-y-1.5 text-[11px] leading-snug">
                            {card.subjects.slice(0, 5).map((subj) => (
                              <li key={subj} className="flex items-start gap-1.5">
                                <span className="text-[#C69B4B]">•</span>
                                <span>{subj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <p
                          className={`text-[9.5px] font-semibold ${
                            isDark ? 'text-[#5A6676]' : 'text-[#C6D0E0]'
                          }`}
                        >
                          {card.modalities} · {card.schedule}
                        </p>
                      </div>

                      <div className="col-span-4 flex flex-col items-center justify-center">
                        <div className="rounded-lg bg-white p-1.5 shadow-xs">
                          {qrDataUrl && <img src={qrDataUrl} alt="QR contacto docente" className="h-24 w-24" />}
                        </div>
                        <p className="mt-1.5 text-center text-[8.5px] font-bold tracking-wider uppercase">
                          Escanea para
                          <br />
                          contacto digital
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botones de descarga imprenta */}
              <div className="mt-7 grid gap-3 border-t border-[#F0EAE0] pt-5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={handleDownloadSinglePdf}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B2D48] px-4 py-3 text-xs font-bold text-white transition-opacity hover:opacity-92 disabled:opacity-60"
                >
                  <Download className="h-4 w-4 text-[#F3DDA8]" />
                  {exporting === 'single' ? 'Generando...' : 'Descargar PDF 9×5 cm (Imprenta)'}
                </button>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={handleDownloadA4Pdf}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1B2D48] bg-white px-4 py-3 text-xs font-bold text-[#1B2D48] transition-colors hover:bg-[#F2F5FA] disabled:opacity-60"
                >
                  <Printer className="h-4 w-4" />
                  {exporting === 'sheet' ? 'Generando...' : 'Descargar Pliego A4 (10 tarjetas)'}
                </button>
              </div>
            </div>
          </div>

          {/* ================= TARJETA DIGITAL INTERACTIVA (MÓVIL) ================= */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm overflow-hidden rounded-[2rem] border border-[#D8E0EB] bg-white shadow-lg">
              <div className="bg-gradient-to-br from-[#1B2D48] to-[#2A456F] px-6 pt-7 pb-6 text-center text-white">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C69B4B]/60 bg-white/10 font-serif-editorial text-2xl font-bold text-[#F3DDA8]">
                  CF
                </div>
                <p className="mt-3 text-[10px] font-bold tracking-[0.22em] text-[#F3DDA8] uppercase">
                  {card.brandTag}
                </p>
                <h2 className="font-serif-editorial mt-1 text-2xl font-bold">{card.fullName}</h2>
                <p className="mt-1 text-xs text-[#DCE4F0]">{card.roleTitle}</p>
                <p className="mt-2 text-[11px] leading-snug text-[#B4C3D8]">{card.credentials}</p>
              </div>

              <div className="space-y-4 p-6">
                {/* Botones rápidos */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadVCard}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B2D48] px-3 py-2.5 text-xs font-bold text-white hover:opacity-92"
                  >
                    <UserPlus className="h-4 w-4 text-[#F3DDA8]" />
                    Guardar contacto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = buildWhatsappUrl(
                        card.whatsappNumber,
                        `Hola profesor ${card.fullName}, quisiera consultar por clases / asesoría académica.`,
                      );
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1F8A4C] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#19743F]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </button>
                </div>

                {/* Cursos que dicta */}
                <div className="rounded-2xl bg-[#F6F8FB] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#1B2D48] uppercase">
                    <BookOpen className="h-3.5 w-3.5 text-[#C69B4B]" />
                    Áreas de enseñanza
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#2D3748]">
                    {card.subjects.map((subj) => (
                      <li key={subj} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C69B4B]" />
                        <span>{subj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Datos de contacto docente */}
                <div className="space-y-2.5 text-xs text-[#3A4454]">
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#C69B4B]" />
                    <span>{card.phoneDisplay}</span>
                  </div>
                  <a
                    href={`mailto:${card.email}`}
                    className="flex items-center gap-2.5 hover:text-[#1B2D48] hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#C69B4B]" />
                    <span className="truncate">{card.email}</span>
                  </a>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-[#C69B4B]" />
                    <span>{card.location}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-[#C69B4B]" />
                    <span>{card.modalities}</span>
                  </div>
                </div>

                {/* Compartir enlace */}
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8E0EB] bg-[#FAF8F4] py-2.5 text-xs font-semibold text-[#1B2D48] hover:bg-[#F0F4FA]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" />
                      Enlace de tarjeta copiado
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" />
                      Copiar enlace de tarjeta digital
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= EDITOR DE TARJETA DOCENTE ================= */
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#1B2D48]">
            Personalizar datos de la Tarjeta de Docencia
          </h2>
          <p className="mt-1 text-xs text-[#5C615D]">
            Los cambios se reflejan al instante en la tarjeta digital, el código QR y los PDFs de imprenta.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#3A4454]">Nombre completo</label>
              <input
                type="text"
                value={card.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">Título / Rol docente</label>
              <input
                type="text"
                value={card.roleTitle}
                onChange={(e) => update('roleTitle', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">Etiqueta de marca docente</label>
              <input
                type="text"
                value={card.brandTag}
                onChange={(e) => update('brandTag', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#3A4454]">
                Respaldo académico / credenciales (1-2 líneas)
              </label>
              <input
                type="text"
                value={card.credentials}
                onChange={(e) => update('credentials', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">
                Teléfono visible en tarjeta
              </label>
              <input
                type="text"
                value={card.phoneDisplay}
                onChange={(e) => update('phoneDisplay', e.target.value)}
                placeholder="Ej. +51 987 654 321"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">
                WhatsApp (solo dígitos, con 51)
              </label>
              <input
                type="text"
                value={card.whatsappNumber}
                onChange={(e) => update('whatsappNumber', e.target.value)}
                placeholder="Ej. 51987654321"
                className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">Correo electrónico</label>
              <input
                type="email"
                value={card.email}
                onChange={(e) => update('email', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">Ubicación</label>
              <input
                type="text"
                value={card.location}
                onChange={(e) => update('location', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">Modalidad</label>
              <input
                type="text"
                value={card.modalities}
                onChange={(e) => update('modalities', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4454]">Horario</label>
              <input
                type="text"
                value={card.schedule}
                onChange={(e) => update('schedule', e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#3A4454]">
                URL personalizada para el QR (opcional — si queda vacío usa el enlace de esta tarjeta)
              </label>
              <input
                type="url"
                value={card.qrTargetUrl}
                onChange={(e) => update('qrTargetUrl', e.target.value)}
                placeholder="https://tu-web.vercel.app/#tarjeta-docencia"
                className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Cursos / áreas */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#3A4454]">
                Cursos / áreas de enseñanza (máximo 5 para lectura limpia en 9×5 cm)
              </label>
              <div className="mt-2 space-y-2">
                {card.subjects.map((subj, idx) => (
                  <div key={`${subj}-${idx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={subj}
                      onChange={(e) => {
                        const copy = [...card.subjects];
                        copy[idx] = e.target.value;
                        update('subjects', copy);
                      }}
                      className="flex-1 rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-1.5 text-xs focus:border-[#1B2D48] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSubject(idx)}
                      className="rounded-lg border border-[#ECD6D2] p-1.5 text-[#8E3E35] hover:bg-[#FEF6F4]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubject();
                    }
                  }}
                  placeholder="Agregar otra materia o taller..."
                  className="flex-1 rounded-xl border border-[#DDD5C7] bg-white px-3 py-2 text-xs focus:border-[#1B2D48] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSubject}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#1B2D48] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Añadir
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-[#F0EAE0] pt-5">
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B2D48] px-5 py-2.5 text-xs font-bold text-white hover:opacity-92"
            >
              <Copy className="h-4 w-4 text-[#F3DDA8]" />
              Ver resultado y descargar PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

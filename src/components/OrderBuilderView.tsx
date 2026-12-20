import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  Lock,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  BrandDivision,
  BusinessConfig,
  OrderLineItem,
  OrderStatus,
  PaymentMethod,
  PresaleOrder,
  SunatDocType,
} from '../types';
import { DIVISION_META } from '../config/siteConfig';
import { CATALOG_ITEMS, DEFAULT_EXCLUDES_CHIPS, createSampleLiriosOrder } from '../data/catalog';
import {
  buildOrderWhatsappMessage,
  buildWhatsappUrl,
  calculateOrderTotals,
  downloadTextFile,
  exportOrdersToCSV,
  formatDatePE,
  formatPEN,
} from '../utils/format';
import { downloadOrderPdf } from '../utils/orderPdf';

interface OrderBuilderViewProps {
  config: BusinessConfig;
  draft: PresaleOrder;
  onChangeDraft: (order: PresaleOrder) => void;
  orders: PresaleOrder[];
  onSaveOrder: (order: PresaleOrder) => void;
  onDeleteOrder: (id: string) => void;
  onCreateNewOrder: (division?: BrandDivision) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'Yape',
  'Plin',
  'Efectivo',
  'Transferencia bancaria',
  'Por definir',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Adelanto recibido',
  'Pagado completo',
  'Entregado',
  'Cotización',
  'Anulado',
];

const SUNAT_TYPES: SunatDocType[] = [
  'Pendiente emitir en SUNAT SOL',
  'Boleta Electrónica',
  'Factura Electrónica',
  'No requiere aún',
];

export function OrderBuilderView({
  config,
  draft,
  onChangeDraft,
  orders,
  onSaveOrder,
  onDeleteOrder,
  onCreateNewOrder,
}: OrderBuilderViewProps) {
  const [subTab, setSubTab] = useState<'editor' | 'historial'>('editor');
  const [newExclude, setNewExclude] = useState('');
  const [qrPreview, setQrPreview] = useState<string>('');
  const [copiedWa, setCopiedWa] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showSunatHelp, setShowSunatHelp] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Control opcional de PIN si el usuario configuró uno
  const [pinInput, setPinInput] = useState('');
  const [pinUnlocked, setPinUnlocked] = useState(() => !config.ordersPin);
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    if (!config.ordersPin) {
      setPinUnlocked(true);
    }
  }, [config.ordersPin]);

  const meta = DIVISION_META[draft.division];
  const { total, deposit, balance, percentPaid } = calculateOrderTotals(draft);

  useEffect(() => {
    const qrTarget = config.whatsappNumber
      ? buildWhatsappUrl(
          config.whatsappNumber,
          `Hola, confirmo CONFORMIDAD de la Orden ${draft.orderNumber} (${meta.name}).`,
        )
      : `ORDEN:${draft.orderNumber}|TOTAL:${total.toFixed(2)}|ADELANTO:${deposit.toFixed(2)}|SALDO:${balance.toFixed(2)}`;

    QRCode.toDataURL(qrTarget, {
      margin: 1,
      width: 140,
      color: { dark: meta.primaryHex, light: '#FFFFFF' },
    })
      .then(setQrPreview)
      .catch(() => setQrPreview(''));
  }, [draft.orderNumber, meta.name, meta.primaryHex, config.whatsappNumber, total, deposit, balance]);

  if (config.ordersPin && !pinUnlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-[#E5DFD3] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C3A2E] text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="font-serif-editorial mt-4 text-2xl font-bold text-[#1F2421]">
            Módulo interno de preventas
          </h2>
          <p className="mt-1 text-xs text-[#5C615D]">
            Ingresa tu PIN configurado para crear o consultar órdenes de pedido.
          </p>
          <form
            className="mt-5 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.trim() === config.ordersPin.trim()) {
                setPinUnlocked(true);
                setPinError(false);
              } else {
                setPinError(true);
              }
            }}
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Ingresa el PIN"
              className="w-full rounded-xl border border-[#DDD5C7] px-4 py-2.5 text-center text-sm tracking-widest focus:border-[#1C3A2E] focus:outline-none"
            />
            {pinError && <p className="text-xs font-medium text-[#8E3E35]">PIN incorrecto.</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#1C3A2E] py-2.5 text-sm font-semibold text-white hover:opacity-92"
            >
              Desbloquear
            </button>
          </form>
        </div>
      </div>
    );
  }

  const updateField = <K extends keyof PresaleOrder>(field: K, value: PresaleOrder[K]) => {
    onChangeDraft({ ...draft, [field]: value });
  };

  const handleDivisionChange = (newDiv: BrandDivision) => {
    const newPrefix = DIVISION_META[newDiv].prefix;
    const currentNum = draft.orderNumber.replace(/^(KD|KA|EK)-/, '');
    onChangeDraft({
      ...draft,
      division: newDiv,
      orderNumber: `${newPrefix}-${currentNum || `${new Date().getFullYear()}-0001`}`,
    });
  };

  const handleAddCatalogItem = (catalogId: string) => {
    const found = CATALOG_ITEMS.find((c) => c.id === catalogId);
    if (!found) return;
    const newLine: OrderLineItem = {
      id: `line-${Date.now()}`,
      name: found.name,
      specifications: found.includes.join(' · '),
      quantity: 1,
      unitPrice: found.price,
    };
    const mergedExcludes = Array.from(new Set([...draft.excludesList, ...found.excludes]));
    onChangeDraft({
      ...draft,
      division: found.division,
      items: [...draft.items, newLine],
      excludesList: mergedExcludes,
    });
  };

  const handleAddBlankItem = () => {
    onChangeDraft({
      ...draft,
      items: [
        ...draft.items,
        {
          id: `line-${Date.now()}`,
          name: '',
          specifications: '',
          quantity: 1,
          unitPrice: 0,
        },
      ],
    });
  };

  const handleUpdateItem = (id: string, patch: Partial<OrderLineItem>) => {
    onChangeDraft({
      ...draft,
      items: draft.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const handleRemoveItem = (id: string) => {
    if (draft.items.length <= 1) return;
    onChangeDraft({
      ...draft,
      items: draft.items.filter((item) => item.id !== id),
    });
  };

  const toggleExcludeChip = (text: string) => {
    const exists = draft.excludesList.includes(text);
    onChangeDraft({
      ...draft,
      excludesList: exists
        ? draft.excludesList.filter((e) => e !== text)
        : [...draft.excludesList, text],
    });
  };

  const handleAddCustomExclude = () => {
    const trimmed = newExclude.trim();
    if (!trimmed) return;
    if (!draft.excludesList.includes(trimmed)) {
      onChangeDraft({ ...draft, excludesList: [...draft.excludesList, trimmed] });
    }
    setNewExclude('');
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      onSaveOrder(draft);
      await downloadOrderPdf(draft, config);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2600);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSaveOnly = () => {
    onSaveOrder(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleCopyWhatsapp = async () => {
    const msg = buildOrderWhatsappMessage(draft, config);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2200);
    } catch {
      // fallback
    }
  };

  const handleOpenWhatsapp = () => {
    const msg = buildOrderWhatsappMessage(draft, config);
    const targetPhone = draft.customerPhone.replace(/\D/g, '') || config.whatsappNumber;
    const finalPhone = targetPhone.length === 9 ? `51${targetPhone}` : targetPhone;
    window.open(buildWhatsappUrl(finalPhone, msg), '_blank', 'noopener,noreferrer');
  };

  const handleMarkFullyPaid = (order: PresaleOrder) => {
    const totals = calculateOrderTotals(order);
    onSaveOrder({
      ...order,
      depositAmount: totals.total,
      status: 'Pagado completo',
    });
  };

  // Estadísticas historial
  const activeOrders = orders.filter((o) => o.status !== 'Anulado');
  const kpiTotalSold = activeOrders.reduce((acc, o) => acc + calculateOrderTotals(o).total, 0);
  const kpiCollected = activeOrders.reduce((acc, o) => acc + calculateOrderTotals(o).deposit, 0);
  const kpiPending = activeOrders.reduce((acc, o) => acc + calculateOrderTotals(o).balance, 0);

  const filteredOrders = orders.filter((o) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Cabecera de módulo */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8E3E35]/10 px-3 py-1 text-[11px] font-bold text-[#8E3E35] uppercase">
            <FileText className="h-3.5 w-3.5" />
            Constancias de Preventa y Adelantos
          </span>
          <h1 className="font-serif-editorial mt-2 text-3xl font-bold text-[#1F2421]">
            Generador de Órdenes de Pedido en PDF
          </h1>
          <p className="mt-1 text-xs text-[#5C615D]">
            Respalda cada venta con detalle exacto de lo que incluye, lo que <strong>no incluye</strong>, el adelanto
            recibido y el saldo pendiente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E5DFD3] bg-[#FAF8F4] p-1">
            <button
              type="button"
              onClick={() => setSubTab('editor')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                subTab === 'editor' ? 'bg-[#1C3A2E] text-white' : 'text-[#4A4E4B] hover:text-[#1C3A2E]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Crear / Editar
            </button>
            <button
              type="button"
              onClick={() => setSubTab('historial')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                subTab === 'historial' ? 'bg-[#1C3A2E] text-white' : 'text-[#4A4E4B] hover:text-[#1C3A2E]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Historial ({orders.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onChangeDraft(createSampleLiriosOrder());
              setSubTab('editor');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#8E3E35]/30 bg-[#FEF7F6] px-3.5 py-2 text-xs font-semibold text-[#8E3E35] hover:bg-[#8E3E35] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Cargar caso 14 Lirios (S/ 500)
          </button>

          <button
            type="button"
            onClick={() => {
              onCreateNewOrder(draft.division);
              setSubTab('editor');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2421] hover:border-[#1C3A2E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Nueva orden
          </button>
        </div>
      </div>

      {/* Guía rápida SUNAT desplegable */}
      <div className="overflow-hidden rounded-2xl border border-[#E6D9BE] bg-[#FCF8EE]">
        <button
          type="button"
          onClick={() => setShowSunatHelp((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-3 text-left"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-[#6F531B]">
            <ShieldAlert className="h-4 w-4 text-[#B0832C]" />
            Recordatorio tributario SUNAT (Perú): Orden de Pedido PDF vs. Boleta / Factura por adelanto
          </span>
          {showSunatHelp ? (
            <ChevronUp className="h-4 w-4 text-[#6F531B]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#6F531B]" />
          )}
        </button>
        {showSunatHelp && (
          <div className="grid gap-3 border-t border-[#E6D9BE] px-5 py-4 text-xs leading-relaxed text-[#4C4435] md:grid-cols-3">
            <div className="rounded-xl bg-white/80 p-3.5">
              <p className="font-bold text-[#8E3E35]">1. Este PDF NO es Boleta ni Factura</p>
              <p className="mt-1">
                Es una <strong>Orden de Pedido / Constancia de Reserva</strong> con valor comercial y probatorio para
                evitar confusiones de alcance (ej. lirios vs. girasoles). Lleva leyenda legal al pie.
              </p>
            </div>
            <div className="rounded-xl bg-white/80 p-3.5">
              <p className="font-bold text-[#1C3A2E]">2. Al recibir el adelanto (ej. S/ 250)</p>
              <p className="mt-1">
                Cuando ya tengas RUC activo, emites Boleta o Factura Electrónica gratis en <strong>SUNAT SOL</strong>{' '}
                por el adelanto recibido (S/ 250) indicando <em>«ANTICIPO — Orden N.° ...»</em>.
              </p>
            </div>
            <div className="rounded-xl bg-white/80 p-3.5">
              <p className="font-bold text-[#23395B]">3. Al cobrar el saldo (otros S/ 250)</p>
              <p className="mt-1">
                Emites el comprobante final por el total (S/ 500) y en la sección <strong>Anticipos</strong> de SUNAT
                SOL descuentas el adelanto anterior (-S/ 250) para pagar impuesto solo por la diferencia.
              </p>
            </div>
          </div>
        )}
      </div>

      {subTab === 'editor' ? (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* ================= COLUMNA IZQUIERDA: FORMULARIO ================= */}
          <div className="space-y-5 xl:col-span-6">
            {/* 1. División y N° Orden */}
            <div className="rounded-3xl border border-[#E5DFD3] bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold tracking-wider text-[#1C3A2E] uppercase">
                1. Marca emisora y numeración
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(['decor', 'aprende', 'elixia'] as BrandDivision[]).map((divKey) => {
                  const m = DIVISION_META[divKey];
                  const active = draft.division === divKey;
                  return (
                    <button
                      key={divKey}
                      type="button"
                      onClick={() => handleDivisionChange(divKey)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                        active
                          ? 'border-transparent text-white shadow-xs'
                          : 'border-[#E5DFD3] bg-[#FAF8F4] text-[#3A403C] hover:border-[#C69B4B]'
                      }`}
                      style={active ? { backgroundColor: m.primaryHex } : undefined}
                    >
                      <span className="block text-xs font-bold">{m.name}</span>
                      <span className={`block text-[10px] ${active ? 'text-white/80' : 'text-[#706B60]'}`}>
                        Serie {m.prefix}-
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">N.° de Orden</label>
                  <input
                    type="text"
                    value={draft.orderNumber}
                    onChange={(e) => updateField('orderNumber', e.target.value)}
                    className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#1F2421] focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Fecha emisión</label>
                  <input
                    type="date"
                    value={draft.issueDate}
                    onChange={(e) => updateField('issueDate', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Estado</label>
                  <select
                    value={draft.status}
                    onChange={(e) => updateField('status', e.target.value as OrderStatus)}
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Cliente y entrega */}
            <div className="rounded-3xl border border-[#E5DFD3] bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold tracking-wider text-[#1C3A2E] uppercase">
                2. Cliente y entrega
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#5C615D]">
                    Nombre completo del cliente
                  </label>
                  <input
                    type="text"
                    value={draft.customerName}
                    onChange={(e) => updateField('customerName', e.target.value)}
                    placeholder="Ej. María López Quispe"
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">DNI o RUC (opcional)</label>
                  <input
                    type="text"
                    value={draft.customerDoc}
                    onChange={(e) => updateField('customerDoc', e.target.value)}
                    placeholder="Ej. 71234567"
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">WhatsApp del cliente</label>
                  <input
                    type="text"
                    value={draft.customerPhone}
                    onChange={(e) => updateField('customerPhone', e.target.value)}
                    placeholder="Ej. 987654321"
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Fecha de entrega</label>
                  <input
                    type="date"
                    value={draft.deliveryDate}
                    onChange={(e) => updateField('deliveryDate', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Hora pactada</label>
                  <input
                    type="text"
                    value={draft.deliveryTime}
                    onChange={(e) => updateField('deliveryTime', e.target.value)}
                    placeholder="Ej. 4:00 p. m."
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Modalidad de entrega</label>
                  <select
                    value={draft.deliveryMode}
                    onChange={(e) =>
                      updateField('deliveryMode', e.target.value as PresaleOrder['deliveryMode'])
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  >
                    <option value="Recojo en local (Jr. Pardo 330)">Recojo en local (Jr. Pardo 330)</option>
                    <option value="Delivery / Envío coordinado">Delivery / Envío coordinado</option>
                    <option value="Virtual / Online">Virtual / Online</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Ítems del pedido */}
            <div className="rounded-3xl border border-[#E5DFD3] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold tracking-wider text-[#1C3A2E] uppercase">
                  3. Detalle exacto (qué SÍ incluye)
                </h2>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddCatalogItem(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="rounded-xl border border-[#C69B4B]/60 bg-[#FCF8EE] px-3 py-1.5 text-xs font-semibold text-[#6F531B] focus:outline-none"
                >
                  <option value="">+ Agregar desde catálogo...</option>
                  {CATALOG_ITEMS.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{DIVISION_META[c.division].name}] {c.name} ({formatPEN(c.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 space-y-3">
                {draft.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E5DFD3] bg-[#FAF8F4] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#706B60]">Ítem #{idx + 1}</span>
                      {draft.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-xs text-[#8E3E35] hover:underline"
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-12">
                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-semibold text-[#5C615D]">
                          Producto / Paquete
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })}
                          placeholder="Ej. Paquete 7 Lirios Gigantes"
                          className="mt-0.5 w-full rounded-lg border border-[#DDD5C7] bg-white px-2.5 py-1.5 text-xs focus:border-[#1C3A2E] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold text-[#5C615D]">Cant.</label>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateItem(item.id, { quantity: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className="font-mono-code mt-0.5 w-full rounded-lg border border-[#DDD5C7] bg-white px-2.5 py-1.5 text-xs focus:border-[#1C3A2E] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-semibold text-[#5C615D]">
                          P. Unit. (S/)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleUpdateItem(item.id, { unitPrice: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className="font-mono-code mt-0.5 w-full rounded-lg border border-[#DDD5C7] bg-white px-2.5 py-1.5 text-xs focus:border-[#1C3A2E] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#1C3A2E]">
                        Qué incluye exactamente (especies, piezas, colores, follaje)
                      </label>
                      <textarea
                        rows={2}
                        value={item.specifications}
                        onChange={(e) => handleUpdateItem(item.id, { specifications: e.target.value })}
                        placeholder="Ej. 14 lirios gigantes, 14 palos/tallos de soporte y 2 follajes..."
                        className="mt-0.5 w-full rounded-lg border border-[#DDD5C7] bg-white px-2.5 py-1.5 text-xs focus:border-[#1C3A2E] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddBlankItem}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#C69B4B] px-3.5 py-2 text-xs font-semibold text-[#7A5B1F] hover:bg-[#FCF8EE]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar ítem manual
                </button>
              </div>
            </div>

            {/* 4. NO INCLUYE / Anti-confusiones */}
            <div className="rounded-3xl border border-[#ECD6D2] bg-[#FEF9F8] p-5 shadow-xs">
              <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8E3E35] uppercase">
                <AlertTriangle className="h-4 w-4" />
                4. Bloque anti-confusiones (NO incluye / Condiciones)
              </h2>
              <p className="mt-1 text-[11px] text-[#6E3B35]">
                Activa las cláusulas rápidas o escribe una aclaración específica (por ejemplo, aclarar que no incluye
                girasoles de regalo).
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {DEFAULT_EXCLUDES_CHIPS.map((chip) => {
                  const active = draft.excludesList.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => toggleExcludeChip(chip)}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                        active
                          ? 'border-[#8E3E35] bg-[#8E3E35] text-white'
                          : 'border-[#E6CEC9] bg-white text-[#6E3B35] hover:border-[#8E3E35]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {chip}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newExclude}
                  onChange={(e) => setNewExclude(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomExclude();
                    }
                  }}
                  placeholder="Agregar aclaración personalizada (ej. No incluye 14 girasoles adicionales)..."
                  className="flex-1 rounded-xl border border-[#E6CEC9] bg-white px-3 py-2 text-xs focus:border-[#8E3E35] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomExclude}
                  className="rounded-xl bg-[#8E3E35] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-92"
                >
                  Añadir
                </button>
              </div>
            </div>

            {/* 5. Adelanto, saldo y SUNAT */}
            <div className="rounded-3xl border border-[#E5DFD3] bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold tracking-wider text-[#1C3A2E] uppercase">
                5. Adelanto recibido, saldo y control SUNAT
              </h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">
                    Adelanto recibido (S/)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={draft.depositAmount}
                    onChange={(e) => updateField('depositAmount', Math.max(0, Number(e.target.value) || 0))}
                    className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-sm font-bold text-[#1C3A2E] focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                  <div className="mt-1.5 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateField('depositAmount', Math.round(total * 0.5 * 100) / 100)}
                      className="rounded-md bg-[#EFE9DC] px-2 py-0.5 text-[10px] font-semibold text-[#1C3A2E] hover:bg-[#E2D8C4]"
                    >
                      50% ({formatPEN(total * 0.5)})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateField('depositAmount', total);
                        updateField('status', 'Pagado completo');
                      }}
                      className="rounded-md bg-[#EFE9DC] px-2 py-0.5 text-[10px] font-semibold text-[#1C3A2E] hover:bg-[#E2D8C4]"
                    >
                      100% ({formatPEN(total)})
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField('depositAmount', 0)}
                      className="rounded-md bg-[#EFE9DC] px-2 py-0.5 text-[10px] font-semibold text-[#5C615D] hover:bg-[#E2D8C4]"
                    >
                      S/ 0
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Fecha del adelanto</label>
                  <input
                    type="date"
                    value={draft.depositDate}
                    onChange={(e) => updateField('depositDate', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">Medio de pago</label>
                  <select
                    value={draft.paymentMethod}
                    onChange={(e) => updateField('paymentMethod', e.target.value as PaymentMethod)}
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">
                    N.° de operación Yape/Plin/Banco
                  </label>
                  <input
                    type="text"
                    value={draft.operationRef}
                    onChange={(e) => updateField('operationRef', e.target.value)}
                    placeholder="Ej. 0845123"
                    className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">
                    Comprobante SUNAT vinculado
                  </label>
                  <select
                    value={draft.sunatDocType}
                    onChange={(e) => updateField('sunatDocType', e.target.value as SunatDocType)}
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  >
                    {SUNAT_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#5C615D]">
                    Serie y N.° SUNAT (opcional)
                  </label>
                  <input
                    type="text"
                    value={draft.sunatDocNumber}
                    onChange={(e) => updateField('sunatDocNumber', e.target.value)}
                    placeholder="Ej. B001-00001 o F001-00001"
                    className="font-mono-code mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#5C615D]">
                    Notas adicionales (colores, detalles de entrega)
                  </label>
                  <textarea
                    rows={2}
                    value={draft.customNotes}
                    onChange={(e) => updateField('customNotes', e.target.value)}
                    placeholder="Ej. Lirios color blanco con centro amarillo..."
                    className="mt-1 w-full rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================= COLUMNA DERECHA: VISTA PREVIA + ACCIONES ================= */}
          <div className="space-y-4 xl:col-span-6">
            {/* Barra de acciones sticky */}
            <div className="sticky top-20 z-20 space-y-4">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5DFD3] bg-white p-3.5 shadow-sm">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={handleDownloadPdf}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-92 disabled:opacity-60"
                  style={{ backgroundColor: meta.primaryHex }}
                >
                  <Download className="h-4 w-4" />
                  {downloadingPdf ? 'Generando PDF...' : 'Descargar PDF (A4)'}
                </button>

                <button
                  type="button"
                  onClick={handleSaveOnly}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-semibold text-[#1F2421] hover:border-[#1C3A2E]"
                >
                  {savedNotice ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" />
                      Guardado
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Guardar
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyWhatsapp}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1F2421] hover:border-[#1C3A2E]"
                >
                  {copiedWa ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar texto WA
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenWhatsapp}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F8A4C] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#19743F]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </button>
              </div>

              {/* HOJA VISTA PREVIA FIEL AL PDF */}
              <div className="overflow-hidden rounded-3xl border border-[#D9D1C3] bg-white shadow-md">
                {/* Header documento */}
                <div
                  className="border-b-4 border-[#C69B4B] px-6 py-5 text-white"
                  style={{ backgroundColor: meta.primaryHex }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-serif-editorial text-2xl font-bold tracking-wide uppercase">
                        {meta.name}
                      </p>
                      <p className="text-[11px] text-white/85">
                        Parte de {config.parentBrand} · {meta.tagline}
                      </p>
                      <p className="mt-1 text-[10px] text-white/75">
                        {config.address}, {config.city}
                        {config.whatsappNumber ? ` · WA: ${config.whatsappDisplay}` : ''}
                        {config.ruc ? ` · RUC: ${config.ruc}` : ''}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white px-4 py-2 text-center shadow-xs">
                      <p className="text-[9px] font-bold tracking-wider uppercase" style={{ color: meta.primaryHex }}>
                        Orden de Pedido / Reserva
                      </p>
                      <p className="font-mono-code text-base font-bold" style={{ color: meta.primaryHex }}>
                        {draft.orderNumber}
                      </p>
                      <p className="text-[10px] text-[#6B675E]">Emitida: {formatDatePE(draft.issueDate)}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-6 text-xs">
                  {/* Datos cliente */}
                  <div className="grid gap-3 rounded-2xl border border-[#ECE6DA] bg-[#FAF8F4] p-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase" style={{ color: meta.primaryHex }}>
                        Datos del cliente
                      </p>
                      <p className="font-semibold text-[#1F2421]">
                        {draft.customerName || 'Cliente por completar'}
                      </p>
                      <p className="text-[11px] text-[#5C615D]">
                        DNI/RUC: {draft.customerDoc || '—'} · Tel: {draft.customerPhone || '—'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase" style={{ color: meta.primaryHex }}>
                        Entrega y estado
                      </p>
                      <p className="font-semibold text-[#1F2421]">
                        {formatDatePE(draft.deliveryDate)}
                        {draft.deliveryTime ? ` · ${draft.deliveryTime}` : ''}
                      </p>
                      <p className="text-[11px] text-[#5C615D]">{draft.deliveryMode}</p>
                    </div>
                  </div>

                  {/* Tabla de ítems */}
                  <div className="overflow-hidden rounded-xl border border-[#ECE6DA]">
                    <div
                      className="grid grid-cols-12 px-3 py-2 text-[10px] font-bold text-white uppercase"
                      style={{ backgroundColor: meta.primaryHex }}
                    >
                      <span className="col-span-1 text-center">Cant.</span>
                      <span className="col-span-7 pl-2">Descripción e inclusiones</span>
                      <span className="col-span-2 text-right">P. Unit</span>
                      <span className="col-span-2 text-right">Subtotal</span>
                    </div>
                    <div className="divide-y divide-[#EFEAE0]">
                      {draft.items.map((item) => (
                        <div key={item.id} className="grid grid-cols-12 items-start px-3 py-2.5">
                          <span className="font-mono-code col-span-1 text-center font-bold text-[#1F2421]">
                            {item.quantity}
                          </span>
                          <div className="col-span-7 pl-2 pr-2">
                            <p className="font-semibold text-[#1F2421]">
                              {item.name || 'Producto / Servicio'}
                            </p>
                            {item.specifications && (
                              <p className="mt-0.5 text-[11px] leading-snug text-[#5C615D]">
                                <strong className="text-[#1C3A2E]">Incluye:</strong> {item.specifications}
                              </p>
                            )}
                          </div>
                          <span className="font-mono-code col-span-2 text-right text-[11px] text-[#4A4E4B]">
                            {formatPEN(item.unitPrice)}
                          </span>
                          <span className="font-mono-code col-span-2 text-right text-[11px] font-bold text-[#1F2421]">
                            {formatPEN(item.quantity * item.unitPrice)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Caja NO INCLUYE */}
                  {draft.excludesList.length > 0 && (
                    <div className="rounded-2xl border border-[#DFA9A0] bg-[#FEF6F4] p-3.5">
                      <p className="text-[10px] font-bold tracking-wide text-[#8E3E35] uppercase">
                        Aclaraciones importantes — No incluye / Condiciones
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-[#5F2F2A]">
                        {draft.excludesList.map((ex) => (
                          <li key={ex}>• {ex}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Bloque financiero + Barra de pago */}
                  <div className="grid gap-3 sm:grid-cols-12">
                    <div className="rounded-2xl border border-[#ECE6DA] bg-[#FAF8F4] p-3.5 sm:col-span-6">
                      <p className="text-[10px] font-bold uppercase" style={{ color: meta.primaryHex }}>
                        Pago y comprobante
                      </p>
                      <p className="mt-1 text-[11px] text-[#3A403C]">
                        Medio: <strong>{draft.paymentMethod}</strong>
                        {draft.operationRef ? ` · Op. ${draft.operationRef}` : ''}
                      </p>
                      <p className="text-[11px] text-[#3A403C]">
                        SUNAT: {draft.sunatDocType}
                        {draft.sunatDocNumber ? ` (${draft.sunatDocNumber})` : ''}
                      </p>
                      {draft.customNotes && (
                        <p className="mt-1.5 text-[11px] text-[#5C615D]">Nota: {draft.customNotes}</p>
                      )}
                    </div>

                    <div className="rounded-2xl border-2 p-3.5 sm:col-span-6" style={{ borderColor: meta.primaryHex }}>
                      <div className="flex justify-between text-[11px] text-[#5C615D]">
                        <span>Total acordado</span>
                        <span className="font-mono-code font-bold text-[#1F2421]">{formatPEN(total)}</span>
                      </div>
                      <div className="mt-1 flex justify-between text-[11px] text-[#1C6B4B]">
                        <span>Adelanto ({percentPaid}%)</span>
                        <span className="font-mono-code font-bold">- {formatPEN(deposit)}</span>
                      </div>
                      <div className="my-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE6DA]">
                        <div
                          className="h-full rounded-full bg-[#1C6B4B] transition-all"
                          style={{ width: `${percentPaid}%` }}
                        />
                      </div>
                      <div
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-white"
                        style={{ backgroundColor: meta.primaryHex }}
                      >
                        <span className="text-[10px] font-bold uppercase">Saldo pendiente</span>
                        <span className="font-mono-code text-sm font-bold">{formatPEN(balance)}</span>
                      </div>
                    </div>
                  </div>

                  {/* QR + Conformidad */}
                  <div className="flex items-center gap-3 border-t border-[#ECE6DA] pt-3">
                    {qrPreview && (
                      <img
                        src={qrPreview}
                        alt="QR de conformidad"
                        className="h-16 w-16 shrink-0 rounded-lg border border-[#ECE6DA] p-1"
                      />
                    )}
                    <p className="text-[10px] leading-relaxed text-[#5C615D]">
                      <strong className="text-[#1F2421]">Conformidad del cliente:</strong> Al firmar o responder{' '}
                      <em>«Conforme»</em> por WhatsApp, confirma cantidades, especificaciones incluidas, exclusiones,
                      adelanto y saldo pendiente.
                    </p>
                  </div>

                  {/* Pie legal obligatorio */}
                  <div className="rounded-xl bg-[#FAF3F2] px-3 py-2 text-center">
                    <p className="text-[10px] font-bold text-[#8E3E35]">
                      DOCUMENTO DE CONTROL INTERNO — NO VÁLIDO COMO COMPROBANTE DE PAGO SUNAT.
                    </p>
                    <p className="text-[9.5px] text-[#6B675E]">
                      La Boleta o Factura Electrónica oficial se emite por SUNAT SOL.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= PESTAÑA HISTORIAL ================= */
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-4">
              <p className="text-[11px] font-semibold text-[#6B675E] uppercase">Órdenes registradas</p>
              <p className="font-mono-code mt-1 text-2xl font-bold text-[#1F2421]">{activeOrders.length}</p>
            </div>
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-4">
              <p className="text-[11px] font-semibold text-[#6B675E] uppercase">Total acordado</p>
              <p className="font-mono-code mt-1 text-2xl font-bold text-[#1C3A2E]">{formatPEN(kpiTotalSold)}</p>
            </div>
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-4">
              <p className="text-[11px] font-semibold text-[#6B675E] uppercase">Cobrado (adelantos/pagos)</p>
              <p className="font-mono-code mt-1 text-2xl font-bold text-emerald-700">
                {formatPEN(kpiCollected)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-4">
              <p className="text-[11px] font-semibold text-[#6B675E] uppercase">Saldos por cobrar</p>
              <p className="font-mono-code mt-1 text-2xl font-bold text-[#8E3E35]">{formatPEN(kpiPending)}</p>
            </div>
          </div>

          {/* Barra búsqueda y exportaciones */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DFD3] bg-white p-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por N.° de orden, cliente o producto..."
              className="w-full max-w-sm rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#1C3A2E] focus:bg-white focus:outline-none"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportOrdersToCSV(orders)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C3A2E] hover:bg-[#FAF8F4]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Exportar CSV (Excel)
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    `respaldo-ordenes-${new Date().toISOString().slice(0, 10)}.json`,
                    JSON.stringify(orders, null, 2),
                    'application/json',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A4E4B] hover:bg-[#FAF8F4]"
              >
                <Download className="h-4 w-4" />
                Respaldo JSON
              </button>
            </div>
          </div>

          {/* Lista de órdenes */}
          {filteredOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D8D0C2] bg-white p-12 text-center">
              <p className="text-sm font-semibold text-[#1F2421]">No hay órdenes que coincidan.</p>
              <p className="mt-1 text-xs text-[#6B675E]">
                Crea o guarda una orden desde la pestaña «Crear / Editar» para llevar el control aquí.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const totals = calculateOrderTotals(order);
                const divMeta = DIVISION_META[order.division];
                return (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5DFD3] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="font-mono-code rounded-md px-2 py-0.5 text-xs font-bold text-white"
                          style={{ backgroundColor: divMeta.primaryHex }}
                        >
                          {order.orderNumber}
                        </span>
                        <span className="text-xs font-semibold text-[#1F2421]">{order.customerName}</span>
                        <span className="rounded-full bg-[#FAF8F4] px-2.5 py-0.5 text-[11px] font-medium text-[#5C615D]">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C615D]">
                        {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' · ')}
                      </p>
                      <p className="font-mono-code text-[11px] text-[#4A4E4B]">
                        Total: <strong>{formatPEN(totals.total)}</strong> · Adelanto:{' '}
                        <strong className="text-emerald-700">{formatPEN(totals.deposit)}</strong> · Saldo:{' '}
                        <strong className="text-[#8E3E35]">{formatPEN(totals.balance)}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeDraft(order);
                          setSubTab('editor');
                        }}
                        className="rounded-xl border border-[#DDD5C7] px-3 py-1.5 text-xs font-semibold text-[#1F2421] hover:border-[#1C3A2E]"
                      >
                        Abrir / Editar
                      </button>
                      {totals.balance > 0 && order.status !== 'Anulado' && (
                        <button
                          type="button"
                          onClick={() => handleMarkFullyPaid(order)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Saldar 100%
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadOrderPdf(order, config)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#1C3A2E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-92"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        title="Eliminar orden"
                        className="inline-flex items-center justify-center rounded-xl border border-[#ECD6D2] px-2.5 py-1.5 text-xs text-[#8E3E35] hover:bg-[#FEF6F4]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

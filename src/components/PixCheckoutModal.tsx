import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, QrCode, X } from 'lucide-react';
import type { PixConfig, PixOrder } from '../shared/types';

interface PixCheckoutModalProps {
  token: string;
  target: {
    kind: 'pack' | 'item';
    id: string;
    name: string;
    detail: string;
    brlPrice: number;
  };
  existingOrder?: PixOrder | null;
  onOrderCreated: (order: PixOrder) => void;
  onClose: () => void;
}

export const PixCheckoutModal: React.FC<PixCheckoutModalProps> = ({
  token,
  target,
  existingOrder = null,
  onOrderCreated,
  onClose,
}) => {
  const [config, setConfig] = useState<PixConfig | null>(null);
  const [loadingCfg, setLoadingCfg] = useState(true);
  const [order, setOrder] = useState<PixOrder | null>(existingOrder);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [note, setNote] = useState(existingOrder?.note || '');
  const [busy, setBusy] = useState(false);
  const [copiedField, setCopiedField] = useState<'key' | 'code' | 'order' | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/pix/config', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d: PixConfig) => {
        if (alive) setConfig(d);
      })
      .catch(() => {
        if (alive) {
          setConfig({
            enabled: false,
            pixKey: '',
            receiverName: '',
            city: '',
            instructions: '',
          });
        }
      })
      .finally(() => {
        if (alive) setLoadingCfg(false);
      });
    return () => {
      alive = false;
    };
  }, [token]);

  useEffect(() => {
    if (!order?.pixCode) {
      setQrUrl('');
      return;
    }
    let alive = true;
    QRCode.toDataURL(order.pixCode, {
      width: 240,
      margin: 2,
      color: { dark: '#0b0d14', light: '#ffffff' },
    })
      .then((url) => {
        if (alive) setQrUrl(url);
      })
      .catch(() => {
        if (alive) setQrUrl('');
      });
    return () => {
      alive = false;
    };
  }, [order?.pixCode]);

  const copyText = async (value: string, field: 'key' | 'code' | 'order') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setFeedback({ text: 'Não foi possível copiar automaticamente.', isError: true });
    }
  };

  const handleCreateOrder = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const resp = await fetch('/api/pix/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          kind: target.kind,
          targetId: target.id,
          note: note.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFeedback({ text: data.error || 'Erro ao gerar Pix.', isError: true });
        return;
      }
      setOrder(data.order);
      setNote(data.order.note || '');
      onOrderCreated(data.order);
    } catch {
      setFeedback({ text: 'Falha de conexão com o servidor.', isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNote = async () => {
    if (!order) return;
    if (!note.trim()) {
      setFeedback({ text: 'Digite o nome do pagador ou código do comprovante.', isError: true });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const resp = await fetch(`/api/pix/orders/${encodeURIComponent(order.id)}/note`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ note: note.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFeedback({ text: data.error || 'Não foi possível salvar o comprovante.', isError: true });
        return;
      }
      setOrder(data.order);
      onOrderCreated(data.order);
      setFeedback({ text: 'Informação enviada! Aguarde a aprovação do ADM.' });
    } catch {
      setFeedback({ text: 'Falha de conexão.', isError: true });
    } finally {
      setBusy(false);
    }
  };

  const displayPrice = (order?.brlPrice ?? target.brlPrice).toFixed(2).replace('.', ',');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-[#10121c] border border-amber-400/35 rounded-2xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              <QrCode className="w-3.5 h-3.5" />
              Pagamento via Pix Manual
            </div>
            <h3 className="font-display text-lg font-semibold text-white mt-0.5">
              {order ? order.targetName : target.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela Pix"
            className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-black/45 border border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-zinc-400 line-clamp-2">{target.detail}</div>
            {order && (
              <button
                type="button"
                onClick={() => copyText(order.code, 'order')}
                className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-mono-num text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                Pedido: <span className="font-semibold">{order.code}</span>
                {copiedField === 'order' ? (
                  <Check className="w-3 h-3 text-emerald-300" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            )}
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] text-zinc-500">Valor</div>
            <div className="font-mono-num text-xl font-semibold text-amber-300">
              R$ {displayPrice}
            </div>
          </div>
        </div>

        {loadingCfg ? (
          <div className="py-8 text-center text-xs text-zinc-400">Carregando dados do Pix...</div>
        ) : !config?.enabled && !order ? (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-100 leading-relaxed">
            O Pix manual ainda não foi configurado pelo administrador. Peça para o ADM cadastrar a
            chave Pix em <span className="font-semibold">Painel ADM → Configurar Pix</span>.
          </div>
        ) : !order ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Nome do pagador (opcional, ajuda o ADM aprovar mais rápido)
              </label>
              <input
                type="text"
                value={note}
                maxLength={160}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ex: João Silva"
                className="w-full px-3 py-2 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
              />
            </div>

            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/8 text-[11px] text-zinc-400 leading-relaxed">
              {config?.instructions}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 text-xs font-medium text-zinc-300 bg-white/8 hover:bg-white/14 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleCreateOrder}
                className="flex-1 py-2.5 text-xs font-semibold text-zinc-950 bg-[#e5a93c] hover:bg-[#f0b954] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {busy ? 'Gerando Pix...' : 'Gerar QR Code Pix'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col items-center gap-2 p-3.5 rounded-xl bg-black/45 border border-white/10">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt="QR Code Pix"
                  className="w-[188px] h-[188px] rounded-lg bg-white p-1.5"
                />
              ) : (
                <div className="w-[188px] h-[188px] rounded-lg bg-white/5 flex items-center justify-center text-xs text-zinc-500">
                  Gerando QR Code...
                </div>
              )}
              {config?.receiverName && (
                <div className="text-[11px] text-zinc-300">
                  Recebedor: <span className="font-semibold text-white">{config.receiverName}</span>
                  {config.city ? ` · ${config.city}` : ''}
                </div>
              )}
            </div>

            {config?.pixKey && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/50 border border-white/10">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    Chave Pix
                  </div>
                  <div className="text-xs font-mono-num text-white truncate">{config.pixKey}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(config.pixKey, 'key')}
                  className="shrink-0 px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-white/10 hover:bg-white/18 text-white flex items-center gap-1 cursor-pointer"
                >
                  {copiedField === 'key' ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                  {copiedField === 'key' ? 'Copiada' : 'Copiar'}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => copyText(order.pixCode, 'code')}
              className="w-full py-2.5 text-xs font-semibold rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-emerald-100 hover:bg-emerald-500/30 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedField === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedField === 'code' ? 'Pix Copia e Cola copiado!' : 'Copiar Pix Copia e Cola'}
            </button>

            {config?.instructions && (
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 text-[11px] text-zinc-400 leading-relaxed">
                {config.instructions}
              </div>
            )}

            {order.status === 'pending' && (
              <div className="space-y-2 pt-1">
                <label className="block text-[11px] font-medium text-zinc-300">
                  Já pagou? Informe o nome do pagador ou código do comprovante:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={note}
                    maxLength={160}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ex: Pago por Maria Souza às 15:40"
                    className="flex-1 px-3 py-2 text-xs bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSaveNote}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    Já paguei
                  </button>
                </div>
              </div>
            )}

            <div className="text-[11px] text-zinc-400 text-center pt-1">
              Status:{' '}
              <span
                className={
                  order.status === 'approved'
                    ? 'text-emerald-300 font-semibold'
                    : order.status === 'rejected'
                      ? 'text-rose-300 font-semibold'
                      : 'text-amber-300 font-semibold'
                }
              >
                {order.status === 'approved'
                  ? 'Aprovado e liberado!'
                  : order.status === 'rejected'
                    ? `Recusado${order.rejectReason ? ` (${order.rejectReason})` : ''}`
                    : 'Aguardando aprovação do ADM'}
              </span>
            </div>
          </div>
        )}

        {feedback && (
          <p
            className={`text-xs rounded-lg px-3 py-2 border ${
              feedback.isError
                ? 'text-rose-300 bg-rose-500/10 border-rose-400/25'
                : 'text-emerald-200 bg-emerald-500/10 border-emerald-400/25'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  );
};

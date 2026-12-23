import React, { useEffect, useState } from 'react';
import { Check, Crown, QrCode, RotateCcw, Save, Trash2, Users, X } from 'lucide-react';
import type { PixConfig, PixOrder } from '../shared/types';

interface AdminUserRow {
  id: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  isVip: boolean;
  coins: number;
  ownedCount: number;
  online: boolean;
}

interface AdminModalProps {
  token: string;
  onClose: () => void;
}

type AdminTab = 'users' | 'pix_orders' | 'pix_config';

export const AdminModal: React.FC<AdminModalProps> = ({ token, onClose }) => {
  const [tab, setTab] = useState<AdminTab>('users');
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [orders, setOrders] = useState<PixOrder[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [pixConfig, setPixConfig] = useState<PixConfig>({
    enabled: false,
    pixKey: '',
    receiverName: '',
    city: 'SAO PAULO',
    instructions:
      'Faça o Pix usando o QR Code ou a chave acima, depois informe o nome do pagador ou código do comprovante para o ADM aprovar.',
  });
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadUsers = async () => {
    const resp = await fetch('/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.ok) {
      const data = await resp.json();
      setUsers(data.users || []);
    }
  };

  const loadPixOrders = async () => {
    const resp = await fetch('/api/admin/pix/orders', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.ok) {
      const data = await resp.json();
      setOrders(data.orders || []);
      setPendingCount(Number(data.pendingCount || 0));
    }
  };

  const loadPixConfig = async () => {
    const resp = await fetch('/api/admin/pix/config', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data.config) setPixConfig(data.config);
    }
  };

  useEffect(() => {
    loadUsers();
    loadPixOrders();
    loadPixConfig();
  }, []);

  const flashNotice = (msg: string) => {
    setErrorMsg('');
    setNotice(msg);
  };

  const flashError = (msg: string) => {
    setNotice('');
    setErrorMsg(msg);
  };

  const grant = async (userId: string, body: Record<string, unknown>, label: string) => {
    const resp = await fetch('/api/admin/grant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userId, ...body }),
    });
    if (resp.ok) {
      flashNotice(label);
      loadUsers();
    }
  };

  const resetBooths = async () => {
    await fetch('/api/admin/reset-booths', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    flashNotice('As 3 cabines de DJ foram reiniciadas.');
  };

  const clearChat = async () => {
    await fetch('/api/admin/clear-chat', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    flashNotice('Chat limpo.');
  };

  const savePixConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('pix_config');
    try {
      const resp = await fetch('/api/admin/pix/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pixConfig),
      });
      const data = await resp.json();
      if (!resp.ok) {
        flashError(data.error || 'Erro ao salvar configurações Pix.');
        return;
      }
      setPixConfig(data.config);
      flashNotice('Configurações de Pix manual salvas!');
    } catch {
      flashError('Falha de conexão.');
    } finally {
      setBusyId(null);
    }
  };

  const approveOrder = async (order: PixOrder) => {
    setBusyId(order.id);
    try {
      const resp = await fetch(`/api/admin/pix/orders/${encodeURIComponent(order.id)}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await resp.json();
      if (!resp.ok) {
        flashError(data.error || 'Não foi possível aprovar.');
        return;
      }
      flashNotice(`Pedido ${order.code} aprovado! ${order.targetName} liberado para ${order.displayName}.`);
      loadPixOrders();
      loadUsers();
    } catch {
      flashError('Falha de conexão.');
    } finally {
      setBusyId(null);
    }
  };

  const rejectOrder = async (order: PixOrder) => {
    setBusyId(order.id);
    try {
      const resp = await fetch(`/api/admin/pix/orders/${encodeURIComponent(order.id)}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason: (rejectReasons[order.id] || '').trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        flashError(data.error || 'Não foi possível recusar.');
        return;
      }
      flashNotice(`Pedido ${order.code} recusado.`);
      loadPixOrders();
    } catch {
      flashError('Falha de conexão.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/68">
      <div className="w-full max-w-[780px] max-h-[86vh] bg-[#0e1018] border border-amber-400/30 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">Painel do Administrador</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Gerencie jogadores, aprove pedidos Pix manual e configure sua chave Pix.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel admin"
            className="p-2 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation tabs + quick club controls */}
        <div className="px-6 py-3 border-b border-white/8 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-black/40 border border-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                tab === 'users' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Jogadores
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('pix_orders');
                loadPixOrders();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                tab === 'pix_orders' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              Pedidos Pix
              {pendingCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('pix_config')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                tab === 'pix_config' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              Configurar Pix
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetBooths}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/8 hover:bg-white/14 text-zinc-100 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              Reiniciar DJs
            </button>
            <button
              type="button"
              onClick={clearChat}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar chat
            </button>
          </div>
        </div>

        {(notice || errorMsg) && (
          <div className="px-6 pt-3">
            <div
              className={`text-xs px-3 py-2 rounded-lg border ${
                errorMsg
                  ? 'text-rose-300 bg-rose-500/10 border-rose-400/25'
                  : 'text-emerald-200 bg-emerald-500/10 border-emerald-400/25'
              }`}
            >
              {errorMsg || notice}
            </div>
          </div>
        )}

        <div className="p-6 overflow-y-auto club-scroll flex-1 space-y-2.5">
          {tab === 'users' &&
            users.map((u) => (
              <div
                key={u.id}
                className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-white">
                    {u.displayName}{' '}
                    <span className="text-xs text-amber-300 font-normal">
                      {u.isAdmin ? '· ADM' : u.isVip ? '· VIP' : ''}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 font-mono-num">
                    {u.online ? 'Online' : 'Offline'} · {u.coins.toLocaleString('pt-BR')} C$ ·{' '}
                    {u.ownedCount} itens
                  </div>
                </div>
                {!u.isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        grant(u.id, { setVip: !u.isVip }, `Status VIP atualizado para ${u.displayName}.`)
                      }
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 rounded-lg cursor-pointer"
                    >
                      <Crown className="w-3 h-3" />
                      {u.isVip ? 'Remover VIP' : 'Dar VIP'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        grant(u.id, { addCoins: 5000 }, `+5.000 C$ enviados para ${u.displayName}.`)
                      }
                      className="px-2.5 py-1.5 text-xs bg-white/10 hover:bg-white/18 text-white rounded-lg cursor-pointer"
                    >
                      +5.000 C$
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        grant(u.id, { unlockAll: true }, `Tudo liberado para ${u.displayName}!`)
                      }
                      className="px-2.5 py-1.5 text-xs bg-[#e5a93c] text-zinc-950 font-semibold rounded-lg hover:bg-[#f0b954] cursor-pointer"
                    >
                      Liberar tudo
                    </button>
                  </div>
                )}
              </div>
            ))}

          {tab === 'pix_orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  Nenhum pedido Pix recebido ainda.
                </div>
              ) : (
                orders.map((o) => (
                  <div
                    key={o.id}
                    className={`p-4 rounded-xl border space-y-2.5 ${
                      o.status === 'pending'
                        ? 'bg-amber-500/[0.06] border-amber-400/35'
                        : 'bg-black/40 border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-white">
                          <span>{o.targetName}</span>
                          <span className="text-xs font-mono-num text-amber-300">
                            R$ {o.brlPrice.toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5 font-mono-num">
                          Pedido {o.code} · Jogador: <span className="text-zinc-200">{o.displayName}</span>{' '}
                          · {new Date(o.createdAt).toLocaleString('pt-BR')}
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                          o.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : o.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {o.status === 'approved'
                          ? 'Aprovado'
                          : o.status === 'rejected'
                            ? 'Recusado'
                            : 'Pendente'}
                      </span>
                    </div>

                    {o.note && (
                      <div className="text-xs text-zinc-200 bg-black/40 border border-white/10 rounded-lg px-3 py-2">
                        <span className="text-zinc-400">Comprovante / Pagador:</span> {o.note}
                      </div>
                    )}

                    {o.status === 'rejected' && o.rejectReason && (
                      <div className="text-xs text-rose-300">Motivo: {o.rejectReason}</div>
                    )}

                    {o.status === 'pending' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={rejectReasons[o.id] || ''}
                          onChange={(e) =>
                            setRejectReasons((prev) => ({ ...prev, [o.id]: e.target.value }))
                          }
                          placeholder="Motivo se recusar (opcional)"
                          className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-rose-400"
                        />
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => rejectOrder(o)}
                          className="px-3 py-1.5 text-xs font-medium bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded-lg cursor-pointer disabled:opacity-50"
                        >
                          Recusar
                        </button>
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => approveOrder(o)}
                          className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-lg cursor-pointer disabled:opacity-50"
                        >
                          Aprovar e liberar
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'pix_config' && (
            <form onSubmit={savePixConfig} className="space-y-4 max-w-[540px]">
              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-white">Ativar Pix manual na loja</div>
                  <div className="text-xs text-zinc-400">
                    Quando ativo, jogadores geram QR Code Pix e aguardam sua aprovação aqui.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={pixConfig.enabled}
                  onChange={(e) => setPixConfig((p) => ({ ...p, enabled: e.target.checked }))}
                  className="w-4 h-4 accent-[#e5a93c]"
                />
              </label>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Sua Chave Pix (CPF, CNPJ, e-mail, telefone ou aleatória)
                </label>
                <input
                  type="text"
                  value={pixConfig.pixKey}
                  maxLength={120}
                  onChange={(e) => setPixConfig((p) => ({ ...p, pixKey: e.target.value }))}
                  placeholder="Ex: seuemail@dominio.com ou +5511999999999"
                  className="w-full px-3 py-2 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Nome do recebedor
                  </label>
                  <input
                    type="text"
                    value={pixConfig.receiverName}
                    maxLength={60}
                    onChange={(e) => setPixConfig((p) => ({ ...p, receiverName: e.target.value }))}
                    placeholder="Ex: Seu Nome"
                    className="w-full px-3 py-2 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={pixConfig.city}
                    maxLength={30}
                    onChange={(e) => setPixConfig((p) => ({ ...p, city: e.target.value }))}
                    placeholder="Ex: SAO PAULO"
                    className="w-full px-3 py-2 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Instruções exibidas ao jogador
                </label>
                <textarea
                  value={pixConfig.instructions}
                  maxLength={320}
                  rows={3}
                  onChange={(e) => setPixConfig((p) => ({ ...p, instructions: e.target.value }))}
                  placeholder="Ex: Envie o Pix e informe seu nome ou mande o comprovante no WhatsApp..."
                  className="w-full px-3 py-2 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
                />
              </div>

              <button
                type="submit"
                disabled={busyId === 'pix_config'}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {busyId === 'pix_config' ? 'Salvando...' : 'Salvar configurações Pix'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

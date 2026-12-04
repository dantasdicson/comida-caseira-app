"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Instagram, RefreshCw, ShoppingBag, Utensils } from "lucide-react";
import { formatCurrency } from "@/components/product-card";
import {
  createDemoOrder,
  getOrders,
  simulateWhatsApp,
  updateOrderStatus,
} from "@/lib/api";
import type { AutomationPreview, Order, OrderSource, OrderStatus } from "@/types/menu";

const columns: OrderStatus[] = [
  "Novo",
  "Em Preparo",
  "Saiu para Entrega",
  "Pronto para Retirada",
  "Concluído",
];

const sourceNames: Record<OrderSource, string> = {
  web: "Cardápio Web",
  ifood: "iFood · simulado",
  instagram: "Instagram · simulado",
};

function nextStatus(order: Order): OrderStatus | null {
  if (order.status === "Novo") return "Em Preparo";
  if (order.status === "Em Preparo") {
    return order.fulfillment === "delivery"
      ? "Saiu para Entrega"
      : "Pronto para Retirada";
  }
  if (order.status === "Saiu para Entrega" || order.status === "Pronto para Retirada") {
    return "Concluído";
  }
  return null;
}

export function ManagementPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<AutomationPreview | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOrders(await getOrders());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível carregar os pedidos.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function addDemoOrder(source: "ifood" | "instagram") {
    setBusy(true);
    setError("");
    let order: Order;
    try {
      order = await createDemoOrder(source);
      setOrders((current) => [order, ...current]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível criar o pedido demonstrativo.",
      );
      await refresh();
      setBusy(false);
      return;
    }
    try {
      setMessage(await simulateWhatsApp(order.id));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? `Pedido criado, mas a prévia automática falhou: ${requestError.message}`
          : "Pedido criado, mas não foi possível gerar a prévia automática.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function advance(order: Order) {
    const status = nextStatus(order);
    if (!status) return;
    setBusy(true);
    setError("");
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível atualizar o pedido.",
      );
      await refresh();
      setBusy(false);
      return;
    }
    try {
      setMessage(await simulateWhatsApp(order.id, status));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? `Pedido atualizado, mas a prévia automática falhou: ${requestError.message}`
          : "Pedido atualizado, mas não foi possível gerar a prévia automática.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="management-section">
      <div className="management-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" /> VISÃO DA OPERAÇÃO</p>
          <h1>Painel <em>de pedidos.</em></h1>
          <p>Uma visão centralizada dos pedidos e do atendimento. Todos os canais externos são simulados.</p>
        </div>
        <div className="management-heading-actions">
          <a className="refresh-button" href="/painel-operacoes.html" rel="noreferrer" target="_blank">
            Painel visual
          </a>
          <button className="refresh-button" disabled={loading || busy} onClick={() => void refresh()} type="button">
            <RefreshCw size={15} /> Atualizar
          </button>
        </div>
      </div>

      <div className="demo-toolbar">
        <div>
          <span className="demo-pill">MODO DEMONSTRAÇÃO</span>
          <p>Gere pedidos fictícios para apresentar os canais integrados.</p>
        </div>
        <div className="demo-actions">
          <button disabled={busy} onClick={() => void addDemoOrder("ifood")} type="button">
            <ShoppingBag size={15} /> Simular iFood
          </button>
          <button disabled={busy} onClick={() => void addDemoOrder("instagram")} type="button">
            <Instagram size={15} /> Simular Instagram
          </button>
        </div>
      </div>

      {error && (
        <div aria-live="polite" className="management-error" role="alert">
          {error}
          <button className="text-button" onClick={() => void refresh()} type="button">Tentar novamente</button>
        </div>
      )}
      {message && (
        <aside aria-live="polite" className="automation-card">
          <span className="demo-pill">RESPOSTA AUTOMÁTICA · SIMULAÇÃO</span>
          <p>{message.message}</p>
          <small>Nenhuma mensagem foi enviada.</small>
        </aside>
      )}

      {loading ? (
        <div className="menu-state" role="status"><span className="loading-spinner" /> Carregando pedidos...</div>
      ) : (
        <div className="order-board">
          {columns.map((status) => {
            const columnOrders = orders.filter((order) => order.status === status);
            return (
              <section className="order-column" key={status}>
                <header className="order-column-heading">
                  <h2>{status}</h2>
                  <span>{columnOrders.length}</span>
                </header>
                {columnOrders.length === 0 ? (
                  <p className="board-empty">Nenhum pedido nesta etapa.</p>
                ) : (
                  columnOrders.map((order) => (
                    <article className="order-card" key={order.id}>
                      <div className="order-card-top">
                        <span>#{order.id.slice(0, 6).toUpperCase()}</span>
                        <time dateTime={order.created_at}>
                          {new Intl.DateTimeFormat("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }).format(new Date(order.created_at))}
                        </time>
                      </div>
                      <h3>{order.customer_name}</h3>
                      <span className={`source-badge source-${order.source}`}>
                        {order.source === "instagram" ? <Instagram size={12} /> : <ShoppingBag size={12} />}
                        {sourceNames[order.source]}
                      </span>
                      <div className="order-card-details">
                        <span>
                          {order.fulfillment === "delivery" ? "Entrega" : "Retirada"} ·{" "}
                          {order.payment_method === "pix" ? "Pix (simulado)" : order.payment_method === "card" ? "Cartão (simulado)" : "Dinheiro"}
                        </span>
                        {order.items.map((item, index) => (
                          <span key={`${order.id}-${index}`}>
                            {item.quantity} × {item.product_name}
                          </span>
                        ))}
                      </div>
                      <div className="order-card-total">
                        <span>Subtotal {formatCurrency(Number(order.subtotal))}</span>
                        <strong>{formatCurrency(Number(order.total))}</strong>
                      </div>
                      {nextStatus(order) ? (
                        <button className="button button-dark advance-order" disabled={busy} onClick={() => void advance(order)} type="button">
                          Avançar para {nextStatus(order)} <ArrowRight size={14} />
                        </button>
                      ) : (
                        <div className="completed-label"><Utensils size={13} /> Demonstração concluída</div>
                      )}
                    </article>
                  ))
                )}
              </section>
            );
          })}
        </div>
      )}
      <p className="management-footnote">Pedidos e alterações ficam apenas em memória durante a execução da API. Dados desta tela são fictícios e não representam integração real com iFood ou Instagram.</p>
    </section>
  );
}

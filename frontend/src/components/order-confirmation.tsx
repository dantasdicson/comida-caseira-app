"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, MessageCircle, X } from "lucide-react";
import { formatCurrency } from "@/components/product-card";
import type { AutomationPreview, CreatedOrder } from "@/types/menu";

type OrderConfirmationProps = {
  order: CreatedOrder | null;
  preview: AutomationPreview | null;
  automationError: string;
  onClose: () => void;
};

export function OrderConfirmation({
  order,
  preview,
  automationError,
  onClose,
}: OrderConfirmationProps) {
  return (
    <AnimatePresence>
      {order && (
        <motion.div
          animate={{ opacity: 1 }}
          className="dialog-backdrop confirmation-backdrop"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
        >
          <motion.section
            aria-labelledby="confirmation-title"
            aria-modal="true"
            className="confirmation-card"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14 }}
            role="dialog"
          >
            <button aria-label="Fechar confirmação" className="icon-button confirmation-close" onClick={onClose} type="button">
              <X size={19} />
            </button>
            <div className="confirmation-check"><Check size={25} /></div>
            <p className="eyebrow">PEDIDO REGISTRADO</p>
            <h2 id="confirmation-title">Tudo certo, {order.customer_name}.</h2>
            <p className="confirmation-intro">Seu pedido foi registrado. Confira os detalhes abaixo.</p>
            <div className="confirmation-meta">
              <span>Pedido <strong>#{order.id.slice(0, 6).toUpperCase()}</strong></span>
              <strong>{formatCurrency(Number(order.total))}</strong>
            </div>
            <div className="message-preview">
              <div className="message-preview-heading">
                <span><MessageCircle size={16} /> WhatsApp · mensagem automática</span>
                <span className="demo-pill">PRÉVIA</span>
              </div>
              {preview ? (
                <p>{preview.message}</p>
              ) : (
                <p className="message-error">
                  Pedido registrado, mas não foi possível gerar a prévia automática:
                  {" "}{automationError || "serviço de mensagens indisponível."}
                </p>
              )}
            </div>
            <p className="confirmation-footnote">O pedido fica registrado somente neste site. Nenhuma mensagem foi enviada e nenhum pagamento foi processado.</p>
            <button className="button button-dark confirmation-button" onClick={onClose} type="button">Voltar ao cardápio</button>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

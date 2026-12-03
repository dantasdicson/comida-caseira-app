"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import { formatCurrency } from "@/components/product-card";
import type {
  CartLine,
  CheckoutDetails,
  Fulfillment,
  PaymentMethod,
} from "@/types/menu";

type CartPanelProps = {
  lines: CartLine[];
  onChangeQuantity: (key: string, quantity: number) => void;
  onRemove: (key: string) => void;
  onClose: () => void;
  onCheckout: (
    customerName: string,
    details: CheckoutDetails,
  ) => Promise<void>;
  busy: boolean;
  error: string;
};

const DELIVERY_FEE = 5;

export function CartPanel({
  lines,
  onChangeQuantity,
  onRemove,
  onClose,
  onCheckout,
  busy,
  error,
}: CartPanelProps) {
  const [customerName, setCustomerName] = useState("Cliente Demonstração");
  const [customerPhone, setCustomerPhone] = useState("84999990000");
  const [fulfillment, setFulfillment] = useState<Fulfillment>("delivery");
  const [address, setAddress] = useState("Rua Fictícia, 100");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [cashChangeFor, setCashChangeFor] = useState("");
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [busy, onClose]);

  const subtotal = useMemo(
    () =>
      lines.reduce((sum, line) => {
        const addOns = line.selectedAddOns.reduce(
          (extra, item) => extra + Number(item.price),
          0,
        );
        return sum + (Number(line.product.price) + addOns) * line.quantity;
      }, 0),
    [lines],
  );
  const deliveryFee = fulfillment === "delivery" ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  return (
    <AnimatePresence>
      <motion.div
        animate={{ opacity: 1 }}
        className="cart-backdrop"
        exit={{ opacity: 0 }}
        initial={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.aside
          aria-labelledby="cart-title"
          aria-modal="true"
          className="cart-panel"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          role="dialog"
          transition={{ type: "spring", damping: 30, stiffness: 280 }}
        >
          <header className="cart-header">
            <div className="cart-title-wrap">
              <span className="cart-icon"><ShoppingBag size={18} /></span>
              <div>
                <p className="eyebrow">SEU PEDIDO</p>
                <h2 id="cart-title">Sacola</h2>
              </div>
            </div>
            <button aria-label="Fechar sacola" className="icon-button" onClick={onClose} type="button">
              <X size={20} />
            </button>
          </header>

          <div className="cart-items">
            {lines.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={30} />
                <h3>Sua sacola está esperando</h3>
                <p>Adicione algo gostoso do cardápio para continuar.</p>
              </div>
            ) : (
              lines.map((line) => {
                const itemTotal =
                  (Number(line.product.price) +
                    line.selectedAddOns.reduce(
                      (sum, addOn) => sum + Number(addOn.price),
                      0,
                    )) *
                  line.quantity;
                return (
                  <article className="cart-line" key={line.key}>
                    <Image
                      alt=""
                      height={138}
                      src={line.product.image}
                      unoptimized
                      width={138}
                    />
                    <div className="cart-line-main">
                      <div className="cart-line-heading">
                        <h3>{line.product.name}</h3>
                        <button
                          aria-label={`Remover ${line.product.name}`}
                          className="remove-line"
                          onClick={() => onRemove(line.key)}
                          type="button"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {line.selectedAddOns.length > 0 && (
                        <p>{line.selectedAddOns.map((item) => item.name).join(", ")}</p>
                      )}
                      {line.notes && <p className="cart-note">Obs.: {line.notes}</p>}
                      <div className="cart-line-bottom">
                        <div className="mini-quantity">
                          <button
                            aria-label="Diminuir quantidade"
                            onClick={() => onChangeQuantity(line.key, line.quantity - 1)}
                            type="button"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            aria-label="Aumentar quantidade"
                            disabled={line.quantity >= 20}
                            onClick={() => onChangeQuantity(line.key, line.quantity + 1)}
                            type="button"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <strong>{formatCurrency(itemTotal)}</strong>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <form
            className="checkout"
            onSubmit={async (event) => {
              event.preventDefault();
              await onCheckout(customerName.trim(), {
                customerPhone,
                fulfillment,
                address: address.trim(),
                paymentMethod,
                cashChangeFor:
                  paymentMethod === "cash" && cashChangeFor
                    ? cashChangeFor
                    : null,
              });
            }}
          >
            {error && <div aria-live="polite" className="cart-error" role="alert">{error}</div>}
            <p className="demo-data-notice">
              Demonstração: os campos vêm preenchidos com dados fictícios. Não
              informe dados reais; nada será enviado a um restaurante ou canal.
            </p>
            <label className="checkout-name">
              <span>Nome fictício</span>
              <input
                autoComplete="given-name"
                maxLength={80}
                minLength={2}
                onChange={(event) => setCustomerName(event.target.value)}
                required
                value={customerName}
              />
            </label>
            <label className="checkout-name">
              <span>Telefone fictício</span>
              <input
                autoComplete="off"
                inputMode="tel"
                maxLength={20}
                minLength={10}
                onChange={(event) => setCustomerPhone(event.target.value)}
                required
                value={customerPhone}
              />
            </label>
            <fieldset className="fulfillment-options">
              <legend>Como prefere receber?</legend>
              <label>
                <input
                  checked={fulfillment === "delivery"}
                  onChange={() => setFulfillment("delivery")}
                  type="radio"
                  value="delivery"
                />
                <span>Entrega</span>
              </label>
              <label>
                <input
                  checked={fulfillment === "pickup"}
                  onChange={() => setFulfillment("pickup")}
                  type="radio"
                  value="pickup"
                />
                <span>Retirada no local</span>
              </label>
            </fieldset>
            {fulfillment === "delivery" && (
              <label className="checkout-name">
                <span>Endereço fictício para demonstração</span>
                <input
                  autoComplete="off"
                  maxLength={200}
                  onChange={(event) => setAddress(event.target.value)}
                  required
                  value={address}
                />
              </label>
            )}
            <label className="checkout-name">
              <span>Pagamento demonstrativo</span>
              <select
                onChange={(event) =>
                  setPaymentMethod(event.target.value as PaymentMethod)
                }
                value={paymentMethod}
              >
                <option value="pix">Pix (não processado)</option>
                <option value="card">Cartão (não processado)</option>
                <option value="cash">Dinheiro</option>
              </select>
            </label>
            {paymentMethod === "cash" && (
              <label className="checkout-name">
                <span>Troco para (opcional)</span>
                <input
                  inputMode="decimal"
                  min={total.toFixed(2)}
                  onChange={(event) => setCashChangeFor(event.target.value)}
                  placeholder={total.toFixed(2)}
                  type="number"
                  value={cashChangeFor}
                />
              </label>
            )}
            <div className="price-breakdown">
              <div className="subtotal-row">
                <span>Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <div className="subtotal-row">
                <span>Taxa demonstrativa de entrega</span>
                <strong>{formatCurrency(deliveryFee)}</strong>
              </div>
              <div className="subtotal-row total-row">
                <span>Total estimado</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
            </div>
            <p className="checkout-hint">O total é recalculado e validado pela API.</p>
            <button className="button button-dark checkout-button" disabled={!lines.length || busy} type="submit">
              {busy ? "Registrando demonstração..." : "Confirmar pedido fictício"}
              <span aria-hidden="true">→</span>
            </button>
            <p className="demo-caption">Nenhum pagamento ou mensagem é enviado.</p>
          </form>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
}

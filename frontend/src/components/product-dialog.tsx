"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Plus, X } from "lucide-react";
import Image from "next/image";
import { formatCurrency } from "@/components/product-card";
import type { AddOn, CartLine, MenuProduct } from "@/types/menu";

type ProductDialogProps = {
  product: MenuProduct | null;
  onClose: () => void;
  onAdd: (line: Omit<CartLine, "key">) => void;
};

export function ProductDialog({
  product,
  onClose,
  onAdd,
}: ProductDialogProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAddOns, setSelectedAddOns] = useState<AddOn[]>([]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setQuantity(1);
    setSelectedAddOns([]);
    setNotes("");
  }, [product]);

  useEffect(() => {
    if (!product) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [product, onClose]);

  const total = useMemo(() => {
    if (!product) return 0;
    const extras = selectedAddOns.reduce(
      (sum, addOn) => sum + Number(addOn.price),
      0,
    );
    return (Number(product.price) + extras) * quantity;
  }, [product, quantity, selectedAddOns]);

  function toggleAddOn(addOn: AddOn) {
    setSelectedAddOns((current) =>
      current.some((item) => item.id === addOn.id)
        ? current.filter((item) => item.id !== addOn.id)
        : [...current, addOn],
    );
  }

  function addToCart() {
    if (!product) return;
    onAdd({
      product,
      quantity,
      selectedAddOns,
      notes: notes.trim(),
    });
    onClose();
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          animate={{ opacity: 1 }}
          className="dialog-backdrop"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            aria-labelledby="product-dialog-title"
            aria-modal="true"
            className="product-dialog"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            role="dialog"
          >
            <div className="dialog-photo">
              <Image
                alt=""
                height={700}
                priority
                src={product.image}
                unoptimized
                width={700}
              />
              <button
                aria-label="Fechar personalização"
                className="icon-button dialog-close"
                onClick={onClose}
                type="button"
              >
                <X size={19} />
              </button>
              {product.badge && <span className="product-badge">{product.badge}</span>}
            </div>
            <div className="dialog-content">
              <div>
                <p className="eyebrow">{product.category}</p>
                <h2 id="product-dialog-title">{product.name}</h2>
                <p className="dialog-description">{product.description}</p>
              </div>
              {product.add_ons.length > 0 && (
                <fieldset className="addon-fieldset">
                  <legend>
                    Deixe do seu jeito <span>opcional</span>
                  </legend>
                  {product.add_ons.map((addOn) => {
                    const checked = selectedAddOns.some(
                      (item) => item.id === addOn.id,
                    );
                    return (
                      <label className="addon-option" key={addOn.id}>
                        <span className={`addon-check ${checked ? "is-checked" : ""}`}>
                          {checked && <Check size={14} />}
                        </span>
                        <input
                          checked={checked}
                          onChange={() => toggleAddOn(addOn)}
                          type="checkbox"
                        />
                        <span className="addon-name">{addOn.name}</span>
                        <span className="addon-price">
                          + {formatCurrency(Number(addOn.price))}
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              )}
              <label className="notes-field">
                <span>Alguma observação?</span>
                <textarea
                  maxLength={200}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Ex.: tirar cebola"
                  value={notes}
                />
                <small>{notes.length}/200</small>
              </label>
              <div className="dialog-actions">
                <div className="quantity-control" aria-label="Quantidade">
                  <button
                    aria-label="Diminuir quantidade"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    type="button"
                  >
                    <Minus size={15} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    aria-label="Aumentar quantidade"
                    disabled={quantity >= 20}
                    onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                    type="button"
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <button className="button button-dark add-to-cart" onClick={addToCart} type="button">
                  Adicionar <span>{formatCurrency(total)}</span>
                </button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import type { MenuProduct } from "@/types/menu";

type ProductCardProps = {
  product: MenuProduct;
  index: number;
  onChoose: (product: MenuProduct) => void;
};

export function ProductCard({ product, index, onChoose }: ProductCardProps) {
  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.055, 0.28) }}
      whileHover={{ y: -4 }}
    >
      <button
        aria-label={`Personalizar ${product.name}`}
        className="product-image-button"
        onClick={() => onChoose(product)}
        type="button"
      >
        <Image
          alt=""
          className="product-image"
          height={520}
          loading="lazy"
          src={product.image}
          unoptimized
          width={800}
        />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <span aria-hidden="true" className="image-open">
          <ArrowUpRight size={17} />
        </span>
      </button>
      <div className="product-copy">
        <div className="product-heading">
          <h3>{product.name}</h3>
          <span className="product-price">
            {formatCurrency(Number(product.price))}
          </span>
        </div>
        <p>{product.description}</p>
        <button
          className="product-add"
          onClick={() => onChoose(product)}
          type="button"
        >
          <Plus aria-hidden="true" size={16} />
          Personalizar
        </button>
      </div>
    </motion.article>
  );
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

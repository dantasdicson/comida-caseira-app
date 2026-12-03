"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  Clock3,
  MapPin,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { CartPanel } from "@/components/cart-panel";
import { ManagementPanel } from "@/components/management-panel";
import { formatCurrency } from "@/components/product-card";
import { ProductCard } from "@/components/product-card";
import { ProductDialog } from "@/components/product-dialog";
import { OrderConfirmation } from "@/components/order-confirmation";
import { getMenu, placeOrder, simulateWhatsApp } from "@/lib/api";
import type {
  AutomationPreview,
  CartLine,
  CheckoutDetails,
  CreatedOrder,
  MenuProduct,
} from "@/types/menu";

const categoryOrder = ["Pratos do dia"];

export default function MenuPage() {
  const [menu, setMenu] = useState<MenuProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [activeCategory, setActiveCategory] = useState(categoryOrder[0]);
  const [selectedProduct, setSelectedProduct] = useState<MenuProduct | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<CreatedOrder | null>(null);
  const [automationPreview, setAutomationPreview] =
    useState<AutomationPreview | null>(null);
  const [automationError, setAutomationError] = useState("");
  const [activeView, setActiveView] = useState<"menu" | "management">("menu");

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setMenuError("");
    try {
      const products = await getMenu();
      setMenu(products);
    } catch (error) {
      setMenuError(
        error instanceof Error ? error.message : "Não foi possível carregar o cardápio.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMenu();
  }, [loadMenu]);

  const groupedMenu = useMemo(
    () =>
      categoryOrder
        .map((category) => ({
          name: category,
          products: menu.filter(
            (product) => product.category === category && product.available,
          ),
        }))
        .filter((category) => category.products.length > 0),
    [menu],
  );
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartSubtotal = cart.reduce((sum, line) => {
    const extras = line.selectedAddOns.reduce(
      (extra, addOn) => extra + Number(addOn.price),
      0,
    );
    return sum + (Number(line.product.price) + extras) * line.quantity;
  }, 0);

  function addToCart(line: Omit<CartLine, "key">) {
    const key = [
      line.product.id,
      line.selectedAddOns
        .map((addOn) => addOn.id)
        .sort()
        .join(","),
      line.notes.toLowerCase(),
    ].join("::");
    setCart((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        return current.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + line.quantity) }
            : item,
        );
      }
      return [...current, { ...line, key }];
    });
  }

  function changeQuantity(key: string, quantity: number) {
    if (quantity < 1) {
      setCart((current) => current.filter((line) => line.key !== key));
      return;
    }
    setCart((current) =>
      current.map((line) =>
        line.key === key ? { ...line, quantity: Math.min(20, quantity) } : line,
      ),
    );
  }

  async function checkout(customerName: string, details: CheckoutDetails) {
    setCheckoutError("");
    setCheckoutBusy(true);
    try {
      const order = await placeOrder(customerName, cart, details);
      setCart([]);
      setCartOpen(false);
      setPlacedOrder(order);
      setAutomationError("");
      try {
        const preview = await simulateWhatsApp(order.id);
        setAutomationPreview(preview);
      } catch (error) {
        setAutomationPreview(null);
        setAutomationError(
          error instanceof Error
            ? error.message
            : "Não foi possível gerar a prévia da mensagem.",
        );
      }
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : "Não foi possível registrar o pedido.",
      );
    } finally {
      setCheckoutBusy(false);
    }
  }

  function closeConfirmation() {
    setPlacedOrder(null);
    setAutomationPreview(null);
    setAutomationError("");
  }

  return (
    <main>
      <div className="announcement">
        <Sparkles aria-hidden="true" size={14} />
        <span>Comida caseira, feita com carinho. Cardápio e pedidos em demonstração.</span>
        <span className="announcement-dot" />
      </div>
      <header className="site-header">
        <a aria-label="Comida Caseira das Tias, início" className="brand" href="#" onClick={() => setActiveView("menu")}>
          <Image alt="" className="brand-logo" height={70} src="/logo-comida-caseira.jpg" width={70} />
          <span className="brand-name">Comida Caseira <i>das Tias</i></span>
        </a>
        <nav aria-label="Navegação principal" className="desktop-nav">
          <a
            aria-current={activeView === "menu" ? "page" : undefined}
            className={activeView === "menu" ? "nav-active" : ""}
            href="#cardapio"
            onClick={(event) => {
              event.preventDefault();
              setActiveView("menu");
            }}
          >Cardápio</a>
          <a
            aria-current={activeView === "management" ? "page" : undefined}
            className={activeView === "management" ? "nav-active" : ""}
            href="#gestao"
            onClick={(event) => {
              event.preventDefault();
              setActiveView("management");
            }}
          >Gestão</a>
          <span className="delivery-status"><span /> DEMONSTRAÇÃO</span>
        </nav>
        {activeView === "menu" && (
          <button className="header-cart" onClick={() => setCartOpen(true)} type="button">
            <ShoppingBag size={17} />
            <span className="header-cart-label">Sua sacola</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        )}
      </header>

      {activeView === "management" ? (
        <ManagementPanel />
      ) : (
        <>
      <section aria-label="Destaque da casa" className="hero">
        <div className="hero-image" />
        <div className="hero-grain" />
        <div className="hero-content">
          <div className="hero-kicker"><span /> COMIDA CASEIRA · FEITA COM CARINHO</div>
          <h1>Tempero de casa.<br /><em>Carinho à mesa.</em></h1>
          <p>Pratos do dia com arroz, feijão, macarrão e farofa inclusos. Escolha o seu favorito.</p>
          <a className="hero-cta" href="#cardapio">
            Explorar o cardápio <ArrowDown aria-hidden="true" size={15} />
          </a>
          <p className="hero-rating">Uma experiência demonstrativa para conhecer o cardápio.</p>
        </div>
        <div className="hero-stamp"><span>DA COZINHA</span><strong>pra<br />você</strong><i>✳</i></div>
        <span className="hero-index">01 — 03</span>
      </section>

      <section className="service-strip" aria-label="Informações demonstrativas">
        <div><Clock3 size={17} /><span><strong>Entrega: R$ 5,00</strong><small>taxa demonstrativa</small></span></div>
        <span className="service-separator" />
        <div><MapPin size={17} /><span><strong>Retirada</strong><small>sem taxa demonstrativa</small></span></div>
        <span className="service-separator" />
        <div><Sparkles size={17} /><span><strong>Acompanhamentos</strong><small>inclusos nos pratos</small></span></div>
        <a href="#cardapio">Escolher meu pedido <ArrowRight size={15} /></a>
      </section>

      <section className="menu-section" id="cardapio">
        <div className="menu-intro">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> COMIDA CASEIRA</p>
            <h2>Comida de casa<br /><em>para o seu dia.</em></h2>
          </div>
          <p className="menu-intro-note">Escolha entre os pratos demonstrativos. Arroz, feijão, macarrão e farofa acompanham cada opção.</p>
        </div>
        <div className="menu-layout">
          <div className="menu-main">
            <nav aria-label="Categorias do cardápio" className="category-nav">
              {groupedMenu.map((category, index) => (
                <a
                  className={activeCategory === category.name ? "category-active" : ""}
                  href={`#${slugify(category.name)}`}
                  key={category.name}
                  onClick={() => setActiveCategory(category.name)}
                >
                  <span className="category-number">0{index + 1}</span>
                  {category.name}
                  <span className="category-size">{String(category.products.length).padStart(2, "0")}</span>
                </a>
              ))}
            </nav>
            {loading && (
              <div className="menu-state" role="status">
                <span className="loading-spinner" /> Preparando o cardápio...
              </div>
            )}
            {!loading && menuError && (
              <div className="menu-state menu-error" role="alert">
                <p>{menuError}</p>
                <button className="text-button" onClick={() => void loadMenu()} type="button">Tentar novamente</button>
              </div>
            )}
            {!loading && !menuError && groupedMenu.length === 0 && (
              <div className="menu-state">Ainda não há itens disponíveis no cardápio.</div>
            )}
            {!loading && !menuError && groupedMenu.map((category, categoryIndex) => (
              <section className="menu-category" id={slugify(category.name)} key={category.name}>
                <div className="category-heading">
                  <span className="category-heading-index">0{categoryIndex + 1}</span>
                  <h3>{category.name}</h3>
                  <span className="category-rule" />
                  <span className="category-count">{category.products.length} opções</span>
                </div>
                <div className="product-grid">
                  {category.products.map((product, index) => (
                    <ProductCard
                      index={index}
                      key={product.id}
                      onChoose={setSelectedProduct}
                      product={product}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="desktop-order-card">
            <div className="desktop-order-top">
              <span className="eyebrow">SEU PEDIDO</span>
              <span className="order-ready"><span /> aberto</span>
            </div>
            <div className="desktop-order-empty">
              <span className="empty-bag"><ShoppingBag size={21} /></span>
              <h3>Vai de qual hoje?</h3>
              <p>Monte uma sacola fictícia para conhecer o fluxo de pedidos.</p>
            </div>
            {cart.length > 0 && (
              <div className="desktop-order-summary">
                <div><span>{cartCount} {cartCount === 1 ? "item" : "itens"}</span><strong>{formatCurrency(cartSubtotal)}</strong></div>
              </div>
            )}
            <button className="button button-dark desktop-order-button" onClick={() => setCartOpen(true)} type="button">
              {cart.length ? "Ver minha sacola" : "Começar pedido"}
              <ArrowRight size={16} />
            </button>
            <p className="desktop-order-footnote"><Sparkles size={13} /> Nenhum pagamento será processado</p>
            <div className="handwritten-note">feito com<br /><em>carinho</em> <span>✳</span></div>
          </aside>
        </div>
      </section>

      <section className="closing-banner" id="sobre">
        <div className="closing-copy">
          <p className="eyebrow">DA COZINHA PARA A SUA MESA</p>
          <h2>Comida boa<br />junta <em>gente.</em></h2>
          <p>Conheça o cardápio e experimente o fluxo demonstrativo de pedidos.</p>
          <a className="closing-link" href="#cardapio">Ver o cardápio <ArrowRight size={16} /></a>
        </div>
        <div className="closing-art" aria-hidden="true"><div className="closing-ring">CASEIRA <span>✳</span> COM CARINHO</div><span className="closing-flower">✳</span><strong>feito<br />com amor</strong></div>
      </section>

      <footer className="site-footer">
        <a aria-label="Comida Caseira das Tias" className="footer-brand" href="#">
          <Image alt="" height={54} src="/logo-comida-caseira.jpg" width={54} />
          <span>Comida Caseira <i>das Tias</i></span>
        </a>
        <p>Comida caseira com carinho.</p>
        <span className="footer-location"><MapPin size={13} /> Marca demonstrativa</span>
        <small>© 2026 Comida Caseira das Tias · experiência demonstrativa</small>
      </footer>
        </>
      )}

      <AnimatePresence>
        {cartCount > 0 && !cartOpen && (
          <motion.button
            animate={{ y: 0, opacity: 1 }}
            className="mobile-cart-bar"
            exit={{ y: 30, opacity: 0 }}
            initial={{ y: 30, opacity: 0 }}
            onClick={() => setCartOpen(true)}
            type="button"
          >
            <span className="mobile-cart-count">{cartCount}</span>
            <span>Ver sacola</span>
            <strong>{formatCurrency(cartSubtotal)}</strong>
          </motion.button>
        )}
      </AnimatePresence>

      <ProductDialog
        onAdd={addToCart}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />
      {cartOpen && (
        <CartPanel
          busy={checkoutBusy}
          error={checkoutError}
          lines={cart}
          onChangeQuantity={changeQuantity}
          onCheckout={checkout}
          onClose={() => {
            setCartOpen(false);
            setCheckoutError("");
          }}
          onRemove={(key) => setCart((current) => current.filter((line) => line.key !== key))}
        />
      )}
      <OrderConfirmation
        automationError={automationError}
        onClose={closeConfirmation}
        order={placedOrder}
        preview={automationPreview}
      />
      {checkoutError && !cartOpen && (
        <div aria-live="polite" className="toast-error" role="alert">
          {checkoutError}
          <button aria-label="Fechar aviso" onClick={() => setCheckoutError("")} type="button">×</button>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{cartCount} itens na sacola</span>
    </main>
  );
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

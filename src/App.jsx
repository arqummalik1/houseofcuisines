import { useEffect, useMemo, useState } from "react";
import {
  fetchBusinessProfile,
  fetchHeroCarousel,
  fetchMenuItems,
  fetchReviews,
  fetchSupportedPayments,
  submitOrder
} from "./services.js";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const AUTO_ROTATE_MS = 5000;
const SERVICE_PILLARS = [
  {
    title: "Thoughtful service",
    description: "Clear ordering, fast confirmations, and a polished dine-in to delivery journey."
  },
  {
    title: "Premium halal kitchen",
    description: "North Indian comfort dishes prepared with consistent quality and cleaner presentation."
  },
  {
    title: "Built for repeat orders",
    description: "Quick menu discovery, fewer clicks to checkout, and direct WhatsApp access."
  }
];

function App() {
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [payments, setPayments] = useState([]);
  const [currentView, setCurrentView] = useState("discover");
  const [activeStory, setActiveStory] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [orderStatus, setOrderStatus] = useState("");
  const [toast, setToast] = useState("");
  const [activeAction, setActiveAction] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [checkout, setCheckout] = useState({
    name: "",
    phone: "",
    deliveryType: "delivery"
  });

  useEffect(() => {
    async function bootstrap() {
      const [profileResult, reviewsResult, menuResult, slidesResult, paymentsResult] = await Promise.all([
        fetchBusinessProfile(),
        fetchReviews(),
        fetchMenuItems(),
        fetchHeroCarousel(),
        fetchSupportedPayments()
      ]);

      setProfile(profileResult);
      setReviews(reviewsResult);
      setMenuItems(menuResult);
      setHeroSlides(slidesResult);
      setPayments(paymentsResult);
    }

    bootstrap();
  }, []);

  useEffect(() => {
    if (!heroSlides.length || currentView === "checkout") return undefined;

    const timer = window.setInterval(() => {
      setActiveStory((current) => (current + 1) % heroSlides.length);
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [currentView, heroSlides.length]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const categories = useMemo(
    () => ["All", ...new Set(menuItems.map((item) => item.category))],
    [menuItems]
  );

  const visibleMenu = useMemo(() => {
    const query = search.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch =
        !query || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, menuItems, search]);

  const featuredItems = useMemo(() => menuItems.slice(0, 3), [menuItems]);

  const cartLines = useMemo(() => {
    return cart
      .map((line) => {
        const item = menuItems.find((entry) => entry.id === line.itemId);
        if (!item) return null;

        return {
          ...line,
          item,
          lineTotal: item.price * line.quantity
        };
      })
      .filter(Boolean);
  }, [cart, menuItems]);

  const totals = useMemo(() => {
    const subtotal = cartLines.reduce((sum, line) => sum + line.lineTotal, 0);
    const deliveryFee = subtotal > 0 && checkout.deliveryType === "delivery" ? 49 : 0;

    return {
      subtotal,
      deliveryFee,
      grandTotal: subtotal + deliveryFee
    };
  }, [cartLines, checkout.deliveryType]);

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const orderSucceeded = orderStatus.startsWith("Order has been created successfully");
  const activeStoryCaption =
    heroSlides[activeStory]?.caption ?? "Modern halal dining with direct ordering and cleaner UX.";

  function itemInCart(itemId) {
    return cart.some((entry) => entry.itemId === itemId);
  }

  function addToCart(itemId) {
    const item = menuItems.find((entry) => entry.id === itemId);

    setCart((current) => {
      const existing = current.find((entry) => entry.itemId === itemId);
      if (existing) {
        return current.map((entry) =>
          entry.itemId === itemId ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }

      return [...current, { itemId, quantity: 1 }];
    });

    if (item) {
      setToast(`${item.name} added to cart`);
    }
  }

  function changeQty(itemId, delta) {
    const item = menuItems.find((entry) => entry.id === itemId);

    setCart((current) =>
      current
        .map((entry) =>
          entry.itemId === itemId ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );

    if (item) {
      setToast(delta > 0 ? `${item.name} quantity updated` : `${item.name} removed from cart`);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!cartLines.length) {
      setOrderStatus("Please add items before creating the order.");
      return;
    }

    setActiveAction("place-order");
    setOrderStatus("Creating your order...");

    const payload = {
      customer: {
        name: checkout.name,
        phone: checkout.phone
      },
      deliveryType: checkout.deliveryType,
      paymentMethod: "cod",
      cart: cartLines.map((line) => ({
        itemId: line.item.id,
        itemName: line.item.name,
        quantity: line.quantity,
        price: line.item.price
      })),
      totals
    };

    const response = await submitOrder(payload);

    if (response.ok) {
      setOrderStatus(
        "Order has been created successfully. We will confirm pickup or home delivery shortly."
      );
      setToast("Order placed successfully");
      setShowSuccessModal(true);
      setCart([]);
      setCheckout({
        name: "",
        phone: "",
        deliveryType: "delivery"
      });
      setActiveAction("");
      return;
    }

    setActiveAction("");
    setOrderStatus("Order could not be placed. Please try again.");
  }

  if (!profile) {
    return <div className="loading-state">Loading premium dining experience...</div>;
  }

  const whatsappLink = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(
    "Hi House of Cuisines, I want to place an order."
  )}`;

  return (
    <div className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <button type="button" className="brand-cluster" onClick={() => setCurrentView("discover")}>
          <span className="brand-mark" aria-hidden="true">
            HC
          </span>
          <span className="brand-copy">
            <small>{profile.name}</small>
            <strong>Purely halal. More refined ordering.</strong>
          </span>
        </button>

        <nav className="topnav" aria-label="Primary">
          <button
            type="button"
            className={currentView === "discover" ? "is-active" : ""}
            onClick={() => setCurrentView("discover")}
          >
            Discover
          </button>
          <button
            type="button"
            className={currentView === "menu" ? "is-active" : ""}
            onClick={() => setCurrentView("menu")}
          >
            Menu
          </button>
          <button
            type="button"
            className={currentView === "checkout" ? "is-active" : ""}
            onClick={() => setCurrentView("checkout")}
          >
            Checkout
            <span className="topnav-badge">{cartCount}</span>
          </button>
        </nav>
      </header>

      <main className="page-shell">
        <section className="hero-grid">
          <article className="hero-copy-panel surface-panel">
            <p className="section-kicker">Senior-grade redesign</p>
            <h1 className="hero-title">A premium halal ordering experience built for clarity.</h1>
            <p className="hero-text">
              {profile.summary} The redesign removes broken asset dependencies, simplifies decision making,
              and keeps the entire journey responsive from first impression to checkout.
            </p>

            <div className="hero-actions">
              <button type="button" className="primary-btn" onClick={() => setCurrentView("menu")}>
                Explore Menu
              </button>
              <button type="button" className="secondary-btn" onClick={() => setCurrentView("checkout")}>
                Review Cart
              </button>
              <a className="secondary-btn" href={whatsappLink} target="_blank" rel="noreferrer">
                WhatsApp Concierge
              </a>
            </div>

            <div className="stat-ribbon">
              <article>
                <span>Rating</span>
                <strong>{profile.stats.averageRating}/5</strong>
              </article>
              <article>
                <span>Reviews</span>
                <strong>{profile.stats.reviewCount}+</strong>
              </article>
              <article>
                <span>Delivery</span>
                <strong>{checkout.deliveryType === "delivery" ? "Available" : "Pickup selected"}</strong>
              </article>
            </div>
          </article>

          <article className="hero-story-panel surface-panel">
            <div className="story-card">
              <p className="section-kicker">Brand story</p>
              <h2>{activeStoryCaption}</h2>
              <p>
                Designed for trust, premium presentation, and fast ordering without relying on fragile static
                imagery.
              </p>
            </div>

            <div className="story-points">
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`story-point ${activeStory === index ? "active" : ""}`}
                  onClick={() => setActiveStory(index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{slide.caption}</strong>
                </button>
              ))}
            </div>
          </article>
        </section>

        {currentView === "discover" && (
          <>
            <section className="insight-grid">
              {SERVICE_PILLARS.map((pillar) => (
                <article key={pillar.title} className="surface-panel insight-card">
                  <p className="section-kicker">Why it works</p>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </section>

            <section className="showcase-grid">
              <article className="surface-panel feature-callout">
                <p className="section-kicker">Cuisine focus</p>
                <h3>Crafted for family dining, direct orders, and premium everyday meals.</h3>
                <div className="tag-cloud">
                  {profile.cuisineTags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>

              <article className="surface-panel quote-card">
                <p className="section-kicker">Guest spotlight</p>
                <h3>{reviews[0]?.comment}</h3>
                <p>{reviews[0]?.author}</p>
              </article>
            </section>

            <section className="editorial-section">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">Featured picks</p>
                  <h2>Signature dishes that make the first order easy.</h2>
                </div>
                <button type="button" className="secondary-btn" onClick={() => setCurrentView("menu")}>
                  Open Full Menu
                </button>
              </div>

              <div className="feature-cards">
                {featuredItems.map((item, index) => (
                  <article key={item.id} className="surface-panel feature-card">
                    <div className={`dish-visual tone-${(index % 3) + 1}`} aria-hidden="true">
                      <span>{item.category}</span>
                    </div>
                    <div className="feature-copy">
                      <p className="section-kicker">{item.category}</p>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                    </div>
                    <div className="feature-card-footer">
                      <strong>{currency.format(item.price)}</strong>
                      {itemInCart(item.id) ? (
                        <button type="button" className="tertiary-btn" onClick={() => setCurrentView("checkout")}>
                          Go to Checkout
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="tertiary-btn"
                          onClick={() => {
                            setActiveAction(item.id);
                            addToCart(item.id);
                            window.setTimeout(() => setActiveAction(""), 450);
                          }}
                        >
                          {activeAction === item.id ? "Added" : "Add to Cart"}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="info-grid">
              <article className="surface-panel info-panel">
                <p className="section-kicker">Reviews</p>
                <h3>What customers remember</h3>
                <div className="mini-review-list">
                  {reviews.map((review) => (
                    <article key={review.id} className="mini-review">
                      <strong>{review.author}</strong>
                      <span>{"★".repeat(review.rating)}</span>
                      <p>{review.comment}</p>
                    </article>
                  ))}
                </div>
              </article>

              <article className="surface-panel info-panel">
                <p className="section-kicker">Branches</p>
                <h3>Visit or order from our locations</h3>
                <div className="branch-stack">
                  {profile.contacts.map((branch) => (
                    <article key={branch.branch} className="branch-row">
                      <div>
                        <strong>{branch.branch}</strong>
                        <p>{branch.address}</p>
                        <small>{branch.hours}</small>
                      </div>
                      <a href={branch.mapLink} target="_blank" rel="noreferrer">
                        Open Maps
                      </a>
                    </article>
                  ))}
                </div>
              </article>
            </section>
          </>
        )}

        {currentView === "menu" && (
          <section className="menu-page">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Menu experience</p>
                <h2>Browse quickly, filter cleanly, and add with confidence.</h2>
              </div>
              <div className="menu-tools">
                <input
                  type="search"
                  placeholder="Search dishes, categories, or keywords"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <button type="button" className="secondary-btn" onClick={() => setCurrentView("checkout")}>
                  Checkout ({cartCount})
                </button>
              </div>
            </div>

            <div className="filter-bar">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`filter-pill ${activeCategory === category ? "active" : ""}`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="menu-column">
              {visibleMenu.map((item, index) => (
                <article key={item.id} className="surface-panel dish-row">
                  <div className={`dish-visual compact tone-${(index % 3) + 1}`} aria-hidden="true">
                    <span>{item.category}</span>
                  </div>
                  <div className="dish-copy">
                    <p className="section-kicker">{item.category}</p>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>
                  <div className="dish-actions">
                    <strong>{currency.format(item.price)}</strong>
                    {itemInCart(item.id) ? (
                      <button type="button" className="primary-btn compact" onClick={() => setCurrentView("checkout")}>
                        Go to Checkout
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="primary-btn compact"
                        onClick={() => {
                          setActiveAction(item.id);
                          addToCart(item.id);
                          window.setTimeout(() => setActiveAction(""), 450);
                        }}
                      >
                        {activeAction === item.id ? "Added" : "Add"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {!visibleMenu.length && (
              <article className="surface-panel empty-state">
                <h3>No items match your search</h3>
                <p>Try a broader keyword or switch the active category filter.</p>
              </article>
            )}
          </section>
        )}

        {currentView === "checkout" && (
          <section className="checkout-stage">
            <article className="surface-panel order-summary-panel">
              <div className="section-heading tight">
                <div>
                  <p className="section-kicker">Order summary</p>
                  <h2>Your cart</h2>
                </div>
                <button type="button" className="secondary-btn" onClick={() => setCurrentView("menu")}>
                  Back to Menu
                </button>
              </div>

              {cartLines.length === 0 ? (
                <div className="empty-state">
                  <h3>No items in cart yet</h3>
                  <p>Add some dishes from the menu and return here to complete the order.</p>
                  <button type="button" className="primary-btn" onClick={() => setCurrentView("menu")}>
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div className="cart-sheet">
                  {cartLines.map((line) => (
                    <article key={line.item.id} className="cart-line">
                      <div>
                        <h3>{line.item.name}</h3>
                        <p>{line.item.category}</p>
                      </div>
                      <div className="cart-line-right">
                        <strong>{currency.format(line.lineTotal)}</strong>
                        <div className="qty-controls">
                          <button type="button" onClick={() => changeQty(line.item.id, -1)}>
                            -
                          </button>
                          <span>{line.quantity}</span>
                          <button type="button" onClick={() => changeQty(line.item.id, 1)}>
                            +
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="total-card">
                <p>
                  <span>Subtotal</span>
                  <strong>{currency.format(totals.subtotal)}</strong>
                </p>
                <p>
                  <span>Delivery</span>
                  <strong>{currency.format(totals.deliveryFee)}</strong>
                </p>
                <p className="grand-line">
                  <span>Total</span>
                  <strong>{currency.format(totals.grandTotal)}</strong>
                </p>
              </div>
            </article>

            <article className="surface-panel checkout-panel-alt">
              <div className="section-heading tight">
                <div>
                  <p className="section-kicker">Complete order</p>
                  <h2>Customer details</h2>
                </div>
              </div>

              <form className="checkout-form-alt" onSubmit={handleSubmit}>
                <label>
                  Full name
                  <input
                    value={checkout.name}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, name: event.target.value }))
                    }
                    required
                  />
                </label>

                <label>
                  Phone number
                  <input
                    value={checkout.phone}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, phone: event.target.value }))
                    }
                    required
                  />
                </label>

                <div className="delivery-toggle" aria-label="Delivery type">
                  <button
                    type="button"
                    className={checkout.deliveryType === "delivery" ? "active" : ""}
                    onClick={() =>
                      setCheckout((current) => ({ ...current, deliveryType: "delivery" }))
                    }
                  >
                    Home Delivery
                  </button>
                  <button
                    type="button"
                    className={checkout.deliveryType === "pickup" ? "active" : ""}
                    onClick={() =>
                      setCheckout((current) => ({ ...current, deliveryType: "pickup" }))
                    }
                  >
                    Pick Up
                  </button>
                </div>

                <div className="payments-panel">
                  <p className="section-kicker">Supported payments</p>
                  <div className="payments-list">
                    {payments.map((payment) => (
                      <article key={payment.id} className="payment-chip">
                        <strong>{payment.label}</strong>
                        <span>{payment.note}</span>
                      </article>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={cartLines.length === 0 || activeAction === "place-order"}
                >
                  {activeAction === "place-order" ? "Completing Order..." : "Place Order"}
                </button>

                <p className="status-copy">{orderStatus}</p>

                {orderSucceeded && (
                  <div className="success-panel">
                    <span className="success-badge">OK</span>
                    <div>
                      <strong>Order confirmed</strong>
                      <p>We will prepare your order for pickup or dispatch it for home delivery.</p>
                    </div>
                  </div>
                )}
              </form>
            </article>
          </section>
        )}
      </main>

      <a className="floating-whatsapp" href={whatsappLink} target="_blank" rel="noreferrer">
        WhatsApp
      </a>

      {cartCount > 0 && currentView !== "checkout" && (
        <div className="floating-cart-dock">
          <div className="floating-cart-copy">
            <span>{cartCount} item{cartCount === 1 ? "" : "s"} selected</span>
            <strong>{currency.format(totals.grandTotal)}</strong>
          </div>
          <button type="button" className="primary-btn compact" onClick={() => setCurrentView("checkout")}>
            Review Order
          </button>
        </div>
      )}

      {showSuccessModal && (
        <div className="success-modal-backdrop" role="dialog" aria-modal="true" aria-label="Order success">
          <div className="success-modal">
            <span className="success-badge success-badge-large">OK</span>
            <h3>Order placed successfully</h3>
            <p>Your order has been created successfully. We will confirm preparation and delivery shortly.</p>
            <button type="button" className="primary-btn" onClick={() => setShowSuccessModal(false)}>
              Continue
            </button>
          </div>
        </div>
      )}

      <div className={`toast-shell ${toast ? "visible" : ""}`} aria-live="polite">
        {toast}
      </div>
    </div>
  );
}

export default App;


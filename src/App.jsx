import { useEffect, useMemo, useState } from "react";
import {
  fetchBusinessProfile,
  fetchHeroCarousel,
  fetchMenuItems,
  fetchReviews,
  submitOrder
} from "./services.js";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const AUTO_SLIDE_MS = 5000;

function App() {
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [currentView, setCurrentView] = useState("discover");
  const [activeSlide, setActiveSlide] = useState(0);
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
      const [profileResult, reviewsResult, menuResult, slidesResult] = await Promise.all(
        [
          fetchBusinessProfile(),
          fetchReviews(),
          fetchMenuItems(),
          fetchHeroCarousel()
        ]
      );
      setProfile(profileResult);
      setReviews(reviewsResult);
      setMenuItems(menuResult);
      setHeroSlides(slidesResult);
    }
    bootstrap();
  }, []);

  useEffect(() => {
    if (!heroSlides.length || currentView === "cart") return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [heroSlides, currentView]);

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
    return menuItems.filter((item) => {
      const categoryMatch = activeCategory === "All" || item.category === activeCategory;
      const query = `${item.name} ${item.description}`.toLowerCase();
      const searchMatch = search.trim().length === 0 || query.includes(search.toLowerCase());
      return categoryMatch && searchMatch;
    });
  }, [activeCategory, menuItems, search]);

  const featuredItems = useMemo(() => menuItems.slice(0, 3), [menuItems]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, line) => {
      const item = menuItems.find((entry) => entry.id === line.itemId);
      if (!item) return sum;
      return sum + item.price * line.quantity;
    }, 0);

    const deliveryFee = subtotal > 0 && checkout.deliveryType === "delivery" ? 49 : 0;
    return {
      subtotal,
      deliveryFee,
      grandTotal: subtotal + deliveryFee
    };
  }, [cart, checkout.deliveryType, menuItems]);

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const orderSucceeded = orderStatus.startsWith("Order has been created successfully");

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

    if (cart.length === 0) {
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
      cart: cart.map((line) => {
        const item = menuItems.find((entry) => entry.id === line.itemId);
        return {
          itemId: item.id,
          itemName: item.name,
          quantity: line.quantity,
          price: item.price
        };
      }),
      totals
    };

    const response = await submitOrder(payload);

    if (response.ok) {
      setOrderStatus(
        "Order has been created successfully. You can pick up from the restaurant or choose home delivery."
      );
      setToast("Order has been created successfully");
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
    return <div className="loading-state">Loading new experience...</div>;
  }

  const whatsappLink = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(
    "Hi House of Cuisines, I want to place an order."
  )}`;
  const isCartView = currentView === "cart";

  return (
    <div className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <button type="button" className="brand-cluster" onClick={() => setCurrentView("discover")}>
          <img src="/HOC.webp" alt="House of Cuisines logo" className="brand-logo" />
          <span>
            <small>House of Cuisines</small>
            <strong>Purely Halal</strong>
          </span>
        </button>

        <nav className="topnav">
          <button type="button" onClick={() => setCurrentView("discover")}>
            Discover
          </button>
          <button type="button" onClick={() => setCurrentView("menu")}>
            Menu
          </button>
          <button type="button" onClick={() => setCurrentView("cart")}>
            Cart
            <span className="topnav-badge">{cartCount}</span>
          </button>
        </nav>
      </header>

      <main className="page-shell">
        {!isCartView && (
          <>
            <section className="hero-grid">
              <article className="hero-panel hero-copy-panel">
                <p className="section-kicker">Restaurant chain experience</p>
                <h1 className="hero-title">A new look for modern halal dining.</h1>
                <p className="hero-text">{profile.summary}</p>

                <div className="hero-actions">
                  <button type="button" className="primary-btn" onClick={() => setCurrentView("menu")}>
                    Order Now
                  </button>
                  <a className="secondary-btn" href={whatsappLink} target="_blank" rel="noreferrer">
                    WhatsApp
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
                    <span>Contact</span>
                    <strong>{profile.contacts[0].phone}</strong>
                  </article>
                </div>
              </article>

              <article className="hero-panel visual-panel">
                <div
                  className="hero-image"
                  style={{ backgroundImage: `url(${heroSlides[activeSlide]?.image ?? "/houseOfCuisines.webp"})` }}
                >
                  <div className="hero-overlay-card">
                    <p className="section-kicker">Now Showing</p>
                    <h2>{heroSlides[activeSlide]?.caption}</h2>
                  </div>
                </div>
                <div className="hero-thumbs">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      className={`thumb-card ${activeSlide === index ? "active" : ""}`}
                      onClick={() => setActiveSlide(index)}
                    >
                      <img src={slide.image} alt={slide.caption} />
                      <span>{slide.caption}</span>
                    </button>
                  ))}
                </div>
              </article>
            </section>

            {currentView === "discover" && (
              <>
                <section className="showcase-grid">
                  <article className="showcase-card feature-callout">
                    <p className="section-kicker">Why people choose us</p>
                    <h3>Premium interiors, clean halal kitchen, fast direct ordering.</h3>
                    <div className="tag-cloud">
                      {profile.cuisineTags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </article>

                  <article className="showcase-card image-card">
                    <img src="/HOCuisines.webp" alt="Restaurant presentation" />
                  </article>

                  <article className="showcase-card review-spotlight">
                    <p className="section-kicker">Guest love</p>
                    <h3>{reviews[0]?.comment}</h3>
                    <p>{reviews[0]?.author}</p>
                  </article>
                </section>

                <section className="editorial-section">
                  <div className="section-heading">
                    <div>
                      <p className="section-kicker">Featured picks</p>
                      <h2>Signature dishes worth opening the menu for.</h2>
                    </div>
                    <button type="button" className="secondary-btn" onClick={() => setCurrentView("menu")}>
                      See Full Menu
                    </button>
                  </div>

                  <div className="feature-cards">
                    {featuredItems.map((item) => (
                      <article key={item.id} className="feature-card">
                        <img src={item.image} alt={item.name} />
                        <div>
                          <p className="section-kicker">{item.category}</p>
                          <h3>{item.name}</h3>
                          <p>{item.description}</p>
                        </div>
                        <div className="feature-card-footer">
                          <strong>{currency.format(item.price)}</strong>
                          {itemInCart(item.id) ? (
                            <button
                              type="button"
                              className="tertiary-btn"
                              onClick={() => setCurrentView("cart")}
                            >
                              Go to Cart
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
                              {activeAction === item.id ? "Added" : "Add"}
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="info-grid">
                  <article className="info-panel">
                    <p className="section-kicker">Reviews</p>
                    <h3>What customers say</h3>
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

                  <article className="info-panel">
                    <p className="section-kicker">Branches</p>
                    <h3>Visit or order from our locations</h3>
                    <div className="branch-stack">
                      {profile.contacts.map((branch) => (
                        <article key={branch.branch} className="branch-row">
                          <div>
                            <strong>{branch.branch}</strong>
                            <p>{branch.address}</p>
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
                    <p className="section-kicker">Order flow</p>
                    <h2>Build your order with a cleaner menu experience.</h2>
                  </div>
                  <div className="menu-tools">
                    <input
                      type="search"
                      placeholder="Search dishes..."
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    <button type="button" className="secondary-btn" onClick={() => setCurrentView("cart")}>
                      View Cart ({cartCount})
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

                <div className="menu-layout">
                  <div className="menu-column">
                    {visibleMenu.map((item) => (
                      <article key={item.id} className="dish-row">
                        <img src={item.image} alt={item.name} />
                        <div className="dish-copy">
                          <p className="section-kicker">{item.category}</p>
                          <h3>{item.name}</h3>
                          <p>{item.description}</p>
                        </div>
                        <div className="dish-actions">
                          <strong>{currency.format(item.price)}</strong>
                          {itemInCart(item.id) ? (
                            <button
                              type="button"
                              className="primary-btn compact"
                              onClick={() => setCurrentView("cart")}
                            >
                              Go to Cart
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
                </div>

                {cartCount > 0 && (
                  <div className="floating-cart-dock">
                    <div className="floating-cart-copy">
                      <span>{cartCount} item{cartCount === 1 ? "" : "s"} in cart</span>
                      <strong>{currency.format(totals.grandTotal)}</strong>
                    </div>
                    <button type="button" className="primary-btn compact" onClick={() => setCurrentView("cart")}>
                      Go to Cart
                    </button>
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {isCartView && (
          <section className="checkout-stage">
            <article className="order-summary-panel full-width-cart-panel">
              <div className="section-heading tight">
                <div>
                  <p className="section-kicker">Order summary</p>
                  <h2>Your cart</h2>
                </div>
                <button type="button" className="secondary-btn" onClick={() => setCurrentView("menu")}>
                  Back To Menu
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="empty-state">
                  <h3>No items in cart yet</h3>
                  <p>Add some dishes from the menu and come back here to complete the order.</p>
                  <button type="button" className="primary-btn" onClick={() => setCurrentView("menu")}>
                    Open Menu
                  </button>
                </div>
              ) : (
                <div className="cart-sheet">
                  {cart.map((line) => {
                    const item = menuItems.find((entry) => entry.id === line.itemId);
                    return (
                      <article key={line.itemId} className="cart-line">
                        <div>
                          <h3>{item.name}</h3>
                          <p>{currency.format(item.price)} each</p>
                        </div>
                        <div className="cart-line-right">
                          <strong>{currency.format(item.price * line.quantity)}</strong>
                          <div className="qty-controls">
                            <button type="button" onClick={() => changeQty(item.id, -1)}>
                              -
                            </button>
                            <span>{line.quantity}</span>
                            <button type="button" onClick={() => changeQty(item.id, 1)}>
                              +
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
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

            <article className="checkout-panel-alt">
              <div className="section-heading tight">
                <div>
                  <p className="section-kicker">Complete order</p>
                  <h2>Customer details</h2>
                </div>
              </div>

              <form className="checkout-form-alt" onSubmit={handleSubmit}>
                <label>
                  Full Name
                  <input
                    value={checkout.name}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, name: event.target.value }))
                    }
                    required
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    value={checkout.phone}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, phone: event.target.value }))
                    }
                    required
                  />
                </label>

                <div className="delivery-toggle">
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

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={cart.length === 0 || activeAction === "place-order"}
                >
                  {activeAction === "place-order" ? "Completing Order..." : "Pay and Complete Order"}
                </button>

                <p className="status-copy">{orderStatus}</p>
                {orderSucceeded && (
                  <div className="success-panel">
                    <span className="success-badge">OK</span>
                    <div>
                      <strong>Order confirmed</strong>
                      <p>You can pick up from the restaurant or choose home delivery.</p>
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

      {showSuccessModal && (
        <div className="success-modal-backdrop" role="dialog" aria-modal="true" aria-label="Order success">
          <div className="success-modal">
            <span className="success-badge success-badge-large">OK</span>
            <h3>Order Placed Successfully</h3>
            <p>Your order has been created successfully. We will prepare it for pickup or home delivery.</p>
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


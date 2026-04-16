import {
  businessProfile,
  heroCarouselImages,
  menuItems,
  reviewList,
  supportedPayments
} from "./data.js";

const SIMULATED_DELAY_MS = 180;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchBusinessProfile() {
  await sleep(SIMULATED_DELAY_MS);
  return structuredClone(businessProfile);
}

export async function fetchMenuItems() {
  await sleep(SIMULATED_DELAY_MS);
  return structuredClone(menuItems);
}

export async function fetchReviews() {
  await sleep(SIMULATED_DELAY_MS);
  return structuredClone(reviewList);
}

export async function fetchHeroCarousel() {
  await sleep(SIMULATED_DELAY_MS);
  return structuredClone(heroCarouselImages);
}

export async function fetchSupportedPayments() {
  await sleep(SIMULATED_DELAY_MS);
  return structuredClone(supportedPayments);
}

export async function submitOrder(orderPayload) {
  await sleep(240);

  const history = JSON.parse(localStorage.getItem("hoc-demo-orders") ?? "[]");
  const orderRecord = {
    id: `HOC-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...orderPayload
  };
  history.push(orderRecord);
  localStorage.setItem("hoc-demo-orders", JSON.stringify(history));

  return {
    ok: true,
    orderId: orderRecord.id,
    estimatedMinutes: orderPayload.deliveryType === "pickup" ? 20 : 42,
    paymentStatus: orderPayload.paymentMethod === "cod" ? "pending-on-delivery" : "authorized-demo"
  };
}


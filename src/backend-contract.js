/**
 * Backend integration contract for future production APIs.
 * Replace mock service functions in services.js with real HTTP calls
 * while preserving these request/response shapes.
 */

export const apiContract = {
  getBusinessProfile: {
    method: "GET",
    path: "/api/v1/business/profile",
    response: {
      name: "string",
      tagline: "string",
      summary: "string",
      contacts: [
        {
          branch: "string",
          phone: "string",
          address: "string",
          hours: "string",
          mapLink: "string"
        }
      ],
      stats: {
        averageRating: "number",
        reviewCount: "number"
      }
    }
  },
  getMenuItems: {
    method: "GET",
    path: "/api/v1/menu/items",
    response: [
      {
        id: "string",
        name: "string",
        category: "string",
        price: "number",
        description: "string",
        image: "string"
      }
    ]
  },
  getReviews: {
    method: "GET",
    path: "/api/v1/reviews",
    response: [
      {
        id: "string",
        author: "string",
        rating: "number",
        comment: "string"
      }
    ]
  },
  createOrder: {
    method: "POST",
    path: "/api/v1/orders",
    request: {
      customer: {
        name: "string",
        phone: "string",
        address: "string"
      },
      deliveryType: "'delivery' | 'pickup'",
      paymentMethod: "'upi' | 'card' | 'cod'",
      cart: [
        {
          itemId: "string",
          itemName: "string",
          quantity: "number",
          price: "number"
        }
      ],
      totals: {
        subtotal: "number",
        deliveryFee: "number",
        grandTotal: "number"
      }
    },
    response: {
      ok: "boolean",
      orderId: "string",
      estimatedMinutes: "number",
      paymentStatus: "'authorized-demo' | 'pending-on-delivery'"
    }
  }
};


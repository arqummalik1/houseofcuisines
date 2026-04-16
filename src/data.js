export const businessProfile = {
  name: "House of Cuisines",
  tagline: "A modern halal restaurant chain serving grills, curries, biryanis, and more.",
  cuisineTags: ["Halal Kitchen", "Family Dining", "Premium Grills", "Fast Delivery"],
  whatsappNumber: "916000000001",
  summary:
    "House of Cuisines offers a full halal dining experience with rich North Indian flavors, tandoor specialties, and fusion comfort food across branches including Bathindi.",
  contacts: [
    {
      branch: "Bathindi Branch",
      phone: "+91 60000 00001",
      address: "Main Road, Bathindi, Jammu",
      hours: "11:00 AM - 11:30 PM",
      mapLink: "https://maps.google.com/?q=Bathindi+Jammu"
    },
    {
      branch: "Central Kitchen Desk",
      phone: "+91 60000 00002",
      address: "Jammu City (Service Desk)",
      hours: "10:00 AM - 12:00 AM",
      mapLink: "https://maps.google.com/?q=Jammu"
    }
  ],
  stats: {
    averageRating: 4.5,
    reviewCount: 186
  }
};

export const heroCarouselImages = [
  {
    id: "c1",
    image: "/houseOfCuisines.webp",
    caption: "Premium dining spaces with elegant ambience"
  },
  {
    id: "c2",
    image: "/HOCuisines.webp",
    caption: "Signature house specials with modern presentation"
  },
  {
    id: "c3",
    image: "/unnamed.webp",
    caption: "Family-friendly seating and rapid service flow"
  }
];

export const reviewList = [
  {
    id: "r1",
    author: "Afaq M.",
    rating: 5,
    comment: "Excellent halal food quality and generous portions. The grilled platter was a highlight."
  },
  {
    id: "r2",
    author: "Sana R.",
    rating: 4,
    comment: "Loved the ambiance and service speed. Biryani had strong aroma and balanced spice."
  },
  {
    id: "r3",
    author: "Irfan K.",
    rating: 5,
    comment: "Reliable family place with consistent taste and very good mocktails."
  },
  {
    id: "r4",
    author: "Zoya T.",
    rating: 4,
    comment: "Great value for money. Fast takeaway packing and cooperative staff."
  }
];

export const menuItems = [
  {
    id: "m1",
    name: "Royal Chicken Biryani",
    category: "Biryani",
    price: 320,
    description: "Dum-cooked basmati rice with saffron, caramelized onions, and tender halal chicken.",
    image: "/houseOfCuisines.webp"
  },
  {
    id: "m2",
    name: "Mutton Seekh Kebab",
    category: "Kebabs",
    price: 380,
    description: "Charcoal grilled minced mutton seekh with signature spice blend.",
    image: "/HOCuisines.webp"
  },
  {
    id: "m3",
    name: "Butter Chicken Deluxe",
    category: "Curries",
    price: 360,
    description: "Creamy tomato gravy with smoked tandoori chicken chunks.",
    image: "/unnamed.webp"
  },
  {
    id: "m4",
    name: "Paneer Tikka Sizzler",
    category: "Starters",
    price: 290,
    description: "Marinated paneer cubes grilled with capsicum and onions.",
    image: "/HOC.webp"
  },
  {
    id: "m5",
    name: "Zafran Shahi Falooda",
    category: "Desserts",
    price: 210,
    description: "Rose milk, falooda sev, basil seeds, dry fruits, and saffron ice cream.",
    image: "/houseOfCuisines.webp"
  },
  {
    id: "m6",
    name: "Green Mint Mojito",
    category: "Beverages",
    price: 140,
    description: "Refreshing mint, lime, and soda cooler with crushed ice.",
    image: "/HOCuisines.webp"
  }
];

export const supportedPayments = [
  { id: "upi", label: "UPI", note: "Instant UPI payment" },
  { id: "card", label: "Credit / Debit Card", note: "Card details demo checkout" },
  { id: "cod", label: "Cash on Delivery", note: "Pay when order arrives" }
];


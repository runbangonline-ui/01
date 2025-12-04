const PLACEHOLDER_IMAGE = "https://placehold.co/600x400?text=Industrial+Connector+Terminal";

export const FAKE_PRODUCTS = Array.from({ length: 10 }).map((_, i) => ({
  id: i + 1,
  name: `Industrial Connector Terminal #${i + 1}`,
  image: PLACEHOLDER_IMAGE,
  price: (Math.random() * 34 + 5).toFixed(2),
  rating: (Math.random() * 2 + 3).toFixed(1),
}));

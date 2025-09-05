export interface Product {
  id: string
  name: string
  category: string
  price: number
  image_url: string
  description: string
}

export const products: Product[] = [
  {
    id: "1",
    name: "Cabernet Sauvignon Reserva",
    category: "vinho",
    price: 89.9,
    image_url: "/elegant-red-wine-bottle-cabernet-sauvignon.jpg",
    description: "Vinho tinto encorpado com notas de frutas vermelhas e taninos macios.",
  },
  {
    id: "2",
    name: "Chardonnay Premium",
    category: "vinho",
    price: 75.5,
    image_url: "/elegant-white-wine-bottle-chardonnay.jpg",
    description: "Vinho branco elegante com aromas cítricos e notas de carvalho.",
  },
  {
    id: "3",
    name: "Espumante Brut Rosé",
    category: "espumante",
    price: 95.0,
    image_url: "/elegant-rose-sparkling-wine-bottle.jpg",
    description: "Espumante rosé com perlage fino e sabor delicado de frutas vermelhas.",
  },
  {
    id: "4",
    name: "Merlot Gran Reserva",
    category: "vinho",
    price: 120.0,
    image_url: "/premium-red-wine-bottle-merlot.jpg",
    description: "Vinho tinto premium com 18 meses de envelhecimento em carvalho francês.",
  },
  {
    id: "5",
    name: "Espumante Extra Brut",
    category: "espumante",
    price: 110.0,
    image_url: "/premium-sparkling-wine-bottle-champagne-style.jpg",
    description: "Espumante método tradicional com baixo teor de açúcar e alta elegância.",
  },
  {
    id: "6",
    name: "Sauvignon Blanc",
    category: "vinho",
    price: 68.9,
    image_url: "/fresh-white-wine-bottle-sauvignon-blanc.jpg",
    description: "Vinho branco fresco com aromas herbáceos e acidez vibrante.",
  },
  {
    id: "7",
    name: "Whisky Single Malt 12 Anos",
    category: "destilado",
    price: 280.0,
    image_url: "/whisky-bottle-single-malt.jpg",
    description: "Whisky escocês single malt envelhecido por 12 anos em barris de carvalho.",
  },
  {
    id: "8",
    name: "Cachaça Artesanal Premium",
    category: "destilado",
    price: 85.0,
    image_url: "/cachaca-artesanal-premium-bottle.jpg",
    description: "Cachaça artesanal envelhecida em madeira nobre com sabor suave e marcante.",
  },
  {
    id: "9",
    name: "Cerveja IPA Artesanal",
    category: "cerveja",
    price: 18.5,
    image_url: "/craft-beer-bottle-ipa.png",
    description: "Cerveja IPA com lúpulo americano, amargor equilibrado e aroma cítrico.",
  },
]

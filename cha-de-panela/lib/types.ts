export type Category =
  | "Banheiro"
  | "Cozinha & Eletrodomésticos"
  | "Os Abençoados (Eletros Maiores)"
  | "Sala & Decoração"
  | "Quarto, Cama, Mesa & Banho"
  | "Limpeza & Utilidades";

export const CATEGORY_ICONS: Record<string, string> = {
  "Banheiro": "🏠",
  "Cozinha & Eletrodomésticos": "🍳",
  "Os Abençoados (Eletros Maiores)": "🙏",
  "Sala & Decoração": "🛋️",
  "Quarto, Cama, Mesa & Banho": "🛏️",
  "Limpeza & Utilidades": "🧹",
};

export const CATEGORY_ORDER = [
  "Banheiro",
  "Cozinha & Eletrodomésticos",
  "Os Abençoados (Eletros Maiores)",
  "Sala & Decoração",
  "Quarto, Cama, Mesa & Banho",
  "Limpeza & Utilidades",
];

// Formato público: nunca inclui quem selecionou o item
export interface PublicGift {
  id: string;
  category: string;
  name: string;
  link: string;
  image_url: string | null;
  selected: boolean;
}

// Formato completo, só usado no painel admin
export interface AdminGift extends PublicGift {
  selected_by: string | null;
  selected_at: string | null;
  created_at: string;
}

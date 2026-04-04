export type Product = {
  id?: string;
  generation_id?: string;
  title: string;
  price: string;
  image_url: string;
  buy_url: string;
  source?: string;   // 'google' | 'serpapi' | seller name
  created_at?: string;
};

export type ProductResult = {
  query: string;
  product: Product | null;
};

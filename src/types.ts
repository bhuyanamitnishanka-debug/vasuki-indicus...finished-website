export type ProductCategory = 'shoes' | 'kitchen' | 'decor';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  imageUrl: string;
  features: string[];
  rating: number;
  reviewsCount: number;
  specs: {
    [key: string]: string;
  };
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  imageUrl?: string;
  timestamp: string;
  isAnalyzing?: boolean;
}

export interface SpaceAnalysisResult {
  styleCategory: string;
  detectedColors: string[];
  matchingScore: number;
  recommendedProductIds: string[];
  detailedFeedback: string;
}

import React from 'react';
import { motion } from 'motion/react';
import { Product } from '../types';
import { Star, ShoppingCart, Eye } from 'lucide-react';

interface ProductCardProps {
  key?: string;
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onSelect, onAddToCart }: ProductCardProps) {
  return (
    <motion.div
      id={`product-card-${product.id}`}
      layoutId={`card-${product.id}`}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group relative flex flex-col bg-[#121212] border border-white/10 rounded-none overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300"
    >
      {/* Category Tag */}
      <span className="absolute top-3 left-3 z-10 text-[9px] tracking-widest font-sans uppercase font-bold bg-black/85 backdrop-blur-sm px-2.5 py-1 border border-white/10 text-[#c5a059] shadow-sm">
        {product.category}
      </span>

      {/* Image Wrapper */}
      <div className="relative aspect-square overflow-hidden bg-black cursor-pointer" onClick={() => onSelect(product)}>
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            id={`view-btn-${product.id}`}
            className="bg-white hover:bg-[#c5a059] text-black px-4 py-2.5 rounded-none font-sans font-bold text-[10px] tracking-widest uppercase flex items-center gap-1.5 shadow-lg transition-colors duration-200"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
          >
            <Eye size={14} /> Quick View
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 md:p-5">
        <div className="flex items-center justify-between mb-2">
          {/* Rating */}
          <div className="flex items-center gap-1 text-[#c5a059]">
            <Star className="fill-[#c5a059]" size={13} />
            <span className="text-xs font-semibold text-white/90">{product.rating}</span>
            <span className="text-[11px] text-white/40">({product.reviewsCount})</span>
          </div>
          {/* Price */}
          <div className="font-serif font-semibold text-base text-[#c5a059]">
            ${product.price}
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onSelect(product)}
          className="font-serif text-[15px] font-bold text-white group-hover:text-[#c5a059] transition-colors duration-200 cursor-pointer line-clamp-1 mb-1.5 leading-tight italic"
        >
          {product.name}
        </h3>

        {/* Description */}
        <p className="text-[12px] text-white/60 leading-relaxed line-clamp-2 mb-4 flex-1 font-light">
          {product.description}
        </p>

        {/* Action Button */}
        <button
          id={`add-to-cart-btn-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="w-full bg-white hover:bg-[#c5a059] text-black py-3 px-4 rounded-none font-sans font-bold text-[10px] tracking-widest uppercase flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition-all duration-200"
        >
          <ShoppingCart size={14} /> Add to Cart
        </button>
      </div>
    </motion.div>
  );
}

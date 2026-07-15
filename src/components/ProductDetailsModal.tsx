import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Review } from '../types';
import { X, Star, ShoppingCart, CheckCircle, Award, ShieldCheck, Truck } from 'lucide-react';

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export default function ProductDetailsModal({ product, onClose, onAddToCart }: ProductDetailsModalProps) {
  // Pre-seed some reviews based on product style
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 'rev-1',
      author: 'Aarav Sharma',
      rating: 5,
      comment: `Absolutely astonishing craftsmanship! The details trace back to our traditional heritage while feeling completely premium. Highly recommended.`,
      date: 'June 18, 2026'
    },
    {
      id: 'rev-2',
      author: 'Priya Patel',
      rating: 4,
      comment: `The material feels sturdy and luxurious. Adding this to our collection was a fantastic decision.`,
      date: 'July 2, 2026'
    }
  ]);

  const [newAuthor, setNewAuthor] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newComment.trim()) return;

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      author: newAuthor,
      rating: newRating,
      comment: newComment,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    };

    setReviews([newRev, ...reviews]);
    setNewAuthor('');
    setNewComment('');
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto" id="product-details-modal">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <div className="flex min-h-screen items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl bg-[#0d0d0d] rounded-none overflow-hidden shadow-2xl border border-white/10 flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh]"
          >
            {/* Close Button */}
            <button
              id="close-modal-btn"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 bg-white hover:bg-[#c5a059] text-black rounded-none p-1.5 shadow-lg border border-white/10 transition-all duration-200 cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Left: Product Image Panel */}
            <div className="md:w-1/2 relative bg-[#121212] flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-white/10">
              <div className="w-full h-full max-h-[300px] md:max-h-full aspect-square rounded-none overflow-hidden shadow-inner bg-black">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Right: Scrolling Details Panel */}
            <div className="md:w-1/2 flex flex-col overflow-y-auto p-6 md:p-8 bg-[#0d0d0d]">
              {/* Category */}
              <span className="text-[10px] tracking-widest font-sans font-bold text-[#c5a059] uppercase mb-1">
                Vasuki Indicus // {product.category}
              </span>

              {/* Name */}
              <h2 className="font-serif text-2xl font-light text-white leading-tight mb-2 italic">
                {product.name}
              </h2>

              {/* Price & Rating */}
              <div className="flex items-center gap-4 mb-4">
                <span className="font-serif text-xl font-bold text-[#c5a059]">${product.price}</span>
                <div className="h-4 w-[1px] bg-white/10" />
                <div className="flex items-center gap-1">
                  <div className="flex text-[#c5a059]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={i < Math.floor(product.rating) ? 'fill-[#c5a059] text-[#c5a059]' : 'text-white/20'}
                        size={14}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-white/80">{product.rating}</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-white/70 leading-relaxed mb-6 font-light">
                {product.description}
              </p>

              {/* Action */}
              <button
                id="modal-add-to-cart-btn"
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="w-full bg-white hover:bg-[#c5a059] text-black py-3.5 px-6 rounded-none font-sans font-bold text-[11px] tracking-widest uppercase flex items-center justify-center gap-2 shadow-xl transition-all duration-300 mb-6 cursor-pointer"
              >
                <ShoppingCart size={15} /> Add to Shopping Bag
              </button>

              {/* Guarantee badges */}
              <div className="grid grid-cols-3 gap-2 border-t border-b border-white/10 py-4 mb-6 text-center text-[10px] text-white/50 tracking-wider uppercase font-semibold">
                <div className="flex flex-col items-center gap-1">
                  <Award className="text-[#c5a059]" size={16} />
                  <span>Heritage Craft</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="text-white" size={16} />
                  <span>Secure Checkout</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="text-[#c5a059]" size={16} />
                  <span>Insured Cargo</span>
                </div>
              </div>

              {/* Product Specifications */}
              <div className="mb-6">
                <h3 className="font-serif text-[12px] font-bold text-white mb-3 border-b border-white/10 pb-1.5 uppercase tracking-widest">
                  Technical Specifications
                </h3>
                <div className="bg-[#121212] border border-white/10 rounded-none overflow-hidden text-xs">
                  {Object.entries(product.specs).map(([key, val], idx) => (
                    <div
                      key={key}
                      className={`flex justify-between p-2.5 ${idx % 2 === 0 ? 'bg-[#181818]' : 'bg-[#121212]'}`}
                    >
                      <span className="font-medium text-white/40">{key}</span>
                      <span className="font-semibold text-white text-right">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Features */}
              <div className="mb-8">
                <h3 className="font-serif text-[12px] font-bold text-white mb-3 border-b border-white/10 pb-1.5 uppercase tracking-widest">
                  Exquisite Features
                </h3>
                <ul className="space-y-1.5 text-xs text-white/70">
                  {product.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 font-light">
                      <CheckCircle className="text-[#c5a059] shrink-0 mt-0.5" size={12} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Reviews Section */}
              <div>
                <h3 className="font-serif text-[12px] font-bold text-white mb-4 border-b border-white/10 pb-1.5 uppercase tracking-widest">
                  Customer Reflections ({reviews.length})
                </h3>

                {/* Submit Form */}
                <form onSubmit={handleSubmitReview} className="bg-[#121212] border border-white/10 rounded-none p-4 mb-6">
                  <h4 className="text-xs font-semibold text-white mb-3 uppercase tracking-wider">Add Your Reflection</h4>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-white/40 font-bold mb-1">Your Name</label>
                      <input
                        type="text"
                        value={newAuthor}
                        onChange={(e) => setNewAuthor(e.target.value)}
                        placeholder="e.g. Amit Bhuyan"
                        className="w-full text-xs p-2.5 bg-[#1c1c1c] text-white border border-white/10 rounded-none focus:outline-none focus:border-[#c5a059]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-white/40 font-bold mb-1">Your Rating</label>
                      <select
                        value={newRating}
                        onChange={(e) => setNewRating(Number(e.target.value))}
                        className="w-full text-xs p-2.5 bg-[#1c1c1c] text-white border border-white/10 rounded-none focus:outline-none focus:border-[#c5a059]"
                      >
                        <option value={5}>★★★★★ (5/5)</option>
                        <option value={4}>★★ miniature (4/5)</option>
                        <option value={3}>★★★☆☆ (3/5)</option>
                        <option value={2}>★★☆☆☆ (2/5)</option>
                        <option value={1}>★☆☆☆☆ (1/5)</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-[9px] uppercase tracking-widest text-white/40 font-bold mb-1">Reflection Comment</label>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share your experience with this bespoke creation..."
                      rows={2}
                      className="w-full text-xs p-2.5 bg-[#1c1c1c] text-white border border-white/10 rounded-none focus:outline-none focus:border-[#c5a059]"
                      required
                    />
                  </div>

                  <button
                    id="submit-review-btn"
                    type="submit"
                    className="bg-[#c5a059] hover:bg-[#b08b49] text-black py-2 px-5 rounded-none font-sans font-bold text-[9px] tracking-widest uppercase transition-colors duration-200 shadow-md cursor-pointer"
                  >
                    Post Reflection
                  </button>

                  {isSubmitted && (
                    <span className="text-[11px] text-green-400 font-medium ml-3">
                      Reflection submitted successfully!
                    </span>
                  )}
                </form>

                {/* Review List */}
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border-b border-white/10 pb-3 last:border-0">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <span className="text-xs font-bold text-white italic">{rev.author}</span>
                          <span className="text-[10px] text-white/40 ml-2 font-mono">{rev.date}</span>
                        </div>
                        <div className="flex text-[#c5a059]">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={i < rev.rating ? 'fill-[#c5a059] text-[#c5a059]' : 'text-white/20'}
                              size={10}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-white/60 italic leading-relaxed font-light">
                        "{rev.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}

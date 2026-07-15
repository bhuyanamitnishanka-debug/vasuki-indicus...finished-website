import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem } from '../types';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, CreditCard, Sparkles } from 'lucide-react';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export default function CartSidebar({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartSidebarProps) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 150 ? 0 : 25;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + shipping + tax;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingOut(true);

    // Simulate order placement
    setTimeout(() => {
      setIsCheckingOut(false);
      setCheckoutComplete(true);
      onClearCart();
    }, 2500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" id="cart-sidebar">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
          />

          {/* Slide-out Drawer */}
          <div className="fixed inset-y-0 right-0 max-w-full flex">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-screen max-w-md bg-[#0d0d0d] flex flex-col shadow-2xl h-full border-l border-white/10"
            >
              {/* Drawer Header */}
              <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#c5a059]">
                  <ShoppingBag size={18} />
                  <span className="font-serif font-bold text-base uppercase tracking-widest">Your Shopping Bag</span>
                  <span className="text-xs bg-[#c5a059] text-black px-2 py-0.5 rounded-none font-sans font-bold">
                    {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                  </span>
                </div>
                <button
                  id="close-cart-btn"
                  onClick={onClose}
                  className="p-1 text-white/40 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {checkoutComplete ? (
                  /* Success Screen */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="h-full flex flex-col items-center justify-center text-center p-6"
                  >
                    <div className="w-16 h-16 rounded-none bg-[#c5a059]/10 border border-[#c5a059]/20 flex items-center justify-center text-[#c5a059] mb-4 animate-pulse">
                      <Sparkles size={28} />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-white mb-2 uppercase tracking-widest italic">Refinement Received</h3>
                    <p className="text-xs text-white/60 leading-relaxed mb-6 max-w-xs font-light">
                      Your order has been logged into the Vasuki Indicus ledger. Our master artisans are now inspecting, polishing, and packing your selections for curated courier transport.
                    </p>
                    <button
                      id="close-success-btn"
                      onClick={() => {
                        setCheckoutComplete(false);
                        onClose();
                      }}
                      className="bg-[#c5a059] hover:bg-[#b08b49] text-black px-6 py-3 rounded-none font-sans font-bold text-[10px] tracking-widest uppercase transition-colors shadow cursor-pointer"
                    >
                      Continue Curating
                    </button>
                  </motion.div>
                ) : cartItems.length === 0 ? (
                  /* Empty state */
                  <div className="h-full flex flex-col items-center justify-center text-center text-white/40 p-6">
                    <ShoppingBag size={48} className="text-white/20 mb-3 animate-pulse" />
                    <p className="font-serif text-sm font-bold text-[#c5a059] uppercase tracking-widest mb-1">Your bag is empty</p>
                    <p className="text-xs text-white/50 max-w-xs mb-6 font-light">Explore our curated collections of shoes, kitchenware, and fine home decor.</p>
                    <button
                      onClick={onClose}
                      className="bg-white hover:bg-[#c5a059] text-black text-[10px] px-5 py-3 rounded-none font-bold uppercase tracking-widest transition-colors shadow cursor-pointer"
                    >
                      Start Curating
                    </button>
                  </div>
                ) : (
                  /* Items List */
                  <div className="space-y-4 text-left">
                    {cartItems.map((item) => (
                      <div
                        key={item.product.id}
                        className="bg-[#121212] border border-white/10 rounded-none p-3.5 flex gap-4 hover:border-white/20 hover:shadow-xl transition-all"
                      >
                        <div className="w-16 h-16 rounded-none overflow-hidden shrink-0 bg-black border border-white/10">
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h4 className="text-xs font-medium text-white truncate leading-tight italic">{item.product.name}</h4>
                            <span className="text-[9px] uppercase font-bold tracking-widest text-[#c5a059]">{item.product.category}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            {/* Quantity buttons */}
                            <div className="flex items-center border border-white/10 rounded-none p-0.5 bg-[#1a1a1a] scale-90 -ml-1">
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                                className="p-1 hover:text-white text-white/50 cursor-pointer"
                              >
                                <Minus size={11} />
                              </button>
                              <span className="px-2 text-xs font-bold text-white">{item.quantity}</span>
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                className="p-1 hover:text-white text-white/50 cursor-pointer"
                              >
                                <Plus size={11} />
                              </button>
                            </div>

                            {/* Price */}
                            <span className="font-serif font-bold text-xs text-[#c5a059]">${item.product.price * item.quantity}</span>
                          </div>
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-white/30 hover:text-red-400 self-center p-1.5 rounded-none hover:bg-red-950/20 transition-colors cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Drawer Footer (Summary & Checkout form) */}
              {cartItems.length > 0 && !checkoutComplete && (
                <div className="border-t border-white/10 bg-[#121212] p-6 space-y-4">
                  {/* Prices breakdown */}
                  <div className="space-y-1.5 text-xs text-white/60 border-b border-white/10 pb-4 text-left font-light">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-bold text-[#c5a059]">${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Curated Insured Shipping</span>
                      <span className="font-bold text-[#c5a059]">{shipping === 0 ? 'COMPLIMENTARY' : `$${shipping}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax (Estimated 8%)</span>
                      <span className="font-bold text-[#c5a059]">${tax}</span>
                    </div>
                    <div className="flex justify-between text-white font-bold pt-2">
                      <span className="font-serif uppercase tracking-widest text-[11px]">Total</span>
                      <span className="font-serif text-base text-[#c5a059]">${total}</span>
                    </div>
                  </div>

                  {/* Checkout Form Simulation */}
                  <form onSubmit={handleCheckoutSubmit} className="space-y-3">
                    <div className="text-left">
                      <label className="block text-[9px] uppercase tracking-widest text-white/40 font-bold mb-1">Delivery Address</label>
                      <input
                        type="text"
                        placeholder="e.g. 104, Malabar Hill, Mumbai"
                        className="w-full text-xs p-2.5 bg-[#1c1c1c] text-white border border-white/10 rounded-none focus:outline-none focus:border-[#c5a059]"
                        required
                      />
                    </div>

                    <button
                      id="checkout-submit-btn"
                      type="submit"
                      disabled={isCheckingOut}
                      className="w-full bg-white hover:bg-[#c5a059] disabled:bg-[#1a1a1a] disabled:text-white/30 text-black py-3.5 rounded-none font-sans font-bold text-[10px] tracking-widest uppercase shadow-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isCheckingOut ? (
                        <>
                          <span className="animate-spin rounded-full h-3 w-3 border-2 border-black border-t-transparent" />
                          Summoning Insured Shipping courier...
                        </>
                      ) : (
                        <>
                          <CreditCard size={14} /> Place Luxury Order <ArrowRight size={13} />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

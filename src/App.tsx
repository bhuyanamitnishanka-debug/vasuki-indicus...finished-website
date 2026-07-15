import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PRODUCTS } from './products';
import { Product, CartItem, ProductCategory } from './types';
import ProductCard from './components/ProductCard';
import ProductDetailsModal from './components/ProductDetailsModal';
import AIAssistantTab from './components/AIAssistantTab';
import VirtualDesignerTab from './components/VirtualDesignerTab';
import CartSidebar from './components/CartSidebar';
import { 
  Sparkles, 
  ShoppingBag, 
  Footprints, 
  ChefHat, 
  Compass, 
  Flame, 
  Layers, 
  CheckCircle,
  HelpCircle,
  Info
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'shop' | 'ai' | 'designer'>('shop');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Modals / sidebars
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Load cart from LocalStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('vasuki_indicus_cart');
      if (stored) {
        setCart(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Could not parse stored cart:", e);
    }
  }, []);

  // Save cart to LocalStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem('vasuki_indicus_cart', JSON.stringify(cart));
    } catch (e) {
      console.error("Could not write cart to localstorage:", e);
    }
  }, [cart]);

  // Handle Cart Interactions
  const handleAddToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }

    // Trigger floating notification
    setNotification(`Successfully attached "${product.name}" to your shopping bag.`);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart(cart.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    ));
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Filtered Products List
  const filteredProducts = selectedCategory === 'all' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === selectedCategory);

  const cartTotalCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans antialiased flex flex-col justify-between selection:bg-[#c5a059] selection:text-black">
      
      {/* Floating Global Banner Notification */}
      {notification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md" id="floating-banner">
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-[#121212] text-white border border-[#c5a059]/40 p-3.5 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium text-left"
          >
            <CheckCircle className="text-[#c5a059] shrink-0" size={16} />
            <span className="flex-1 leading-normal">{notification}</span>
            <button 
              onClick={() => setNotification(null)}
              className="text-[#c5a059] hover:text-white text-[10px] uppercase font-bold tracking-wider px-2"
            >
              Dismiss
            </button>
          </motion.div>
        </div>
      )}

      {/* Main Luxury Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/10 px-4 md:px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex flex-col items-start text-left">
          <h1 className="font-serif font-bold text-base md:text-xl uppercase tracking-[0.2em] leading-none text-white italic">
            Vasuki <span className="text-[#c5a059]">Indicus</span>
          </h1>
          <span className="text-[9px] tracking-wider font-sans uppercase font-bold text-[#c5a059] mt-1">
            Prehistoric Grandeur // Contemporary Artisanship
          </span>
        </div>

        {/* Tab Navigation Controls */}
        <nav className="hidden md:flex items-center gap-1.5 bg-white/5 p-1 rounded-full border border-white/10">
          <button
            onClick={() => setActiveTab('shop')}
            className={`text-xs px-4 py-1.5 rounded-full font-medium tracking-wide transition-all ${
              activeTab === 'shop' 
                ? 'bg-[#c5a059] text-black font-semibold shadow' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            Bespoke Collection
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`text-xs px-4 py-1.5 rounded-full font-medium tracking-wide transition-all flex items-center gap-1 ${
              activeTab === 'ai' 
                ? 'bg-[#c5a059] text-black font-semibold shadow' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Sparkles size={11} className={activeTab === 'ai' ? 'text-black' : 'text-white/40'} />
            AI Shopping Assistant
          </button>
          <button
            onClick={() => setActiveTab('designer')}
            className={`text-xs px-4 py-1.5 rounded-full font-medium tracking-wide transition-all ${
              activeTab === 'designer' 
                ? 'bg-[#c5a059] text-black font-semibold shadow' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            Virtual Designer Sandbox
          </button>
        </nav>

        {/* Cart Trigger */}
        <button
          id="header-cart-btn"
          onClick={() => setIsCartOpen(true)}
          className="relative bg-white/5 hover:bg-white/10 text-white border border-white/10 p-2.5 rounded-full transition-colors duration-200 shadow-sm flex items-center justify-center"
          title="Open Cart"
        >
          <ShoppingBag size={15} />
          {cartTotalCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-[#c5a059] text-black text-[9px] font-sans font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#0a0a0a] shadow">
              {cartTotalCount}
            </span>
          )}
        </button>
      </header>

      {/* Mobile Tab Navigation Controls */}
      <div className="md:hidden sticky top-[65px] z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/10 p-2 flex justify-around">
        <button
          onClick={() => setActiveTab('shop')}
          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg ${
            activeTab === 'shop' ? 'bg-[#c5a059] text-black' : 'text-white/60'
          }`}
        >
          Collection
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${
            activeTab === 'ai' ? 'bg-[#c5a059] text-black' : 'text-white/60'
          }`}
        >
          <Sparkles size={10} className="text-black" /> AI Assistant
        </button>
        <button
          onClick={() => setActiveTab('designer')}
          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg ${
            activeTab === 'designer' ? 'bg-[#c5a059] text-black' : 'text-white/60'
          }`}
        >
          Sandbox
        </button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
        
        {/* SHOP TAB: The Luxury Boutique */}
        {activeTab === 'shop' && (
          <div className="space-y-8 text-left">
            
            {/* Stunning Immersive Hero Section */}
            <div className="relative bg-[#0d0d0d] text-white rounded-2xl md:rounded-3xl p-6 md:p-12 overflow-hidden border border-white/10 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#0a0a0a] via-transparent to-[#c5a059]/10 pointer-events-none" />
              
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="text-[10px] font-bold tracking-widest text-[#c5a059] uppercase block">
                  SS24 Limited Edition Collection
                </span>
                <h2 className="font-serif text-2xl md:text-5xl font-light leading-tight tracking-wide text-white italic">
                  The Genesis of Modern Craft. <br />Inspired by the Titan.
                </h2>
                <p className="text-xs md:text-sm text-white/60 leading-relaxed max-w-lg font-light">
                  Named after <span className="font-semibold text-white">Vasuki Indicus</span>—the magnificent prehistoric serpent of India's grand tectonic plains—our boutique unites raw organic materials, traditional master-crafts, and contemporary architectural design.
                </p>

                <div className="flex flex-wrap gap-3 pt-4">
                  <button
                    onClick={() => setActiveTab('ai')}
                    className="bg-[#c5a059] hover:bg-[#b08b49] text-black text-[11px] font-sans font-bold tracking-widest uppercase px-6 py-3.5 rounded-none shadow transition-all flex items-center gap-2"
                  >
                    <Sparkles size={12} /> Consult AI Vision Stylist
                  </button>
                  <button
                    onClick={() => {
                      const el = document.getElementById('catalog-anchor');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-white/5 hover:bg-white/10 text-[#faf9f6] text-[11px] font-sans font-medium tracking-widest uppercase px-6 py-3.5 rounded-none border border-white/20 transition-all"
                  >
                    Explore Handcrafted Catalog
                  </button>
                </div>
              </div>

              {/* Decorative side accent reflecting "Vasuki" motif */}
              <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-20 pointer-events-none hidden lg:block bg-cover bg-right bg-no-repeat" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=600&auto=format&fit=crop')` }} />
            </div>

            {/* Catalog Head Anchor & Category Filter Bar */}
            <div id="catalog-anchor" className="scroll-mt-24 border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-light text-white uppercase tracking-wider italic">
                  The Vasuki <span className="text-[#c5a059]">Catalog</span>
                </h3>
                <p className="text-[11px] text-white/55 mt-0.5 font-light">Bespoke shoes, traditional culinary devices, and luxurious artifacts.</p>
              </div>

              {/* Filtering */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`text-[10px] uppercase tracking-widest font-semibold px-4 py-2 transition-all rounded-none ${
                    selectedCategory === 'all'
                      ? 'bg-[#c5a059] text-black shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/10'
                  }`}
                >
                  All Items
                </button>
                <button
                  onClick={() => setSelectedCategory('shoes')}
                  className={`text-[10px] uppercase tracking-widest font-semibold px-4 py-2 transition-all flex items-center gap-1.5 rounded-none ${
                    selectedCategory === 'shoes'
                      ? 'bg-[#c5a059] text-black shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/10'
                  }`}
                >
                  <Footprints size={11} /> Footwear
                </button>
                <button
                  onClick={() => setSelectedCategory('kitchen')}
                  className={`text-[10px] uppercase tracking-widest font-semibold px-4 py-2 transition-all flex items-center gap-1.5 rounded-none ${
                    selectedCategory === 'kitchen'
                      ? 'bg-[#c5a059] text-black shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/10'
                  }`}
                >
                  <ChefHat size={11} /> Kitchenware
                </button>
                <button
                  onClick={() => setSelectedCategory('decor')}
                  className={`text-[10px] uppercase tracking-widest font-semibold px-4 py-2 transition-all flex items-center gap-1.5 rounded-none ${
                    selectedCategory === 'decor'
                      ? 'bg-[#c5a059] text-black shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/10'
                  }`}
                >
                  <Compass size={11} /> Home Decor
                </button>
              </div>
            </div>

            {/* Product Cards Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={(prod) => setSelectedProduct(prod)}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400 font-medium">
                No bespoke products matched the selected query.
              </div>
            )}
            
            {/* Quick Info Accents (Heritage guidelines) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-10 border-t border-white/10">
              <div className="bg-[#121212] border border-white/10 p-5 rounded-none flex items-start gap-4 hover:border-[#c5a059]/40 transition-colors duration-300">
                <Flame className="text-[#c5a059] shrink-0 mt-0.5" size={16} />
                <div className="text-left">
                  <h5 className="font-serif font-semibold text-xs text-white uppercase tracking-wider">Traditional Seasoning</h5>
                  <p className="text-[11px] text-white/50 leading-normal mt-1 font-light">Every earthen item is fired with wood and seasoned in organic herb oils.</p>
                </div>
              </div>
              <div className="bg-[#121212] border border-white/10 p-5 rounded-none flex items-start gap-4 hover:border-[#c5a059]/40 transition-colors duration-300">
                <Layers className="text-[#c5a059] shrink-0 mt-0.5" size={16} />
                <div className="text-left">
                  <h5 className="font-serif font-semibold text-xs text-white uppercase tracking-wider">Bespoke Orthopedic Lining</h5>
                  <p className="text-[11px] text-white/50 leading-normal mt-1 font-light">Our velvet juttis are built with triple padding to accommodate contemporary urban wear.</p>
                </div>
              </div>
              <div className="bg-[#121212] border border-white/10 p-5 rounded-none flex items-start gap-4 hover:border-[#c5a059]/40 transition-colors duration-300">
                <Sparkles className="text-[#c5a059] shrink-0 mt-0.5" size={16} />
                <div className="text-left">
                  <h5 className="font-serif font-semibold text-xs text-white uppercase tracking-wider">Insured Courier Shipping</h5>
                  <p className="text-[11px] text-white/50 leading-normal mt-1 font-light">Complimentary, secured delivery on orders over $150 worldwide.</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* AI SHOPPING COMPANION TAB */}
        {activeTab === 'ai' && (
          <AIAssistantTab 
            onSelectProduct={(prod) => setSelectedProduct(prod)}
            onAddToCart={handleAddToCart}
          />
        )}

        {/* VIRTUAL DESIGNER BOARD TAB */}
        {activeTab === 'designer' && (
          <VirtualDesignerTab 
            onSelectProduct={(prod) => setSelectedProduct(prod)}
          />
        )}

      </main>

      {/* Main Luxury Footer */}
      <footer className="mt-16 bg-[#050505] text-[#faf9f6] py-12 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-left">
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-white uppercase tracking-widest text-sm italic">Vasuki <span className="text-[#c5a059]">Indicus</span></h4>
            <p className="text-[11px] text-white/45 leading-relaxed font-light">
              Merging ancient Indian aesthetic motifs, handcrafted materials, and contemporary high-end design into cohesive premium lifestyle lines.
            </p>
          </div>

          <div>
            <h5 className="font-serif font-bold text-[#c5a059] uppercase tracking-wider text-xs mb-3">Our Curations</h5>
            <ul className="space-y-1.5 text-[11px] text-white/50 font-light">
              <li><button onClick={() => { setActiveTab('shop'); setSelectedCategory('shoes'); }} className="hover:text-[#c5a059] transition-colors">Bespoke Juttis & Sandals</button></li>
              <li><button onClick={() => { setActiveTab('shop'); setSelectedCategory('kitchen'); }} className="hover:text-[#c5a059] transition-colors">Agni Kitchenware Tools</button></li>
              <li><button onClick={() => { setActiveTab('shop'); setSelectedCategory('decor'); }} className="hover:text-[#c5a059] transition-colors">Ananta Silk Rugs & Lamps</button></li>
            </ul>
          </div>

          <div>
            <h5 className="font-serif font-bold text-[#c5a059] uppercase tracking-wider text-xs mb-3">AI Vision Core</h5>
            <ul className="space-y-1.5 text-[11px] text-white/50 font-light">
              <li><button onClick={() => setActiveTab('ai')} className="hover:text-[#c5a059] transition-colors">Consult Vasuki AI Guide</button></li>
              <li><button onClick={() => setActiveTab('designer')} className="hover:text-[#c5a059] transition-colors">Try-On Sandbox Audit</button></li>
              <li><span className="text-[9px] font-mono block text-white/30 uppercase mt-1">Powered by Gemini 3.5 Flash</span></li>
            </ul>
          </div>

          <div>
            <h5 className="font-serif font-bold text-[#c5a059] uppercase tracking-wider text-xs mb-3">Insured Protection</h5>
            <p className="text-[11px] text-white/50 leading-relaxed font-light">
              Every purchase is fully covered under the Vasuki Indicus authenticity guarantee and ships via secured heritage-cargo couriers.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-[10px] text-white/40 font-mono">
          <span>&copy; {new Date().getFullYear()} VASUKI INDICUS BOUTIQUE. ALL RIGHTS RESERVED.</span>
          <span className="mt-2 md:mt-0 uppercase">Crafted in collaboration with Google AI Studio</span>
        </div>
      </footer>

      {/* Global Popups and Panels */}

      {/* Product Details Overlay Modal */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Cart Sidebar Drawer Panel */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

    </div>
  );
}

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Product, SpaceAnalysisResult } from '../types';
import { PRODUCTS } from '../products';
import { Play, Sparkles, Check, Trash2, ArrowUpRight, Award, Plus, RotateCcw } from 'lucide-react';

interface VirtualDesignerTabProps {
  onSelectProduct: (product: Product) => void;
}

interface PlacedProduct {
  id: string;
  productId: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  scale: number; // 0.5 to 1.5
}

const CANVAS_BACKGROUNDS = [
  {
    id: 'bg-kitchen',
    name: 'Heritage Stone Kitchen',
    category: 'kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'bg-living',
    name: 'Ananta Living Lounge',
    category: 'decor',
    imageUrl: 'https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'bg-foyer',
    name: 'Artisanal Rug Hearth',
    category: 'shoes',
    imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=600&auto=format&fit=crop',
  }
];

export default function VirtualDesignerTab({ onSelectProduct }: VirtualDesignerTabProps) {
  const [selectedBg, setSelectedBg] = useState(CANVAS_BACKGROUNDS[0]);
  const [placedProducts, setPlacedProducts] = useState<PlacedProduct[]>([]);
  const [selectedPlacedId, setSelectedPlacedId] = useState<string | null>(null);
  
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<SpaceAnalysisResult | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  // Add a product to the canvas
  const handleAddProduct = (productId: string) => {
    // Generate logical starting position with slight randomness so they do not overlap perfectly
    const offset = (placedProducts.length * 12) % 30;
    const newPlaced: PlacedProduct = {
      id: `placed-${Date.now()}`,
      productId,
      x: 35 + offset,
      y: 40 + offset,
      scale: 1.0
    };
    setPlacedProducts([...placedProducts, newPlaced]);
    setSelectedPlacedId(newPlaced.id);
    setAuditResult(null); // Clear old audit on change
  };

  const handleUpdateProduct = (id: string, updates: Partial<PlacedProduct>) => {
    setPlacedProducts(placedProducts.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleRemoveProduct = (id: string) => {
    setPlacedProducts(placedProducts.filter(p => p.id !== id));
    if (selectedPlacedId === id) setSelectedPlacedId(null);
  };

  const handleClearCanvas = () => {
    setPlacedProducts([]);
    setSelectedPlacedId(null);
    setAuditResult(null);
    setAuditError(null);
  };

  // Convert background image URL to base64, then submit layout audit
  const handleRunDesignAudit = async () => {
    if (placedProducts.length === 0) {
      setAuditError("Please add at least one product to the design board before running an audit.");
      return;
    }

    setIsAuditing(true);
    setAuditError(null);
    setAuditResult(null);

    try {
      // 1. Fetch background image and convert to base64
      const bgRes = await fetch(selectedBg.imageUrl);
      const bgBlob = await bgRes.blob();
      const reader = new FileReader();
      const base64Bg = await new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const res = reader.result as string;
          resolve(res.split(',')[1]);
        };
        reader.readAsDataURL(bgBlob);
      });

      // 2. Compile description of current placed catalog layout
      const placedDescriptions = placedProducts.map((p, idx) => {
        const prod = PRODUCTS.find(cat => cat.id === p.productId);
        return `[Item ${idx + 1}]: "${prod?.name}" placed at coordinates (X: ${Math.round(p.x)}%, Y: ${Math.round(p.y)}%) with sizing scale factor ${p.scale}`;
      }).join('\n');

      const customPrompt = `Analyze this premium home/outfit environment ("${selectedBg.name}").
I have virtually positioned the following Vasuki Indicus products onto this exact space:
${placedDescriptions}

Perform a rigorous design audit. Analyze how the lighting, shadows, colors, and textures of the background space match these specific products. Provide structural critique, an overall brand compatibility rating (0 to 100), identify the dominant colors, and explain how these items weave into the legendary prehistoric/artisan Vasuki narrative.`;

      // 3. Post to API
      const response = await fetch('/api/gemini/analyze-space', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Bg,
          mimeType: "image/jpeg",
          customPrompt
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Design audit request failed.");
      }

      const data = await response.json();
      setAuditResult(data);
    } catch (err: any) {
      console.error("Design audit error:", err);
      setAuditError(err.message || "An unexpected error occurred during the design audit.");
    } finally {
      setIsAuditing(false);
    }
  };

  const selectedPlacedObj = placedProducts.find(p => p.id === selectedPlacedId);
  const selectedCatalogProd = selectedPlacedObj 
    ? PRODUCTS.find(p => p.id === selectedPlacedObj.productId) 
    : null;

  return (
    <div className="flex flex-col xl:flex-row gap-6" id="virtual-designer-tab">
      
      {/* Left Pane: Interactive Designer Canvas & Placement Controls */}
      <div className="flex-1 flex flex-col gap-4">
        
        {/* Background Selector & Canvas Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#121212] border border-white/10 p-3 rounded-none shadow-xl">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-white/40">Canvas Scene:</span>
            <div className="flex gap-2">
              {CANVAS_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => {
                    setSelectedBg(bg);
                    setAuditResult(null);
                  }}
                  className={`text-[11px] px-3 py-1.5 rounded-none font-medium transition-all cursor-pointer ${
                    selectedBg.id === bg.id
                      ? 'bg-[#c5a059] text-black font-bold shadow-sm'
                      : 'bg-[#1a1a1a] hover:bg-white/5 text-white/70 border border-white/10'
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleClearCanvas}
            className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-widest text-red-400 hover:text-red-300 bg-red-950/20 border border-red-500/10 px-3 py-1.5 rounded-none transition-colors cursor-pointer"
          >
            <RotateCcw size={12} /> Clear Board
          </button>
        </div>

        {/* The Designer Board */}
        <div className="relative w-full h-[450px] bg-[#0d0d0d] rounded-none overflow-hidden border border-white/10 shadow-2xl select-none">
          {/* Background Image */}
          <img
            src={selectedBg.imageUrl}
            alt={selectedBg.name}
            className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
            referrerPolicy="no-referrer"
          />

          {/* Grid Overlay */}
          <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/50 pointer-events-none" />

          {/* Render Placed Items */}
          {placedProducts.map((placed) => {
            const prod = PRODUCTS.find(p => p.id === placed.productId);
            if (!prod) return null;

            const isSelected = placed.id === selectedPlacedId;

            return (
              <motion.div
                key={placed.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPlacedId(placed.id);
                }}
                style={{
                  left: `${placed.x}%`,
                  top: `${placed.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute cursor-pointer p-1.5 rounded-none transition-all duration-150 group z-10 ${
                  isSelected 
                    ? 'ring-2 ring-[#c5a059] bg-[#121212] shadow-2xl scale-110' 
                    : 'bg-black/80 hover:bg-black/95 border border-white/10 shadow-lg hover:scale-105'
                }`}
              >
                {/* Product thumbnail image */}
                <div className="relative overflow-hidden rounded-none" style={{ width: `${60 * placed.scale}px`, height: `${60 * placed.scale}px` }}>
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Inline controls on active select */}
                {isSelected && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveProduct(placed.id);
                    }}
                    className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-500 text-white rounded-none p-0.5 shadow-md transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 size={10} />
                  </button>
                )}
                
                {/* Micro Label */}
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-black/90 text-[#c5a059] text-[8px] font-sans font-bold py-0.5 px-1.5 rounded-none border border-white/10 truncate max-w-[85px] opacity-0 group-hover:opacity-100 transition-opacity">
                  {prod.name}
                </span>
              </motion.div>
            );
          })}

          {/* Click on Canvas to deselect */}
          <div 
            className="absolute inset-0 -z-0" 
            onClick={() => setSelectedPlacedId(null)} 
          />

          {/* Canvas Instructions */}
          <div className="absolute bottom-4 left-4 bg-black/85 backdrop-blur-sm border border-white/10 px-4 py-2.5 rounded-none text-white text-[10px] font-sans max-w-xs pointer-events-none">
            <span className="font-bold text-[#c5a059] uppercase tracking-widest block mb-1">DESIGNER SANDBOX</span>
            Click on items from the list below to place them, then adjust position and scale with sliders.
          </div>
        </div>

        {/* Selected Placed Item Position/Sizing Sliders */}
        {selectedPlacedObj && selectedCatalogProd && (
          <div className="bg-[#121212] border border-white/10 rounded-none p-4 flex flex-col md:flex-row gap-4 shadow-xl items-center">
            <div className="flex gap-3 items-center w-full md:w-auto">
              <img
                src={selectedCatalogProd.imageUrl}
                alt={selectedCatalogProd.name}
                className="w-12 h-12 rounded-none object-cover border border-white/10"
                referrerPolicy="no-referrer"
              />
              <div className="text-left min-w-[140px]">
                <h4 className="text-xs font-bold text-white truncate italic">{selectedCatalogProd.name}</h4>
                <button
                  onClick={() => onSelectProduct(selectedCatalogProd)}
                  className="text-[9px] text-[#c5a059] hover:underline font-bold uppercase tracking-wider mt-0.5 block flex items-center gap-0.5"
                >
                  View Details <ArrowUpRight size={10} />
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              {/* Position X */}
              <div className="flex flex-col text-left">
                <label className="text-[9px] uppercase tracking-widest font-bold text-white/40 mb-1">Horizontal Axis (X: {Math.round(selectedPlacedObj.x)}%)</label>
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={selectedPlacedObj.x}
                  onChange={(e) => handleUpdateProduct(selectedPlacedId!, { x: Number(e.target.value) })}
                  className="accent-[#c5a059] h-1 bg-white/10 rounded-lg cursor-pointer"
                />
              </div>

              {/* Position Y */}
              <div className="flex flex-col text-left">
                <label className="text-[9px] uppercase tracking-widest font-bold text-white/40 mb-1">Vertical Axis (Y: {Math.round(selectedPlacedObj.y)}%)</label>
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={selectedPlacedObj.y}
                  onChange={(e) => handleUpdateProduct(selectedPlacedId!, { y: Number(e.target.value) })}
                  className="accent-[#c5a059] h-1 bg-white/10 rounded-lg cursor-pointer"
                />
              </div>

              {/* Scale */}
              <div className="flex flex-col text-left">
                <label className="text-[9px] uppercase tracking-widest font-bold text-white/40 mb-1">Object Scale ({Math.round(selectedPlacedObj.scale * 100)}%)</label>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.05"
                  value={selectedPlacedObj.scale}
                  onChange={(e) => handleUpdateProduct(selectedPlacedId!, { scale: Number(e.target.value) })}
                  className="accent-[#c5a059] h-1 bg-white/10 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Product Catalog Direct Placer Grid */}
        <div className="bg-[#121212] border border-white/10 rounded-none p-4">
          <h4 className="text-xs font-bold text-white mb-3 text-left uppercase tracking-widest">Select Catalog Items to Place:</h4>
          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
            {PRODUCTS.map((prod) => (
              <button
                key={prod.id}
                onClick={() => handleAddProduct(prod.id)}
                className="group relative aspect-square bg-[#1a1a1a] border border-white/5 hover:border-[#c5a059] rounded-none overflow-hidden p-1 shadow-sm transition-all flex flex-col items-center justify-center cursor-pointer"
                title={`Click to place ${prod.name}`}
              >
                <img
                  src={prod.imageUrl}
                  alt={prod.name}
                  className="w-full h-full object-cover rounded-none group-hover:scale-105 transition-transform"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Plus className="text-white" size={16} />
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Right Audit Sidepanel: Run Gemini Analysis & View Styling Critique */}
      <div className="w-full xl:w-96 flex flex-col gap-4">
        
        {/* Audit Button Card */}
        <div className="bg-[#121212] text-white rounded-none p-5 shadow-2xl border border-white/10 text-left">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="text-[#c5a059]" size={18} />
            <span className="font-serif font-bold tracking-widest text-sm uppercase">Gemini Vision Audit</span>
          </div>
          <p className="text-[12px] text-white/60 leading-relaxed mb-4 font-light">
            Activate Gemini Vision to audit your current product arrangements. Our AI will analyze color harmony, lighting alignment, and deliver custom styling feedback.
          </p>

          <button
            onClick={handleRunDesignAudit}
            disabled={isAuditing || placedProducts.length === 0}
            className="w-full bg-[#c5a059] hover:bg-[#b08b49] disabled:bg-[#1a1a1a] disabled:text-white/30 disabled:border-white/5 disabled:opacity-50 text-black font-sans font-bold text-[10px] tracking-widest uppercase py-3.5 rounded-none shadow transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAuditing ? (
              <>
                <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-black border-t-transparent" />
                Auditing Room Canvas...
              </>
            ) : (
              <>
                <Play size={13} className="fill-black" /> Run Design Audit
              </>
            )}
          </button>
          
          {auditError && (
            <div className="mt-3 text-red-300 text-[11px] bg-red-950/40 p-2.5 rounded-none border border-red-900/30 font-light">
              {auditError}
            </div>
          )}
        </div>

        {/* Audit Result Display Pane */}
        <div className="flex-1 bg-[#161616] border border-white/10 rounded-none p-5 text-left min-h-[300px] xl:min-h-0 flex flex-col justify-between shadow-xl">
          {isAuditing ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-8">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-white/10 border-t-[#c5a059] animate-spin" />
                <Sparkles className="absolute inset-0 m-auto text-[#c5a059]" size={22} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-white uppercase tracking-widest animate-pulse">Running Space Vision Audit</p>
                <p className="text-[11px] text-white/40 max-w-[220px] font-light">Analyzing background shadows, color coefficients, and luxury symmetry...</p>
              </div>
            </div>
          ) : auditResult ? (
            <div className="space-y-4">
              
              {/* Header Score & Category */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Detected Vibe</span>
                  <h5 className="font-serif text-[13px] font-light text-white italic">{auditResult.styleCategory}</h5>
                </div>
                <div className="text-right">
                  <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold block">Harmony Score</span>
                  <span className="font-serif text-xl font-extrabold text-[#c5a059]">{auditResult.matchingScore}%</span>
                </div>
              </div>

              {/* Detected Colors */}
              <div>
                <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold block mb-1.5">Detected Accents</span>
                <div className="flex flex-wrap gap-1.5">
                  {auditResult.detectedColors.map((color, i) => (
                    <span 
                      key={i} 
                      className="text-[10px] font-sans font-medium bg-[#1c1c1c] border border-white/10 px-2.5 py-1 rounded-none text-white/80 flex items-center gap-1.5"
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ backgroundColor: color.toLowerCase().replace(/\s/g, '') }} />
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              {/* Gemini Feedback Text */}
              <div className="space-y-1.5">
                <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold block">Stylist Critique</span>
                <div className="text-xs text-white/70 leading-relaxed font-sans bg-[#0f0f0f] p-3.5 rounded-none border border-white/5 max-h-56 overflow-y-auto font-light">
                  {auditResult.detailedFeedback}
                </div>
              </div>

              {/* Badge confirmation */}
              <div className="bg-[#c5a059]/10 border border-[#c5a059]/20 p-2.5 rounded-none flex items-center gap-2 text-[#c5a059]">
                <Award size={16} />
                <span className="text-[9px] font-bold uppercase tracking-widest">Vasuki Indicus Certified Arrangement</span>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-white/40 gap-2.5 py-12">
              <Sparkles size={24} className="text-[#c5a059]/30 animate-pulse" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-white/50 uppercase tracking-widest">Audit Panel Empty</p>
                <p className="text-[11px] text-white/30 max-w-[200px] mx-auto font-light">Assemble your custom arrangement on the left and run a design audit to see analysis!</p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

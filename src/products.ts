import { Product } from './types';

export const PRODUCTS: Product[] = [
  // CATEGORY: SHOES (Vasuki Steps Series)
  {
    id: 'shoes-royal-juttis',
    name: 'Vasuki Velvet Royal Juttis',
    description: 'Deep emerald velvet loafers embellished with meticulous golden Zardozi embroidery depicting stylized serpentine coils. Features an ergonomic triple-padded memory foam insole and genuine leather lining for supreme comfort with heritage styling.',
    category: 'shoes',
    price: 145,
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600&auto=format&fit=crop',
    features: [
      'Premium plush velvet upper',
      'Artisanal hand-stitched golden Zardozi embroidery',
      'Triple-layered memory foam orthopedic cushioning',
      'Slip-resistant genuine leather outsole'
    ],
    rating: 4.9,
    reviewsCount: 38,
    specs: {
      'Material': 'Royal Velvet & Calfskin Leather',
      'Sole Type': 'Hand-stitched Ergonomic Leather',
      'Embroidery Type': 'Metallic Zardozi Threading',
      'Weight': '320g per shoe',
      'Care': 'Dry clean or velvet brush only'
    }
  },
  {
    id: 'shoes-braided-sandals',
    name: 'Ananta Braided Leather Sandals',
    description: 'Crafted from premium vegetable-tanned full-grain leather, these sandals are hand-braided in a continuous pattern to symbolize the endless coils of the cosmic snake Ananta. Features an anatomical contoured cork footbed that molds to your stride.',
    category: 'shoes',
    price: 95,
    imageUrl: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?q=80&w=600&auto=format&fit=crop',
    features: [
      '100% vegetable-tanned full-grain leather',
      'Continuous hand-braided structure',
      'Self-molding Portuguese natural cork footbed',
      'Shock-absorbing recycled rubber tread'
    ],
    rating: 4.7,
    reviewsCount: 52,
    specs: {
      'Material': 'Full-Grain Vegetable-Tanned Leather',
      'Footbed': 'Anatomical Cork & Suede',
      'Closure': 'Slip-on with elastic gusset',
      'Origin': 'Handcrafted in Kolhapur, India',
      'Sustainability': 'Eco-friendly natural rubber and cork'
    }
  },
  {
    id: 'shoes-scale-sneakers',
    name: 'Indicus Scale Knit Sneakers',
    description: 'High-performance contemporary urban sneakers woven with a textured scale-patterned flexible fiber. Offers lightweight breathability, responsive athletic bounce, and recycled bamboo linings that naturally prevent moisture.',
    category: 'shoes',
    price: 130,
    imageUrl: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=600&auto=format&fit=crop',
    features: [
      'Elasticized scale-knit upper for responsive fit',
      'Extremely breathable bamboo mesh lining',
      'Ultra-bounce responsive sugarcane-EVA midsole',
      'Reinforced heel stabilizers'
    ],
    rating: 4.8,
    reviewsCount: 114,
    specs: {
      'Material': '85% Recycled Knit & Bamboo Fibers',
      'Arch Support': 'Neutral-to-High active arch',
      'Heel Drop': '8mm dynamic offset',
      'Sole': 'Biodegradable EVA & Natural Rubber',
      'Washability': 'Machine washable (cold delicate cycle)'
    }
  },

  // CATEGORY: KITCHEN APPLIANCES (Agni Kitchen Series)
  {
    id: 'kitchen-spice-grinder',
    name: 'Agni Hammered Copper Spice Grinder',
    description: 'An elite solid copper spice and coffee mill, hand-hammered to perfection. Featuring a specialized ceramic burr core that crushes rather than cuts, locking in aromatic oils from cardamom, pepper, and Indian spices.',
    category: 'kitchen',
    price: 120,
    imageUrl: 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?q=80&w=600&auto=format&fit=crop',
    features: [
      'Solid heavy-gauge hammered copper outer casing',
      'Premium wear-resistant ceramic burr mechanism',
      'Fully adjustable grind setting (coarse to super-fine)',
      'Smooth brass mechanical hand crank'
    ],
    rating: 4.9,
    reviewsCount: 47,
    specs: {
      'Casing': '99% Pure Copper & Solid Brass Accent',
      'Grinding Core': 'Industrial Ceramic Burr',
      'Capacity': '65g of spice whole seeds',
      'Height': '8.2 inches',
      'Maintenance': 'Wipe with soft damp cloth'
    }
  },
  {
    id: 'kitchen-clay-brewer',
    name: 'Ananta Terracotta Smart Tea Brewer',
    description: 'A modern masterpiece that combines traditional earthenware brewing with advanced induction-compatible base technology. This clay teapot is seasoned with organic herbs to infuse chai, tisanes, and coffee with an earthy soil aroma.',
    category: 'kitchen',
    price: 185,
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop',
    features: [
      'Hand-fired seasoned porous terracotta body',
      'Patented multi-layer induction-compatible metal base core',
      'Keeps tea hot for hours via thermal clay insulation',
      'Integrated food-grade stainless steel fine infuser basket'
    ],
    rating: 4.6,
    reviewsCount: 29,
    specs: {
      'Material': 'Fired Natural Terracotta Clay',
      'Base Type': 'Ferrous-core capsule (Induction, Gas, Electric)',
      'Capacity': '1.2 Liters (approx. 5-6 cups)',
      'Heat Tolerance': 'Up to 450°F direct heat',
      'Authenticity': 'Fired in traditional wood-burning kilns'
    }
  },
  {
    id: 'kitchen-brass-cooker',
    name: 'Surya Heritage Brass Cooker',
    description: 'A majestic heavy-bottomed solid brass cookware piece with a food-safe tin lining. Melds vintage heritage design with high thermal conductivity, making it the perfect vessel for biryanis, curries, and slow-braised delicacies.',
    category: 'kitchen',
    price: 210,
    imageUrl: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=600&auto=format&fit=crop',
    features: [
      'Crafted of massive 3mm hand-beaten solid brass',
      'Double-bonded traditional pure tin lining (Kalai)',
      'Ergonomic heavy brass handles secured with rivets',
      'Excellent heat retention and even cooking distribution'
    ],
    rating: 4.8,
    reviewsCount: 19,
    specs: {
      'Composition': '85% Brass, 15% Copper Alloy',
      'Interior': 'Pure Tin Layer (Food Safe / Non-reactive)',
      'Volume': '3.5 Quarts / 3.3 Liters',
      'Diameter': '9.5 inches',
      'Stove Compatibility': 'Gas, Electric, Ceramic, Halogen'
    }
  },

  // CATEGORY: HOME DECOR (Ananta Decor Series)
  {
    id: 'decor-jute-runner',
    name: 'Ananta Silk & Jute Gold Runner',
    description: 'An exceptional textile floor runner woven from golden organic jute fibers and shot through with raw mulberry silk threads. The design exhibits a subtle abstract snake-scale weave that shimmers gracefully in ambient lighting.',
    category: 'decor',
    price: 160,
    imageUrl: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=600&auto=format&fit=crop',
    features: [
      '70% organic golden jute, 30% hand-spun mulberry silk',
      'Subtle structural snake-scale pattern',
      'Individually handwoven on traditional pit looms',
      'Durable natural backing'
    ],
    rating: 4.9,
    reviewsCount: 42,
    specs: {
      'Dimensions': '2.5 x 8 Feet',
      'Thickness': '8mm high-density pile',
      'Weave Density': '450 knots per square inch',
      'Dye Type': '100% Organic Plant-Based Dyes',
      'Origin': 'Woven in Bhadohi, India'
    }
  },
  {
    id: 'decor-terracotta-candelabra',
    name: 'Vasuki 7-Tier Terracotta Candelabra',
    description: 'A striking structural centerpiece representing the sacred eternal coils of Vasuki. Composed of seven separate hand-thrown clay cups cascading down a masterfully sculpted serpent pillar, designed for tea lights, oil lamps, or flower petals.',
    category: 'decor',
    price: 75,
    imageUrl: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop',
    features: [
      'Sculpted by hand from rich alluvial Ganges clay',
      'Multi-tiered layout supports candles or loose flowers',
      'Finished in a natural earth-red ochre matte wash',
      'Stable wide base prevents tipping'
    ],
    rating: 4.5,
    reviewsCount: 31,
    specs: {
      'Material': 'Wood-fired Alluvial Clay',
      'Dimensions': '14" Height x 10" Width x 10" Depth',
      'Weight': '2.4 kg',
      'Tier Count': '7 independent holders',
      'Candle Compatibility': 'Standard tea lights, taper candles, or floating wicks'
    }
  },
  {
    id: 'decor-brass-sconce',
    name: 'Naga Hand-Beaten Brass Sconce',
    description: 'This solid brass wall lantern features a delicate scale perforation designed to refract candlelight, producing dancing serpentine silhouettes and warm, moody textures across your walls.',
    category: 'decor',
    price: 110,
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop',
    features: [
      '100% solid brass with an antique acid-wash finish',
      'Intricate hand-punched scale perforation',
      'Fitted with a rear mounting bracket and glass oil vial',
      'Reflects stunning golden shadows'
    ],
    rating: 4.8,
    reviewsCount: 65,
    specs: {
      'Metal': 'Solid Yellow Brass',
      'Finish': 'Antique Copper/Brass Patina',
      'Mounting': 'Hidden flush wall keyholes',
      'Dimensions': '12.5" Height x 6" Width x 4" Projection',
      'Light Source': 'Aromatic oil, pillar candle, or LED wire'
    }
  }
];

import 'dotenv/config';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import { DEFAULT_STOREFRONT, ensureStorefrontConfig } from '../controllers/storefrontController.js';
import ContactMessage from '../models/ContactMessage.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import StorefrontConfig from '../models/StorefrontConfig.js';
import Subscriber from '../models/Subscriber.js';
import User from '../models/User.js';
import { generateExtendedCatalog } from './catalogData.js';

export const SEED_PRODUCTS = [
  {
    name: 'Sony WH-Pro Spatial ANC Wireless Headphones',
    sku: 'ELC-101',
    description:
      'Flagship active noise-cancelling over-ear headphones with 45mm dynamic drivers, 42-hour battery life, multipoint Bluetooth 5.4, and ultra-plush memory foam earcups.',
    highlights: [
      'Industry-leading hybrid Active Noise Cancellation',
      '42 hours playback + 10-min USB-C fast charge for 5 hours',
      'Crystal-clear 8-mic beamforming voice call pickup',
      'Foldable hard-shell travel case included',
    ],
    price: 219.0,
    compareAtPrice: 349.0,
    category: 'Electronics',
    brand: 'SoundCore Pro',
    color: 'Black',
    stock: 28,
    soldCount: 1420,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 342,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['wireless', 'anc', 'headphones', 'audio'],
    reviews: [
      { name: 'Arif Rahman', rating: 5, comment: 'Noise cancellation completely silences office chatter and flights. Battery lasts all week!' },
      { name: 'Sophia Chen', rating: 5, comment: 'Super comfortable even after 6 hours of work calls. Worth every penny.' },
    ],
  },
  {
    name: 'Chronos Ultra Titanium GPS Smart Watch',
    sku: 'WRB-204',
    description:
      'Grade-5 brushed titanium smartwatch featuring dual-band GPS, sapphire crystal AMOLED display, 24/7 heart-rate & sleep telemetry, and 7-day endurance battery.',
    highlights: [
      '100m water resistance & rugged sapphire glass',
      'Dual-frequency GPS with offline trail maps',
      'SpO2, ECG & advanced sleep recovery scoring',
      '7-day typical battery life on a single charge',
    ],
    price: 299.0,
    compareAtPrice: 449.0,
    category: 'Wearables',
    brand: 'Chronos',
    color: 'Silver',
    stock: 14,
    soldCount: 890,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 218,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['smartwatch', 'fitness', 'gps', 'titanium'],
    reviews: [{ name: 'Daniel Park', rating: 5, comment: 'Locks onto GPS in seconds during morning runs and looks sharp enough for formal dinners.' }],
  },
  {
    name: 'AirStride Cloud Mesh Running Sneakers',
    sku: 'FSH-301',
    description:
      'Featherweight breathable knit running shoes built with responsive dual-density nitrogen foam midsoles for all-day walking, training, and marathon comfort.',
    highlights: [
      'Breathable 3D engineered mesh upper keeps feet cool',
      'High-rebound cushioned midsole absorbs impact',
      'Slip-resistant carbon rubber outsole for wet & dry grip',
      'True-to-size ergonomic heel collar',
    ],
    price: 79.0,
    compareAtPrice: 129.0,
    category: 'Fashion',
    brand: 'AirStride',
    color: 'White',
    stock: 46,
    soldCount: 2150,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 465,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['sneakers', 'shoes', 'running', 'footwear'],
    reviews: [{ name: 'Nadia Karim', rating: 5, comment: 'Feels like walking on clouds! Fast delivery and exact finish as pictured.' }],
  },
  {
    name: 'KeyForge 75% Aluminum Mechanical Keyboard',
    sku: 'ELC-312',
    description:
      'Gasket-mounted CNC aluminum wireless mechanical keyboard with hot-swappable tactile switches, double-shot PBT keycaps, and Mac/Windows support.',
    highlights: [
      'Tri-mode connectivity: Bluetooth 5.1, 2.4GHz dongle & USB-C',
      'Pre-lubed creamy tactile switches (hot-swappable PCB)',
      'Programmable rotary volume knob & subtle backlight',
      '4000mAh rechargeable battery',
    ],
    price: 139.0,
    compareAtPrice: 199.0,
    category: 'Electronics',
    brand: 'KeyForge',
    color: 'Graphite',
    stock: 9,
    soldCount: 740,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 294,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['keyboard', 'mechanical', 'wireless'],
  },
  {
    name: 'Barista Pro Stainless Espresso Maker',
    sku: 'HOM-405',
    description:
      '15-bar Italian pump compact espresso machine with rapid thermoblock heating, commercial steam wand for velvety microfoam, and removable 1.5L water tank.',
    highlights: [
      '15-bar pressure extracts rich golden crema in 30 seconds',
      '360° stainless steel milk frothing steam wand',
      'Includes single & double shot stainless portafilter baskets',
      'Warming cup tray on top',
    ],
    price: 189.0,
    compareAtPrice: 279.0,
    category: 'Home & Kitchen',
    brand: 'CaffeCraft',
    color: 'Silver',
    stock: 19,
    soldCount: 620,
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    numReviews: 184,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['coffee', 'espresso', 'kitchen'],
  },
  {
    name: 'Lumina 27" 4K UHD USB-C Creator Monitor',
    sku: 'ELC-409',
    description:
      'Factory-calibrated 27-inch 4K IPS display with 98% DCI-P3 color gamut, single-cable 96W USB-C laptop charging, and height/pivot adjustable stand.',
    highlights: [
      '3840 × 2160 crisp 4K UHD resolution with HDR400',
      '96W USB-C Power Delivery + built-in 4-port USB hub',
      'Flicker-free low blue light certification',
      '3-year zero-bright-dot warranty',
    ],
    price: 449.0,
    compareAtPrice: 599.0,
    category: 'Electronics',
    brand: 'Lumina',
    color: 'Black',
    stock: 12,
    soldCount: 380,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 112,
    featured: true,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['monitor', '4k', 'usb-c', 'office'],
  },
  {
    name: 'Urban Classic Oversized Denim Jacket',
    sku: 'FSH-315',
    description:
      '100% heavyweight organic cotton selvedge denim jacket with vintage wash finish, brushed metal buttons, and deep utility pockets.',
    highlights: [
      '100% sustainably sourced breathable cotton denim',
      'Reinforced double-needle stitching for durability',
      'Relaxed modern fit ideal for layering',
      'Machine washable fade-resistant dye',
    ],
    price: 68.0,
    compareAtPrice: 95.0,
    category: 'Fashion',
    brand: 'NorthLoft',
    color: 'Navy',
    stock: 34,
    soldCount: 910,
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    numReviews: 163,
    featured: false,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['jacket', 'denim', 'apparel'],
  },
  {
    name: 'Nomad Waterproof 16" Laptop Backpack',
    sku: 'ACC-510',
    description:
      '22L weatherproof ballistic nylon commuter backpack with padded 16-inch laptop vault, hidden anti-theft passport pocket, and luggage handle strap.',
    highlights: [
      'Water-repellent 1680D ballistic fabric & YKK zippers',
      'Suspended shock-proof 16" laptop compartment',
      'Built-in USB charging pass-through port',
      'Breathable contoured air-mesh back panel',
    ],
    price: 89.0,
    compareAtPrice: 125.0,
    category: 'Accessories',
    brand: 'Nomad Gear',
    color: 'Black',
    stock: 38,
    soldCount: 1580,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 329,
    featured: false,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['backpack', 'laptop', 'travel'],
  },
  {
    name: 'Botanica Vitamin C + Hyaluronic Serum Set',
    sku: 'BTY-601',
    description:
      'Dermatologist-tested 3-step brightening skincare ritual combining 15% stabilized Vitamin C serum, triple-weight hyaluronic hydrator, and ceramide barrier cream.',
    highlights: [
      'Fragrance-free, vegan & cruelty-free clinical formula',
      'Visibly brightens dull tone and boosts hydration in 7 days',
      'Suitable for sensitive, dry, and combination skin',
      'UV-protective amber glass dropper bottles',
    ],
    price: 49.0,
    compareAtPrice: 74.0,
    category: 'Beauty & Care',
    brand: 'Botanica Lab',
    color: 'Sand',
    stock: 52,
    soldCount: 1840,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 512,
    featured: true,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['skincare', 'serum', 'beauty'],
  },
  {
    name: 'Pulse 360° Waterproof Bluetooth Speaker',
    sku: 'ELC-118',
    description:
      'Room-filling 40W portable stereo speaker with deep bass radiators, IP67 dust/waterproof shell, 24-hour battery life, and party stereo pairing.',
    highlights: [
      'IP67 waterproof — safe for pool, beach & rain',
      '24-hour continuous playtime + powerbank USB out',
      'Pair 2 speakers wirelessly for true stereo sound',
      'Built-in hands-free speakerphone',
    ],
    price: 119.0,
    compareAtPrice: 169.0,
    category: 'Electronics',
    brand: 'SoundCore Pro',
    color: 'Graphite',
    stock: 7,
    soldCount: 970,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    numReviews: 245,
    featured: false,
    isNewArrival: false,
    isFlashDeal: true,
    tags: ['speaker', 'bluetooth', 'portable'],
  },
  {
    name: 'Arc LED Architect Desk Lamp + Qi Charger',
    sku: 'HOM-601',
    description:
      'Matte-black aluminum desk lamp featuring stepless dimming, 5 eye-care color temperatures, and a built-in 15W Qi2 fast wireless phone charging pad.',
    highlights: [
      'CRI 97+ flicker-free lighting reduces eye fatigue',
      '15W fast Qi wireless charging base for smartphones',
      'Touch-sensitive dimmer & 45-minute auto-off timer',
      '360° adjustable folding arm',
    ],
    price: 64.0,
    compareAtPrice: 89.0,
    category: 'Home & Kitchen',
    brand: 'Atelier Home',
    color: 'Black',
    stock: 25,
    soldCount: 640,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    numReviews: 148,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['lamp', 'desk', 'lighting'],
  },
  {
    name: 'Veloce Z40 Mirrorless 4K Camera Kit',
    sku: 'ELC-702',
    description:
      'Compact APS-C mirrorless camera bundle with 40MP sensor, 5-axis in-body stabilization, flip-out touch screen, and crisp 18-50mm f/2.8 lens.',
    highlights: [
      '40MP APS-C sensor with AI eye-tracking autofocus',
      '4K 60fps 10-bit video for creators & vloggers',
      '5-axis optical stabilization for handheld low-light shots',
      'Includes lens, battery, charger & 64GB SD card',
    ],
    price: 949.0,
    compareAtPrice: 1199.0,
    category: 'Electronics',
    brand: 'Veloce Optics',
    color: 'Black',
    stock: 5,
    soldCount: 215,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 89,
    featured: true,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['camera', 'mirrorless', 'photography'],
  },
  {
    name: 'FlexGrip Pro Non-Slip Alignment Yoga Mat',
    sku: 'SPT-801',
    description:
      'Extra-thick 6mm eco-friendly natural rubber alignment yoga mat with sweat-activated grip surface and free cotton carry sling.',
    highlights: [
      'Laser-etched body alignment lines for better posture',
      'Superior wet & dry non-slip polyurethane top layer',
      '6mm joint-cushioning high-density support',
      'Includes breathable carry strap',
    ],
    price: 44.0,
    compareAtPrice: 65.0,
    category: 'Sports & Fitness',
    brand: 'ApexFit',
    color: 'Sand',
    stock: 60,
    soldCount: 1310,
    image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 276,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['yoga', 'fitness', 'workout'],
  },
  {
    name: 'Polarized Aviator UV400 Sunglasses',
    sku: 'ACC-522',
    description:
      'Handcrafted stainless-steel polarized aviator sunglasses offering 100% UVA/UVB protection, anti-glare lenses, and scratch-resistant coating.',
    highlights: [
      'HD polarized lenses eliminate road & water glare',
      'Ultra-light spring hinges for comfortable all-day wear',
      '100% UV400 eye protection',
      'Comes with leather case & microfiber cloth',
    ],
    price: 39.0,
    compareAtPrice: 69.0,
    category: 'Accessories',
    brand: 'Solstice Eyewear',
    color: 'Black',
    stock: 41,
    soldCount: 1690,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    numReviews: 304,
    featured: false,
    isNewArrival: false,
    isFlashDeal: true,
    tags: ['sunglasses', 'eyewear', 'polarized'],
  },
  {
    name: 'Aero Pro 8000 DPI Wireless Mouse',
    sku: 'ELC-340',
    description:
      'Sculpted 58g wireless productivity & gaming mouse featuring silent clicks, MagSpeed electromagnetic scroll wheel, and multi-device switching.',
    highlights: [
      'Connects seamlessly to up to 3 laptops/tablets',
      'Tracks smoothly on any surface including glass',
      'Up to 70 days battery life on a single USB-C charge',
      'Ergonomic thumb rest minimizes wrist strain',
    ],
    price: 69.0,
    compareAtPrice: 99.0,
    category: 'Electronics',
    brand: 'KeyForge',
    color: 'White',
    stock: 44,
    soldCount: 1220,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    numReviews: 275,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['mouse', 'wireless', 'ergonomic'],
  },
  {
    name: 'HydroPeak Insulated 32oz Travel Flask',
    sku: 'SPT-815',
    description:
      'Double-wall vacuum insulated 18/8 food-grade stainless steel water bottle that keeps drinks ice-cold for 24 hours or piping hot for 12 hours.',
    highlights: [
      'BPA-free, sweat-proof matte powder coat grip',
      'Includes both leakproof straw lid & wide-mouth cap',
      'Dishwasher safe & odor resistant',
      'Fits standard backpacks & gym holders',
    ],
    price: 29.0,
    compareAtPrice: 42.0,
    category: 'Sports & Fitness',
    brand: 'ApexFit',
    color: 'Navy',
    stock: 8,
    soldCount: 2430,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 618,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['bottle', 'insulated', 'sports'],
  },

  /* ---- 16 Additional Curated Products (Total 32 Live Products) ---- */
  {
    name: 'Aether True Wireless Studio Earbuds Pro',
    sku: 'ELC-125',
    description:
      'Compact matte-finish wireless earbuds with adaptive spatial audio, lossless codec support, wireless charging case, and 36-hour combined battery life.',
    highlights: [
      'Custom dual-armature balanced studio sound',
      'Transparency & adaptive wind-noise cancellation',
      'IPX5 sweat and rain resistance',
      'Qi wireless & USB-C charging pebble case',
    ],
    price: 129.0,
    compareAtPrice: 179.0,
    category: 'Electronics',
    brand: 'SoundCore Pro',
    color: 'White',
    stock: 36,
    soldCount: 1850,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 410,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['earbuds', 'wireless', 'anc', 'audio'],
  },
  {
    name: 'Merino Knit Minimalist Crewneck Sweater',
    sku: 'FSH-328',
    description:
      'Ultra-fine 100% Australian merino wool crewneck sweater knitted in a clean architectural silhouette that layers smoothly from autumn through spring.',
    highlights: [
      'Naturally thermoregulating & odor-resistant wool',
      'Fine-gauge 12gg stitch with ribbed cuffs & hem',
      'Pre-washed for zero shrinkage & cloud-soft handfeel',
      'Responsibly sourced Woolmark-certified yarn',
    ],
    price: 94.0,
    compareAtPrice: 135.0,
    category: 'Fashion',
    brand: 'NorthLoft',
    color: 'Sand',
    stock: 27,
    soldCount: 640,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 192,
    featured: true,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['sweater', 'merino', 'knitwear', 'minimal'],
  },
  {
    name: 'Nordic Minimalist Analog Leather Watch',
    sku: 'WRB-219',
    description:
      'Ultra-slim 6.5mm brushed steel dress watch featuring a domed sapphire crystal, Swiss quartz movement, and full-grain vegetable-tanned Italian leather strap.',
    highlights: [
      'Swiss Ronda precision quartz movement',
      'Quick-release Italian leather strap',
      'Scratch-resistant domed sapphire crystal',
      '5 ATM everyday water resistance',
    ],
    price: 165.0,
    compareAtPrice: 220.0,
    category: 'Wearables',
    brand: 'Chronos',
    color: 'Black',
    stock: 21,
    soldCount: 730,
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 234,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['watch', 'analog', 'leather', 'minimal'],
  },
  {
    name: 'Solstice Matte Stoneware Pour-Over Set',
    sku: 'HOM-418',
    description:
      'Hand-glazed ceramic coffee dripper and double-walled thermal carafe crafted in a serene matte alabaster finish for clean, sediment-free filter coffee.',
    highlights: [
      'Ribbed interior cone ensures optimal extraction flow',
      '600ml carafe serves 2–3 cups comfortably',
      'Dishwasher & microwave safe vitrified stoneware',
      'Includes 40 unbleached Japanese paper filters',
    ],
    price: 58.0,
    compareAtPrice: 78.0,
    category: 'Home & Kitchen',
    brand: 'CaffeCraft',
    color: 'White',
    stock: 31,
    soldCount: 820,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 174,
    featured: false,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['coffee', 'ceramic', 'pourover', 'kitchen'],
  },
  {
    name: 'Noir Oud & Cedarwood Eau de Parfum 100ml',
    sku: 'BTY-618',
    description:
      'Refined gender-neutral botanical Eau de Parfum layering smoked Atlas cedarwood, warm cardamom, white vetiver, and subtle bergamot zest.',
    highlights: [
      'Long-lasting 18% Eau de Parfum oil concentration',
      'Small-batch blended in Grasse, France',
      'Phthalate-free, paraben-free & vegan formula',
      'Heavyweight architectural apothecary glass flacon',
    ],
    price: 112.0,
    compareAtPrice: 148.0,
    category: 'Beauty & Care',
    brand: 'Botanica Lab',
    color: 'Black',
    stock: 24,
    soldCount: 950,
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 286,
    featured: true,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['perfume', 'fragrance', 'beauty', 'unisex'],
  },
  {
    name: 'Atelier Full-Grain Leather Minimalist Tote',
    sku: 'ACC-534',
    description:
      'Structured everyday carryall handcrafted from supple full-grain pebbled leather with padded 15-inch laptop sleeve, magnetic closure, and suede lining.',
    highlights: [
      'Ethically sourced LWG Gold-rated Italian leather',
      'Fits 15" laptop, notebook & daily essentials upright',
      'Interior zippered pocket + brass key leash',
      'Reinforced flat base with subtle protective feet',
    ],
    price: 178.0,
    compareAtPrice: 245.0,
    category: 'Accessories',
    brand: 'Nomad Gear',
    color: 'Sand',
    stock: 16,
    soldCount: 540,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 158,
    featured: true,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['tote', 'leather', 'bag', 'work'],
  },
  {
    name: 'StudioCast USB-C & XLR Condenser Microphone',
    sku: 'ELC-142',
    description:
      'Broadcast-grade cardioid condenser microphone with built-in zero-latency headphone monitor, tap-to-mute capacitive sensor, and anodized desk stand.',
    highlights: [
      'Dual USB-C plug-and-play & pro XLR studio outputs',
      '24-bit / 96kHz high-resolution internal preamp',
      'Cardioid pickup isolates voice & rejects room echo',
      'Heavyweight vibration-damped aluminum mount',
    ],
    price: 149.0,
    compareAtPrice: 199.0,
    category: 'Electronics',
    brand: 'SoundCore Pro',
    color: 'Black',
    stock: 23,
    soldCount: 680,
    image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 204,
    featured: false,
    isNewArrival: true,
    isFlashDeal: true,
    tags: ['microphone', 'podcast', 'studio', 'usb-c'],
  },
  {
    name: 'Linen Tailored Relaxed Overshirt',
    sku: 'FSH-340',
    description:
      'Breathable Belgian flax linen overshirt cut with crisp matte corozo buttons and twin patch pockets—effortless worn solo or layered over a white tee.',
    highlights: [
      '100% European flax linen garment-washed for softness',
      'Clean straight hem with side vents',
      'Natural corozo nut buttons',
      'Naturally breathable for warm climates',
    ],
    price: 82.0,
    compareAtPrice: 115.0,
    category: 'Fashion',
    brand: 'NorthLoft',
    color: 'White',
    stock: 29,
    soldCount: 490,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    numReviews: 129,
    featured: false,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['linen', 'shirt', 'minimal', 'apparel'],
  },
  {
    name: 'Sculpt Ceramic & Oak Scented Soy Candle Duo',
    sku: 'HOM-432',
    description:
      'Two reusable fluted stoneware vessels hand-poured with 100% natural soy wax infused with Japanese hinoki cypress, smoked fig, and white tea.',
    highlights: [
      '60-hour clean cotton-wick burn time per vessel',
      '100% paraffin-free soy & botanical essential oils',
      'Reusable matte stoneware cups after burning',
      'Arrives in embossed minimalist gift box',
    ],
    price: 46.0,
    compareAtPrice: 62.0,
    category: 'Home & Kitchen',
    brand: 'Atelier Home',
    color: 'Sand',
    stock: 48,
    soldCount: 1120,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 318,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['candle', 'home', 'decor', 'ceramic'],
  },
  {
    name: 'Kinetix Adjustable Cast-Iron Kettlebell 16kg',
    sku: 'SPT-830',
    description:
      'Precision-milled matte powder-coated cast iron kettlebell with wide ergonomic handle and protective silicone base ring for quiet home strength sessions.',
    highlights: [
      'Single-cast solid iron with zero weld seams',
      'Chalk-friendly matte texture for secure grip',
      'Floor-safe recessed silicone base ring',
      'Color-coded weight collar indicator',
    ],
    price: 78.0,
    compareAtPrice: 105.0,
    category: 'Sports & Fitness',
    brand: 'ApexFit',
    color: 'Black',
    stock: 19,
    soldCount: 530,
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 147,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['kettlebell', 'strength', 'gym', 'fitness'],
  },
  {
    name: 'Monolith Slim RFID Cardholder Wallet',
    sku: 'ACC-548',
    description:
      'Ultra-thin architectural wallet stitched from full-grain vegetable-tanned leather with integrated RFID shielding and quick-pull tab for 8 cards + folded bills.',
    highlights: [
      'Holds up to 8 cards without pocket bulk (7mm thin)',
      'Certified RFID blocking lining protects contactless cards',
      'Burnished hand-painted edges that patina beautifully',
      'Lifetime stitching guarantee',
    ],
    price: 42.0,
    compareAtPrice: 58.0,
    category: 'Accessories',
    brand: 'Nomad Gear',
    color: 'Black',
    stock: 64,
    soldCount: 1980,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 426,
    featured: false,
    isNewArrival: false,
    isFlashDeal: true,
    tags: ['wallet', 'leather', 'rfid', 'minimal'],
  },
  {
    name: 'Zenith Electric Gooseneck Pour-Over Kettle',
    sku: 'HOM-445',
    description:
      'Precision 1200W variable-temperature electric gooseneck kettle with 1°F PID control, built-in brew stopwatch, and balanced walnut handle.',
    highlights: [
      'Exact degree control (104°F–212°F) with 60-min hold',
      'Precision spout engineered for steady laminar pour',
      'Brushed 304 stainless steel interior (0.9L capacity)',
      'Hidden OLED dial base with minimalist footprint',
    ],
    price: 118.0,
    compareAtPrice: 155.0,
    category: 'Home & Kitchen',
    brand: 'CaffeCraft',
    color: 'Black',
    stock: 17,
    soldCount: 790,
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 264,
    featured: true,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['kettle', 'coffee', 'tea', 'kitchen'],
  },
  {
    name: 'Vanguard Hard-Shell Carry-On Cabin Suitcase',
    sku: 'ACC-560',
    description:
      'German Makrolon polycarbonate 38L cabin luggage with silent Japanese Hinomoto 360° spinner wheels, TSA-approved flush lock, and compression interior.',
    highlights: [
      'Aerospace-grade unbreakable polycarbonate shell',
      'Whisper-quiet 360° Hinomoto glide wheels',
      'Fits overhead bins on all major international airlines',
      'Built-in laundry bag & dual compression pads',
    ],
    price: 229.0,
    compareAtPrice: 299.0,
    category: 'Accessories',
    brand: 'Nomad Gear',
    color: 'Silver',
    stock: 13,
    soldCount: 460,
    image: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 189,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['luggage', 'suitcase', 'travel', 'carry-on'],
  },
  {
    name: 'DermaSilk Botanical Hand & Body Wash Duo',
    sku: 'BTY-635',
    description:
      'Refillable apothecary cleanser pair formulated with cold-pressed sweet almond oil, rosemary leaf extract, and soothing oat amino acids.',
    highlights: [
      'Sulfate-free gentle lather preserves skin moisture',
      'Crisp herbal bergamot, vetiver & cedar aroma',
      'Recyclable frosted glass pump dispensers (2 × 500ml)',
      'Dermatologist tested for daily sensitive skin use',
    ],
    price: 38.0,
    compareAtPrice: 52.0,
    category: 'Beauty & Care',
    brand: 'Botanica Lab',
    color: 'White',
    stock: 42,
    soldCount: 870,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 215,
    featured: false,
    isNewArrival: false,
    isFlashDeal: false,
    tags: ['skincare', 'bodywash', 'botanical', 'beauty'],
  },
  {
    name: 'CorePulse Smart Recovery Massage Gun',
    sku: 'SPT-842',
    description:
      'Whisper-quiet brushless percussion massager with 5 calibrated speeds, pressure sensor LED ring, and 4 quick-swap silicone heads in a travel case.',
    highlights: [
      '45dB quiet motor suitable for gym, office, or home',
      '12mm deep-tissue amplitude eases post-run soreness',
      '4 hours continuous runtime on USB-C fast charge',
      'Weighs just 620g in an anodized graphite shell',
    ],
    price: 109.0,
    compareAtPrice: 159.0,
    category: 'Sports & Fitness',
    brand: 'ApexFit',
    color: 'Graphite',
    stock: 22,
    soldCount: 740,
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    numReviews: 263,
    featured: false,
    isNewArrival: false,
    isFlashDeal: true,
    tags: ['massage', 'recovery', 'fitness', 'wellness'],
  },
  {
    name: 'Stride Low-Top Minimalist Leather Sneakers',
    sku: 'FSH-352',
    description:
      'Hand-stitched Italian Nappa calfskin low-top court sneakers resting on a sleek Margom rubber cupsole—designed to pair seamlessly with denim or tailoring.',
    highlights: [
      'Full-grain Italian Nappa leather upper & soft lining',
      'Cushioned ortholite footbed for effortless standing',
      'Stitched tonal rubber cupsole for long-term wear',
      'Includes dust bag & spare waxed cotton laces',
    ],
    price: 138.0,
    compareAtPrice: 185.0,
    category: 'Fashion',
    brand: 'AirStride',
    color: 'White',
    stock: 30,
    soldCount: 1160,
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    numReviews: 334,
    featured: true,
    isNewArrival: true,
    isFlashDeal: false,
    tags: ['sneakers', 'leather', 'minimal', 'fashion'],
  },
];

export async function seedDatabase({ silent = false, reset = false } = {}) {
  let admin = await User.findOne({ email: 'admin@novacart.dev' });
  if (!admin) {
    admin = await User.create({
      name: 'Admin User',
      email: 'admin@novacart.dev',
      password: 'AdminPassword123!',
      role: 'admin',
      authProvider: 'local',
      isEmailVerified: true,
    });
  }

  let customer = await User.findOne({ email: 'customer@novacart.dev' });
  if (!customer) {
    customer = await User.create({
      name: 'Maya Lin',
      email: 'customer@novacart.dev',
      password: 'CustomerPassword123!',
      role: 'user',
      authProvider: 'local',
      isEmailVerified: true,
    });
  }

  // Combine 32 flagship items + 132 generated multi-department items = 164 total unique products
  const allCatalog = [...SEED_PRODUCTS, ...generateExtendedCatalog()];

  let productsAdded = 0;
  let productsUpdated = 0;

  if (reset) {
    // Full restore: upsert every catalog SKU back to clean defaults and restore default Storefront CMS
    const ops = allCatalog.map((p) => ({
      updateOne: {
        filter: { sku: p.sku },
        update: {
          $set: {
            ...p,
            color: p.color || 'Black',
            createdBy: admin._id,
          },
        },
        upsert: true,
      },
    }));
    const bulkRes = await Product.bulkWrite(ops);
    productsAdded = bulkRes.upsertedCount || 0;
    productsUpdated = bulkRes.modifiedCount || 0;

    await StorefrontConfig.findOneAndUpdate(
      { key: 'main' },
      { $set: DEFAULT_STOREFRONT },
      { upsert: true, new: true }
    );
  } else {
    // Idempotently insert any missing SKUs so syncing safely restores missing catalog items
    const existingSkus = new Set((await Product.find({}, { sku: 1 }).lean()).map((p) => p.sku));
    const missing = allCatalog.filter((p) => !existingSkus.has(p.sku));

    if (missing.length > 0) {
      await Product.insertMany(
        missing.map((p) => ({
          ...p,
          color: p.color || 'Black',
          createdBy: admin._id,
        }))
      );
      productsAdded = missing.length;
    }

    await ensureStorefrontConfig();
  }

  const products = await Product.find().lean();

  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && products.length >= 5) {
    const sampleOrders = [
      {
        orderNumber: 'NC-2026-481203',
        user: customer._id,
        items: [
          {
            product: products[0]._id,
            name: products[0].name,
            sku: products[0].sku,
            image: products[0].image,
            price: products[0].price,
            quantity: 1,
          },
          {
            product: products[2]._id,
            name: products[2].name,
            sku: products[2].sku,
            image: products[2].image,
            price: products[2].price,
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Maya Lin',
          street: '410 Market Street, Suite 500',
          city: 'San Francisco',
          postalCode: '94105',
          country: 'United States',
        },
        paymentMethod: 'card',
        subtotal: 298.0,
        discount: 29.8,
        couponCode: 'SAVE10',
        tax: 21.46,
        shippingCost: 0,
        total: 289.66,
        status: 'Delivered',
        isPaid: true,
      },
      {
        orderNumber: 'NC-2026-481947',
        user: customer._id,
        items: [
          {
            product: products[1]._id,
            name: products[1].name,
            sku: products[1].sku,
            image: products[1].image,
            price: products[1].price,
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Maya Lin',
          street: '410 Market Street, Suite 500',
          city: 'San Francisco',
          postalCode: '94105',
          country: 'United States',
        },
        paymentMethod: 'card',
        subtotal: 299.0,
        discount: 0,
        couponCode: null,
        tax: 23.92,
        shippingCost: 0,
        total: 322.92,
        status: 'Shipped',
        isPaid: true,
      },
      {
        orderNumber: 'NC-2026-482190',
        user: admin._id,
        items: [
          {
            product: products[4]._id,
            name: products[4].name,
            sku: products[4].sku,
            image: products[4].image,
            price: products[4].price,
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Admin User',
          street: '100 Innovation Way',
          city: 'Austin',
          postalCode: '78701',
          country: 'United States',
        },
        paymentMethod: 'cod',
        subtotal: 189.0,
        discount: 0,
        couponCode: null,
        tax: 15.12,
        shippingCost: 0,
        total: 204.12,
        status: 'Processing',
        isPaid: false,
      },
    ];

    await Order.insertMany(sampleOrders);
  }

  // Ensure initial subscriber & concierge inquiry exist when empty so every dashboard panel has live MongoDB records
  if ((await Subscriber.countDocuments()) === 0) {
    await Subscriber.insertMany([
      { email: 'maya.lin@novacart.dev' },
      { email: 'editorial@novacart.dev' },
    ]);
  }

  if ((await ContactMessage.countDocuments()) === 0) {
    await ContactMessage.create({
      name: 'Maya Lin',
      email: 'customer@novacart.dev',
      message: 'Loving the new minimal design! Could you let me know when the Sand colorway restocks?',
    });
  }

  const [usersTotal, ordersTotal, subscribersTotal, messagesTotal] = await Promise.all([
    User.countDocuments(),
    Order.countDocuments(),
    Subscriber.countDocuments(),
    ContactMessage.countDocuments(),
  ]);

  if (!silent) {
    console.log(
      `[Seed] Ready (${reset ? 'full restore' : 'sync'})! ${products.length} products (${productsAdded} added, ${productsUpdated} refreshed), ${usersTotal} users, ${ordersTotal} orders.`
    );
  }

  return {
    mode: reset ? 'reset' : 'sync',
    productsTotal: products.length,
    productsAdded,
    productsUpdated,
    usersTotal,
    ordersTotal,
    subscribersTotal,
    messagesTotal,
  };
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  const reset = process.argv.includes('--reset') || process.argv.includes('--force');
  connectDB()
    .then(() => seedDatabase({ silent: false, reset }))
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}

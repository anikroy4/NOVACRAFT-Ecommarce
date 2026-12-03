// Curated multi-department catalog generator producing 132 additional distinct,
// realistic products (combined with 32 flagship items = 164 live products in MongoDB).

const ARCHETYPES = [
  // Electronics (24 items)
  {
    prefix: 'ELC',
    category: 'Electronics',
    brands: ['SoundCore Pro', 'KeyForge', 'Lumina', 'Veloce Optics', 'Aether Audio', 'NordicTech'],
    colors: ['Black', 'Silver', 'Graphite', 'White', 'Navy'],
    templates: [
      {
        base: 'Studio Monitor Headphones',
        editions: ['MK II', 'Carbon Edition', 'Reference', 'Wireless Pro'],
        price: 189,
        compare: 249,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        desc: 'Balanced acoustic studio headphones with memory-foam cushions, detachable braided cable, and low-latency wireless mode.',
        highlights: ['45mm precision acoustic drivers', '40-hour wireless endurance', 'Foldable anodized aluminum headband'],
      },
      {
        base: 'Tactile Mechanical Keyboard',
        editions: ['65% Compact', 'TKL Pro', 'Low-Profile', 'Studio Wireless'],
        price: 129,
        compare: 169,
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
        desc: 'Hot-swappable gasket-mount keyboard machined from bead-blasted aluminum with PBT keycaps and Mac/Windows toggle.',
        highlights: ['Tri-mode Bluetooth 5.3, 2.4GHz & USB-C', 'Pre-lubed tactile mechanical switches', 'Acoustic silicone sound dampening'],
      },
      {
        base: 'UltraSharp 4K USB-C Display',
        editions: ['24" Studio', '27" Matte', '32" Pro IPS', '27" HDR'],
        price: 389,
        compare: 499,
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
        desc: 'Edge-to-edge calibrated 4K IPS display delivering single-cable USB-C power delivery and flicker-free comfort.',
        highlights: ['98% DCI-P3 factory color accuracy', '90W USB-C laptop charging', 'Height, tilt & pivot ergonomic stand'],
      },
      {
        base: 'Compact Wireless Earbuds',
        editions: ['ANC Mini', 'Sport Fit', 'Studio Air', 'Acoustic Lite'],
        price: 99,
        compare: 139,
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
        desc: 'Featherlight true wireless earphones with adaptive noise cancellation, dual-device pairing, and pocketable Qi charging case.',
        highlights: ['32-hour combined case playtime', 'IPX5 splash & sweat protection', 'Clear beamforming voice pickup'],
      },
      {
        base: 'Acoustic Bluetooth Speaker',
        editions: ['Mini Cube', 'Home 360', 'Outdoor IP67', 'Studio Bar'],
        price: 109,
        compare: 149,
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
        desc: 'Warm room-filling wireless speaker wrapped in acoustic weave with passive bass radiators and stereo pairing.',
        highlights: ['24-hour rechargeable battery', 'Stereo multi-speaker pairing', 'USB-C fast charging'],
      },
      {
        base: 'Precision Wireless Mouse',
        editions: ['Silent Pro', 'Vertical Ergo', 'Travel Slim', 'Creator 8K'],
        price: 59,
        compare: 84,
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
        desc: 'Sculpted low-fatigue wireless mouse with whisper-quiet switches, magnetic scroll wheel, and multi-host switching.',
        highlights: ['Multi-device Bluetooth & 2.4GHz', '70-day battery per charge', 'Precision glass-tracking sensor'],
      },
    ],
  },

  // Fashion (20 items)
  {
    prefix: 'FSH',
    category: 'Fashion',
    brands: ['NorthLoft', 'AirStride', 'Atelier Mono', 'Kanso Studio', 'FormWear'],
    colors: ['White', 'Black', 'Sand', 'Navy', 'Graphite'],
    templates: [
      {
        base: 'Minimalist Court Sneakers',
        editions: ['Low Nappa', 'Suede Trim', 'Canvas Classic', 'Mono Runner'],
        price: 112,
        compare: 155,
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
        desc: 'Clean architectural low-top sneakers with cushioned footbed and tonal stitched rubber cupsole for daily versatility.',
        highlights: ['Breathable soft-lined interior', 'Cushioned ergonomic insole', 'Durable non-marking cupsole'],
      },
      {
        base: 'Cloud Mesh Performance Trainers',
        editions: ['Velocity', 'Tempo Knit', 'Everyday Glide', 'Trail Lite'],
        price: 88,
        compare: 128,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
        desc: 'Ultra-light knit trainers engineered with high-rebound foam cushioning and breathable upper ventilation.',
        highlights: ['Featherweight engineered knit', 'Responsive dual-density midsole', 'High-traction outsole'],
      },
      {
        base: 'Organic Cotton Denim Jacket',
        editions: ['Selvedge Raw', 'Washed Slate', 'Boxy Fit', 'Chore Coat'],
        price: 86,
        compare: 120,
        image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80',
        desc: 'Structured heavyweight organic cotton outerwear tailored for clean layering across changing seasons.',
        highlights: ['100% organic combed cotton', 'Matte brushed hardware', 'Deep inner & outer utility pockets'],
      },
      {
        base: 'Fine Merino Wool Crewneck',
        editions: ['Ribbed Knit', 'Relaxed Fit', 'Mock Neck', 'Lightweight'],
        price: 92,
        compare: 130,
        image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
        desc: 'Soft breathable merino knitwear finished with seamless shoulder shaping and subtle ribbed trims.',
        highlights: ['100% extra-fine merino wool', 'Naturally wrinkle resistant', 'Year-round breathable warmth'],
      },
      {
        base: 'Belgian Flax Linen Overshirt',
        editions: ['Camp Collar', 'Utility Pocket', 'Relaxed Cut', 'Resort Weave'],
        price: 76,
        compare: 108,
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
        desc: 'Garment-washed European flax linen shirt offering airy comfort and a crisp minimalist drape.',
        highlights: ['100% European flax linen', 'Natural corozo buttons', 'Pre-washed for immediate softness'],
      },
    ],
  },

  // Home & Kitchen (20 items)
  {
    prefix: 'HOM',
    category: 'Home & Kitchen',
    brands: ['CaffeCraft', 'Atelier Home', 'Kinto Studio', 'Vesper Living'],
    colors: ['White', 'Black', 'Sand', 'Silver'],
    templates: [
      {
        base: 'Compact Barista Espresso Machine',
        editions: ['Dual-Boiler', 'Compact 15-Bar', 'Matte Edition', 'Steam Pro'],
        price: 215,
        compare: 295,
        image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
        desc: 'Rapid-heat stainless steel espresso maker with commercial microfoam steam wand and removable water reservoir.',
        highlights: ['30-second thermoblock heat-up', '15-bar precision pressure extraction', 'Stainless portafilter included'],
      },
      {
        base: 'Architectural LED Desk Lamp',
        editions: ['Linear Bar', 'Cantilever', 'Qi2 Base', 'Clamp Studio'],
        price: 68,
        compare: 96,
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
        desc: 'Minimalist anodized aluminum task lighting with stepless color temperature dimming and high CRI color accuracy.',
        highlights: ['CRI 97+ glare-free optics', '2700K–6500K stepless dimming', 'Weighted non-slip base'],
      },
      {
        base: 'Stoneware Coffee Pour-Over Kit',
        editions: ['Alabaster', 'Speckled Clay', 'Double Carafe', 'Travel Set'],
        price: 54,
        compare: 74,
        image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
        desc: 'Hand-finished stoneware brewer and server set designed for clean, aromatic hand-poured morning coffee.',
        highlights: ['Vitrified matte ceramic finish', 'Thermal heat-retaining walls', 'Dishwasher safe'],
      },
      {
        base: 'Variable Temp Gooseneck Kettle',
        editions: ['0.9L Stovetop', 'Electric PID', 'Walnut Handle', 'Matte Studio'],
        price: 108,
        compare: 145,
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
        desc: 'Precision-pour gooseneck kettle featuring balanced ergonomics and exact temperature hold for specialty coffee and tea.',
        highlights: ['1°F digital temperature hold', 'Counterbalanced ergonomic handle', '304 food-grade stainless steel'],
      },
      {
        base: 'Fluted Soy Botanical Candle Set',
        editions: ['Hinoki & Fig', 'White Tea', 'Smoked Cedar', 'Vetiver Moss'],
        price: 42,
        compare: 58,
        image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
        desc: 'Hand-poured natural soy wax candle housed in a reusable sculpted ceramic vessel with braided cotton wick.',
        highlights: ['60-hour clean burn time', 'Natural essential oil fragrance', 'Reusable ceramic vessel'],
      },
    ],
  },

  // Wearables (16 items)
  {
    prefix: 'WRB',
    category: 'Wearables',
    brands: ['Chronos', 'NordicTime', 'PulseWear', 'Aether Labs'],
    colors: ['Silver', 'Black', 'Graphite', 'Navy', 'Sand'],
    templates: [
      {
        base: 'Titanium GPS Multisport Watch',
        editions: ['42mm Slim', '46mm Ultra', 'Sapphire Pro', 'Endurance'],
        price: 279,
        compare: 389,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
        desc: 'Featherweight titanium smartwatch combining dual-band GPS, continuous biometric telemetry, and multi-day battery life.',
        highlights: ['Sapphire scratchproof lens', '100m swim & dive rating', '7-day battery endurance'],
      },
      {
        base: 'Minimalist Sapphire Dress Watch',
        editions: ['38mm Classic', '40mm Date', 'Mesh Steel', 'Chronograph'],
        price: 158,
        compare: 215,
        image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
        desc: 'Architectural slim-profile timepiece with domed sapphire glass, sunburst dial, and interchangeable quick-release strap.',
        highlights: ['Swiss quartz precision movement', '316L brushed stainless case', 'Quick-release leather or mesh band'],
      },
      {
        base: 'Hybrid Health & Sleep Watch',
        editions: ['Active', 'Ceramic', 'Horizon', 'Mono'],
        price: 194,
        compare: 259,
        image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80',
        desc: 'Classic analog hands paired with hidden OLED notifications, heart-rate tracking, and 30-day battery life.',
        highlights: ['30-day battery per charge', 'Automatic workout & sleep tracking', 'Subtle vibration alerts'],
      },
      {
        base: 'Smart Fitness Telemetry Band',
        editions: ['Core S2', 'Lite', 'Pro AMOLED', 'Waterproof'],
        price: 79,
        compare: 112,
        image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=900&q=80',
        desc: 'Ultra-slim screen-forward activity tracker monitoring steps, heart rate, blood oxygen, and guided recovery.',
        highlights: ['14-day typical battery life', '5 ATM waterproof housing', 'Lightweight breathable fluoroelastomer band'],
      },
    ],
  },

  // Beauty & Care (16 items)
  {
    prefix: 'BTY',
    category: 'Beauty & Care',
    brands: ['Botanica Lab', 'Aesopica', 'DermaPure', 'Verve Skincare'],
    colors: ['Sand', 'White', 'Black'],
    templates: [
      {
        base: 'Clinical Vitamin C Brightening Serum',
        editions: ['15% Pure', 'Ferulic Duo', 'Sensitive Drop', 'Night Repair'],
        price: 46,
        compare: 68,
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
        desc: 'Stabilized antioxidant serum formulated to visibly brighten tone, smooth texture, and lock in lasting hydration.',
        highlights: ['Dermatologist tested & fragrance-free', 'Vegan & cruelty-free ingredients', 'UV-shielded amber dropper bottle'],
      },
      {
        base: 'Botanical Eau de Parfum 100ml',
        editions: ['Santal & Fig', 'Bergamot Noir', 'White Cedar', 'Amber Vetiver'],
        price: 108,
        compare: 145,
        image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
        desc: 'Small-batch modern unisex fragrance crafted with sustainably harvested woods, citrus peel, and warm spices.',
        highlights: ['18% Eau de Parfum longevity', 'Clean phthalate-free formulation', 'Minimalist heavyweight glass bottle'],
      },
      {
        base: 'Apothecary Botanical Wash Duo',
        editions: ['Rosemary & Oat', 'Hinoki Bark', 'Neroli Leaf', 'Eucalyptus'],
        price: 36,
        compare: 49,
        image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
        desc: 'Gentle pH-balanced hand and body cleanser enriched with botanical oils and soothing amino acids.',
        highlights: ['Sulfate & paraben free', 'Refillable frosted glass pumps', 'Non-drying daily cleanse'],
      },
      {
        base: 'Barrier Repair Ceramide Cream',
        editions: ['Rich Balm', 'Gel-Cream', 'SPF 30 Day', 'Overnight Mask'],
        price: 52,
        compare: 72,
        image: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80',
        desc: 'Restorative daily moisturizer combining five bio-identical ceramides, squalane, and niacinamide.',
        highlights: ['Strengthens moisture barrier', 'Fast-absorbing velvety matte finish', 'Safe for sensitive skin'],
      },
    ],
  },

  // Sports & Fitness (16 items)
  {
    prefix: 'SPT',
    category: 'Sports & Fitness',
    brands: ['ApexFit', 'Kinetix', 'HydroPeak', 'AeroMotion'],
    colors: ['Black', 'Navy', 'Sand', 'Graphite', 'White'],
    templates: [
      {
        base: 'Natural Rubber Alignment Yoga Mat',
        editions: ['6mm Studio', '4mm Travel', 'Cork Hybrid', 'Extra Wide'],
        price: 48,
        compare: 69,
        image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=900&q=80',
        desc: 'High-density non-slip studio yoga mat engineered with moisture-activated grip and subtle posture guides.',
        highlights: ['Eco-sourced natural tree rubber', 'Superior wet & dry traction', 'Carry sling included'],
      },
      {
        base: 'Vacuum Insulated Travel Flask',
        editions: ['24oz Daily', '32oz Wide', '40oz Trail', '18oz Tumbler'],
        price: 31,
        compare: 44,
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
        desc: 'Double-walled stainless steel insulated flask that keeps water ice-cold 24 hours or coffee piping hot 12 hours.',
        highlights: ['18/8 food-grade stainless steel', 'Leakproof loop & straw lids', 'Sweat-free matte powder finish'],
      },
      {
        base: 'Matte Cast-Iron Strength Kettlebell',
        editions: ['8kg Compact', '12kg Core', '16kg Pro', '20kg Heavy'],
        price: 68,
        compare: 94,
        image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
        desc: 'Gravity-cast solid iron kettlebell with smooth machined handle and protective silicone floor base.',
        highlights: ['Single-piece cast construction', 'Ergonomic matte-grip handle', 'Floor-friendly rubberized base'],
      },
      {
        base: 'Quiet Percussion Recovery Massager',
        editions: ['Mini Travel', 'Pro 5-Speed', 'Heated Tip', 'Carbon Brushless'],
        price: 104,
        compare: 149,
        image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
        desc: 'Deep-tissue brushless percussion massager engineered for whisper-quiet recovery after workouts or travel.',
        highlights: ['45dB quiet brushless motor', '4 quick-change massage attachments', 'USB-C fast charging'],
      },
    ],
  },

  // Accessories (20 items)
  {
    prefix: 'ACC',
    category: 'Accessories',
    brands: ['Nomad Gear', 'Solstice Eyewear', 'Monolith', 'Vanguard Carry'],
    colors: ['Black', 'Sand', 'Silver', 'Navy', 'Graphite'],
    templates: [
      {
        base: 'Weatherproof Laptop Commuter Pack',
        editions: ['18L Daypack', '22L Pro', '28L Weekender', 'Rolltop'],
        price: 94,
        compare: 135,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
        desc: 'Ballistic nylon minimalist backpack with suspended 16" laptop sleeve, weather-sealed zippers, and luggage pass-through.',
        highlights: ['1680D water-repellent ballistic weave', 'Suspended 16" padded laptop vault', 'Ergonomic contoured back panel'],
      },
      {
        base: 'Polarized UV400 Minimalist Sunglasses',
        editions: ['Aviator', 'Acetate Square', 'Round Wire', 'Club Frame'],
        price: 44,
        compare: 72,
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
        desc: 'Lightweight polarized eyewear engineered to cut harsh glare with scratch-resistant optical-grade lenses.',
        highlights: ['100% UVA/UVB UV400 protection', 'Anti-reflective polarized lenses', 'Hard protective case included'],
      },
      {
        base: 'Full-Grain Pebbled Leather Tote',
        editions: ['Work 15"', 'Everyday Medium', 'Zip Top', 'North-South'],
        price: 168,
        compare: 230,
        image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
        desc: 'Structured full-grain leather tote offering organized laptop storage, magnetic snap closure, and refined minimalist hardware.',
        highlights: ['LWG-certified Italian leather', 'Fits 15" laptop & notebooks', 'Suede-lined interior pockets'],
      },
      {
        base: 'Slim RFID Leather Cardholder',
        editions: ['Bifold Mini', 'MagSafe Snap', 'Pull-Tab', 'Passport Folio'],
        price: 39,
        compare: 56,
        image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
        desc: 'Pocket-friendly vegetable-tanned leather cardholder with integrated RFID blocking and clean hand-burnished edges.',
        highlights: ['7mm ultra-slim pocket profile', 'Built-in RFID card protection', 'Full-grain vegetable-tanned leather'],
      },
      {
        base: 'Polycarbonate Carry-On Spinner',
        editions: ['38L Cabin', '44L Plus', 'Aluminum Frame', 'Front-Pocket'],
        price: 219,
        compare: 289,
        image: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=900&q=80',
        desc: 'Impact-resistant polycarbonate cabin luggage gliding on whisper-quiet 360° Japanese spinner wheels.',
        highlights: ['German Makrolon shell', 'Flush TSA combination lock', 'Dual interior compression dividers'],
      },
    ],
  },
];

export function generateExtendedCatalog() {
  const generated = [];
  let seq = 1001;

  for (const group of ARCHETYPES) {
    for (let tIdx = 0; tIdx < group.templates.length; tIdx += 1) {
      const tpl = group.templates[tIdx];
      for (let eIdx = 0; eIdx < tpl.editions.length; eIdx += 1) {
        const edition = tpl.editions[eIdx];
        const brand = group.brands[(tIdx + eIdx) % group.brands.length];
        const color = group.colors[(tIdx * 2 + eIdx) % group.colors.length];
        const priceDelta = (eIdx - 1) * 12 + (tIdx % 3) * 5;
        const price = Math.max(19, Number((tpl.price + priceDelta).toFixed(2)));
        const hasDiscount = (seq % 3) !== 0;
        const compareAtPrice = hasDiscount
          ? Number((Math.max(price + 15, tpl.compare + priceDelta)).toFixed(2))
          : null;
        const rating = Number((4.5 + ((seq % 5) * 0.1)).toFixed(1));
        const stock = 6 + ((seq * 7) % 52);
        const soldCount = 95 + ((seq * 137) % 1850);

        generated.push({
          name: `${brand} ${tpl.base} — ${edition}`,
          sku: `${group.prefix}-${seq}`,
          description: tpl.desc,
          highlights: tpl.highlights,
          price,
          compareAtPrice,
          category: group.category,
          brand,
          color,
          stock,
          soldCount,
          image: tpl.image,
          rating: Math.min(5, rating),
          numReviews: 24 + ((seq * 19) % 380),
          featured: seq % 9 === 0,
          isNewArrival: seq % 4 === 0,
          isFlashDeal: hasDiscount && seq % 5 === 0,
          tags: [
            group.category.toLowerCase().split(' ')[0],
            brand.toLowerCase().split(' ')[0],
            color.toLowerCase(),
            edition.toLowerCase().split(' ')[0],
          ],
        });

        seq += 1;
      }
    }
  }

  return generated;
}

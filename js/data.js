/* ROC site data — edit this file to change prices, stock, dates and activities. */
  const ROC_WHATSAPP_NUMBER = "60132218468";

  /* Last day to pre-order (inclusive, Malaysia time). */
  const PREORDER_LAST_DAY = "2026-11-30";

  const DELIVERY_INFO = {
    "pickup-jawa": { label: "Pickup — Kg. Jawa", fee: 0 },
    "pickup-eco-ardence": { label: "Pickup — Eco Ardence", fee: 0 },
    "shipping-peninsular": { label: "Peninsular Malaysia", fee: 7.00 },
    "shipping-east": { label: "Sabah & Sarawak", fee: 10.00 }
  };

  /* =====================================================
     PRODUCTS — copy an object below to add an item.
     - images: product photos and captions
     - variants: size or variant options (use [] if none)
     - surcharge: extra fee per variant, e.g. { "3XL": 5 }
     - sizeChart: optional size chart
     ===================================================== */
  const PRODUCTS = [
    {
      id: "jersi-uitm-ultra",
      name: "ROC UiTM Ultra Edition Jersey (Short Sleeve)",
      tag: "Pre-order",
      jersey: true,
      price: 49.00,
      unit: "jersey",
      desc: "Premium Ultron fabric (115 GSM). Available in XS–5XL.",
      note: "Sizes 3XL–5XL cost an extra RM5.00 per jersey.",
      promo: "Short Sleeve Jersey + ROC Running Cap: RM120 per set.",
      variantLabel: "Size",
      variants: ["XS","S","M","L","XL","2XL","3XL","4XL","5XL"],
      surcharge: { "3XL": 5, "4XL": 5, "5XL": 5 },
      images: [
        { src: "images/jersey-short-front.webp", cap: "Front" },
        { src: "images/jersey-short-back.webp", cap: "Back" }
      ],
      sizeChart: {
        cols: ["Size","Chest","Length","Sleeve"],
        note: "Measurements are in inches. For the best fit, compare them with a jersey you own.",
        rows: [["XS",'36"','25"','7.5"'],["S",'38"','26"','8"'],["M",'40"','27"','8.5"'],["L",'42"','28"','9"'],["XL",'44"','29"','9.5"'],["2XL",'46"','30"','10"'],["3XL",'48"','31"','10.5"'],["4XL",'50"','32"','11"'],["5XL",'52"','33"','11.5"']]
      }
    },
    {
      id: "jersi-uitm-ultra-ls",
      name: "ROC UiTM Ultra Edition Jersey (Long Sleeve)",
      tag: "Pre-order",
      jersey: true,
      price: 55.00,
      unit: "jersey",
      desc: "Premium Ultron fabric (115 GSM). Available in XS–5XL.",
      note: "Sizes 3XL–5XL cost an extra RM5.00 per jersey.",
      promo: "Long Sleeve Jersey + ROC Running Cap: RM125 per set.",
      variantLabel: "Size",
      variants: ["XS","S","M","L","XL","2XL","3XL","4XL","5XL"],
      surcharge: { "3XL": 5, "4XL": 5, "5XL": 5 },
      sizeChart: {
        cols: ["Size","Chest","Length","Sleeve"],
        note: "Measurements are in inches. For the best fit, compare them with a jersey you own.",
        rows: [["XS",'36"','25"','20.5"'],["S",'38"','26"','21"'],["M",'40"','27"','21.5"'],["L",'42"','28"','22"'],["XL",'44"','29"','22.5"'],["2XL",'46"','30"','23"'],["3XL",'48"','31"','23.5"'],["4XL",'50"','32"','24"'],["5XL",'52"','33"','24.5"']]
      },
      images: [
        { src: "images/jersey-long-front.webp", cap: "Front" },
        { src: "images/jersey-long-back.webp", cap: "Back" }
      ]
    }
  ];

  PRODUCTS.splice(2, 0, {
    id: "jersi-ftr",
    name: "ROC Project FTR Jersey (Short Sleeve)",
    tag: "In Stock",
    group: "ready",
    jersey: true,
    price: 49.00,
    unit: "jersey",
    desc: "Project: Finish The Route. Premium Ultron fabric (115 GSM). Short sleeves only.",
    note: "Limited stock.",
    promo: "Project FTR Jersey + ROC Running Cap: RM120 per set.",
    variantLabel: "Size",
    stock: { "S": 2, "XL": 1 },
    hideStock: true,
    variants: ["S", "XL"],
    surcharge: {},
    images: [
      { src: "images/jersey-ftr-front.webp", cap: "Front" },
      { src: "images/jersey-ftr-back.webp", cap: "Back" }
    ],
    sizeChart: PRODUCTS[0].sizeChart
  });

  PRODUCTS.push({
    id: "roc-running-cap",
    name: "ROC Running Cap (Cream)",
    tag: "In Stock",
    group: "ready",
    stock: 11,
    hideStock: true,
    price: 75.00,
    unit: "cap",
    desc: "Colour: Cream.",
    note: "",
    promo: "Running Cap + Short Sleeve UiTM Ultra or Project FTR Jersey: RM120 per set. Running Cap + Long Sleeve UiTM Ultra Jersey: RM125 per set.",
    variantLabel: "",
    variants: [],
    surcharge: {},
    images: [
      { src: "images/cap-front.webp", cap: "Front" },
      { src: "images/cap-side-club.webp", cap: "Side · Rakan Organik Club" },
      { src: "images/cap-side-roc.webp", cap: "Side · ROC" },
      { src: "images/cap-inside.webp", cap: "Inside" }
    ]
  });

  // Product display order
  const DISPLAY_ORDER = ["jersi-uitm-ultra", "jersi-uitm-ultra-ls", "jersi-ftr", "roc-running-cap"];
  PRODUCTS.sort((a, b) => {
    const ia = DISPLAY_ORDER.indexOf(a.id), ib = DISPLAY_ORDER.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  /* Bundle discounts apply once per matching set. The largest saving applies first. */
  const COMBOS = [
    { name: "Running Cap + Short Sleeve UiTM Ultra Jersey", items: ["roc-running-cap", "jersi-uitm-ultra"], price: 120.00 },
    { name: "Running Cap + Long Sleeve UiTM Ultra Jersey", items: ["roc-running-cap", "jersi-uitm-ultra-ls"], price: 125.00 },
    { name: "Running Cap + Project FTR Jersey", items: ["roc-running-cap", "jersi-ftr"], price: 120.00 }
  ];


  /* =====================================================
     ACTIVITIES — start and end dates use YYYY-MM-DD.
     Use month (YYYY-MM) instead of start and end when the day is TBC.
     Activities are hidden after their end date or month.
     ===================================================== */
  const ACTIVITIES = [
    { tag: "Nov 2026", name: "UiTM Ultra Simulation", start: "2026-11-29", end: "2026-11-29", time: "7:30 AM", distance: "Runner’s choice", desc: "Join ROC for a UiTM Ultra simulation. Choose a distance that suits you. Contact us on WhatsApp for details and availability." },
    { tag: "Dec 2026", name: "Bukit Dinding via Tarmac", start: "2026-12-06", end: "2026-12-06", format: "3–5 loops", desc: "Choose how many of the 3–5 loops to complete based on your ability." },
    {
      tag: "Dec 2026",
      name: "10KM Dataran Putrajaya",
      start: "2026-12-26",
      end: "2026-12-26",
      time: "8:15 PM (Parking)",
      flagOff: "8:30 PM",
      distance: "10 km",
      desc: "Those who are up for it can run up to 15 km.",
      recommendedItems: "Blinker and soft flask.",
      pickup: "ROC × UiTM Ultra jersey collection will be held after the running session.",
      mapUrl: "https://maps.app.goo.gl/aoPDKB8V1vBDvh5J9?g_st=iw",
      mapLabel: "Parking on Google Maps"
    },
    {
      tag: "Jan 2027",
      name: "Map Kucing Putrajaya",
      start: "2027-01-03",
      end: "2027-01-03",
      time: "8:30 PM (Parking)",
      flagOff: "9:00 PM",
      distance: "5 km",
      desc: "Join ROC for a night run.",
      recommendedItems: "Blinker and soft flask.",
      mapUrl: "https://maps.app.goo.gl/aoPDKB8V1vBDvh5J9?g_st=iw",
      mapLabel: "Parking on Google Maps"
    },
    {
      tag: "Jan 2027",
      name: "UiTM Ultra Vol. 9",
      start: "2027-01-08",
      end: "2027-01-10",
      desc: "Join us for UiTM Ultra Vol. 9. Contact us on WhatsApp for details.",
      mapUrl: "https://maps.app.goo.gl/Pjk17HXpko2oreyo8",
      mapLabel: "Stadium UiTM on Google Maps"
    },
    {
      tag: "Jan 2027",
      name: "Map Parrot B. Gasing (ROC x Vertex Chaser)",
      start: "2027-01-24",
      end: "2027-01-24",
      location: "TBC",
      distance: "TBC",
      time: "TBC"
    },
    {
      tag: "Jan 2027",
      name: "Dinding Fullcolor",
      start: "2027-01-31",
      end: "2027-01-31",
      location: "Bukit Dinding Entrance",
      distance: "TBC",
      time: "TBC",
      mapUrl: "https://maps.app.goo.gl/E37MA89UXWSepTVW6"
    },
    {
      tag: "May 2027",
      name: "Terengganu Marathon",
      start: "2027-05-01",
      end: "2027-05-01",
      location: "Terengganu",
      distanceLabel: "Category / Distance",
      distance: "TBC"
    },
    {
      tag: "Aug 2027",
      name: "The Magnificent Baling 100",
      month: "2027-08",
      location: "Balik Pulau (TBC)",
      distance: "100 km",
      details: "TBC"
    }
  ];

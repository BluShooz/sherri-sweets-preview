/* SHERRI SWEETS — preview content model
   All prices, product copy, and policies here are sample content for the interactive preview.
   In the live build this content will come from the owner-editable CMS. */
window.SS_DATA = {
  brand: {
    name: 'SHERRI SWEETS',
    tagline: 'The dessert table will remember this.'
  },

  categories: [
    { id: 'all', label: 'Everything' },
    { id: 'pies', label: 'Pies' },
    { id: 'cheesecakes', label: 'Cheesecakes' },
    { id: 'cups', label: 'Cups' },
    { id: 'boxes', label: 'Boxes' }
  ],

  products: [
    {
      id: 'sp-pie',
      name: 'Sweet Potato Pie',
      category: 'pies',
      badge: 'The original',
      image: 'images/pie-whole.webp',
      alt: 'A whole sweet potato pie with a golden crimped crust on a rustic wooden table in warm sunlight (illustrative image)',
      price: 38,
      unit: '9-inch whole pie',
      short: 'Silky roasted sweet potato custard, warm spice, and a flaky golden crust — the slice everyone waits for.',
      description: 'The heart of the menu. Velvety sweet potato custard baked slow until just set, nestled in a flaky, deeply golden crust. Serve it slightly chilled or at room temperature — either way, it disappears.',
      facts: ['Whole 9-inch pie · serves 8', 'Baked fresh in small batches', 'Ribboned box & gift note available'],
      variants: null
    },
    {
      id: 'sp-cheesecake',
      name: 'Sweet Potato Cheesecake',
      category: 'cheesecakes',
      badge: 'Slow-baked',
      image: 'images/cheesecake-slice.webp',
      alt: 'A whole glazed orange-gold spiced cheesecake topped with pumpkin seeds and star anise, surrounded by orange slices and warm spices (illustrative image)',
      price: 48,
      unit: '9-inch whole cheesecake',
      short: 'Velvety sweet potato cheesecake on a toasted crumb crust, finished with a whisper of warm spice.',
      description: 'Rich, creamy, and quietly addictive. A silky sweet potato cheesecake baked low and slow on a toasted crumb crust, then chilled overnight for that clean, dense slice. The dessert-table upgrade.',
      facts: ['Whole 9-inch cheesecake · serves 10–12', 'Slow-baked and chilled overnight', 'Ribboned box & gift note available'],
      variants: null
    },
    {
      id: 'sp-cups',
      name: 'Sweet Potato Cheesecake Cups',
      category: 'cups',
      badge: 'Little luxuries',
      image: 'images/sweet-potato-cups.webp',
      alt: 'A clear glass cup layered with orange sweet potato custard, golden crumble, whipped cream and a candied leaf topping (illustrative image)',
      price: 22,
      unit: '4-pack',
      short: 'Layers of silky sweet potato cheesecake, buttery crumble, and a cloud of whipped cream in every cup.',
      description: 'All the silkiness of our sweet potato cheesecake, portioned into perfect little cups. Layers of creamy cheesecake, buttery crumble, and a cloud of whipped cream — no plate, no fork, no sharing required.',
      facts: ['Choose a 4-pack or 6-pack', 'Individually portioned and ready to serve', 'The star of The Sweet Box'],
      variants: [
        { id: '4pack', label: '4-pack', price: 22 },
        { id: '6pack', label: '6-pack', price: 30 }
      ]
    },
    {
      id: 'tc-cups',
      name: 'Toffee Crunch Cheesecake Cups',
      category: 'cups',
      badge: 'Crunch factor',
      image: 'images/toffee-cups.webp',
      alt: 'A clear cup layered with vanilla cream, ribbons of amber caramel and a thick golden crumble topping (illustrative image)',
      price: 24,
      unit: '4-pack',
      short: 'Buttery vanilla cheesecake, ribbons of dark caramel, and shards of golden toffee for an impossible crunch.',
      description: 'The one people talk about. Silky vanilla cheesecake swirled with dark caramel, finished with shattered golden toffee and crunchy toffee bits. Creamy, salty-sweet, and loud in all the right ways.',
      facts: ['Choose a 4-pack or 6-pack', 'Finished with golden toffee shards', 'The crunchy half of The Sweet Box'],
      variants: [
        { id: '4pack', label: '4-pack', price: 24 },
        { id: '6pack', label: '6-pack', price: 32 }
      ]
    },
    {
      id: 'sweet-box',
      name: 'The Sweet Box',
      category: 'boxes',
      badge: 'Mix & match',
      image: 'images/sweet-box.webp',
      alt: 'Illustrative composite: two arched windows showing a layered sweet potato dessert cup and a caramel-toffee crumble cup, joined by a gold S monogram (illustrative image)',
      price: 62,
      unit: '12 cups · 6 of each',
      short: 'A dozen little cups, half silky sweet potato and half toffee crunch — or make your own mix in the builder.',
      description: 'Our signature gift box. A dozen cups tucked side by side in a ribboned box: six silky Sweet Potato Cheesecake Cups and six Toffee Crunch Cheesecake Cups. Want a different split? Build your own mix in the Sweet Box builder.',
      facts: ['12 cups · 6 Sweet Potato + 6 Toffee Crunch', 'Save $7 vs. buying 4-packs', 'Gift note available at checkout'],
      variants: null,
      isBuilder: true,
      composite: true,
      preset: { size: 'dozen', sp: 6, tc: 6 },
      ctaLabel: 'Customize your mix'
    },
    {
      id: 'dessert-table',
      name: 'The Dessert Table',
      category: 'boxes',
      badge: 'For a crowd',
      image: 'images/dessert-table.webp',
      alt: 'Illustrative composite: three arched windows showing a sliced sweet potato pie, a whole glazed spiced cheesecake and a sweet potato dessert cup, with a gold S monogram (illustrative image)',
      price: 98,
      unit: 'Serves 12–16',
      short: 'The whole dessert table in one box: a whole sweet potato pie, a whole cheesecake, and four cups of joy.',
      description: 'Hosting? This is your answer. One whole Sweet Potato Pie, one whole Sweet Potato Cheesecake, and a 4-pack of Sweet Potato Cheesecake Cups — everything you need to make a room go quiet, then very happy.',
      facts: ['1 whole Sweet Potato Pie', '1 whole Sweet Potato Cheesecake', '4 Sweet Potato Cheesecake Cups', 'Save $10 vs. ordering separately'],
      variants: null,
      composite: true
    }
  ],

  boxSizes: [
    { id: 'half', name: 'The Half Dozen', short: 'Half Dozen', count: 6, price: 32, note: 'A little taste of everything' },
    { id: 'dozen', name: 'The Dozen', short: 'Dozen', count: 12, price: 62, note: 'Save up to $10 vs. 4-packs' }
  ],

  flavors: {
    sp: { id: 'sp', name: 'Sweet Potato', full: 'Sweet Potato Cheesecake Cups', perCup: 5.5, color: '#c8642d' },
    tc: { id: 'tc', name: 'Toffee Crunch', full: 'Toffee Crunch Cheesecake Cups', perCup: 6, color: '#9a6a2f' }
  },

  faqs: [
    {
      q: 'How do I place an order?',
      a: 'Browse the menu, choose your sweets — or build your own Sweet Box — then open your cart and check out. In this preview, checkout is a simulation: you can click all the way through, but no payment is taken and no order is placed. At launch, payment will run through Stripe\'s secure page and you\'ll receive a confirmation email.'
    },
    {
      q: 'Do you ship, deliver, or offer pickup?',
      a: 'Those details aren\'t locked in yet. Pickup, local delivery, and shipping options — and the service area — will be confirmed with Sherri before live ordering opens. This preview deliberately doesn\'t promise anything we can\'t stand behind.'
    },
    {
      q: 'What\'s inside The Sweet Box?',
      a: 'A dozen cups in a ribboned gift box: six Sweet Potato Cheesecake Cups and six Toffee Crunch Cheesecake Cups by default. In the builder you can choose The Half Dozen (6 cups) or The Dozen (12 cups) and customize the mix any way you like. A mixed dozen is $62 — $7 less than buying 4-packs separately.'
    },
    {
      q: 'I have an allergy or dietary need. What should I know?',
      a: 'Please don\'t rely on this preview for allergy decisions. Full ingredient and allergen information is still being finalized and has not been published here. When it\'s ready, each product page will list it clearly, and Ask Sherri will only repeat what Sherri\'s team has verified. For any allergy question now, leave it with us and a person will confirm directly.'
    },
    {
      q: 'What payment methods will you accept?',
      a: 'At launch: credit and debit cards, Apple Pay, Google Pay, and Link through Stripe\'s hosted checkout, plus Cash App Pay for eligible US customers (subject to Stripe approval). We won\'t use peer-to-peer "send money to our $Cashtag" flows — they\'re less protected for you and harder to reconcile. In this preview, no payment is processed.'
    },
    {
      q: 'How far ahead should I order?',
      a: 'Order-ahead windows are still being set, so you\'ll see exact lead times here before live ordering opens. For holidays, weddings, and large celebrations, earlier is always better — send a request through the Catering & Gifting form and the team will confirm availability.'
    },
    {
      q: 'Can you cater my wedding, shower, or office party?',
      a: 'Yes — catering, gifting, and large orders are a big part of the vision. Share your date, guest count, and occasion in the Catering & Gifting section and the team will follow up with options. The form in this preview is a demo and doesn\'t send yet.'
    },
    {
      q: 'How should I store my sweets?',
      a: 'General guidance: cheesecakes and cups stay refrigerated until shortly before serving, and pie is lovely slightly cool or at room temperature. Detailed storage and serving instructions will be included with every order at launch.'
    },
    {
      q: 'What if I need to change or cancel an order?',
      a: 'Cancellation and refund terms will be published clearly before live payments open. Because everything is baked fresh in small batches, timing matters — we\'ll make the policy easy to find and easy to understand. For a specific situation, Ask Sherri can pass your question to a person.'
    },
    {
      q: 'Is Ask Sherri a real person?',
      a: 'No — Ask Sherri is an AI assistant (clearly labeled!), not the real Sherri. It answers questions using approved SHERRI SWEETS content and hands off to a human whenever it\'s unsure, especially for allergens and order issues. In this preview, the assistant is drawing from a small built-in FAQ; the live version will use a fuller knowledge base that Sherri approves.'
    }
  ],

  /* Ask Sherri — preview knowledge base.
     The live assistant will be an LLM grounded in Sherri-approved content; in this preview the same guardrails
     are demonstrated with intent matching over the approved statements below. */
  chatChips: [
    'What should I try first?',
    'How do I build a Sweet Box?',
    'Do you ship?',
    'Any allergen info?',
    'Can you cater my party?',
    'How can I pay?'
  ],

  chatKB: [
    {
      id: 'allergens',
      test: /\b(allerg\w*|nut|nuts|peanut|peanuts|pecan|pecans|gluten|dairy|milk|lactose|egg|eggs|vegan|vegetarian|sugar[- ]?free|celiac|gf|coconut|soy|wheat|shellfish)\b/i,
      reply: "I won't guess about allergens — that's too important to get wrong. Full ingredient and allergen details are still being finalized and aren't published in this preview, so please don't rely on these pages for allergy decisions.\n\nI can hand your question straight to Sherri's team so a real person answers you directly.",
      handoff: true,
      handoffQuestion: 'Allergen / ingredient question'
    },
    {
      id: 'who-are-you',
      test: /\b(are you (real|human|a bot|an ai|actually)|is this (the real )?sherri|who are you|are you sherri|are you a robot)\b/i,
      reply: "I'm Ask Sherri — an AI assistant, not the real Sherri! I help with menu questions, building a Sweet Box, and ordering using approved SHERRI SWEETS content. In this preview I'm drawing from a small built-in FAQ; the live version will use a fuller, Sherri-approved knowledge base. Whenever I'm unsure or it's personal, I'll hand you to a human."
    },
    {
      id: 'who-is-sherri',
      test: /\b(who is sherri|about sherri|sherri'?s story|the baker|founder|her story|real photo|her photo|her picture|portrait)\b/i,
      reply: "Sherri is the heart of SHERRI SWEETS — the baker behind the sweet potato pie, cheesecakes, and cups. Her story on the site is still draft copy, and her real portrait will appear in Our Story as soon as it's uploaded in the Owner Studio. We'll never use a stock photo to stand in for the real Sherri."
    },
    {
      id: 'box',
      test: /\b(build|builder|sweet box|box|boxes|mix|mix and match|dozen|half dozen|customi[sz]e)\b/i,
      reply: "The Sweet Box is my favorite way to order. Choose **The Half Dozen** (6 cups, $32) or **The Dozen** (12 cups, $62), then mix Sweet Potato Cheesecake Cups and Toffee Crunch Cheesecake Cups any way you like. Tap + on each flavor until your box is full, add a gift note if you'd like, and drop it in your cart. A mixed dozen is $7 less than buying 4-packs separately.",
      actions: [{ label: 'Open the Sweet Box builder', href: '#builder' }]
    },
    {
      id: 'payment',
      test: /\b(pay|payment|payments|apple pay|apple cash|google pay|cash ?app|cashtag|stripe|credit|debit|card|cards|visa|mastercard|amex|link|venmo|paypal|wallet)\b/i,
      reply: "At launch, checkout will run on Stripe's secure hosted page and accept credit and debit cards, Apple Pay, Google Pay, Link, and Cash App Pay for eligible US customers. Card details never touch this website. One note: Apple Pay is the wallet in checkout — Apple Cash is person-to-person and isn't something we'd integrate. This preview's checkout is a simulation, so no payment is taken."
    },
    {
      id: 'gift-cards',
      test: /\bgift ?cards?\b/i,
      reply: "We don't have gift cards in this preview — but **The Sweet Box** makes a lovely gift, and you can tuck a gift note into any order in the Sweet Box builder. If you'd like to suggest gift cards for launch, I can pass that along to Sherri's team."
    },
    {
      id: 'nutrition',
      test: /\b(calor\w*|carbs?|nutrition|nutritional|healthy|diet|dietary|how much sugar)\b/i,
      reply: "I don't have approved nutrition information for this preview, so I won't invent numbers. If you have a specific dietary question, tell me and I'll hand it to Sherri's team so a person can confirm directly.",
      handoff: true,
      handoffQuestion: 'Dietary / nutrition question'
    },
    {
      id: 'price',
      test: /\b(price|prices|pricing|cost|costs|how much|expensive|cheap|menu|what do you (sell|have|offer)|products?|options?|flavors?|flavours?)\b/i,
      reply: "Here's the preview menu:\n• **Sweet Potato Pie** (whole) — $38\n• **Sweet Potato Cheesecake** (whole) — $48\n• **Sweet Potato Cheesecake Cups** — $22 for a 4-pack, $30 for a 6-pack\n• **Toffee Crunch Cheesecake Cups** — $24 for a 4-pack, $32 for a 6-pack\n• **The Sweet Box** — Half Dozen $32 / Dozen $62 (mix & match)\n• **The Dessert Table** — $98\n\nThese are sample prices for the preview and will be confirmed with Sherri before launch.",
      actions: [{ label: 'Browse the menu', href: '#menu' }]
    },
    {
      id: 'recommend',
      test: /\b(recommend\w*|best|try first|popular|favorite|favourite|signature|what should i (get|order|try)|beginner|first time|classic|must[- ]try|start with)\b/i,
      reply: "If you love classic, silky custard, start with the **Sweet Potato Pie** — it's the heart of the menu. Want something richer? The **Sweet Potato Cheesecake** is slow-baked and velvety. And if you're sharing or gifting, **The Sweet Box** lets you mix both cup flavors; half Sweet Potato, half Toffee Crunch is a delicious place to start.",
      actions: [{ label: 'See the signatures', href: '#menu' }]
    },
    {
      id: 'how-to-order',
      test: /\b(how (do|can|should) i (order|place|buy|get)|(i('d| would) like to|i want to|can i|could i) (order|place an order|buy|purchase)|place (an |my )?order|checkout|check out|add to (my )?cart|cart|buy)\b/i,
      reply: "Ordering is simple: browse the menu, choose your items (or build a Sweet Box), open your cart, and head to checkout. At launch, payment happens on Stripe's secure page and you'll get a confirmation email. In this preview you can click all the way through — checkout is a demo, so no payment is taken.",
      actions: [{ label: 'Start with the menu', href: '#menu' }]
    },
    {
      id: 'shipping',
      test: /\b(ship|ships|shipping|deliver|delivery|deliveries|pickup|pick up|where are you|location|located|address|service area|near me|nationwide|which state|what city)\b/i,
      reply: "Honest answer: pickup, local delivery, and shipping details aren't locked in for this preview yet. No service area has been confirmed, so I won't promise something I can't back up. Leave your question with me and I'll flag it for the team so they can confirm what will be available at launch.",
      handoff: true,
      handoffQuestion: 'Pickup / delivery / shipping question'
    },
    {
      id: 'lead-time',
      test: /\b(how far ahead|lead time|advance|order ahead|pre-?order|same[- ]day|tomorrow|how long|how soon|fresh|bake date|baked|ready|when will|lead)\b/i,
      reply: "Order-ahead windows and bake days are still being finalized for launch, so I don't have an exact lead time to quote yet. For celebrations and holidays, earlier is always safer. If you tell me your date, I can pass it to the team so they can confirm availability."
    },
    {
      id: 'catering',
      test: /\b(cater\w*|party|parties|event|events|wedding|weddings|shower|corporate|office|bulk|large order|gift|gifts|gifting|holiday|holidays|thanksgiving|christmas|celebration|birthday)\b/i,
      reply: "For parties, events, corporate gifts, and holiday orders, head to **Catering & Gifting** and share a few details — or tell me the occasion, guest count, and date here and I'll point you to the request form. The team will follow up with options and a quote.",
      actions: [{ label: 'Request a quote', href: '#gifting' }]
    },
    {
      id: 'storage',
      test: /\b(stor\w*|fridge|refrigerat\w*|freez\w*|leftovers?|serve|serving|room temperature|reheat|warm it)\b/i,
      reply: "General guidance for the preview: cheesecakes and cups should stay refrigerated until shortly before serving, and pie is lovely slightly cool or at room temperature. Detailed storage and serving instructions will come with every order at launch."
    },
    {
      id: 'ingredients',
      test: /\b(ingredients?|what'?s in (it|them|the)|what is in|made (of|from)|artificial|preservatives?|organic|from scratch|homemade)\b/i,
      reply: "The star of every recipe is roasted sweet potato, folded into silky custards and cheesecakes and finished with things like whipped cream, crumble, caramel, and toffee. Everything is baked from scratch in small batches. The full ingredient list for each item is still being finalized and approved for the site — and if allergens are a concern, I'll hand you to a person."
    },
    {
      id: 'refund',
      test: /\b(refund\w*|cancel\w*|return\w*|money back|dispute|change my order)\b/i,
      reply: "Cancellation and refund terms aren't final yet for this preview. Because everything is baked fresh in small batches, Sherri's team will publish clear terms before checkout goes live. If you have a specific situation, I can pass it to a person to help.",
      handoff: true,
      handoffQuestion: 'Refund / cancellation question'
    },
    {
      id: 'order-status',
      test: /\b(order status|track(ing)?|where is my order|my order|pickup time|what time)\b/i,
      reply: "I can't look up orders or pickup windows yet — order tracking isn't part of the first version of Ask Sherri. In the live site, your confirmation and reminder emails will carry those details. And in this preview nothing has been ordered, so nothing is on its way."
    },
    {
      id: 'hours',
      test: /\b(hours|open|opening|closed|weekends?|what days)\b/i,
      reply: "Bake days and pickup hours are still being set for launch. Leave your question with me and I'll flag it for the team, or check back — availability will be confirmed here before anything is booked."
    },
    {
      id: 'human',
      test: /\b(human|person|speak to|talk to (someone|a person)|contact|customer service|email|phone|call|manager|owner)\b/i,
      reply: "Of course — you can always reach a real person. In the live site I'll connect you straight to the SHERRI SWEETS team inbox. Right here, leave your question with me and I'll flag it for the team.",
      handoff: true,
      handoffQuestion: 'Customer question'
    },
    {
      id: 'thanks',
      test: /\b(thanks|thank you|thx|appreciate it|you'?re the best|awesome|perfect|great)\b/i,
      reply: "Anytime! If you need me again, I'm right here in the corner. Happy sweet-toothing. ✦"
    },
    {
      id: 'greeting',
      test: /^(hi|hey|hello|hiya|good (morning|afternoon|evening)|howdy|yo)\b/i,
      reply: "Hey, sugar! Welcome to SHERRI SWEETS. I'm Ask Sherri, your AI dessert guide. I can help you pick something delicious, explain the menu, or walk you through building a Sweet Box. What are you in the mood for?"
    }
  ],

  chatFallback: "I don't want to guess — that one isn't in my approved info yet. I can pass your question to Sherri's team so a real person follows up. In the meantime, try asking about the menu, prices, the Sweet Box, payment methods, or catering.",

  imageCredits: [
    { file: 'hero-pie', note: 'Sliced sweet potato pie, close-up — hero, story & Dessert Table composite', label: 'Pexels #5491339', url: 'https://www.pexels.com/photo/close-up-photo-of-sliced-pumpkin-pie-5491339/', license: 'Pexels License' },
    { file: 'pie-whole', note: 'Whole sweet potato pie in warm window light — Sweet Potato Pie card', label: 'Unsplash photo-1606443457823', url: 'https://unsplash.com/s/photos/sweet-potato-pie', license: 'Unsplash License' },
    { file: 'cheesecake-slice', note: 'Whole glazed spiced cheesecake with pumpkin and orange — Sweet Potato Cheesecake card (visual stand-in)', label: 'Unsplash FTR6E6PxGCU', url: 'https://unsplash.com/photos/a-pumpkin-cheesecake-on-a-platter-surrounded-by-sliced-oranges-FTR6E6PxGCU', license: 'Unsplash License' },
    { file: 'sweet-potato-cups', note: 'Layered orange custard cup with whipped cream and crumble — Sweet Potato Cheesecake Cups card, Sweet Box & Dessert Table composites', label: 'Unsplash T63GnYAC2oU', url: 'https://unsplash.com/photos/a-dessert-in-a-glass-dish-on-a-napkin-T63GnYAC2oU', license: 'Unsplash License' },
    { file: 'toffee-cups', note: 'Vanilla cream, caramel ribbons and golden crumble cup — Toffee Crunch Cheesecake Cups card & Sweet Box composite', label: 'Pexels #29625646', url: 'https://www.pexels.com/photo/close-up-photo-of-dessert-1576120/', license: 'Pexels License' },
    { file: 'standard-slicing', note: 'A slice of sweet potato pie being lifted with a knife — story section', label: 'Pexels #5491338', url: 'https://www.pexels.com/photo/5491338/', license: 'Pexels License' },
    { file: 'story-sweet-potatoes', note: 'Crate of fresh sweet potatoes', label: 'Pexels #7456548', url: 'https://www.pexels.com/photo/7456548/', license: 'Pexels License' },
    { file: 'ingredients', note: 'Mashed sweet potato, eggs, warm spices and empty crusts on a counter', label: 'Pexels #7100619', url: 'https://www.pexels.com/photo/7100619/', license: 'Pexels License' }
  ]
};

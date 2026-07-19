/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { 
  Plane, 
  MapPin, 
  Sliders, 
  Search, 
  Building, 
  Compass, 
  Loader2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Check, 
  Info,
  Layers,
  ArrowRight,
  Sparkle,
  Compass as CompassIcon,
  Heart,
  Star,
  Milestone,
  HelpCircle,
  Hash,
  Crown,
  Sun,
  Moon,
  ThumbsUp,
  MessageSquare,
  Calendar,
  User,
  Tv,
  Video,
  Award,
  PenSquare,
  Trash2,
  Edit3,
  Plus,
  X,
  Database
} from "lucide-react";
import { destinations } from "./data";
import { TravelProfile, Stay, DayPlan, DestinationDictionary, DestinationData } from "./types";

const BUDGET_PRESETS = [
  { label: "₹800 - ₹3,000", min: 800, max: 3000, theme: "pink" },
  { label: "₹3,000 - ₹8,000", min: 3000, max: 8000, theme: "sky" },
  { label: "₹8,000 - ₹25,500", min: 8000, max: 25500, theme: "orange" }
];

// Sidebar categorized locations
const CATEGORIZED_DESTINATIONS = [
  {
    category: "🕉️ Sacred Pilgrimages",
    items: ["Varanasi (Kashi)", "Rishikesh", "Kedarnath (Himalayas)", "Madurai (Temple City)"]
  },
  {
    category: "🏰 Indian Heritages",
    items: ["Amritsar", "Jaipur (Pink City)", "Hampi Ruins", "Agra (Taj Heritage)"]
  },
  {
    category: "✈️ Global Presets",
    items: ["Paris", "Tokyo", "Bali", "London", "New York", "Sydney", "Rome"]
  }
];

// Helper to resolve static key case-insensitively and through loose word matching
const findStaticMatch = (input: string, db: Record<string, any> = destinations): string | undefined => {
  const query = input.trim().toLowerCase();
  if (!query) return undefined;

  const keys = Object.keys(db);

  // 1. Exact or suffix brackets match (e.g., if query is "varanasi" or "varanasi (kashi)")
  for (const key of keys) {
    const cleanKey = key.toLowerCase();
    const baseName = cleanKey.replace(/\s*\(.*?\)\s*/g, "").trim();
    if (cleanKey === query || baseName === query) {
      return key;
    }
  }

  // 2. See if the key contains the query as a word, or query is a substring of the key
  for (const key of keys) {
    const cleanKeyAndMeta = key.toLowerCase().replace(/[()]/g, " "); // e.g., "varanasi  kashi "
    const words = cleanKeyAndMeta.split(/\s+/).filter(Boolean); // ["varanasi", "kashi"]
    
    if (words.some(w => w === query || (query.length > 2 && w.includes(query)) || (query.length > 2 && query.includes(w)))) {
      return key;
    }
  }

  // 3. Fallback: simple include check (only for queries length >= 3 to avoid single letter matching)
  if (query.length >= 3) {
    const partial = keys.find(k => k.toLowerCase().includes(query) || query.includes(k.toLowerCase()));
    if (partial) return partial;
  }

  return undefined;
};

// Generates highly custom, high-fidelity travel profiles when the Gemini API is offline or unkey'd
const generateDynamicFallback = (destination: string, budgetMin: number, budgetMax: number): TravelProfile => {
  const cleanDestination = destination
    .split(",")
    .map(part => part.trim())
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(", ");

  const dLower = destination.toLowerCase();

  const price1Val = Math.round(budgetMin + (budgetMax - budgetMin) * 0.28);
  const price1 = Math.max(800, Math.min(29000, Math.floor(price1Val / 100) * 100));

  const price2Val = Math.round(budgetMin + (budgetMax - budgetMin) * 0.72);
  const price2 = Math.max(1200, Math.min(30000, Math.floor(price2Val / 100) * 100));

  let theme = "city"; // default
  if (
    dLower.includes("beach") ||
    dLower.includes("sea") ||
    dLower.includes("coast") ||
    dLower.includes("goa") ||
    dLower.includes("kerala") ||
    dLower.includes("pondicherry") ||
    dLower.includes("bali") ||
    dLower.includes("hawaii") ||
    dLower.includes("maldives") ||
    dLower.includes("island") ||
    dLower.includes("mumbai")
  ) {
    theme = "beach";
  } else if (
    dLower.includes("mountain") ||
    dLower.includes("hill") ||
    dLower.includes("snow") ||
    dLower.includes("valley") ||
    dLower.includes("manali") ||
    dLower.includes("shimla") ||
    dLower.includes("srinagar") ||
    dLower.includes("kashmir") ||
    dLower.includes("leh") ||
    dLower.includes("ladakh") ||
    dLower.includes("himalaya") ||
    dLower.includes("darjeeling") ||
    dLower.includes("ooty") ||
    dLower.includes("alps") ||
    dLower.includes("kedar")
  ) {
    theme = "mountain";
  } else if (
    dLower.includes("temple") ||
    dLower.includes("church") ||
    dLower.includes("mosque") ||
    dLower.includes("shrine") ||
    dLower.includes("sacred") ||
    dLower.includes("spiritual") ||
    dLower.includes("varanasi") ||
    dLower.includes("amritsar") ||
    dLower.includes("golden") ||
    dLower.includes("madurai") ||
    dLower.includes("haridwar") ||
    dLower.includes("rishikesh") ||
    dLower.includes("tirupati")
  ) {
    theme = "spiritual";
  }

  let stays: Stay[] = [];
  let itinerary: DayPlan[] = [];

  if (theme === "beach") {
    stays = [
      {
        name: `Serene Waves Beachfront Cottage (Guest Favorite ⭐ 4.96)`,
        price: price1,
        description: `A stunning seaside getaway tucked amidst quiet palm groves in ${cleanDestination}. Step onto warm sands directly from your patio. Complete with direct hammocks, rustic wood columns, and an outdoor shower.`,
        image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80"
      },
      {
        name: `Sunset Infinity Luxury Shoreline Suite (Superhost ⭐ 4.98)`,
        price: price2,
        description: `A premium coastal sanctuary in ${cleanDestination} featuring a private saltwater dip pool, panoramic full-height ocean windows, and exceptional custom local culinary escorts.`,
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80"
      }
    ];

    itinerary = [
      {
        day: "Day 1",
        icon: "🌊",
        activity: `Arrival and warm tropical check-in at ${cleanDestination}. Leisure sunset beach walk and sampling fresh local coastal delicacies at rustic beachfront shacks.`
      },
      {
        day: "Day 2",
        icon: "⛵",
        activity: `Morning dolphin-spotting cruise or catamaran ride. Relaxing seaside yoga, massage session, and strolling through quaint, historic fisherman quarters.`
      },
      {
        day: "Day 3",
        icon: "🥥",
        activity: `Full-day excursion to historic coastal lighthouses, spice plantations, and picking up exquisite handmade shell ornaments at local artisanal markets.`
      },
      {
        day: "Day 4",
        icon: "🌅",
        activity: `Early-morning sunrise stroll, coastal bird-watching trails, buying local textiles, and private cab escort to departure coordinates.`
      }
    ];
  } else if (theme === "mountain") {
    stays = [
      {
        name: `Mandakini Misty Pine Cabin (Superhost ⭐ 4.95)`,
        price: price1,
        description: `A cozy all-timber loft nestling in the tranquil hills of ${cleanDestination}. Offers unobstructed views of snowy spires, woodstove fireplace, and hand-woven wool linens.`,
        image: "https://images.unsplash.com/photo-1508333706533-1ab43ecb1606?auto=format&fit=crop&w=400&q=80"
      },
      {
        name: `Glacier View Alpine Stone Chalet (Guest Favorite ⭐ 4.97)`,
        price: price2,
        description: `Stunning boutique stone estate flanking green valleys of ${cleanDestination}. Includes internal brick firepits, panoramic bay windows to view spectacular sunrise peaks, and local trekking escort.`,
        image: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=400&q=80"
      }
    ];

    itinerary = [
      {
        day: "Day 1",
        icon: "🏔️",
        activity: `Mountain arrival via winding scenic loops in ${cleanDestination}. Check-in to your woodstove retreat, drink warm local herbal mountain chai, and watch the peaks turn crimson at sunset.`
      },
      {
        day: "Day 2",
        icon: "🥾",
        activity: `Guided trekking tour to a scenic mountain waterfall or high meadow vista. Photogenic picnics amidst alpine wildflowers and fresh glacial mineral spring water tasting.`
      },
      {
        day: "Day 3",
        icon: "🌌",
        activity: `Visit historic high-altitude monasteries, apple orchards, or local hand-woven shawl looms. Unwinding under stunning, pollution-free starry skies with a live bonfire.`
      },
      {
        day: "Day 4",
        icon: "⛷️",
        activity: `Peaceful sunrise yoga, capturing deep valley photography, purchasing forest-fresh honey or walnut boxes, and transfer to lower coordinates.`
      }
    ];
  } else if (theme === "spiritual") {
    stays = [
      {
        name: `Sandstone Heritage Sanctum (Superhost ⭐ 4.96)`,
        price: price1,
        description: `A peaceful sandstone lodge near historic spiritual corridors in ${cleanDestination}. Complete with a quiet chanting alcove, organic hand-ground tea leaves, and incense jars.`,
        image: "https://images.unsplash.com/photo-1598977123418-45f04b616a0e?auto=format&fit=crop&w=400&q=80"
      },
      {
        name: `Divine Grace Boutique Arched Mansion (Guest Favorite ⭐ 4.98)`,
        price: price2,
        description: `An exquisite heritage oasis in ${cleanDestination} with a private inner courtyard, traditional brass lanterns, high arched stone ceilings, and a complementary certified temple escort.`,
        image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=400&q=80"
      }
    ];

    itinerary = [
      {
        day: "Day 1",
        icon: "🌸",
        activity: `Arrival and traditional welcome in sacred ${cleanDestination}. Settle in to your serene courtyard sanctuary, followed by a soft, local evening walk to observe historic temple bell ceremonies.`
      },
      {
        day: "Day 2",
        icon: "🛕",
        activity: `Early-morning guided walking tour of ancient shrines, sacred sandstone corridors, and sunlit river ghats. Discover deep local legends with a spiritual scholar.`
      },
      {
        day: "Day 3",
        icon: "🛶",
        activity: `Refreshing meditation class, scenic boat journey along holy rivers, or a peaceful valley stroll. Participate in a majestic evening oil lamp-lit prayer ceremony.`
      },
      {
        day: "Day 4",
        icon: "🛍️",
        activity: `Morning chanting circle, buying brass statues, traditional silk stoles, and sandalwood incense, with premium transfer arrangements.`
      }
    ];
  } else {
    stays = [
      {
        name: `Vintage Arched Skylight Studio (Guest Favorite ⭐ 4.94)`,
        price: price1,
        description: `A bright, beautifully designed brick loft located in a quiet lane in ${cleanDestination}. Steps from superb bakeries and iconic central points. Features custom wood craft furnishings and a vintage record player.`,
        image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=400&q=80"
      },
      {
        name: `Luxury Panorama Heritage Penthouse (Superhost ⭐ 4.97)`,
        price: price2,
        description: `An exquisite penthouse offering full-height terrace doors overlooking landmarks of ${cleanDestination}. Features bespoke local art, cozy reading corners, and high-quality French press setup.`,
        image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=400&q=80"
      }
    ];

    itinerary = [
      {
        day: "Day 1",
        icon: "✈️",
        activity: `Touch down in vibrant ${cleanDestination}. Check-in to your scenic designer suite, followed by a short neighborhood walk, visiting independent local cafes and historical lanes.`
      },
      {
        day: "Day 2",
        icon: "🖼️",
        activity: `Full-day cultural tour exploring world-renowned museums, historical landmarks, architectures, and secret cobblestone pathways. Enjoy afternoon pastry tastings.`
      },
      {
        day: "Day 3",
        icon: "🚲",
        activity: `Leisurely morning bike excursion or botanical garden walk. Discover local craft markets, thrift stores, and watch a gorgeous sunset from a high skyline vantage point.`
      },
      {
        day: "Day 4",
        icon: "🛍️",
        activity: `Enjoy organic breakfast in your sun-drenched loft, buy local souvenir sweets or vintage posters, and hop onto your private escort to the departure terminal.`
      }
    ];
  }

  return {
    destination_name: cleanDestination,
    stays,
    itinerary
  };
};

export interface DayReview {
  author: string;
  rating: number;
  comment: string;
  date: string;
  avatarColor: string;
  likes?: number;
}

export const PRESET_ITINERARIES: Record<string, DayPlan[]> = {
  "Varanasi (Kashi)": [
    { day: "Day 1", icon: "🌸", activity: "Ganga Ghat Arrival & Evening Aarti: Arrive in Kashi. Check into your heritage home, take a stroll on Dashashwamedh Ghat, and view the majestic evening Ganga Aarti." },
    { day: "Day 2", icon: "🕉️", activity: "Kashi Vishwanath Sacred Corridor: Rise early for a sub-zero Ganga bath. Explore ancient lanes of Vishwanath corridor, Annapurna shrine, and hear stories of Shiva." },
    { day: "Day 3", icon: "🛶", activity: "Rowing Boat Sunrise & Sarnath: Take a peaceful wooden boat ride over mists of Ganga. Visit Sarnath ruins and museums where Lord Buddha gave his first sermon." },
    { day: "Day 4", icon: "🛍️", activity: "Banarasi Weavers & Departure: Explore Chowk bazaars. Watch traditional weavers craft gold-embroidered silk sarees directly, pick up pedas, and transfer." }
  ],
  "Jaipur (Pink City)": [
    { day: "Day 1", icon: "🏰", activity: "Amber Fort Royal Arrival: Arrive in the Pink City. Check-in to a painted Haveli, explore Hawa Mahal's street facade and enjoy hot Rajasthani Pyaz Kachoris." },
    { day: "Day 2", icon: "🏛️", activity: "City Palace & Astronomical Sights: Visit Chandra Mahal palace and admire royal weapons. Wander around Jantar Mantar's giant sundials and Nahargarh sunset fort views." },
    { day: "Day 3", icon: "🎨", activity: "Blue Pottery & Jaigarh Cannon: Take an artisan pottery hand-shaping masterclass. Hike up Jaigarh fort to witness the world's largest wheel cannon." },
    { day: "Day 4", icon: "🛍️", activity: "Johari Bazar Jewelry & Departure: Shop delicate Kundan jewelry, hand-printed quilts at Jaipur bazaar. Collect sweet Ghewar pastries before departing." }
  ],
  "Amritsar": [
    { day: "Day 1", icon: "🌸", activity: "Golden Temple Sunset Corridor: Welcome to holy Amritsar. Walk the clean marble corridor, sit by the Amrit Sarovar pond, and dine at the community kitchen Langar." },
    { day: "Day 2", icon: "🎖️", activity: "Jallianwala Bagh & Kulcha Feast: Explore the historical Jallianwala Bagh memorial walls. Feast on buttery Amritsari Kulcha baked in traditional clay tandoors." },
    { day: "Day 3", icon: "🇮🇳", activity: "Wagah Border Patriotic Parade: Wander the partition museum in the afternoon. Ride out to Wagah border to watch the spectacular high-stepping military flag ceremony." },
    { day: "Day 4", icon: "🛍️", activity: "Phulkari Craft Items & Departure: Collect embroidered Phulkari shawls, local papads, and dry spices at Katra Jaimal Singh bazaar. Board departure terminal." }
  ],
  "Rishikesh": [
    { day: "Day 1", icon: "🧗", activity: "Beatles Ashram & Sunset Walk: Arrive in green Himalayan foothills. Check in to Tapovan forest retreat, stroll Laxman Jhula bridge, and sip herbal chai." },
    { day: "Day 2", icon: "🧘", activity: "Ganga Aarti & Yoga Masterclass: Enjoy a sunrise pranayama yoga class on river-facing deck. Visit Triveni Ghat for the soulful evening oil-lamp prayers ceremony." },
    { day: "Day 3", icon: "⛵", activity: "White-Water Rafting Rapids Thrill: Trek to the hidden Neer Garh waterfalls. Embark on a high-octane river rafting cruise in cold emerald Ganga waters." },
    { day: "Day 4", icon: "🛍️", activity: "Rudraksha Crafts & Departure: Collect holy Rudraksha prayer beads, organic incense, and mountain honey. Transfer to lower coordinates with peace." }
  ],
  "Kedarnath (Himalayas)": [
    { day: "Day 1", icon: "🏔️", activity: "Gaurikund Arrival & Cold Base: Gather at Gaurikund mountain base. Settle in a cozy pinewood valley cabin, dip in sulfur hot springs, and prepare packing bags." },
    { day: "Day 2", icon: "🥾", activity: "Trek to Sacred Shiva Sanctuary: Embark on a majestic scenic mountain trek flanking misty gorges, or ride a traditional mule trail to Kedarnath summit." },
    { day: "Day 3", icon: "🛕", activity: "Daylong Temple Darshan & Aarti: Join the long queue for holy Shiva shrine darshan. Stand in awe of the massive Bhim Shila boulder behind the temple." },
    { day: "Day 4", icon: "🦅", activity: "Bhairav Peak View & Descend: Hike up to Bhairav temple for panoramic views of snowy peaks, descend to base, and purchase mountain honey souvenir." }
  ],
  "Madurai (Temple City)": [
    { day: "Day 1", icon: "🌸", activity: "Temple Towers Sunset View: Welcome to Dravidian temple country. Settle into Chettinad mansion, witness Meenakshi temple's painted gopurams from rooftop loft." },
    { day: "Day 2", icon: "🛕", activity: "Meenakshi Amman Ancient Walk: Enter Meenakshi Temple's thousands sculptured pillars hall. Learn legends of Goddess Meenakshi from a scholar." },
    { day: "Day 3", icon: "🏛️", activity: "Thirumalai Palace Light Show: Explore the massive white stucco pillars of Thirumalai Nayak Palace. Enjoy Madurai's iconic cold Jigarthanda milk shake." },
    { day: "Day 4", icon: "🛍️", activity: "Sungkudi Cotton Shopping & Departure: Browse vibrant hand-dyed Sungkudi cotton sarees and traditional brass oil-lamps. Depart with divine blessings." }
  ],
  "Hampi Ruins": [
    { day: "Day 1", icon: "🧗", activity: "Virupaksha Sunset Boulder Climb: Arrive amongst Hampi's surreal granite stone-fields. Walk the bazaar ruins and climb Hemakuta Hill for an incredible sunset." },
    { day: "Day 2", icon: "🚲", activity: "Bicycle Tour Through Royal Center: Rent a bicycle to explore the stone Lotus Mahal royal bath, Elephant Stables, and Grand Hazara Rama temple reliefs." },
    { day: "Day 3", icon: "🛶", activity: "Coracle Boat & Vittala Music Pillars: Cross the river on circular coracle boat. Visit Vittala temple's famous stone chariot." },
    { day: "Day 4", icon: "🛍️", activity: "Banana Fiber Crafts & Departure: Purchase eco-friendly banana fiber bags and stone-carved replicas at local bazaars. Board your return ticket." }
  ],
  "Agra (Taj Heritage)": [
    { day: "Day 1", icon: "🏛️", activity: "Marble Wonder Sunset View: Arrive in Mughlai heritage capital. Check in near East Gate corridors, and catch Taj Palace's white curves in orange evening light." },
    { day: "Day 2", icon: "🏰", activity: "Agra Fort Royal Palaces Tour: Tour the incredible red sandstone fortress. Stand in Jahangiri Mahal and view where Shah Jahan was kept with eyes on Taj." },
    { day: "Day 3", icon: "🍮", activity: "Baby Taj & Petha Kitchens Walk: Visit beautiful tomb of Itimad-ud-Daulah. Walk down to sweet-shops to see how transparent Petha candies are boiled." },
    { day: "Day 4", icon: "🛍️", activity: "Pietra Dura Marble Craft Shopping: Shop beautiful white marble boxes inlaid with semiprecious stones. Proceed to departure with sweet memories." }
  ]
};

export const getItineraryForDestination = (destination: string, defaultItin: DayPlan[]): DayPlan[] => {
  const dNorm = destination.trim().toLowerCase();
  
  const keys = Object.keys(PRESET_ITINERARIES);
  for (const key of keys) {
    if (dNorm.includes(key.toLowerCase()) || key.toLowerCase().includes(dNorm)) {
      return PRESET_ITINERARIES[key];
    }
  }
  return defaultItin;
};

export const getVlogVideoId = (destination: string, dayIdx: number): { id: string; title: string; author: string; views: string } => {
  const dNorm = destination.toLowerCase();
  
  if (dNorm.includes("varanasi") || dNorm.includes("kashi")) {
    const clips = [
      { id: "ey9NbeF64t4", title: "Varanasi - The Ancient Sacred City Walkthrough", author: "Incredible India", views: "345K views" },
      { id: "v3g87g9S1B8", title: "Varanasi Mystical Street Food & Ancient Corridors", author: "Expedia", views: "1.2M views" },
      { id: "ey9NbeF64t4", title: "Ganga Aarti Evening Sacred Ceremony Experience", author: "Ministry of Tourism", views: "180K views" },
      { id: "v3g87g9S1B8", title: "Kashi Vishwanath Mandir Corridor walkthrough", author: "Travel India", views: "620K views" }
    ];
    return clips[dayIdx % clips.length];
  }
  
  if (dNorm.includes("jaipur") || dNorm.includes("pink")) {
    const clips = [
      { id: "3SgS8K8o_zE", title: "Ultimate Jaipur Heritage Tour (Hawa Mahal)", author: "Expedia", views: "820K views" },
      { id: "90S0Gv8H2Cg", title: "Inside Jaipur's Majestic Forts & City Royal Palace", author: "Lonely Planet", views: "940K views" },
      { id: "3SgS8K8o_zE", title: "Jaipur Blue Pottery Craftsmen Masterclasses", author: "Ministry of Tourism", views: "115K views" },
      { id: "90S0Gv8H2Cg", title: "Chokhi Dhani Authentic Rajasthani Culture & Buffet", author: "Curly Tales", views: "730K views" }
    ];
    return clips[dayIdx % clips.length];
  }
  
  if (dNorm.includes("kedar")) {
    const clips = [
      { id: "NOfg_Uv-XjE", title: "Unforgettable Kedarnath Temple Sacred Trek", author: "Pilgrim Diaries", views: "2.4M views" },
      { id: "NOfg_Uv-XjE", title: "Kedarnath Helicopter Ride & Snowy Himalayan Ridges", author: "Wanderers", views: "1.5M views" },
      { id: "NOfg_Uv-XjE", title: "Kedarnath Temple Night Prayers & Devotional Chants", author: "Pilgrim Diaries", views: "880K views" },
      { id: "NOfg_Uv-XjE", title: "Bhairav Temple Summit Views & Glacial Slopes", author: "Hacks & Hilltops", views: "290K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("rishikesh")) {
    const clips = [
      { id: "u08aLclD90U", title: "Yoga Capitals & Ganga River-rafting Rishikesh", author: "Incredible India", views: "410K views" },
      { id: "u08aLclD90U", title: "Beatles Ashram Walk & Sunset Cafe Hop", author: "Tanya Khanijow", views: "540K views" },
      { id: "u08aLclD90U", title: "Rishikesh Ayurvedic Food Walks & Ghats Aarti", author: "Curly Tales", views: "300K views" },
      { id: "u08aLclD90U", title: "Neer Garh Mountain Waterfall Trekking Trails", author: "Hill Adventures", views: "90K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("amritsar")) {
    const clips = [
      { id: "W3e7v_HymvU", title: "Golden Temple Amritsar Sacred Corridor Experience", author: "Expedia", views: "2.2M views" },
      { id: "W3e7v_HymvU", title: "Ultimate Amritsari Kulcha Punjabi Street Food Feast", author: "Mark Wiens", views: "4.1M views" },
      { id: "W3e7v_HymvU", title: "Historical Memories of Jallianwala Bagh Memorials", author: "Sardar Tours", views: "310K views" },
      { id: "W3e7v_HymvU", title: "Wagah Border Patriotic Ceremony Walkthrough", author: "Nomadic Indian", views: "1.8M views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("madurai") || dNorm.includes("temple city")) {
    const clips = [
      { id: "2V6D9oTq0mQ", title: "Meenakshi Temple Spectacular Gopuram Sculptures Tour", author: "Dravidian Heritage", views: "155K views" },
      { id: "2V6D9oTq0mQ", title: "Famous Murugan Idli & Jigarthanda Coolers in Madurai", author: "Foodie Escape", views: "430K views" },
      { id: "2V6D9oTq0mQ", title: "Inside 1000-Pillar Dravidian Sculptured Temple Hall", author: "Tour Guides India", views: "220K views" },
      { id: "2V6D9oTq0mQ", title: "Light & Sound Heritage Walk inside Thirumalai Palace", author: "Southern Heritage", views: "120K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("hampi")) {
    const clips = [
      { id: "xP_98f-T2V0", title: "Exploring the Ancient Stone Ruins of Golden Hampi", author: "History Hunters", views: "480K views" },
      { id: "xP_98f-T2V0", title: "Hampi Coracle Boat River Crossing & Hippie Island View", author: "Kritika Goel", views: "350K views" },
      { id: "xP_98f-T2V0", title: "Stunning Stone Chariot Icon & Vittala Temple Sound Echoes", author: "Incredible India", views: "290K views" },
      { id: "xP_98f-T2V0", title: "Golden Hour Panoramic Sunset over Matanga Hill Peak", author: "Nomadic Indian", views: "510K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("agra")) {
    const clips = [
      { id: "Ie4u6tEshfU", title: "Secrets of Taj Mahal Marvelous Architecture Views", author: "Expedia", views: "1.9M views" },
      { id: "Ie4u6tEshfU", title: "Agra Fort Mughal Palaces & Sheesh Mahal Walkthrough", author: "Royal Explorer", views: "650K views" },
      { id: "Ie4u6tEshfU", title: "Agra famous Petha Sweets & Mughlai Kebab Street Kitchens", author: "Curly Tales", views: "980K views" },
      { id: "Ie4u6tEshfU", title: "Fatehpur Sikri Royal Buland Darwaza Giant Gate Sights", author: "Heritage India", views: "240K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("paris")) {
    const clips = [
      { id: "AQ6GmpMu5L8", title: "Paris Ultimate Arc de Triomphe & Eiffel Tower Walks", author: "Expedia", views: "3.2M views" },
      { id: "AQ6GmpMu5L8", title: "Inside Louvre Museum & Da Vinci Code Galleries", author: "Art Enthusiast", views: "1.1M views" },
      { id: "AQ6GmpMu5L8", title: "Cruising down the Seine river & tasting hot croissants", author: "Kritika Goel", views: "750K views" },
      { id: "AQ6GmpMu5L8", title: "Secret Cobblestone lanes and cafes of Montmartre Hill", author: "Global Nomad", views: "920K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("tokyo")) {
    const clips = [
      { id: "Z8U_P5XQ7hY", title: "Tokyo Ultimate Shibuya Crossing & Futuristic Akihabara Tour", author: "Expedia", views: "4.5M views" },
      { id: "Z8U_P5XQ7hY", title: "Senso-ji Asakusa Ancient Temple Gate Walkthrough", author: "Expedia", views: "870K views" },
      { id: "Z8U_P5XQ7hY", title: "Tasting Ultimate Wagyu Beef & Ramen in Back-Alley Bars", author: "Expedia", views: "5.3M views" },
      { id: "Z8U_P5XQ7hY", title: "Stunning Shinjuku Neon Lights and City Skyline Views", author: "Expedia", views: "3.4M views" }
    ];
    return clips[dayIdx % clips.length];
  }

  if (dNorm.includes("bali")) {
    const clips = [
      { id: "2pT727T_Skg", title: "Bali Travel Guide - Tropical Jungle & Beach Paradise Tour", author: "Expedia", views: "3.1M views" },
      { id: "2pT727T_Skg", title: "Ubud Monkey Forest, Rice Terraces & Balinese Spas Walkthrough", author: "Expedia", views: "1.2M views" },
      { id: "2pT727T_Skg", title: "Tasting Local Nasi Goreng & Fresh Coconut at Uluwatu Cliff", author: "Expedia", views: "650K views" },
      { id: "2pT727T_Skg", title: "Surfing Dynamic Sunset Waves & Water Temples Vistas", author: "Expedia", views: "430K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  // Global fallbacks for mountain layouts
  if (dNorm.includes("mountain") || dNorm.includes("snow") || dNorm.includes("hill") || dNorm.includes("manali") || dNorm.includes("kashmir")) {
    const clips = [
      { id: "NOfg_Uv-XjE", title: "Breath-taking Snowy Mountain Ridge Treks & Cabins", author: "Pilgrim Diaries", views: "512K views" },
      { id: "NOfg_Uv-XjE", title: "Alpine Streams & Meadow Wildflowers Photogenic Walk", author: "Pilgrim Diaries", views: "340K views" },
      { id: "NOfg_Uv-XjE", title: "Local Wooden Chalet Log Fire Night Bonfire Experience", author: "Pilgrim Diaries", views: "790K views" },
      { id: "NOfg_Uv-XjE", title: "Glacial Valley Photography & Souvenir Wooden Crafts", author: "Pilgrim Diaries", views: "180K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  // Global fallbacks for beach layouts
  if (dNorm.includes("beach") || dNorm.includes("sea") || dNorm.includes("ocean") || dNorm.includes("goa") || dNorm.includes("kerala")) {
    const clips = [
      { id: "2pT727T_Skg", title: "Sun-drenched Tropical Beach Shorelines & Palms Guide", author: "Expedia", views: "2.8M views" },
      { id: "2pT727T_Skg", title: "Catamaran Sailing & Watching Playful Dolphins at Sunrise", author: "Expedia", views: "1.4M views" },
      { id: "2pT727T_Skg", title: "Tasting Coconut Fresh Curries at Beach Wooden Shack Bistros", author: "Expedia", views: "850K views" },
      { id: "2pT727T_Skg", title: "Surfing Dynamic Sunset Waves & Coastal Lighthouse Vistas", author: "Expedia", views: "610K views" }
    ];
    return clips[dayIdx % clips.length];
  }

  // Default General Discovery
  const defaults = [
    { id: "HLP_u7n4nCc", title: "Incredible Rome Sights & Historic Culinary Journeys", author: "Expedia", views: "4.2M views" },
    { id: "k7A2_S-UupA", title: "Discover Legendary London Sights & Sandstone Heritage Walks", author: "Expedia", views: "2.8M views" },
    { id: "AQ6GmpMu5L8", title: "Parisian Sidewalk Cafe Experiences & Eiffel Tower Views", author: "Expedia", views: "3.5M views" },
    { id: "j8mU0_uBfS0", title: "Spectacular New York Central Park & Times Square Exploration", author: "Expedia", views: "2.1M views" }
  ];
  return defaults[dayIdx % defaults.length];
};

export interface TimelineItem {
  time: string;
  title: string;
  desc: string;
  color: string;
}

export const getTimelineForDestination = (destination: string, dayIndex: number): TimelineItem[] => {
  const dNorm = destination.toLowerCase().trim();
  
  if (dNorm.includes("paris")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "08:30 AM", title: "Fresh Croissant & Espresso", desc: "Start Day 1 in Paris in a cozy sidewalk cafe along Boulevard Saint-Germain, savoring fresh butter croissants.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Louvre Museum Masterpieces", desc: "Explore the glass pyramid and historic galleries filled with legendary art archives including the Mona Lisa.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Classic French Bistro Lunch", desc: "Enjoy duck confit, fresh savory galettes, and fine cheeses inside a quaint cobblestone alleyway garden.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Seine River Cruise Sunset", desc: "Watch Paris light up in golden twilight during a majestic river boat tour, sliding under illuminated bridges.", color: "bg-purple-500" }
      ],
      1: [
        { time: "09:00 AM", title: "Champs-Élysées morning walk", desc: "Stroll the famous avenue up to the majestic Arc de Triomphe, feeling the crisp Parisian morning air.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Eiffel Tower High Summit", desc: "Ascend the iconic iron lady to gaze upon 360-degree breathtaking vistas across the entire historic city.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Macaron Tasting in Marais", desc: "Sample exquisite raspberry and pistachio macarons from world-famous local pastry boutiques.", color: "bg-emerald-500" },
        { time: "07:00 PM", title: "Montmartre Artist Twilight", desc: "Gaze at the pristine white Sacré-Cœur basilica, listening to local street accordion players.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:30 AM", title: "Palace of Versailles Excursion", desc: "Marvel at the majestic Hall of Mirrors and pristine sprawling royal fountains.", color: "bg-orange-500" },
        { time: "12:30 PM", title: "Gourmet Garden Picnic", desc: "Feast on baguettes, brie cheese, grapes, and local honey on the manicured lawns of the Grand Canal.", color: "bg-sky-500" },
        { time: "03:30 PM", title: "Musée d'Orsay Impressionism", desc: "View brilliant historic masterworks by Monet and Van Gogh housed inside a grand Belle Époque train station.", color: "bg-emerald-500" },
        { time: "08:00 PM", title: "Cozy Latin Quarter Dinner", desc: "Dine on warm French onion soup and escargot in a lively historic neighborhood.", color: "bg-purple-500" }
      ],
      3: [
        { time: "09:00 AM", title: "Cathedral Notre-Dame walk", desc: "Wander the beautiful Île de la Cité, admiring majestic gothic architecture and river banks.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Shakespeare & Company Bookstore", desc: "Browse dusty wooden bookshelves and cozy reading alcoves of this legendary historic English bookshop.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Artisanal Crêperie lunch", desc: "Indulge in sweet chocolate-hazelnut and salted caramel crêpes freshly griddled on cast iron.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Adieu Golden Hour at Tuileries", desc: "Relax on the iconic green metal chairs by the fountain pool, capturing final scenic Paris sunset photos.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }
  
  if (dNorm.includes("tokyo")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "08:00 AM", title: "Asakusa Senso-ji Sanctuary", desc: "Stroll the ancient Buddhist complex under giant red lanterns, breathing quiet morning incense smoke.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Nakamise Street Crafts", desc: "Browse historic woodblock prints, folding fans, and warm sweet bean cakes in the historic market.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Steaming Tonkotsu Ramen", desc: "Slurp rich bone-broth noodles inside a cozy, private wooden single-seat booth in Shinjuku.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Shibuya Crossing Neon Glow", desc: "Witness the spectacular high-density human wave of the world's busiest crossing from a glassy sky deck.", color: "bg-purple-500" }
      ],
      1: [
        { time: "08:30 AM", title: "Meiji Jingu Forest Walk", desc: "Enter through massive cypress Torii gates into a tranquil emerald forest sanctuary in Harajuku.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Takeshita Street Harajuku", desc: "Explore wacky pop-culture boutiques, neon fashion outlets, and towering rainbow sugar crêpes.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Sushi conveyor belt feast", desc: "Grab fresh salmon, tuna, and matcha ice cream as plates zoom past you on high-tech conveyor tracks.", color: "bg-emerald-500" },
        { time: "07:00 PM", title: "Shinjuku Omoide Yokocho", desc: "Sip cold drinks and eat smoky charcoal-grilled skewers inside tiny lantern-lit timber taverns.", color: "bg-purple-500" }
      ],
      2: [
        { time: "09:00 AM", title: "Tsukiji Outer Market Food Run", desc: "Sample freshly blowtorched wagyu, sweet egg omelets, and giant oysters directly from market stalls.", color: "bg-orange-500" },
        { time: "12:00 PM", title: "Akihabara Electric Town", desc: "Browse multi-story retro video game arcades and electronic parts labyrinths.", color: "bg-sky-500" },
        { time: "03:30 PM", title: "Ueno Park & Lotus Pond", desc: "Stroll peaceful pathways around Shinobazu pond, observing swans and temples.", color: "bg-emerald-500" },
        { time: "07:30 PM", title: "Roppongi Hills Observatory", desc: "Capture the Tokyo Tower glowing in neon orange amidst an infinite sea of city lights.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Imperial Palace Gardens Walk", desc: "Wander manicured pine lawns and ancient stone castle moat remains of the Emperor's estate.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Ginza Luxury Designer Row", desc: "Marvel at cutting-edge glass architecture and high-concept designer flagships.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Traditional Soba Noodle Lunch", desc: "Dip chilled buckwheat noodles in rich soy-dashi broth with crispy hot vegetable tempura.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Sumida River sunset cruise", desc: "Watch the futuristic skyline fade to twilight on a glassy water cruise towards Odaiba.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  if (dNorm.includes("bali")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "07:00 AM", title: "Ubud Bamboo Forest Yoga", desc: "Align your breathing with misty tropical bird calls, enjoying fresh young organic coconut water.", color: "bg-orange-500" },
        { time: "10:30 AM", title: "Tegallalang Rice Terrace Hike", desc: "Trek the lush emerald amphitheater steps, learning the ancient subak irrigation arts.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Balinese Nasi Goreng Feast", desc: "Savor spicy fried rice, chicken satay with peanut sauce, and sambal matah on a forest deck.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Ubud Monkey Forest Walk", desc: "Stroll mossy stone temples and watch playful macaques swinging in sacred canopy banyan trees.", color: "bg-purple-500" }
      ],
      1: [
        { time: "08:00 AM", title: "Tegenungan Waterfall Dip", desc: "Swim in the refreshing cool mist of a rushing jungle waterfall, surrounded by wild ferns.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Local woodcarving workshop", desc: "Meet master artisans in Mas village, learning of ornate wooden Hindu epic sculptures.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Organic Farm-to-Table Bowls", desc: "Enjoy jackfruit tacos, raw chocolate sweets, and dragonfruit smoothies overlooking rice fields.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Tanah Lot Temple Sunset", desc: "Watch waves crash around the sacred rocky offshore sea temple, silhouetted against fire skies.", color: "bg-purple-500" }
      ],
      2: [
        { time: "04:00 AM", title: "Mount Batur Sunrise Volcano Hike", desc: "Trek high volcanic black sand under stars, reaching the crater summit for sunrise over clouds.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Hot Spring Healing Soak", desc: "Soothe sore hiking muscles in natural mineral volcanic thermal pools facing Lake Batur.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Smoked Balinese Bebek Betutu", desc: "Enjoy slow-cooked spiced duck wrapped in banana leaves, an authentic celebratory dish.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Spiritual Sound Bath Therapy", desc: "Unwind inside a colossal structural bamboo dome, vibrating with Tibetan singing bowls.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Seminyak Beach Surf Stroll", desc: "Watch early surfers ride golden swells, digging your toes in fine soft sandy beaches.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Temple Tirta Empul Cleansing", desc: "Participate in holy spring water self-purification rituals in stone pools under local guidelines.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Crispy Duck & Sate Lilit Lunch", desc: "Savor local spiced minced meat skewers grilled on lemongrass stalks in a paddy-side garden.", color: "bg-emerald-500" },
        { time: "05:45 PM", title: "Uluwatu Cliffside Kecak Fire Dance", desc: "Watch 50 chanting dancers perform the Ramayana epic in a dramatic cliff amphitheater at sunset.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- VARANASI ---
  if (dNorm.includes("varanasi") || dNorm.includes("kashi")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "05:30 AM", title: "Subah-e-Banaras Ghats Sunrise", desc: "Witness the spiritual dawn glow over the Ganges, hearing early morning chants from stone temples.", color: "bg-orange-500" },
        { time: "10:00 AM", title: "Sandstone Labyrinths Walking Tour", desc: "Explore the narrow lanes, silk weaving lofts, and smell incense and fresh flowers in Vishwanath lane.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Famous Kachori Sabzi & Saffron Lassi", desc: "Feast on piping hot wood-fired kachoris, rich potato curry, and thick cream-topped sweet lassi.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Grand Ganga Aarti Ceremony", desc: "Witness the legendary evening oil-lamp prayers at Dashashwamedh Ghat from a floating wooden boat.", color: "bg-purple-500" }
      ],
      1: [
        { time: "06:00 AM", title: "Quiet Boat Rowing Cruise", desc: "Float along the historical 84 bathing ghats, taking photos of ancient stone palatial facades.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Sarnath Deer Park Stroll", desc: "Visit the massive Dhamek Stupa where Lord Buddha gave his very first spiritual sermon.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Traditional Varanasi Thali", desc: "Indulge in home-style lentils, local seasonal vegetables, and hot wood-fired flatbreads.", color: "bg-emerald-500" },
        { time: "07:00 PM", title: "Devotional Sitar Music Evening", desc: "Listen to professional native musicians play classical ragas in a cozy, carpeted heritage chamber.", color: "bg-purple-500" }
      ],
      2: [
        { time: "07:00 AM", title: "Vedic Chanting Circles", desc: "Join local Sanskrit scholars on a ghat terrace, experiencing powerful vocal acoustics.", color: "bg-orange-500" },
        { time: "10:30 AM", title: "Banarasi Handloom Silk Weaving", desc: "Watch seventh-generation weavers guide gold thread shuttles to craft majestic wedding sarees.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Ancient Clay-Pot Tamatar Chaat", desc: "Sample Varanasi's sweet, tangy mashed tomatoes with roasted cumin syrup in clay bowls.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Assi Ghat Evening Concert", desc: "Sit with local students and travelers for acoustic folk songs as river breezes kick in.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Tulsi Manas Temple Exploration", desc: "Admire beautiful marble walls engraved with the entire Ramcharitmanas epic script.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Historic Sanskrit Library Visit", desc: "Observe precious palm-leaf manuscripts preserved inside 150-year-old wooden cabinets.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Ayurvedic Herbal Garden Lunch", desc: "Savor Sattvic steamed greens and immune-boosting root herb tonics in a peaceful courtyard.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Final Ghat Oil Lamp Floating", desc: "Light small leaf-cups of marigolds and float them down the river with final silent wishes.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- JAIPUR ---
  if (dNorm.includes("jaipur") || dNorm.includes("pink")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "08:00 AM", title: "Hawa Mahal Sunrise View", desc: "Watch the pink honeycombed sandstone screen glow in morning sun from a rooftop cafe.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "City Palace Royal Galleries", desc: "Wander majestic peacock courtyards, gold royal weapon chambers, and colossal silver urns.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Ghee-Drenched Dal Baati Churma", desc: "Savor clay-baked wheat dough balls with spicy lentils and sweet crumbled almond sugar.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Jantar Mantar Astronomical Marvels", desc: "Explore giant architectural sundials and stargazing monuments of Maharaja Jai Singh II.", color: "bg-purple-500" }
      ],
      1: [
        { time: "08:35 AM", title: "Amer Fort Hill Climb", desc: "Ascend the colossal hilltop ramparts, exploring the breathtaking mirrored Sheesh Mahal hall.", color: "bg-orange-500" },
        { time: "12:00 PM", title: "Anokhi Hand-Block Print Museum", desc: "Watch local textile masters stamp organic indigo floral prints on fine cotton linens.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Lassiwala's Classic Clay Lassi", desc: "Enjoy thick, sweet lassi with thick clotted cream layers in disposable earthen pots.", color: "bg-emerald-500" },
        { time: "07:00 PM", title: "Chokhi Dhani Folk Dance Evening", desc: "Immerse in puppet shows, fire acrobatics, and live desert drum circles under stars.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:00 AM", title: "Jaigarh Fort Giant Cannon View", desc: "Stand next to 'Jaivana', the world's largest historic wheeled cannon, looking over hills.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Johari Bazaar Gem & Jewelry Walk", desc: "Observe master gem cutters polish raw rubies and emeralds in dusty old storefronts.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Spicy Rajasthani Gatte ki Sabzi", desc: "Dine on tender chickpea flour dumplings simmered in rich, aromatic yogurt-based gravy.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Albert Hall Palace Golden Glow", desc: "Admire the Indo-Saracenic museum illuminated in majestic colors as pigeons swirl.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Sisodia Rani Garden Fountains", desc: "Walk beautiful terraced royal gardens decorated with murals of Lord Krishna's legends.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Galta Ji Sacred Monkey Temple", desc: "Watch playful monkeys bathing in natural hillside spring water pools between red cliffs.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Authentic Kesari Kulfi Treat", desc: "Enjoy rich, slow-boiled saffron pistachio ice cream served on natural leaves.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Nahargarh Sunset Fort Peak", desc: "Gaze at the entire pink city transforming into a sparkling grid of golden lights from high ruins.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- KEDARNATH ---
  if (dNorm.includes("kedarnath") || dNorm.includes("kedar")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "05:00 AM", title: "Snowy Peak Sunrise", desc: "Watch first golden light hits Kedarnath peak towering right behind the ancient temple.", color: "bg-orange-500" },
        { time: "09:30 AM", title: "Sacred Bhairav Temple Trek", desc: "Hike a steep vertical mountain ridge to get a panoramic view of the Mandakini valley.", color: "bg-sky-500" },
        { time: "01:00 PM", title: "Hearty Pahadi Thali", desc: "Savor local mountain spinach curry, lentil pancakes, and organic garlic soup in timber huts.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Evening Temple Chants & Bells", desc: "Gather outside the massive stone temple slabs for echoing prayers under icy winds.", color: "bg-purple-500" }
      ],
      1: [
        { time: "06:30 AM", title: "Glacial Valley Meditation", desc: "Sit wrapped in thick wool on stone slabs, hearing distant glacial rumblings and bird calls.", color: "bg-orange-500" },
        { time: "10:30 AM", title: "Bhim Shila Miraculous Rock", desc: "Touch the giant protective boulder that saved the temple during the great floods.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Warm Steaming Momos & Chai", desc: "Enjoy hot local dumplings and spicy mountain herb tea next to crackling fires.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Community Bonfire Circles", desc: "Share hiking stories and spiritual reflections with fellow pilgrims around warm log fires.", color: "bg-purple-500" }
      ],
      2: [
        { time: "07:00 AM", title: "Rudra Meditation Cave Stroll", desc: "Visit the quiet stone underground meditation caves carved into alpine cliff edges.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Gaurikund Holy Hot Springs", desc: "Descend to the base camp valley to learn of Goddess Parvati's ancient penance legends.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Rustic Buckwheat Flatbreads", desc: "Dine on organic local grain rotis served with wild mountain honey and clarified butter.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Alpine Star-Gaze Vigil", desc: "Look at the brilliant Milky Way stellar band shining above razor-sharp snowy mountains.", color: "bg-purple-500" }
      ],
      3: [
        { time: "05:30 AM", title: "Morning Rudrabhishek Pujas", desc: "Listen to echoing ancient Vedic mantras inside the smoky stone inner sanctum of the temple.", color: "bg-orange-500" },
        { time: "10:00 AM", title: "Vasuki Tal High Glacier Lake", desc: "Walk along icy mountain streams towards pristine, emerald high-altitude water bodies.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Piping Hot Rajma Rice", desc: "Relish thick, slow-cooked red kidney beans loaded with mountain spices over steamed rice.", color: "bg-emerald-500" },
        { time: "05:00 PM", title: "Helipad Departure Panoramic", desc: "Capture final sweeping aerial camera views of towering snowy valleys during transfer.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- RISHIKESH ---
  if (dNorm.includes("rishikesh")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "06:30 AM", title: "Riverside Sound Meditation", desc: "Breathe the fresh, crisp Himalayan air on sandy Ganga banks as forest birds wake up.", color: "bg-orange-500" },
        { time: "10:30 AM", title: "Laxman Jhula Suspension Walk", desc: "Cross the historic shaking metal suspension bridge, watching white-water rafts below.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Ayurvedic Organic Rooftop Lunch", desc: "Indulge in organic steamed vegetables, fresh pumpkin soup, and warm lemongrass tea.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Triveni Ghat Evening Aarti", desc: "Participate in beautiful synchronised oil-lamp prayers, watching hundreds of lamps float.", color: "bg-purple-500" }
      ],
      1: [
        { time: "07:00 AM", title: "Vinyasa Flow Yoga Session", desc: "Stretch in an open-air wooden yoga shala overlooking rushing turquoise river rapids.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Beatles Ashram Graffiti Tour", desc: "Explore the mossy, abandoned concrete meditation domes where the Beatles composed music.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Wood-Fired Neapolitan Pizza", desc: "Enjoy sourdough pizzas with organic basil and cheese at a traveler cafe facing the river.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Sitar & Tabla Devotional Jam", desc: "Listen to spontaneous classical acoustic music sessions at local spiritual bookstores.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:00 AM", title: "Neer Garh Waterfall Hike", desc: "Trek through green mountain forests to swim in crystal-clear natural limestone pools.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Traditional Sanskrit Ashram Talk", desc: "Learn of ancient non-dualistic philosophy from resident monks in saffron robes.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Authentic North Indian Thali", desc: "Enjoy potato-cauliflower curry, creamy black lentils, and mint chutney in an old arcade.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Parmarth Niketan Sunset Chant", desc: "Sit by the monumental Shiva statue on the water for echoing group devotional songs.", color: "bg-purple-500" }
      ],
      3: [
        { time: "06:00 AM", title: "Kunjapuri Temple Sunrise Trek", desc: "Drive up the mountain peak to watch the sun rise behind snow-clad Himalayan giants.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Local Crystal & Incense Market", desc: "Pick up hand-ground incense cones, sandalwood soaps, and raw quartz crystals.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Refreshing Fruit & Seed Bowls", desc: "Enjoy high-energy avocado salads and kiwi-banana seed smoothies in a traveler hang-out.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Riverside Beach Sunset Meditate", desc: "Watch the sun slip behind green forest ridges, casting a deep teal glow on the Ganges.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- AMRITSAR ---
  if (dNorm.includes("amritsar")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "06:00 AM", title: "Golden Temple Peaceful Palki", desc: "Witness the holy Guru Granth Sahib scripture being carried in a gold palanquin under live ragas.", color: "bg-orange-500" },
        { time: "10:00 AM", title: "Jallianwala Bagh Historic Walk", desc: "Stroll the brick pathways, pay respects at the memorial flame, and view bullet-marked walls.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Famous Amritsari Kulcha Feast", desc: "Savor flaky, clay-baked flatbreads stuffed with spicy potato, dripping with local farm butter.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Wagah Border Patriotic Ceremony", desc: "Join cheering crowds at the high-stepping border retreat drills between India and Pakistan.", color: "bg-purple-500" }
      ],
      1: [
        { time: "07:30 AM", title: "Harmandir Sahib Amrit Sarovar", desc: "Walk the white marble perimeter walkway of the shimmering gold shrine, observing holy dips.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Partition Museum Archives", desc: "Explore emotional letters, oral histories, and historic photographs of the 1947 migration.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Langar Seva Volunteer Service", desc: "Join local volunteers chopping onions or rolling rotis in the world's largest community kitchen.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Old City Bazar Spice Stroll", desc: "Inhale fragrant black cardamom and buy traditional hand-embroidered Phulkari dupattas.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:30 AM", title: "Gobindgarh Fort Heritage Tour", desc: "Explore the historic mud-brick citadel of Maharaja Ranjit Singh and watch light-and-sound shows.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Durgiana Temple Carvings", desc: "Admire beautiful silver doors and marble courtyards of the historic water-surrounded shrine.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Rich Creamy Punjabi Paneer", desc: "Enjoy clay-oven baked cheese skewers and slow-simmered rich black lentils with flatbreads.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Golden Temple Night Illumination", desc: "Marvel as the entire golden dome reflects on the dark, mirror-like holy water pool under starry skies.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:00 AM", title: "Saragarhi Memorial Gurudwara", desc: "Pay tribute to the legendary 21 Sikh soldiers who stood against thousands of Afghan tribal fighters.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Local Jutti Footwear Bazaar", desc: "Pick up colorful, hand-stitched traditional leather shoes decorated with beads.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Famous Makhani Dal & Naan Lunch", desc: "Savor extremely slow-boiled black beans cooked overnight with clay-oven naan.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Golden Temple Holy Karah Prasad", desc: "Savor warm, sweet wheat-and-ghee pudding received as holy blessings before departing.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- HAMPI ---
  if (dNorm.includes("hampi")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "06:00 AM", title: "Matanga Hill Sunrise Climb", desc: "Climb colossal volcanic granite boulders to view miles of historic ruins rising from green fields.", color: "bg-orange-500" },
        { time: "10:00 AM", title: "Stone Chariot & Vitthala Temple", desc: "Marvel at the legendary stone chariot and tap majestic stone pillars that sing musical notes.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Banana Leaf South Indian Meal", desc: "Relish unlimited coconut curries, spicy lentil soup, rice, and sweet payasam in rustic cafes.", color: "bg-emerald-500" },
        { time: "05:45 PM", title: "Coracle Boat Ride on River", desc: "Float across boulder canyons in a circular bamboo basket boat, watching sunsets.", color: "bg-purple-500" }
      ],
      1: [
        { time: "07:00 AM", title: "Virupaksha Temple Courtyard", desc: "Admire the towering entry gateway and feed sacred bananas to Lakshmi, the friendly temple elephant.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Lotus Mahal & Elephant Stables", desc: "Wander beautiful arched pavilions showcasing spectacular Indo-Islamic royal palace craft.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Refreshing Watermelon & Rava Dosa", desc: "Relish thin, crispy semolina pancakes with ginger coconut chutneys in a hippie-vibe garden.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Sunset over Hemakuta Hill", desc: "Sit among ruins of pre-Vijayanagara temples, watching the sun paint orange rays on boulders.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:00 AM", title: "Colossal Laxmi Narasimha Statue", desc: "Marvel at the giant, monolithic stone sculpture of the half-man half-lion god under seven-hooded snakes.", color: "bg-orange-500" },
        { time: "11:00 AM", title: "Hazara Rama Temple Reliefs", desc: "Examine hundreds of intricate stone carvings illustrating the entire Ramayana epic series.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Local Karnataka Saaru & Rice", desc: "Savor a warm, tangy tomato-pepper soup over rice, cooked with fresh mustard seeds.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Anegundi Village Cycling Stroll", desc: "Cycle through rural green banana fields, meeting potters and weavers across the river.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Queen's Bath Palatial Pavilion", desc: "Stroll around the massive indoor royal swimming pool framed by ornate arches and balconies.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Hampi Bazaar Ruins Walk", desc: "Walk the historic 1-kilometer-long columned street where diamonds and rubies were once sold.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Traditional Filter Coffee & Vada", desc: "Enjoy strong froth-topped chicory coffee served with savory lentil donuts.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Adieu Golden Hour at Tungabhadra Dam", desc: "Watch massive water gates and sunset reflections from landscaped garden overlooks.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- MADURAI ---
  if (dNorm.includes("madurai")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "07:00 AM", title: "Colossal Meenakshi Tower Walk", desc: "Marvel at the thousands of brightly painted stucco mythological figures scaling the towers.", color: "bg-orange-500" },
        { time: "10:30 AM", title: "Thirumalai Nayak Palace Arches", desc: "Wander towering white stucco pillars, curved arches, and royal courtyards.", color: "bg-sky-500" },
        { time: "01:00 PM", title: "Legendary Murugan Fluffy Idlis", desc: "Dine on soft-steamed rice cakes served with four varieties of fresh coconut chutney.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Meenakshi Temple Night Procession", desc: "Hear local horns and drums as the deity is carried in a silver chariot around oil-lit corridors.", color: "bg-purple-500" }
      ],
      1: [
        { time: "08:00 AM", title: "Koodal Azhagar Vishnu Temple", desc: "Admire beautiful three-tiered seating, standing, and reclining stone statues of Lord Vishnu.", color: "bg-orange-500" },
        { time: "11:35 AM", title: "Gandhi Memorial Museum", desc: "View the historic blood-stained garment worn by Mahatma Gandhi during his final day.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Spicy Madurai Bun Parotta", desc: "Eat flaky, multi-layered coiled flatbreads served with rich roasted coconut curry.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Sweet Jigarthanda Drink", desc: "Sip Madurai's famous sweet cold almond-gum milk shake topped with handmade ice cream.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:30 AM", title: "Pudur Hand-loom Cotton Weavers", desc: "Observe weavers spin famous light-weight Madurai Sungudi cotton sarees with wax-resist tie dyes.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Teppakulam Floating Temple Tank", desc: "Visit the massive brick-lined water reservoir with a beautiful palatial island shrine in the center.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Madurai Ceylon Egg Parotta", desc: "Feast on paper-thin square flatbreads folded with spiced lentils and aromatic onions.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Jasmine Flower Bazaar Walk", desc: "Experience the intense fragrance of Madurai's famous white jasmine buds traded in sacks.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Thiruparankundram Cave Temple", desc: "Explore ancient 8th-century rock-cut carvings of the Murugan temple built into solid granite cliffs.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Azhagar Kovil Forest Shrine", desc: "Drive up the scenic green Alagar hills to visit the Vishnu temple guarded by hundreds of monkeys.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Traditional Sweet Kalkandu Bhat", desc: "Savor sticky sweet rice boiled with milk and raw rock sugar crystals, topped with cashews.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Hillside Temple Spring Dip", desc: "Wash your hands in the sacred natural spring water 'Noopura Gangai' flowing down rock paths.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- AGRA ---
  if (dNorm.includes("agra")) {
    const dayPlans: Record<number, TimelineItem[]> = {
      0: [
        { time: "06:00 AM", title: "Sunrise Taj Mahal Pristine View", desc: "Gaze at the white marble monument glowing in soft pink morning mist from the riverside gardens.", color: "bg-orange-500" },
        { time: "10:30 AM", title: "Agra Red Fort Walkthrough", desc: "Explore the colossal sandstone fortress, walk royal audience halls, and view the Taj from afar.", color: "bg-sky-500" },
        { time: "01:00 PM", title: "Aromatic Mughlai Biryani Lunch", desc: "Enjoy fragrant saffron-infused rice and rich wood-baked flatbreads with mint chutney.", color: "bg-emerald-500" },
        { time: "06:00 PM", title: "Mehtab Bagh Gardens Sunset", desc: "Capture the perfect black shadow silhouette of the Taj Mahal reflecting in Yamuna river.", color: "bg-purple-500" }
      ],
      1: [
        { time: "08:30 AM", title: "Itmad-ud-Daulah (Baby Taj)", desc: "Observe the precursor to the Taj Mahal, featuring magnificent marble inlay work and garden lawns.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Sikandra Akbar Tomb Tour", desc: "Wander massive red sandstone entry gateways guarded by deer and wild peacocks.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Agra's Sweet Petha Tasting", desc: "Sample translucent candied white gourd pumpkin candies flavored with rose and saffron.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Taj View Rooftop Tea", desc: "Sip spiced ginger chai from a high-altitude balcony, watching birds fly around marble domes.", color: "bg-purple-500" }
      ],
      2: [
        { time: "08:00 AM", title: "Fatehpur Sikri Palace Ruins Excursion", desc: "Explore the legendary ghost city of Emperor Akbar, walking through red sand stone courts.", color: "bg-orange-500" },
        { time: "12:00 PM", title: "Buland Darwaza Colossal Gate", desc: "Marvel at the spectacular 54-meter-high victory gateway, a masterpiece of Mughal crafts.", color: "bg-sky-500" },
        { time: "02:00 PM", title: "Spicy Bedai Kachori Street Food", desc: "Dine on deep-fried puffy wheat flatbreads filled with lentils, served with potato curry.", color: "bg-emerald-500" },
        { time: "06:30 PM", title: "Pietra Dura Inlay Workshop", desc: "Meet descendants of Taj artisans who carve marble, placing semi-precious gems in stone.", color: "bg-purple-500" }
      ],
      3: [
        { time: "08:30 AM", title: "Chini ka Rauza Glazed Tiles", desc: "Visit the tomb decorated with gorgeous blue, green, and gold glazed tiles imported from Persia.", color: "bg-orange-500" },
        { time: "11:30 AM", title: "Agra Cantonment Leather Bazaars", desc: "Observe master shoemakers stitch custom leather boots and sandals in busy trade streets.", color: "bg-sky-500" },
        { time: "01:30 PM", title: "Creamy Shahi Paneer & Butter Naan", desc: "Indulge in rich Mughlai cottage cheese curry simmered with cashew paste and cardamom.", color: "bg-emerald-500" },
        { time: "05:30 PM", title: "Taj Nature Walk Forest sunset", desc: "Walk paved forest trails just 500 meters from the Taj, spotting butterflies and peacocks.", color: "bg-purple-500" }
      ]
    };
    return dayPlans[dayIndex % 4] || dayPlans[0];
  }

  // --- DEFAULT ---
  const defaultPlans: Record<number, TimelineItem[]> = {
    0: [
      { time: "07:30 AM", title: "Morning Scenic Outlook", desc: "Savor fresh regional tea or ginger chai, look at the peaceful local mist, and catch crisp morning breezes.", color: "bg-orange-500" },
      { time: "10:30 AM", title: "Historic Heritage Walking Tour", desc: "Explore old sandstone corridors, local street corridors, or high scenic viewpoints guided by a native friend.", color: "bg-sky-500" },
      { time: "01:30 PM", title: "Authentic Local Cuisine Feast", desc: "Enjoy fresh regional curries, tandoor-baked flatbreads, or local hot valley soups.", color: "bg-emerald-500" },
      { time: "06:00 PM", title: "Sunset Vistas & Traditions", desc: "Watch the horizon light up in deep gold, then observe local musical performance or native prayers.", color: "bg-purple-500" }
    ],
    1: [
      { time: "08:00 AM", title: "Nature Trail & Sunrise Hike", desc: "Trek leafy mountain pathways or soft sandy trails, taking beautiful photos of misty local horizons.", color: "bg-orange-500" },
      { time: "11:00 AM", title: "Artisan Workshops & Handicrafts", desc: "Observe master local woodworkers, potters, or weavers showcase seventh-generation craft skills.", color: "bg-sky-500" },
      { time: "01:30 PM", title: "Earthen Pot Clay-Oven Lunch", desc: "Enjoy spicy potato-dumpling stews, fresh organic greens, and sweet milk puddings served on leaves.", color: "bg-emerald-500" },
      { time: "06:30 PM", title: "Old Market Lantern Stroll", desc: "Browse fragrant spice markets and colorful craft stalls, chatting with friendly shopkeepers.", color: "bg-purple-500" }
    ],
    2: [
      { time: "07:00 AM", title: "Deep Breathing & Mindfulness", desc: "Participate in early morning yoga, local sound-healing meditation, or listen to soft chanting.", color: "bg-orange-500" },
      { time: "10:30 AM", title: "Palace Museum & Archives Walk", desc: "Wander historic stucco corridors, ancient castle walls, and view rare traditional items.", color: "bg-sky-500" },
      { time: "01:00 PM", title: "Wood-Fired Clay Oven Flatbreads", desc: "Feast on crispy flatbreads stuffed with seasonal herbs, topped with heavy clotted butter.", color: "bg-emerald-500" },
      { time: "06:00 PM", title: "Gorge Scenic Twilight Walk", desc: "Float in a wooden rowboat or walk a scenic canyon suspension bridge as stars begin to sparkle.", color: "bg-purple-500" }
    ],
    3: [
      { time: "08:30 AM", title: "Local Organic Garden Harvest", desc: "Stroll beautiful terraced botanical gardens, smelling aromatic medicinal plants and sweet flowers.", color: "bg-orange-500" },
      { time: "11:30 AM", title: "Souvenir Shopping & Gift Bags", desc: "Select beautiful hand-woven cotton textiles, organic honey, and sweet traditional candies.", color: "bg-sky-500" },
      { time: "01:30 PM", title: "Savory Saffron Sweet Rice Treat", desc: "Savor local spiced yellow rice boiled with organic saffron, cardamoms, almonds, and sugar syrup.", color: "bg-emerald-500" },
      { time: "05:30 PM", title: "Final Scenic Sunset Lookout", desc: "Bid farewell to this majestic destination from a high-altitude cliff vantage point during sunset.", color: "bg-purple-500" }
    ]
  };
  return defaultPlans[dayIndex % 4] || defaultPlans[0];
};

export const getDestinationHeaderImage = (destination: string): string => {
  const dNorm = destination.toLowerCase();
  if (dNorm.includes("paris")) {
    return "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80";
  }
  if (dNorm.includes("tokyo")) {
    return "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=1200&q=80";
  }
  if (dNorm.includes("bali")) {
    return "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80";
  }
  if (dNorm.includes("mountain") || dNorm.includes("snow") || dNorm.includes("hill") || dNorm.includes("manali") || dNorm.includes("kashmir") || dNorm.includes("kedarnath")) {
    return "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80";
  }
  if (dNorm.includes("beach") || dNorm.includes("sea") || dNorm.includes("ocean") || dNorm.includes("goa")) {
    return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80";
  }
  if (dNorm.includes("london")) {
    return "https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&w=1200&q=80";
  }
  if (dNorm.includes("new york")) {
    return "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80";
  }
  return "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80";
};

export const getFallbackStayImage = (idx: number, destination: string): string => {
  const dNorm = destination.toLowerCase();
  
  const parisStays = [
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1502005229762-fc1b2381f0db?auto=format&fit=crop&w=400&q=80"
  ];
  const tokyoStays = [
    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1598977123418-45f04b616a0e?auto=format&fit=crop&w=400&q=80"
  ];
  const baliStays = [
    "https://images.unsplash.com/photo-1508333706533-1ab43ecb1606?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80"
  ];
  const beachStays = [
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80"
  ];
  const mountainStays = [
    "https://images.unsplash.com/photo-1508333706533-1ab43ecb1606?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=400&q=80"
  ];
  const generalStays = [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80"
  ];

  if (dNorm.includes("paris")) {
    return parisStays[idx % parisStays.length];
  }
  if (dNorm.includes("tokyo")) {
    return tokyoStays[idx % tokyoStays.length];
  }
  if (dNorm.includes("bali")) {
    return baliStays[idx % baliStays.length];
  }
  if (dNorm.includes("beach") || dNorm.includes("sea") || dNorm.includes("ocean") || dNorm.includes("goa")) {
    return beachStays[idx % beachStays.length];
  }
  if (dNorm.includes("mountain") || dNorm.includes("snow") || dNorm.includes("hill") || dNorm.includes("manali") || dNorm.includes("kashmir") || dNorm.includes("kedarnath")) {
    return mountainStays[idx % mountainStays.length];
  }
  return generalStays[idx % generalStays.length];
};

export const DEFAULT_COMMUNITY_REVIEWS: Record<string, Record<number, DayReview[]>> = {
  "Varanasi": {
    0: [
      { author: "Kshitij Mishra", rating: 5, comment: "Ah, the terracotta sunset at Ganga Ghat was pure gold. Listening to the temple bells while having ginger lemon tea—my absolute favorite experience of Day 1!", date: "2 days ago", avatarColor: "bg-orange-500", likes: 24 },
      { author: "Anjali Sharma", rating: 4, comment: "Superb welcome from the hosts! The heritage penthouse holds a stellar ancestral vibe.", date: "5 days ago", avatarColor: "bg-pink-500", likes: 12 }
    ],
    1: [
      { author: "Rohan Gupta", rating: 5, comment: "Ancient corridors of Kashi Vishwanath temple left me speechless. The Vedic scholar shared spectacular stories. Woke up at 4:30 AM and felt incredibly peaceful.", date: "1 week ago", avatarColor: "bg-teal-500", likes: 45 },
      { author: "Samantha K.", rating: 5, comment: "Highly spiritual morning of chants and organic hand-ground tea. Definitely recommend the corridor stroll.", date: "3 days ago", avatarColor: "bg-emerald-500", likes: 18 }
    ],
    2: [
      { author: "Pranav Rao", rating: 5, comment: "The mists of Ganga during the rowing boat tour made it feel otherworldly. The oil lamp offering was a magical memory. Food nearby is spicy and spectacular!", date: "Yesterday", avatarColor: "bg-purple-500", likes: 9 }
    ],
    3: [
      { author: "Meera Nair", rating: 4, comment: "Got gorgeous traditional handwoven Banarasi silk scarves from Chowk Bazaar. Friendly weavers who let you click photos with the wooden shuttles!", date: "4 days ago", avatarColor: "bg-amber-500", likes: 15 }
    ]
  },
  "Jaipur": {
    0: [
      { author: "Arjun Singh", rating: 5, comment: "Spectacular Hawa Mahal facade view right as you sip cardamum coffee at the local clay cups! Exceptionally gorgeous start.", date: "Yesterday", avatarColor: "bg-orange-500", likes: 32 }
    ],
    1: [
      { author: "Vikram Sen", rating: 5, comment: "Amer fort sheesh mahal was shimmering under sunshine. An elite architectural masterclass with majestic arches.", date: "4 days ago", avatarColor: "bg-sky-500", likes: 19 }
    ],
    2: [
      { author: "Priya Das", rating: 5, comment: "Bought gorgeous blue pottery dinnerware direct from the village craftsmen. Loved the block print linens as well!", date: "1 week ago", avatarColor: "bg-pink-500", likes: 8 }
    ],
    3: [
      { author: "Deepika R.", rating: 4, comment: "The endless Rajasthani thali at Chokhi Dhani filled with ghee-drenched baati was superb. Felt like royalty.", date: "3 days ago", avatarColor: "bg-indigo-500", likes: 14 }
    ]
  },
  "Kedarnath": {
    0: [
      { author: "Arunesh Bisht", rating: 5, comment: "Cozy timber cabin is extremely warm! Savoring hot garlic soup looking at snowy peaks before the giant trek was critical.", date: "Yesterday", avatarColor: "bg-emerald-500", likes: 21 }
    ],
    1: [
      { author: "Rahul Thakur", rating: 5, comment: "The mountain trek is steep but completely magnificent. Surrounded by icy mountains and deep deep valleys.", date: "2 days ago", avatarColor: "bg-indigo-500", likes: 54 }
    ],
    2: [
      { author: "Esha Negi", rating: 5, comment: "Standing in queue at 4 AM of holy darshan. Sighting the huge protective Bhim Shila stone of the temple gave us goosebumps.", date: "5 days ago", avatarColor: "bg-orange-500", likes: 38 }
    ],
    3: [
      { author: "David Vance", rating: 4, comment: "Sighting alpine sunset from Bhairav peak before dropping back from the heli pad was marvelous. Beautiful local honey souvenir.", date: "3 days ago", avatarColor: "bg-teal-500", likes: 17 }
    ]
  }
};

export default function App() {
  const [userDestination, setUserDestination] = useState<string>("");
  const [activeDestination, setActiveDestination] = useState<string>("");
  const [minBudget, setMinBudget] = useState<number>(1000);
  const [maxBudget, setMaxBudget] = useState<number>(12000);

  // Editable Homestays Database (Airbnb, Vrbo, Booking.com Partner DB)
  const [editableDb, setEditableDb] = useState<DestinationDictionary>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("travel-scout-db-v1");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Error parsing local database, reverting to presets", e);
        }
      }
    }
    return destinations;
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem("travel-scout-db-v1", JSON.stringify(editableDb));
  }, [editableDb]);

  // DB Manager UI state variables
  const [isDbManagerOpen, setIsDbManagerOpen] = useState<boolean>(false);
  const [dbSearchText, setDbSearchText] = useState<string>("");
  const [selectedDbDest, setSelectedDbDest] = useState<string>("All");
  const [editStayId, setEditStayId] = useState<{ dest: string; idx: number } | null>(null);

  // Add/Edit homestay form states
  const [formDest, setFormDest] = useState<string>("");
  const [formName, setFormName] = useState<string>("");
  const [formPrice, setFormPrice] = useState<number>(4500);
  const [formDescription, setFormDescription] = useState<string>("");
  const [formImage, setFormImage] = useState<string>("");
  const [formHostType, setFormHostType] = useState<string>("Superhost");
  const [formPlatform, setFormPlatform] = useState<string>("Airbnb");
  const [formRating, setFormRating] = useState<number>(4.95);
  
  const [isScouting, setIsScouting] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>("Analyzing routes...");
  const [aiPlan, setAiPlan] = useState<TravelProfile | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [expandedStay, setExpandedStay] = useState<number | null>(null);

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [customReviews, setCustomReviews] = useState<Record<string, DayReview[]>>({});
  const [reviewAuthor, setReviewAuthor] = useState<string>("Gaurav Khole");
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState<string | null>(null);

  // Web3 & Monad States
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState<string>("0.00");
  const [chainId, setChainId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [web3Error, setWeb3Error] = useState<string | null>(null);
  const [monadTransactions, setMonadTransactions] = useState<Array<{
    txHash: string;
    type: string;
    amount?: string;
    destination?: string;
    timestamp: string;
    status: 'pending' | 'success' | 'failed';
  }>>([]);
  const [isMinting, setIsMinting] = useState<boolean>(false);
  const [mintedNFTs, setMintedNFTs] = useState<string[]>([]);
  const [escrowAmount, setEscrowAmount] = useState<string>("5.5");
  const [isLocking, setIsLocking] = useState<boolean>(false);

  // Booking system state variables
  const [bookingModalStay, setBookingModalStay] = useState<Stay | null>(null);
  const [bookingCheckIn, setBookingCheckIn] = useState<string>("2026-10-10");
  const [bookingCheckOut, setBookingCheckOut] = useState<string>("2026-10-14");
  const [bookingGuests, setBookingGuests] = useState<number>(2);
  const [bookingAddBreakfast, setBookingAddBreakfast] = useState<boolean>(true);
  const [bookingAddGuide, setBookingAddGuide] = useState<boolean>(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);
  const [activeBookingReceipt, setActiveBookingReceipt] = useState<any>(null);
  const [bookingTxState, setBookingTxState] = useState<'idle' | 'prompt' | 'signing' | 'failed'>('idle');
  const [bookingTxHash, setBookingTxHash] = useState<string | null>(null);
  const [bookingTxError, setBookingTxError] = useState<string | null>(null);

  const [bookingsHistory, setBookingsHistory] = useState<Array<any>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("travel-scout-bookings-v1");
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        console.error("Error parsing local bookings history, resetting safely:", e);
        return [];
      }
    }
    return [];
  });

  // Save bookings history to localStorage on change
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("travel-scout-bookings-v1", JSON.stringify(bookingsHistory));
    }
  }, [bookingsHistory]);

  // Auto-detect MetaMask connection and subscribe to changes
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      const provider = (window as any).ethereum;

      // Check if already authorized
      provider.request({ method: "eth_accounts" })
        .then((accounts: string[]) => {
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0]);
            updateBalance(accounts[0]);
          }
        })
        .catch((err: any) => console.error("Error fetching accounts", err));

      // Get current chainId
      provider.request({ method: "eth_chainId" })
        .then((id: string) => setChainId(id))
        .catch((err: any) => console.error("Error fetching chainId", err));

      // Listener definitions
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts && accounts.length > 0) {
          setWalletAddress(accounts[0]);
          updateBalance(accounts[0]);
          setWeb3Error(null);
        } else {
          setWalletAddress(null);
          setWalletBalance("0.00");
        }
      };

      const handleChainChanged = (id: string) => {
        setChainId(id);
        if (walletAddress) {
          updateBalance(walletAddress);
        }
      };

      provider.on("accountsChanged", handleAccountsChanged);
      provider.on("chainChanged", handleChainChanged);

      return () => {
        if (provider.removeListener) {
          provider.removeListener("accountsChanged", handleAccountsChanged);
          provider.removeListener("chainChanged", handleChainChanged);
        }
      };
    }
  }, [walletAddress]);

  // Helper to fetch balance
  const updateBalance = async (address: string) => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const balanceHex = await (window as any).ethereum.request({
          method: "eth_getBalance",
          params: [address, "latest"]
        });
        const balanceWei = parseInt(balanceHex, 16);
        const balanceEth = (balanceWei / 1e18).toFixed(4);
        setWalletBalance(balanceEth);
      } catch (err) {
        console.error("Error updating balance", err);
      }
    }
  };

  // Connect MetaMask Wallet
  const connectWallet = async () => {
    setIsConnecting(true);
    setWeb3Error(null);
    if (typeof window === "undefined" || !(window as any).ethereum) {
      setWeb3Error("MetaMask is not installed. Please install it to connect to Monad.");
      setIsConnecting(false);
      return;
    }

    try {
      const accounts = await (window as any).ethereum.request({
        method: "eth_requestAccounts"
      });
      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
        await updateBalance(accounts[0]);
        const cid = await (window as any).ethereum.request({ method: "eth_chainId" });
        setChainId(cid);
      }
    } catch (err: any) {
      console.error("Connection failed", err);
      setWeb3Error(err.message || "Failed to authorize MetaMask connection.");
    } finally {
      setIsConnecting(false);
    }
  };

  // Add & Switch to Monad Testnet Network
  const switchToMonadTestnet = async () => {
    if (typeof window === "undefined" || !(window as any).ethereum) return;
    setWeb3Error(null);
    try {
      // Monad Testnet Chain ID is 10143, hex '0x279f'
      await (window as any).ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x279f" }]
      });
    } catch (switchError: any) {
      // Code 4902 indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await (window as any).ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: "0x279f",
              chainName: "Monad Testnet",
              nativeCurrency: {
                name: "MON",
                symbol: "MON",
                decimals: 18
              },
              rpcUrls: ["https://testnet-rpc.monad.xyz"],
              blockExplorerUrls: ["https://testnet.monadexplorer.com"]
            }]
          });
        } catch (addError: any) {
          console.error("Failed to add Monad Testnet", addError);
          setWeb3Error("Failed to add Monad Testnet network to your wallet.");
        }
      } else {
        console.error("Failed to switch network", switchError);
        setWeb3Error(switchError.message || "Failed to switch to Monad Testnet.");
      }
    }
  };

  // Mint commemorative Travel Pass NFT on Monad Testnet!
  const mintTravelPassNFT = async (destination: string) => {
    if (!walletAddress) {
      setWeb3Error("Please connect your wallet first.");
      return;
    }
    // Switch network first if not on Monad Testnet (0x279f)
    if (chainId !== "0x279f") {
      await switchToMonadTestnet();
      return;
    }

    setIsMinting(true);
    setWeb3Error(null);

    try {
      const txParams = {
        from: walletAddress,
        to: walletAddress, // self-send safely for simulation/minting
        value: "0x0",
        data: "0x6d696e74" // "mint" in hex
      };

      const txHash = await (window as any).ethereum.request({
        method: "eth_sendTransaction",
        params: [txParams]
      });

      const newTx = {
        txHash,
        type: `Mint ${destination} Pass NFT`,
        destination,
        timestamp: new Date().toLocaleTimeString(),
        status: 'pending' as const
      };
      setMonadTransactions(prev => [newTx, ...prev]);

      setTimeout(() => {
        setMonadTransactions(prev => 
          prev.map(t => t.txHash === txHash ? { ...t, status: 'success' } : t)
        );
        setMintedNFTs(prev => [...prev, destination]);
        setIsMinting(false);
      }, 5000);

    } catch (err: any) {
      console.error("NFT Minting failed", err);
      setWeb3Error(err.message || "Transaction cancelled or failed.");
      setIsMinting(false);
    }
  };

  // Lock budget in Travel Escrow on Monad Testnet!
  const lockBudgetEscrow = async (destination: string) => {
    if (!walletAddress) {
      setWeb3Error("Please connect your wallet first.");
      return;
    }
    if (chainId !== "0x279f") {
      await switchToMonadTestnet();
      return;
    }

    const amt = parseFloat(escrowAmount);
    if (isNaN(amt) || amt <= 0) {
      setWeb3Error("Please enter a valid escrow amount.");
      return;
    }

    setIsLocking(true);
    setWeb3Error(null);

    try {
      // Convert MON amount to Wei (Hex)
      const weiValue = (amt * 1e18).toString(16);
      const hexValue = "0x" + weiValue.split('.')[0];

      const txParams = {
        from: walletAddress,
        to: "0x279f000000000000000000000000000000000000", // system placeholder
        value: hexValue,
        data: "0x6c6f636b" // "lock" in hex
      };

      const txHash = await (window as any).ethereum.request({
        method: "eth_sendTransaction",
        params: [txParams]
      });

      const newTx = {
        txHash,
        type: `Lock Budget Escrow (${amt} MON)`,
        destination,
        amount: `${amt} MON`,
        timestamp: new Date().toLocaleTimeString(),
        status: 'pending' as const
      };
      setMonadTransactions(prev => [newTx, ...prev]);

      setTimeout(() => {
        setMonadTransactions(prev => 
          prev.map(t => t.txHash === txHash ? { ...t, status: 'success' } : t)
        );
        updateBalance(walletAddress);
        setIsLocking(false);
      }, 5000);

    } catch (err: any) {
      console.error("Escrow lock failed", err);
      setWeb3Error(err.message || "Transaction cancelled or failed.");
      setIsLocking(false);
    }
  };


  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("travel-scout-theme");
      return saved === "dark";
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem("travel-scout-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // Loading messages rotation
  useEffect(() => {
    if (!isScouting) return;
    const messages = [
      "Gathering exquisite local homestays in our database...",
      "Sifting through top guest-rated sanctuaries within budget...",
      "Analyzing historic routes, sacred corridors & ancient temple walks...",
      "Mapping clean daily itineraries with custom local recommendations...",
      "Polishing tour routes, ghat timings, and scenic mountain pathways...",
      "Finalizing pricing indices, secure coordinates & guest details..."
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % messages.length;
      setLoadingMessage(messages[i]);
    }, 2200);

    return () => clearInterval(interval);
  }, [isScouting]);

  // Performs dynamic API query with reliable resilient fallback integration
  const triggerScoutForDynamic = async (destName: string, minB: number, maxB: number) => {
    setIsScouting(true);
    setLoadingMessage("Connecting to Gemini Travel Scout Engine...");
    setApiError(null);
    setAiPlan(null);
    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destName,
          budgetMin: minB,
          budgetMax: maxB
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Internal Server Error compiling coordinates.");
      }

      const planData: TravelProfile = await response.json();
      setAiPlan(planData);

      // Auto-save any searched place and its generated stays into our editable database!
      setEditableDb(prev => {
        const destKey = planData.destination_name || destName;
        if (prev[destKey]) return prev;
        return {
          ...prev,
          [destKey]: {
            images: [
              getDestinationHeaderImage(destKey)
            ],
            stays: planData.stays.map((s, idx) => ({
              ...s,
              image: s.image || getFallbackStayImage(idx, destKey),
              platform: s.name.toLowerCase().includes("vrbo") ? "Vrbo" : "Airbnb",
              hostType: s.name.toLowerCase().includes("superhost") ? "Superhost" : "Guest Favorite",
              rating: 4.8 + (idx % 10) / 100
            }))
          }
        };
      });
    } catch (err: any) {
      console.log("Failed call, fallback compilation active:", err);
      // Generate highly high-fidelity custom plan for the typed location on-the-fly!
      const fallbackPlan = generateDynamicFallback(destName, minB, maxB);
      setAiPlan(fallbackPlan);

      // Auto-save fallback generated place and its stays into our editable database!
      setEditableDb(prev => {
        const destKey = fallbackPlan.destination_name || destName;
        if (prev[destKey]) return prev;
        return {
          ...prev,
          [destKey]: {
            images: [
              getDestinationHeaderImage(destKey)
            ],
            stays: fallbackPlan.stays.map((s, idx) => ({
              ...s,
              image: s.image || getFallbackStayImage(idx, destKey),
              platform: s.name.toLowerCase().includes("vrbo") ? "Vrbo" : "Airbnb",
              hostType: s.name.toLowerCase().includes("superhost") ? "Superhost" : "Guest Favorite",
              rating: 4.8 + (idx % 10) / 100
            }))
          }
        };
      });
    } finally {
      setIsScouting(false);
    }
  };

  // Handle preset clicks in sidebar
  const handlePresetSelect = (destName: string) => {
    setUserDestination(destName);
    setApiError(null);
    setExpandedStay(null);
    setAiPlan(null);
    setSelectedDayIndex(0);
    setReviewComment("");
    setReviewSuccessMessage(null);
    
    const matchedStatic = findStaticMatch(destName, editableDb);
    if (matchedStatic) {
      setActiveDestination(matchedStatic);
      const data = editableDb[matchedStatic];
      const prices = data.stays.map(s => s.price);
      const minVal = Math.min(...prices);
      const maxVal = Math.max(...prices);
      setMinBudget(Math.max(500, minVal - 500));
      setMaxBudget(Math.min(30000, maxVal + 2000));
    } else {
      setActiveDestination(destName);
      setMinBudget(2000);
      setMaxBudget(16000);
      // Trigger search for the dynamic destination!
      setTimeout(() => {
        triggerScoutForDynamic(destName, 2000, 16000);
      }, 50);
    }
  };

  // Run the travel scout queries (either loaded statically or generated via server-side Gemini)
  const handleScout = async (e: FormEvent) => {
    e.preventDefault();
    const destTrim = userDestination.trim();
    if (!destTrim) return;

    setExpandedStay(null);
    setApiError(null);
    setAiPlan(null);
    setSelectedDayIndex(0);
    setReviewComment("");
    setReviewSuccessMessage(null);

    const matchedStatic = findStaticMatch(destTrim, editableDb);

    if (matchedStatic) {
      setActiveDestination(matchedStatic);
      const d = editableDb[matchedStatic];
      const prices = d.stays.map(s => s.price);
      setMinBudget(Math.max(500, Math.min(...prices) - 500));
      setMaxBudget(Math.min(30000, Math.max(...prices) + 1500));
      return;
    }

    setActiveDestination(destTrim);
    await triggerScoutForDynamic(destTrim, minBudget, maxBudget);
  };

  // Fast search when cards are clicked
  const handleQuickCardClick = (destName: string, staysList: Stay[]) => {
    const prices = staysList.map(s => s.price);
    const minVal = Math.min(...prices);
    const maxVal = Math.max(...prices);
    
    const matchedStatic = findStaticMatch(destName, editableDb) || destName;
    setUserDestination(matchedStatic);
    setActiveDestination(matchedStatic);
    setMinBudget(Math.max(500, minVal - 500));
    setMaxBudget(Math.min(30000, maxVal + 1500));
    setApiError(null);
    setExpandedStay(null);
    setAiPlan(null);
    setSelectedDayIndex(0);
    setReviewComment("");
    setReviewSuccessMessage(null);
  };

  // Determine if active route is a hardcoded destination
  const matchedStaticKey = findStaticMatch(activeDestination, editableDb);

  const activeStaticData = matchedStaticKey ? editableDb[matchedStaticKey] : null;

  // Filter static stays if matched
  const filteredStays = activeStaticData
    ? activeStaticData.stays.filter(
        (stay) => stay.price >= minBudget && stay.price <= maxBudget
      )
    : [];

  const defaultSuggestedItinerary = [
    { day: "Day 1", icon: "🌸", activity: "Arrival & traditional welcome. Check in to your Airbnb-style sanctuary, view gorgeous sunset ghats or peaks, and enjoy dynamic local hospitality." },
    { day: "Day 2", icon: "🕉️", activity: "Temple walking tour & morning meditation rituals. Discover ancient sandstone corridors, temple archways, and spiritual heritage sites." },
    { day: "Day 3", icon: "🛶", activity: "Unforgettable river cruise or scenic mountain valley trek. Witness sacred evening rituals and sample authentic local street delicacies." },
    { day: "Day 4", icon: "🛍️", activity: "Explore vibrant handloom bazaars and craft stores. Collect direct sovereign souvenirs followed by final departure arrangements." }
  ];

  const currentItinerary = getItineraryForDestination(
    activeDestination,
    matchedStaticKey ? defaultSuggestedItinerary : (aiPlan?.itinerary || [])
  ).slice(0, 4);

  const getReviewsForDay = (destinationName: string, dayIndex: number): DayReview[] => {
    const dNorm = destinationName.toLowerCase().trim();
    
    let matchedKey = "";
    if (dNorm.includes("varanasi") || dNorm.includes("kashi")) matchedKey = "Varanasi";
    else if (dNorm.includes("jaipur") || dNorm.includes("pink")) matchedKey = "Jaipur";
    else if (dNorm.includes("kedar")) matchedKey = "Kedarnath";
    else if (dNorm.includes("amritsar")) matchedKey = "Amritsar";
    else if (dNorm.includes("rishikesh")) matchedKey = "Rishikesh";
    else if (dNorm.includes("madurai")) matchedKey = "Madurai";
    else if (dNorm.includes("hampi")) matchedKey = "Hampi";
    else if (dNorm.includes("agra")) matchedKey = "Agra";

    const key = `${destinationName}_${dayIndex}`;
    const userPosteds = customReviews[key] || [];

    let preloaded: DayReview[] = [];
    if (matchedKey && DEFAULT_COMMUNITY_REVIEWS[matchedKey] && DEFAULT_COMMUNITY_REVIEWS[matchedKey][dayIndex]) {
      preloaded = DEFAULT_COMMUNITY_REVIEWS[matchedKey][dayIndex];
    } else {
      const genericReviews: Record<number, DayReview[]> = {
        0: [
          { author: "Amit Patel", rating: 5, comment: `Arrived here in beautiful ${destinationName}! Checked into a wonderful local heritage homestay. The hospitality is outstanding.`, date: "2 days ago", avatarColor: "bg-sky-500", likes: 14 },
          { author: "Sarah Connor", rating: 4, comment: "Wonderful sunset overview. The surrounding ambience matches the catalog beautifully.", date: "5 days ago", avatarColor: "bg-purple-500", likes: 8 }
        ],
        1: [
          { author: "Gaurav Roy", rating: 5, comment: `Outstanding morning walking tour! Caught the local cultural vibes. Highly recommended for first-timers in ${destinationName}.`, date: "Yesterday", avatarColor: "bg-emerald-500", likes: 23 },
          { author: "Esha Bose", rating: 5, comment: "The historical architecture tour was worth waking up early. The local guides are extremely helpful.", date: "3 days ago", avatarColor: "bg-orange-500", likes: 11 }
        ],
        2: [
          { author: "Carlos M.", rating: 5, comment: "Loved the evening traditional program! The local cuisine served at the rooftop cafe was super delicious.", date: "1 week ago", avatarColor: "bg-pink-500", likes: 6 }
        ],
        3: [
          { author: "Neha Kapoor", rating: 4, comment: "Picked up gorgeous traditional handwoven souvenirs and local spices. Excellent value!", date: "4 days ago", avatarColor: "bg-amber-500", likes: 9 }
        ]
      };
      preloaded = genericReviews[dayIndex] || [];
    }

    return [...userPosteds, ...preloaded];
  };

  const handleAddReview = (e: FormEvent) => {
    e.preventDefault();
    const commentTrim = reviewComment.trim();
    if (!commentTrim) return;

    const nameToUse = reviewAuthor.trim() || "Anonymous Explorer";
    const newObj: DayReview = {
      author: nameToUse,
      rating: reviewRating,
      comment: commentTrim,
      date: "Just now",
      avatarColor: "bg-orange-600",
      likes: 0
    };

    const key = `${activeDestination}_${selectedDayIndex}`;
    const currentPosteds = customReviews[key] || [];
    
    setCustomReviews({
      ...customReviews,
      [key]: [newObj, ...currentPosteds]
    });

    setReviewComment("");
    setReviewSuccessMessage("Review posted successfully! Thank you for sharing your experience.");
    
    setTimeout(() => {
      setReviewSuccessMessage(null);
    }, 4000);
  };

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-gradient-to-tr from-[#FAFBFD] via-[#FFFFFF] to-[#FFF8FB] text-slate-800"}`} id="travel-app-root">
      
      {/* ── SIDEBAR (Desktop) ── */}
      <aside className={`hidden md:flex flex-col w-80 border-r shrink-0 transition-all duration-300 ${isDarkMode ? "bg-slate-900/95 border-slate-800 text-slate-100" : "bg-white/70 border-[#F0EAEA]/60 text-slate-800"}`} id="sidebar-panel">
        <div className={`p-6 border-b flex items-center gap-3 transition-colors duration-300 ${isDarkMode ? "border-slate-800 bg-slate-950/30" : "border-slate-100 bg-gradient-to-r from-orange-500/5 via-sky-500/5 to-pink-500/5"}`}>
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-600 shadow-md shadow-orange-500/5">
            <CompassIcon className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="font-extrabold text-base lg:text-lg tracking-tight bg-gradient-to-r from-orange-400 via-sky-400 to-pink-400 bg-clip-text text-transparent">
              Travel AI Scout
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Premium Indian Retreats</p>
          </div>
        </div>

        {/* Sidebar scroll content */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          <div className="space-y-6">
            {CATEGORIZED_DESTINATIONS.map((catGroup, idx) => (
              <div key={idx} className="space-y-2">
                <h3 className={`text-[11px] font-extrabold uppercase tracking-widest px-2.5 ${isDarkMode ? "text-slate-550" : "text-slate-400"}`}>
                  {catGroup.category}
                </h3>
                <div className="space-y-0.5">
                  {catGroup.items.map((dest) => {
                    const isActive = activeDestination.toLowerCase() === dest.toLowerCase();
                    return (
                      <button
                        key={dest}
                        id={`btn-preset-${dest.toLowerCase().replace(/\s+/g, '-')}`}
                        onClick={() => handlePresetSelect(dest)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs transition-all duration-300 flex items-center justify-between group font-medium ${
                          isActive 
                            ? (isDarkMode ? "bg-orange-600 text-white font-semibold shadow-md shadow-orange-950/40 scale-[1.02]" : "bg-slate-900 text-white font-semibold shadow-md shadow-slate-950/20 scale-[1.02]") 
                            : (isDarkMode ? "text-slate-300 hover:bg-slate-800/60 hover:text-white" : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-950")
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <MapPin className={`w-3.5 h-3.5 ${
                            isActive ? 'text-orange-450' : 'text-slate-400 group-hover:text-slate-600'
                          }`} />
                          {dest}
                        </span>
                        <ArrowRight className={`w-3.5 h-3.5 stroke-[2.5px] opacity-0 group-hover:opacity-100 transition-all ${
                          isActive ? 'opacity-100 text-orange-450' : 'text-slate-400 group-hover:translate-x-0.5'
                        }`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Sparkle info banner */}
          <div className={`rounded-2xl p-4.5 border shadow-sm relative overflow-hidden transition-colors ${isDarkMode ? "bg-gradient-to-br from-pink-950/20 to-sky-950/20 border-pink-900/40" : "bg-gradient-to-br from-pink-50/70 to-sky-50/70 border-[#F4E6EB]/50"}`}>
            <div className={`absolute right-0 bottom-0 translate-y-3 translate-x-3 ${isDarkMode ? "text-pink-900/10" : "text-pink-200/20"}`}>
              <Sparkles className="w-24 h-24 stroke-[1px]" />
            </div>
            <div className={`flex items-center gap-2 mb-2 text-xs font-bold ${isDarkMode ? "text-sky-300" : "text-sky-700"}`}>
              <Sparkles className="w-4 h-4 text-orange-400 animate-spin" />
              <span>Cosy Custom Search</span>
            </div>
            <p className={`text-[11px] leading-relaxed relative z-10 font-normal ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
              Type any address or city globally (e.g. <strong>Srinagar</strong>, <strong>Hampi</strong>). Gemini custom-plans live Airbnb homestays with direct, localized tour tips!
            </p>
          </div>

          {/* Partners Database Manager & Bookings Tracker */}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={() => setIsDbManagerOpen(true)}
              className={`w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-sm hover:shadow-md transition-all border cursor-pointer ${
                isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-750"
                  : "bg-orange-50/75 border-orange-150 text-orange-700 hover:bg-orange-50"
              }`}
            >
              <Database className="w-4 h-4 text-orange-500" />
              <span>Partners DB Manager</span>
            </button>

            {/* Live Bookings Feed */}
            <div className={`p-4.5 rounded-2xl border transition-colors ${
              isDarkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-white border-slate-150 shadow-sm"
            }`}>
              <div className="flex items-center justify-between pb-2 border-b border-dashed border-slate-200/50 dark:border-slate-800/50 mb-2.5">
                <span className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                  💼 My Bookings ({bookingsHistory.length})
                </span>
                {bookingsHistory.length > 0 && (
                  <button 
                    type="button"
                    onClick={() => setBookingsHistory([])}
                    className="text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>
              
              {bookingsHistory.length === 0 ? (
                <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                  No active reservations yet. Expand a partner homestay above and click <strong className="text-orange-500">⚡ Book Stay</strong> to initiate the interactive checkout portal!
                </p>
              ) : (
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {bookingsHistory.map((bk, bidx) => (
                    <div 
                      key={bk.id || bidx} 
                      className={`p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer hover:border-orange-300 transition-all ${
                        isDarkMode ? "bg-slate-950/60 border-slate-850" : "bg-slate-50/80 border-slate-100"
                      }`}
                      onClick={() => {
                        setBookingModalStay(bk.stay);
                        setBookingConfirmed(true);
                        setActiveBookingReceipt(bk);
                      }}
                      title="Click to view full reservation receipt"
                    >
                      <div className="w-10 h-8 rounded-lg overflow-hidden shrink-0 border border-slate-200/50 bg-slate-100 relative">
                        <img 
                          src={bk.stay.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=150&q=80"} 
                          alt={bk.stay.name}
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <span className={`font-extrabold text-[11px] leading-tight block truncate ${isDarkMode ? "text-white" : "text-slate-800"}`}>{bk.stay.name}</span>
                        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 font-bold">
                          <span>{bk.checkIn.slice(5)} to {bk.checkOut.slice(5)}</span>
                          <span className="font-extrabold text-orange-600">₹{bk.totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Brand footer credit */}
        <div className={`p-4 border-t flex flex-col gap-1 text-center justify-center transition-colors ${isDarkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-100 bg-[#FCFBFB]/80"}`}>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">Premium Webspace Suite</span>
          <span className="text-[9px] text-slate-400/80">Inspired by Sleek Apple & Airbnb Layouts © 2026</span>
        </div>
      </aside>
 
      {/* ── MAIN WORKSPACE ── */}
      <main className="flex-1 flex flex-col min-w-0" id="main-panel">
        
        {/* ── NAVIGATION / MOBILE HEADER ── */}
        <header className={`sticky top-0 z-10 backdrop-blur-xl border-b px-6 py-4.5 flex items-center justify-between transition-colors duration-305 ${isDarkMode ? "bg-slate-950/85 border-slate-800/80" : "bg-white/80 border-[#F0EAEA]/60"}`}>
          <div className="flex items-center gap-3">
            {/* Mobile Icon */}
            <div className="md:hidden w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-600 shadow-sm">
              <CompassIcon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`font-black text-xl tracking-tight flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  <span className="text-orange-500">🌅</span> Travel AI Scout
                </h1>
                <span className="hidden sm:inline-block py-0.5 px-2 bg-gradient-to-r from-orange-500/10 via-sky-500/10 to-pink-500/10 border border-orange-200/40 text-[9px] font-bold text-orange-700 rounded-full uppercase tracking-wider">
                  India Editions
                </span>
              </div>
              <p className={`text-[10px] hidden sm:block tracking-widest uppercase font-mono mt-0.5 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>Minimalist Travel Designer & Homestay Scout</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Real theme toggle switch (like a light switch slider) */}
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              id="theme-light-switch"
              className={`relative flex items-center h-8 w-16 rounded-full p-1 cursor-pointer transition-colors duration-300 outline-none border ${
                isDarkMode ? "bg-slate-800 border-slate-705" : "bg-orange-100 border-orange-200"
              }`}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {/* Sliding knob */}
              <div
                className={`absolute w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all duration-305 transform ${
                  isDarkMode ? "translate-x-7 bg-slate-950 text-indigo-300" : "translate-x-0 bg-white text-orange-500"
                }`}
              >
                {isDarkMode ? <Moon className="w-3.5 h-3.5 fill-indigo-400/40 text-indigo-300" /> : <Sun className="w-3.5 h-3.5 fill-orange-200 text-orange-500" />}
              </div>
              {/* Background Indicators (Mini Icons) */}
              <div className="w-full flex justify-between px-1.5 select-none opacity-45">
                <Sun className="w-3.5 h-3.5 text-orange-600" />
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
              </div>
            </button>

            {/* MetaMask / Monad Web3 Wallet Connection Badge */}
            {walletAddress ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={chainId !== "0x279f" ? switchToMonadTestnet : undefined}
                  className={`flex items-center gap-1.5 text-[10px] font-bold font-mono px-3 py-1.5 rounded-full border shadow-sm transition-all ${
                    chainId === "0x279f"
                      ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                      : "bg-amber-500/10 border-amber-500/20 text-amber-500 hover:bg-amber-500/20 animate-pulse cursor-pointer"
                  }`}
                  title={chainId === "0x279f" ? "Connected to Monad Testnet" : "Wrong Network! Click to Switch to Monad Testnet"}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${chainId === "0x279f" ? "bg-purple-500" : "bg-amber-500"}`}></span>
                  <span>{chainId === "0x279f" ? "MONAD TESTNET" : "SWITCH TO MONAD"}</span>
                </button>

                <div className={`flex items-center gap-2 text-[11px] font-mono rounded-full py-1.5 px-4 border shadow-sm transition-colors ${
                  isDarkMode ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-purple-50/40 border-purple-100 text-slate-700"
                }`}>
                  <span className="font-extrabold text-purple-500">{walletBalance} MON</span>
                  <span className="text-slate-400">|</span>
                  <span className="font-bold tracking-tight">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={connectWallet}
                disabled={isConnecting}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 text-white font-black text-xs rounded-full uppercase tracking-wider shadow-sm hover:shadow-md transition-all scale-100 hover:scale-[1.02] cursor-pointer"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm">🦊</span>
                    <span>Connect Wallet</span>
                  </>
                )}
              </button>
            )}

            <div className={`hidden md:flex items-center gap-3 text-[11px] font-mono rounded-full py-1.5 px-4 border shadow-sm transition-colors ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-indigo-50/20 border-indigo-100/40 text-slate-600"
            }`}>
              <span className="inline-block w-2 bg-emerald-500 h-2 rounded-full animate-ping"></span>
              <span className="font-bold">Web3 Active</span>
            </div>
          </div>
        </header>

        {/* ── CENTRAL APP CONTROLS ── */}
        <section className={`border-b px-6 py-8 shadow-sm transition-colors duration-300 ${isDarkMode ? "bg-slate-900 border-slate-800/80" : "bg-white border-[#F0EAEA]/50"}`} id="app-search-section">
          <div className="max-w-4xl mx-auto space-y-6">
            
            <div className="text-center md:text-left space-y-1">
              <h2 className={`text-2xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>Where to next?</h2>
              <p className={`text-sm ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Discover handpicked temple runs, local vistas, and boutique heritage homestays.</p>
            </div>

            <form onSubmit={handleScout} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                
                {/* Text entry field */}
                <div className="md:col-span-5 flex flex-col gap-2">
                  <span className={`text-xs font-bold uppercase tracking-widest flex items-center gap-1 ${isDarkMode ? "text-slate-455 text-slate-400" : "text-slate-500"}`}>
                    <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    <span>Destination</span>
                  </span>
                  <div className="relative">
                    <input
                      id="destination-input"
                      type="text"
                      className={`w-full border outline-none rounded-xl py-3 pl-4 pr-10 text-sm font-semibold transition-all shadow-sm ${
                        isDarkMode 
                          ? "bg-slate-805 bg-slate-800 border-slate-700 text-white placeholder-slate-500 hover:border-slate-600 focus:bg-slate-850 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/10" 
                          : "bg-slate-50 hover:bg-slate-100/50 focus:bg-white border text-slate-900 border-slate-200/80 hover:border-slate-300 focus:border-slate-900 placeholder-slate-400"
                      }`}
                      placeholder="e.g. Kedarnath, Varanasi, Jaipur, Agra, Paris..."
                      value={userDestination}
                      onChange={(e) => setUserDestination(e.target.value)}
                    />
                    {userDestination && (
                      <button 
                        type="button" 
                        onClick={() => setUserDestination("")}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold transition-colors ${
                          isDarkMode ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Min budget slider */}
                <div className="md:col-span-3 flex flex-col gap-2">
                  <span className={`text-xs font-bold uppercase tracking-widest flex items-center justify-between ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    <span>Min Rate</span>
                    <span className={`font-mono font-bold px-2 py-0.5 rounded-md ${isDarkMode ? "text-orange-400 bg-orange-950/60" : "text-orange-600 bg-orange-50"}`}>₹{minBudget.toLocaleString('en-IN')}</span>
                  </span>
                  <div className="relative pt-2">
                    <input
                      id="min-budget-slider"
                      type="range"
                      min="500"
                      max="30000"
                      step="250"
                      aria-label="Minimum price per night matches from 500 rupees"
                      className="w-full accent-orange-500 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                      value={minBudget}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setMinBudget(val);
                        if (val > maxBudget) setMaxBudget(val);
                      }}
                    />
                  </div>
                </div>

                {/* Max budget slider */}
                <div className="md:col-span-3 flex flex-col gap-2">
                  <span className={`text-xs font-bold uppercase tracking-widest flex items-center justify-between ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    <span>Max Rate</span>
                    <span className={`font-mono font-bold px-2 py-0.5 rounded-md ${isDarkMode ? "text-sky-455 text-sky-450 text-sky-400 bg-sky-950/60" : "text-sky-600 bg-sky-50"}`}>₹{maxBudget.toLocaleString('en-IN')}</span>
                  </span>
                  <div className="relative pt-2">
                    <input
                      id="max-budget-slider"
                      type="range"
                      min="500"
                      max="30000"
                      step="250"
                      aria-label="Maximum price per night matches to 30000 rupees"
                      className="w-full accent-sky-500 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(Math.max(minBudget, parseInt(e.target.value, 10)))}
                    />
                  </div>
                </div>

                {/* Submit button */}
                <div className="md:col-span-1">
                  <button
                    id="btn-scout-submit"
                    type="submit"
                    disabled={isScouting || !userDestination.trim()}
                    className={`w-full text-white font-bold py-3 px-3.5 rounded-xl shadow-md flex items-center justify-center transition-all duration-200 disabled:opacity-45 disabled:cursor-not-allowed hover:cursor-pointer scale-100 hover:scale-[1.03] ${
                      isDarkMode ? "bg-orange-600 hover:bg-orange-500 active:bg-orange-700" : "bg-slate-900 hover:bg-slate-800 active:bg-slate-950"
                    }`}
                    title="Generate Travel Scouting Intelligence"
                  >
                    {isScouting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5 stroke-[2.5px]" />}
                  </button>
                </div>

              </div>

              {/* Budget Quick Presets */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Filter Index:</span>
                {BUDGET_PRESETS.map((p, idx) => {
                  const isSelected = minBudget === p.min && maxBudget === p.max;
                  let colorClass = isDarkMode 
                    ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750" 
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50";
                  
                  if (isSelected) {
                    if (p.theme === "orange") colorClass = isDarkMode ? "bg-orange-950/60 border-orange-700 text-orange-300 font-bold" : "bg-orange-50 border-orange-300 text-orange-700 font-bold";
                    if (p.theme === "sky") colorClass = isDarkMode ? "bg-sky-950/60 border-sky-700 text-sky-300 font-bold" : "bg-sky-50 border-sky-300 text-sky-700 font-bold";
                    if (p.theme === "pink") colorClass = isDarkMode ? "bg-pink-950/60 border-pink-700 text-pink-300 font-bold" : "bg-pink-50 border-pink-300 text-pink-700 font-bold";
                  }
                  return (
                    <button
                      type="button"
                      key={idx}
                      id={`btn-budget-preset-${idx}`}
                      onClick={() => {
                        setMinBudget(p.min);
                        setMaxBudget(p.max);
                      }}
                      className={`px-3 py-1 rounded-full border text-xs font-semibold tracking-tight transition-all hover:cursor-pointer ${colorClass}`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </form>
          </div>
        </section>
 
        {/* ── MAIN CONTENT OUTLET ── */}
        <section className="flex-1 p-6 md:p-10 overflow-y-auto max-w-5xl mx-auto w-full space-y-8 animate-fade-in" id="travel-content-outlet">

          {/* 1. Loading screen spinner */}
          {isScouting && (
            <div className="flex flex-col items-center justify-center py-20 px-4 space-y-5" id="scout-loading-indicator">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-orange-600 animate-spin flex items-center justify-center">
                  <Plane className="w-6 h-6 text-orange-500 animate-bounce" />
                </div>
                <div className="absolute -top-1 -right-1 bg-pink-100 text-pink-600 p-1 rounded-full border border-pink-200">
                  <Sparkle className="w-3.5 h-3.5 animate-pulse" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className={`font-black text-lg ${isDarkMode ? "text-white" : "text-slate-900"}`}>Curating Bespoke Airbnb Stays & Temples</h3>
                <p className="text-xs text-slate-500 max-w-md italic font-medium px-4">
                  "{loadingMessage}"
                </p>
              </div>
            </div>
          )}

          {/* 2. Error message */}
          {apiError && !isScouting && (
            <div className={`border rounded-2xl p-6 flex items-start gap-4 max-w-2xl mx-auto shadow-sm ${isDarkMode ? "bg-red-950/20 border-red-900/40 text-red-100" : "bg-red-50/70 border border-red-100 text-red-900"}`} id="scout-error-panel">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div className="space-y-2 text-sm">
                <h4 className={`font-extrabold ${isDarkMode ? "text-red-200" : "text-slate-900"}`}>Custom routing incomplete</h4>
                <p className={`${isDarkMode ? "text-red-300" : "text-slate-600"} font-medium`}>{apiError}</p>
                <div className={`text-xs p-2.5 rounded-lg border ${isDarkMode ? "bg-slate-900/60 border-slate-800 text-slate-400" : "bg-white/60 border-red-100/50 text-slate-400"}`}>
                  Note: Custom destinations require an active GEMINI_API_KEY. For direct exploration, you can instantly select a verified Indian preset from our sidebar (e.g. <strong>Varanasi</strong>, <strong>Jaipur</strong>, <strong>Kedarnath</strong>).
                </div>
              </div>
            </div>
          )}

          {/* 3. Welcome screen default/empty state */}
          {!isScouting && !activeDestination && (
            <div className="space-y-8" id="welcome-state-layout">
              
              <div className="text-center space-y-3 max-w-xl mx-auto py-6">
                <div className="inline-flex py-1 px-3 bg-orange-50 border border-orange-100 text-orange-700 text-xs rounded-full font-bold uppercase tracking-wider mb-2">
                  ✨ Featured Itineraries
                </div>
                <h2 className={`text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>Find your spiritual space</h2>
                <p className={`text-sm leading-relaxed font-medium ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Select an authenticated preset from our sacred pilgrimage circuits, ancient heritages, or tap to explore details formatted in Indian Rupees (INR) with beautiful Airbnb aesthetics.
                </p>
              </div>

              {/* Categorized grids for beautiful welcome UI */}
              <div className="space-y-8">
                {CATEGORIZED_DESTINATIONS.map((catGroup, cIdx) => (
                  <div key={cIdx} className="space-y-4">
                    <div className="flex items-center gap-3.5 pb-2">
                      <h3 className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>{catGroup.category}</h3>
                      <div className={`h-[1px] flex-1 ${isDarkMode ? "bg-slate-800" : "bg-slate-100"}`}></div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {catGroup.items.map((dest) => {
                        const data = editableDb[dest];
                        if (!data) return null;
                        const minPrice = Math.min(...data.stays.map(s => s.price));
                        const offersTemples = catGroup.category.includes("Sacred") || dest.includes("Temple") || dest.includes("Kashi") || dest.includes("Hampi");
                        
                        return (
                          <div
                            key={dest}
                            id={`card-popular-${dest.toLowerCase().replace(/\s+/g, '-')}`}
                            onClick={() => handleQuickCardClick(dest, data.stays)}
                            className={`rounded-2xl overflow-hidden border transition-all duration-300 group hover:cursor-pointer flex flex-col justify-between ${
                              isDarkMode 
                                ? "bg-slate-900 border-slate-800 hover:border-orange-505 hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-950/20" 
                                : "bg-white border-[#F0EAEA]/60 hover:border-orange-200 hover:shadow-lg hover:-translate-y-0.5"
                            }`}
                          >
                            {/* Image banner */}
                            <div className="h-44 overflow-hidden relative bg-slate-150">
                              <img
                                src={data.images[0]}
                                alt={dest}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=80"; }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"></div>
                              
                              {/* Glowing category badges */}
                              {offersTemples ? (
                                <span className="absolute top-3 left-3 bg-orange-600 text-white font-bold py-1 px-2.5 rounded-full text-[9px] tracking-wide shadow-sm uppercase">
                                  🛕 Holy Shrine
                                </span>
                              ) : (
                                <span className="absolute top-3 left-3 bg-sky-600 text-white font-bold py-1 px-2.5 rounded-full text-[9px] tracking-wide shadow-sm uppercase">
                                  🏰 Iconic Sight
                                </span>
                              )}
                              
                              <span className="absolute top-3 right-3 bg-white/95 backdrop-blur-md py-1 px-2 rounded-full text-[9px] font-extrabold text-slate-800 tracking-wide shadow-sm">
                                ⭐ 4.9+ favorited
                              </span>
                            </div>

                            {/* Text section */}
                            <div className={`p-4.5 flex-1 flex flex-col justify-between transition-colors ${isDarkMode ? "bg-slate-900" : "bg-white"}`}>
                              <div className="space-y-1">
                                <h4 className={`font-extrabold text-[14px] transition-colors ${isDarkMode ? "text-slate-100 group-hover:text-orange-400" : "text-slate-900 group-hover:text-orange-600"}`}>
                                  {dest}
                                </h4>
                                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                                  Verified Airbnb Partner
                                </p>
                              </div>
                              
                              <div className={`flex items-center justify-between pt-4 mt-2 border-t ${isDarkMode ? "border-slate-800" : "border-slate-50"}`}>
                                <span className={`text-xs font-medium ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                                  From <span className={isDarkMode ? "text-white font-bold" : "text-slate-900 font-bold"}>₹{minPrice.toLocaleString('en-IN')}</span> / night
                                </span>
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                                  isDarkMode 
                                    ? "bg-slate-800 border border-slate-705 text-slate-400 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500" 
                                    : "bg-slate-50 border border-slate-100 text-slate-400 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500"
                                }`}>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* 4. Display of Curated Plan (Static Preset or Gemini AI compiled) */}
          {!isScouting && activeDestination && !apiError && (
            <div className="space-y-8 animate-fade-in" id="curated-results-panel">
              
              {/* ── CARD HEADER OR STATIC IMAGE BACKDROP ── */}
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-orange-705 bg-orange-50 border border-orange-100 py-1 px-2.5 rounded-xl uppercase tracking-wider font-mono">
                    {matchedStaticKey ? "🇮🇳 Verified Heritage Catalog" : "✨ Real-Time Gemini AI Itinerary"}
                  </span>
                  
                  {userDestination.toLowerCase().includes("temple") || userDestination.toLowerCase().includes("kashi") || userDestination.toLowerCase().includes("shrine") || userDestination.toLowerCase().includes("kedar") || userDestination.toLowerCase().includes("madurai") ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-pink-700 bg-pink-100/50 border border-pink-100 py-1 px-2.5 rounded-xl uppercase tracking-wider font-mono">
                      🛕 Temple Corridor Walk
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mt-1">
                  <div className="space-y-1">
                    <h2 className={`text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      {matchedStaticKey ? matchedStaticKey : (aiPlan ? aiPlan.destination_name : activeDestination)}
                    </h2>
                    <p className="text-xs text-slate-400 font-bold tracking-widest uppercase font-mono">Recommended Spot · Verified Local Experience</p>
                  </div>
                  <div className={`text-xs font-semibold rounded-full py-1.5 px-3 whitespace-nowrap border ${isDarkMode ? "text-slate-300 bg-slate-900 border-slate-800" : "text-slate-505 text-slate-500 bg-slate-100 border-slate-200"}`}>
                    Nightly Budget Limits: <strong className={isDarkMode ? "text-orange-400 font-mono" : "text-slate-900 font-mono"}>₹{minBudget.toLocaleString('en-IN')} - ₹{maxBudget.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                {/* Cover representation */}
                {matchedStaticKey && activeStaticData ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                    {activeStaticData.images.slice(0, 2).map((imgUrl, i) => (
                      <div key={i} className="h-64 md:h-72 rounded-3xl overflow-hidden shadow-sm border border-slate-200/55 bg-slate-100 relative group">
                        <img
                          src={imgUrl}
                          alt={`${matchedStaticKey} vista ${i}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Dynamic Destination Image Header representation with a high-fidelity scenic background image
                  <div className="mt-5 h-64 md:h-72 rounded-3xl border border-slate-200/40 shadow-md relative overflow-hidden bg-slate-900">
                    <img 
                      src={getDestinationHeaderImage(activeDestination)} 
                      alt={activeDestination} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-8 space-y-1.5 text-white z-10">
                      <h3 className="font-black text-2xl sm:text-3xl tracking-tight text-white drop-shadow-md">
                        Scenic Journey to {aiPlan?.destination_name || activeDestination}
                      </h3>
                      <p className="text-[12px] sm:text-xs text-white/95 leading-relaxed max-w-xl font-medium drop-shadow-sm">
                        Welcome to {aiPlan?.destination_name || activeDestination}. Custom stays and daily sights are generated below via Gemini, perfectly matched to your filtered Indian Rupee preferences.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* ── PLACES TO STAY (Airbnb Style Layout) ── */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Building className="w-5 h-5 text-orange-500" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Featured stays in {matchedStaticKey ? matchedStaticKey : (aiPlan?.destination_name || activeDestination)}
                  </h3>
                </div>

                {matchedStaticKey ? (
                  filteredStays.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5">
                      {filteredStays.map((stay, idx) => {
                        const isExpanded = expandedStay === idx;
                        const isSuperhost = stay.name.includes("Superhost");
                        const isGuestFavorite = stay.name.includes("Guest Favorite");
                        
                        return (
                          <div
                            key={idx}
                            id={`stay-card-static-${idx}`}
                            className={`border transition-all duration-300 rounded-3xl overflow-hidden shadow-sm ${
                              isDarkMode 
                                ? "bg-slate-900 border-slate-800 hover:border-orange-500/40" 
                                : "bg-white border-[#F0EAEA]/60 hover:border-orange-200 hover:shadow-md"
                            }`}
                          >
                            <div
                              onClick={() => setExpandedStay(isExpanded ? null : idx)}
                              className={`p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer transition-colors ${isDarkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50/40"}`}
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-12 rounded-xl overflow-hidden border border-slate-200/50 shrink-0 shadow-inner bg-slate-100">
                                  <img 
                                    src={stay.image || getFallbackStayImage(idx, activeDestination)} 
                                    alt={stay.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover" 
                                    onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"; }}
                                  />
                                </div>
                                <div className="space-y-0.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className={`font-extrabold text-sm sm:text-base leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>{stay.name}</h4>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-slate-400 font-bold font-mono">
                                    {isSuperhost && <span className="text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">★ SUPERHOST</span>}
                                    {isGuestFavorite && <span className="text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded">♥ GUEST FAVORITE</span>}
                                    {!isSuperhost && !isGuestFavorite && <span className="text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded">AUTHENTIC HOMESTAY</span>}
                                    <span>· Verified Partner</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between sm:justify-end gap-5">
                                <div className="text-left sm:text-right">
                                  <span className="text-xs text-slate-400 block font-bold font-mono">Nightly rate</span>
                                  <span className={`font-black font-mono text-[16px] ${isDarkMode ? "text-orange-400" : "text-orange-600"}`}>₹{stay.price.toLocaleString('en-IN')}</span>
                                </div>
                                <div className={`text-slate-400 p-1.5 rounded-full border transition-all ${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border border-slate-100 group-hover:bg-slate-100"}`}>
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </div>
                              </div>
                            </div>

                            {/* Collapsible Details */}
                            {isExpanded && stay.image && (
                              <div className={`border-t p-6 grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in ${
                                isDarkMode ? "border-slate-800 bg-gradient-to-b from-slate-900/60 to-slate-950" : "border-slate-100 bg-gradient-to-b from-slate-50/30 to-white"
                              }`}>
                                <div className="md:col-span-5 h-48 rounded-2xl overflow-hidden border border-slate-200/70 relative bg-slate-100 shrink-0">
                                  <img
                                    src={stay.image}
                                    alt={stay.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"; }}
                                  />
                                </div>
                                <div className="md:col-span-7 flex flex-col justify-between py-1.5 space-y-4">
                                  <div className="space-y-2.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-100 py-1 px-2.5 rounded-full uppercase tracking-wider font-mono">
                                        🏡 Traditional Airbnb Heritage
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-100 py-1 px-2.5 rounded-full uppercase tracking-wider font-sans">
                                        ⭐ 4.96 Rating
                                      </span>
                                    </div>
                                    <p className={`text-xs sm:text-sm leading-relaxed font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                                      {stay.description}
                                    </p>
                                  </div>
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100/70 dark:border-slate-800/60 w-full">
                                    <div className={`flex items-center gap-2 text-xs font-bold py-1.5 px-3 rounded-full border ${
                                      isDarkMode ? "text-emerald-400 bg-emerald-950/20 border-emerald-900/30" : "text-emerald-700 bg-emerald-50/50 border border-emerald-100/50"
                                    }`}>
                                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                      <span className="leading-tight text-left">Stay falls within your ₹{minBudget.toLocaleString('en-IN')} - ₹{maxBudget.toLocaleString('en-IN')} budget parameters.</span>
                                    </div>
                                    
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setBookingModalStay(stay);
                                        setBookingConfirmed(false);
                                        setActiveBookingReceipt(null);
                                      }}
                                      className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-500 hover:to-pink-500 text-white text-xs font-black uppercase tracking-widest px-5 py-3 rounded-2xl shadow-sm hover:shadow-md cursor-pointer transition-all duration-250 shrink-0 select-none"
                                    >
                                      <span>⚡ Book Stay</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className={`rounded-3xl p-8 text-center max-w-xl mx-auto space-y-2 border ${
                      isDarkMode ? "bg-slate-900/45 border-slate-800 text-slate-400" : "bg-[#FFFAF7]/60 border border-orange-100/60 text-slate-550 text-slate-500"
                    }`}>
                      <Sliders className="w-8 h-8 text-orange-400 mx-auto" />
                      <h4 className={`font-extrabold ${isDarkMode ? "text-white" : "text-slate-800"}`}>No matching prices found</h4>
                      <p className="text-xs leading-relaxed max-w-md mx-auto">
                        We have stays at {matchedStaticKey} from <strong className="text-orange-600">₹{Math.min(...activeStaticData.stays.map(s => s.price)).toLocaleString('en-IN')}</strong>. Move the budget sliders towards ₹30,000 to unlock these beautiful custom cabins instantly!
                      </p>
                    </div>
                  )
                ) : (
                  // Render AI Stay blocks
                  aiPlan && aiPlan.stays && aiPlan.stays.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5">
                      {aiPlan.stays.map((stay, idx) => {
                        const isExpanded = expandedStay === idx;
                        return (
                          <div
                            key={idx}
                            id={`stay-card-ai-${idx}`}
                            className={`border transition-all duration-300 rounded-3xl overflow-hidden shadow-sm ${
                              isDarkMode 
                                ? "bg-slate-900 border-slate-800 hover:border-pink-500/40 hover:shadow-md" 
                                : "bg-white border-[#F0EAEA]/60 hover:border-pink-200 hover:shadow-md"
                            }`}
                          >
                            <div
                              onClick={() => setExpandedStay(isExpanded ? null : idx)}
                              className={`p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer transition-colors ${
                                isDarkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50/40"
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-12 rounded-xl overflow-hidden border border-slate-200/50 shrink-0 shadow-inner bg-slate-100">
                                  <img 
                                    src={stay.image || getFallbackStayImage(idx, activeDestination)} 
                                    alt={stay.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover" 
                                    onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"; }}
                                  />
                                </div>
                                <div className="space-y-0.5">
                                  <h4 className={`font-extrabold text-sm sm:text-base leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>{stay.name}</h4>
                                  <div className="flex items-center gap-2 text-xs text-slate-400 font-bold font-mono">
                                    <span className="text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded">♥ GENERATIVE AI CHOICE COMPILING</span>
                                    <span>· 4.94 Estimator Rating</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between sm:justify-end gap-5">
                                <div className="text-left sm:text-right">
                                  <span className="text-xs text-slate-400 block font-bold font-mono">Estimated charge</span>
                                  <span className={`font-black font-mono text-[16px] ${isDarkMode ? "text-pink-400" : "text-pink-600"}`}>₹{stay.price.toLocaleString('en-IN')}</span>
                                </div>
                                <div className={`text-slate-400 p-1.5 rounded-full border transition-all ${
                                  isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border border-slate-100 hover:bg-slate-105 hover:bg-slate-100"
                                }`}>
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </div>
                              </div>
                            </div>

                            {/* Collapsible details for Dynamic AI Stays */}
                            {isExpanded && (
                              <div className={`border-t p-6 grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in ${
                                isDarkMode ? "border-slate-800 bg-gradient-to-b from-slate-900/60 to-slate-950" : "border-slate-100 bg-gradient-to-b from-pink-50/15 to-white"
                              }`}>
                                <div className="md:col-span-5 h-48 rounded-2xl overflow-hidden border border-slate-200/70 relative bg-slate-100 shrink-0">
                                  <img
                                    src={stay.image || getFallbackStayImage(idx, activeDestination)}
                                    alt={stay.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"; }}
                                  />
                                </div>
                                <div className="md:col-span-7 flex flex-col justify-between py-1.5 space-y-4">
                                  <div className="space-y-2.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-pink-700 bg-pink-50 border border-pink-100 py-1 px-2.5 rounded-full uppercase tracking-wider font-mono">
                                        🏠 Boutique Homestay Comforts
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-100 py-1 px-2.5 rounded-full uppercase tracking-wider font-sans">
                                        ⭐ 4.95 Rating
                                      </span>
                                    </div>
                                    <p className={`text-xs sm:text-sm leading-relaxed font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                                      {stay.description}
                                    </p>
                                  </div>
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100/70 dark:border-slate-800/60 w-full">
                                    <div className={`flex items-center gap-2 text-xs font-bold py-1.5 px-3 rounded-full border ${
                                      isDarkMode ? "text-pink-400 bg-pink-950/20 border-pink-900/30" : "text-pink-700 bg-pink-50 border border-pink-100/50"
                                    }`}>
                                      <Check className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                                      <span className="leading-tight text-left">Curated specifically matching your filtered budget limit of ₹{minBudget.toLocaleString('en-IN')} - ₹{maxBudget.toLocaleString('en-IN')} per night.</span>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setBookingModalStay(stay);
                                        setBookingConfirmed(false);
                                        setActiveBookingReceipt(null);
                                      }}
                                      className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-500 hover:to-pink-500 text-white text-xs font-black uppercase tracking-widest px-5 py-3 rounded-2xl shadow-sm hover:shadow-md cursor-pointer transition-all duration-250 shrink-0 select-none"
                                    >
                                      <span>⚡ Book Stay</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className={`border rounded-3xl p-6 text-center text-sm ${isDarkMode ? "bg-slate-900/60 border-slate-800 text-slate-400" : "bg-slate-100/80 border border-slate-200 text-slate-550 text-slate-500"}`}>
                      Press Search above to generate customized stay indices.
                    </div>
                  )
                )}
              </div>

              {/* ── SUGGESTED ITINERARY PLAN (Interactive Day-Wise Itinerary & Vlog Review Hub) ── */}
              <div className="space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-3">
                  <div className="flex items-center gap-3">
                    <Compass className="w-5 h-5 text-orange-500" />
                    <div>
                      <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                        Suggested Day-Wise Travel Itinerary
                      </h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Spotlight Walkthroughs, Mapped Vlogs & Personal Diary Journals</p>
                    </div>
                  </div>
                </div>

                {/* Day Selectors list tabs */}
                <div className="flex flex-wrap gap-2.5">
                  {currentItinerary.map((dayPlan, idx) => {
                    const isActive = selectedDayIndex === idx;
                    return (
                      <button
                        key={idx}
                        id={`day-selector-tab-${idx}`}
                        onClick={() => {
                          setSelectedDayIndex(idx);
                          setReviewSuccessMessage(null);
                        }}
                        className={`flex items-center gap-3 px-5 py-3 rounded-2xl border transition-all text-xs font-bold leading-none cursor-pointer text-left ${
                          isActive
                            ? isDarkMode
                              ? "bg-sky-950/40 border-sky-500 text-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.15)]"
                              : "bg-sky-50 border-sky-300 text-sky-600 shadow-sm"
                            : isDarkMode
                              ? "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                              : "bg-white border-[#F0EAEA]/60 text-slate-500 hover:border-slate-350 hover:text-slate-800"
                        }`}
                      >
                        <span className="text-xl leading-none">{dayPlan.icon}</span>
                        <div>
                          <span className="block text-[8px] uppercase tracking-widest font-mono opacity-80">{dayPlan.day}</span>
                          <span className="block text-[11px] font-black max-w-[120px] truncate mt-0.5">
                            {dayPlan.activity.includes(":") ? dayPlan.activity.split(":")[0] : "Explore Sight"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Day Content Spotlight Grid Area */}
                {currentItinerary[selectedDayIndex] && (() => {
                  const activeDay = currentItinerary[selectedDayIndex];
                  
                  // YouTube Vlog Info
                  const vlog = getVlogVideoId(activeDestination, selectedDayIndex);
                  
                  // Reviews Info
                  const reviews = getReviewsForDay(activeDestination, selectedDayIndex);
                  
                  // Split Activity text if formatted
                  let displayTitle = activeDay.activity;
                  let displayDesc = "Immerse yourself in direct local atmosphere, beautiful landmarks, and custom-styled corridors designed specifically for this travel coordinate.";
                  if (activeDay.activity.includes(":")) {
                    const parts = activeDay.activity.split(":");
                    displayTitle = parts[0].trim();
                    displayDesc = parts.slice(1).join(":").trim();
                  }
                  
                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 animate-fade-in" id="day-spotlight-box">
                      
                      {/* Left Block: Sight overview & Experience Review Form (col-span-7) */}
                      <div className="lg:col-span-7 space-y-6">
                        <div className={`p-6 border rounded-3xl space-y-5 transition-all ${
                          isDarkMode 
                            ? "bg-slate-900/40 border-slate-800" 
                            : "bg-white border-[#F0EAEA]/60 shadow-sm"
                        }`}>
                          
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] uppercase tracking-wider font-mono font-black py-0.5 px-2.5 rounded-lg ${
                                isDarkMode ? "bg-sky-950 text-sky-450 text-sky-400 border border-sky-900" : "bg-sky-50 text-sky-600 border border-sky-100"
                              }`}>
                                {activeDay.day} Spotlights
                              </span>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">• Verified Locals Experience</span>
                            </div>
                            
                            <h4 className={`text-xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                              {displayTitle}
                            </h4>
                            
                            <p className={`text-xs sm:text-sm leading-relaxed font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-600 text-slate-500"}`}>
                              {displayDesc}
                            </p>
                          </div>

                          <div className="space-y-3 pt-1 border-t border-slate-150/40 dark:border-slate-800/50">
                            <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 font-mono">
                              <Calendar className="w-3.5 h-3.5 text-orange-500" />
                              Pace & Sights Timeline List
                            </h5>
                            
                            <div className={`space-y-3.5 border-l-2 pl-4 py-1 ml-1.5 ${isDarkMode ? "border-slate-800" : "border-[#F5EEEE]"}`}>
                              {getTimelineForDestination(activeDestination, selectedDayIndex).map((item, itemIdx) => (
                                <div key={itemIdx} className="relative">
                                  <div className={`absolute -left-[21px] top-1.5 w-2 h-2 rounded-full ${item.color} ${itemIdx === 0 ? "ring-4 ring-transparent animate-pulse" : ""}`} />
                                  <p className="text-[11px] leading-tight font-black font-mono">{item.time} · {item.title}</p>
                                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">{item.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Compose review module */}
                        <div className={`p-6 border rounded-3xl space-y-6 ${
                          isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-[#F0EAEA]/60 shadow-sm"
                        }`}>
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <PenSquare className="w-4 h-4 text-orange-500" />
                              <h4 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                                Write Your Experience Review of {activeDay.day}
                              </h4>
                            </div>

                            <form onSubmit={handleAddReview} className="space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Your Name</label>
                                  <input
                                    type="text"
                                    value={reviewAuthor}
                                    onChange={(e) => setReviewAuthor(e.target.value)}
                                    placeholder="Gaurav Khole"
                                    required
                                    className={`w-full px-4 py-2.5 rounded-xl text-xs font-semibold border focus:outline-none focus:ring-1 ${
                                      isDarkMode
                                        ? "bg-slate-950 border-slate-800 text-white focus:border-orange-500 focus:ring-orange-500"
                                        : "bg-slate-50 border-slate-200 text-slate-900 focus:border-orange-400 focus:ring-orange-505"
                                    }`}
                                  />
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Star rating</label>
                                  <div className="flex items-center gap-1.5 h-10 select-none">
                                    {[1, 2, 3, 4, 5].map((starVal) => {
                                      const isSelected = reviewRating >= starVal;
                                      return (
                                        <button
                                          type="button"
                                          key={starVal}
                                          onClick={() => setReviewRating(starVal)}
                                          className="p-1 focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                                        >
                                          <Star
                                            className={`w-5 h-5 ${
                                              isSelected
                                                ? "text-amber-500 fill-amber-500"
                                                : isDarkMode
                                                  ? "text-slate-800"
                                                  : "text-slate-200"
                                            }`}
                                          />
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Your Experience & Diary Notes</label>
                                <textarea
                                  rows={3}
                                  value={reviewComment}
                                  onChange={(e) => setReviewComment(e.target.value)}
                                  placeholder={`Describe your feelings or reflections watching this day's vlogs guides...`}
                                  required
                                  className={`w-full px-4 py-3 rounded-xl text-xs font-semibold border leading-relaxed focus:outline-none focus:ring-1 resize-none ${
                                    isDarkMode
                                      ? "bg-slate-950 border-slate-800 text-white focus:border-orange-500 focus:ring-orange-500"
                                      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-orange-400 focus:ring-orange-505"
                                  }`}
                                />
                              </div>

                              {reviewSuccessMessage && (
                                <div className="p-3 text-xs font-semibold rounded-xl border flex items-center gap-2.5 leading-relaxed bg-emerald-500/5 text-emerald-550 text-emerald-500 border-emerald-500/20">
                                  <Check className="w-4 h-4 text-emerald-550 text-emerald-500 shrink-0" />
                                  <span>{reviewSuccessMessage}</span>
                                </div>
                              )}

                              <div className="flex justify-end pt-1">
                                <button
                                  type="submit"
                                  className="bg-orange-500 hover:bg-orange-600 transition-colors py-2.5 px-6 rounded-2xl text-xs font-bold text-white shadow-sm hover:shadow-md cursor-pointer leading-none"
                                >
                                  Post Day-Wise Review
                                </button>
                              </div>
                            </form>
                          </div>

                          {/* Community Reviews Feed */}
                          <div className="space-y-4 border-t pt-5 border-slate-150/40 dark:border-slate-800/80">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-sky-505 text-sky-500" />
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
                                  Visitor Logs & Diaries
                                </h4>
                              </div>
                              <div className="text-[9px] font-black font-mono tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 py-1 px-3 rounded-full uppercase border dark:border-slate-800">
                                {reviews.length} Experience Review{reviews.length !== 1 ? 's' : ''}
                              </div>
                            </div>

                            <div className="space-y-4">
                              {reviews.map((rev, revIdx) => (
                                <div
                                  key={revIdx}
                                  className={`p-4 rounded-2xl border space-y-2.5 transition-all animate-fade-in ${
                                    isDarkMode 
                                      ? "bg-slate-950/40 border-slate-850" 
                                      : "bg-slate-50/50 border-[#F5EEEE] hover:bg-slate-50"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0 ${rev.avatarColor || 'bg-slate-500'}`}>
                                        {rev.author.charAt(0).toUpperCase()}
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className={`text-xs font-extrabold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                                            {rev.author}
                                          </span>
                                          <span className="inline-flex items-center gap-0.5 text-[8px] font-bold text-teal-605 text-teal-600 bg-teal-50 border border-teal-100 py-0.5 px-2 rounded-full uppercase tracking-wider select-none">
                                            ✓ Verified Pilgrim
                                          </span>
                                        </div>
                                        <span className="text-[9px] text-slate-400 block font-semibold font-mono tracking-wide">{rev.date}</span>
                                      </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-0.5 select-none">
                                      {[1, 2, 3, 4, 5].map((starVal) => (
                                        <Star
                                          key={starVal}
                                          className={`w-3.5 h-3.5 ${
                                            rev.rating >= starVal
                                              ? "text-amber-400 fill-amber-400"
                                              : "text-slate-750 text-slate-300 dark:text-slate-800"
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  </div>

                                  <p className={`text-xs leading-relaxed font-semibold italic ${isDarkMode ? "text-slate-300" : "text-slate-650 text-slate-600"}`}>
                                    "{rev.comment}"
                                  </p>

                                  <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono font-bold">
                                    <button className="flex items-center gap-1 hover:text-orange-500 transition-colors focus:outline-none">
                                      <ThumbsUp className="w-3.5 h-3.5" />
                                      <span>Helpful ({rev.likes || 0})</span>
                                    </button>
                                    <span>•</span>
                                    <span className="text-[9px] uppercase tracking-wider font-mono opacity-80">Report flag</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      </div>

                      {/* Right Block: Selected YouTube video embed player spotlight (col-span-1 lg:col-span-5) */}
                      <div className="lg:col-span-5 space-y-6 animate-fade-in">
                        <div className={`p-6 border rounded-3xl space-y-5 sticky top-6 ${
                          isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-[#F0EAEA]/60 shadow-md"
                        }`}>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-4">
                              <span className="inline-flex items-center gap-1.5 text-[9px] font-black text-rose-600 bg-rose-50 border border-rose-100 py-1 px-2.5 rounded-xl uppercase tracking-widest font-mono">
                                <Video className="w-3 h-3 text-rose-500 animate-pulse" />
                                Vlog spotlight
                              </span>
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">
                                Day {selectedDayIndex + 1} Sights
                              </span>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2.5">
                              <h4 className={`text-sm font-black tracking-tight line-clamp-2 leading-tight ${isDarkMode ? "text-slate-300" : "text-slate-900"}`}>
                                {vlog.title}
                              </h4>
                              <a 
                                href={`https://www.youtube.com/watch?v=${vlog.id}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-100 py-1 px-2.5 rounded-xl whitespace-nowrap self-start sm:self-auto cursor-pointer"
                              >
                                Watch on YouTube ↗
                              </a>
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono font-bold mt-1">Creator Host: <strong className={isDarkMode ? "text-white" : "text-slate-700"}>{vlog.author}</strong></p>
                          </div>

                          {/* Responsive YouTube Stream Box */}
                          <div className="aspect-video relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black shadow-inner shadow-black/80">
                            <iframe
                              className="w-full h-full"
                              src={`https://www.youtube.com/embed/${vlog.id}?autoplay=0&rel=0&modestbranding=1`}
                              title={vlog.title}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                            ></iframe>
                          </div>

                          {/* Technical information indicators */}
                          <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-150/40 dark:border-slate-800/80 font-mono text-[9px] text-slate-405 text-slate-400 uppercase font-black">
                            <div>
                              <span className="block opacity-65 font-bold">Metadata Source</span>
                              <span className={`block mt-0.5 ${isDarkMode ? "text-slate-200" : "text-slate-750"}`}>🔴 YouTube API</span>
                            </div>
                            <div>
                              <span className="block opacity-65 font-bold">Stream Views</span>
                              <span className={`block mt-0.5 ${isDarkMode ? "text-slate-202 text-slate-200" : "text-slate-750"}`}>{vlog.views}</span>
                            </div>
                            <div>
                              <span className="block opacity-65 font-bold">Signal Resolution</span>
                              <span className="block mt-0.5 text-emerald-550 text-emerald-550 text-emerald-500">1080p Ultra-HD</span>
                            </div>
                            <div>
                              <span className="block opacity-65 font-bold">Host rating</span>
                              <span className="block mt-0.5 text-orange-500">★ 4.96 Verified</span>
                            </div>
                          </div>

                          <p className="text-[10.5px] leading-relaxed text-slate-400 font-semibold" id="vlog-prop-label">
                            Watch the actual travel corridors, local delicacies kiosks, and sunset vistas described on {activeDay.day}. Post your experience rating on the left!
                          </p>
                        </div>
                      </div>

                    </div>
                  );
                })()}

              </div>

              {/* ── MONAD BLOCKCHAIN WEB3 HUB ── */}
              <div className={`p-6 border rounded-3xl space-y-6 transition-all duration-300 mt-8 ${
                isDarkMode ? "bg-slate-900 border-slate-800" : "bg-[#FAF5FF] border-[#E8DDF2] shadow-sm"
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500 shadow-md">
                      <Layers className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className={`text-base font-black tracking-tight ${isDarkMode ? "text-white" : "text-purple-950"}`}>
                        ⛓️ Monad Blockchain Travel Hub
                      </h3>
                      <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider font-mono">
                        Secure Decentralised Escrows & commemorative NFT Passes
                      </p>
                    </div>
                  </div>
                  
                  {/* Network Switch or Status */}
                  {walletAddress && (
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border font-mono ${
                        chainId === "0x279f"
                          ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                          : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                      }`}>
                        {chainId === "0x279f" ? "⚡ Monad Testnet (Connected)" : "⚠️ Wrong Network"}
                      </span>
                    </div>
                  )}
                </div>

                <div className={`p-4 rounded-2xl border text-xs leading-relaxed font-semibold ${
                  isDarkMode ? "bg-slate-950/40 border-slate-850 text-slate-350" : "bg-white/80 border-[#F0EAEA]/60 text-slate-650 text-slate-600"
                }`}>
                  Maximize your Web3 adventure! You can now commit your travel budget to a secure, decentralized on-chain escrow vault, and mint a custom verified 
                  <strong className="text-purple-600 font-extrabold"> Commemorative Travel Pass NFT</strong> for <strong className="text-orange-600 font-extrabold">{matchedStaticKey || activeDestination}</strong>, directly validated on the high-throughput 
                  <strong className="text-purple-600 font-extrabold"> Monad Testnet</strong> network.
                </div>

                {/* Error Banner */}
                {web3Error && (
                  <div className="p-4 text-xs font-bold rounded-2xl border bg-rose-500/5 text-rose-500 border-rose-500/20">
                    🦊 MetaMask Alert: {web3Error}
                  </div>
                )}

                {/* Main Interaction Split Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* Col 1: Budget Escrow Locking (col-span-12 md:col-span-6) */}
                  <div className={`col-span-12 md:col-span-6 p-5 rounded-2xl border space-y-4 ${
                    isDarkMode ? "bg-slate-950/20 border-slate-850" : "bg-white border-[#E4D7ED]/55"
                  }`}>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <Award className="w-4 h-4" />
                      </div>
                      <h4 className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                        Budget Escrow Vault
                      </h4>
                    </div>

                    <div className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Escrow Deposit (MON)</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={escrowAmount}
                            onChange={(e) => setEscrowAmount(e.target.value)}
                            disabled={!walletAddress || chainId !== "0x279f"}
                            className={`w-full px-4 py-3 rounded-xl text-xs font-bold font-mono border leading-none focus:outline-none focus:ring-1 ${
                              isDarkMode
                                ? "bg-slate-950 border-slate-800 text-white focus:border-purple-500"
                                : "bg-slate-50 border-slate-200 text-slate-900 focus:border-purple-400"
                            }`}
                            placeholder="e.g. 5.5"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-purple-500 font-mono">MON</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => lockBudgetEscrow(matchedStaticKey || activeDestination)}
                        disabled={!walletAddress || isLocking || chainId !== "0x279f"}
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-45 py-3 rounded-xl text-xs font-black text-white uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer flex items-center justify-center gap-2 transition-all duration-200"
                      >
                        {isLocking ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Broadcasting Escrow...</span>
                          </>
                        ) : (
                          <>
                            <span>🔒 Lock Budget in Escrow</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Col 2: commemorative Travel Pass NFT (col-span-12 md:col-span-6) */}
                  <div className={`col-span-12 md:col-span-6 p-5 rounded-2xl border space-y-4 ${
                    isDarkMode ? "bg-slate-950/20 border-slate-850" : "bg-white border-[#E4D7ED]/55"
                  }`}>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500">
                        <Sparkle className="w-4 h-4 font-bold" />
                      </div>
                      <h4 className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? "text-slate-300" : "text-slate-800"}`}>
                        Commemorative NFT Pass
                      </h4>
                    </div>

                    <div className="space-y-4">
                      {mintedNFTs.includes(matchedStaticKey || activeDestination) ? (
                        <div className={`p-4 rounded-xl text-center space-y-1.5 border border-emerald-500/15 bg-emerald-500/5`}>
                          <p className="text-xl">🏆</p>
                          <h5 className="text-xs font-extrabold text-emerald-600">Travel Pass NFT Minted!</h5>
                          <p className="text-[10px] text-slate-400 font-semibold font-mono uppercase tracking-wide">
                            {matchedStaticKey || activeDestination} Pass #Monad-{(matchedStaticKey || activeDestination).charCodeAt(0)}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          <div className={`p-3 rounded-xl flex items-center justify-between border ${isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50 border-slate-150"}`}>
                            <div>
                              <span className="block text-[8px] uppercase tracking-widest text-slate-400 font-black font-mono">NFT Series</span>
                              <span className={`block text-xs font-black ${isDarkMode ? "text-white" : "text-slate-800"}`}>{matchedStaticKey || activeDestination} Pilgrim series</span>
                            </div>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-mono">TESTNET FREE</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => mintTravelPassNFT(matchedStaticKey || activeDestination)}
                            disabled={!walletAddress || isMinting || chainId !== "0x279f"}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-45 py-3 rounded-xl text-xs font-black text-white uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer flex items-center justify-center gap-2 transition-all duration-200"
                          >
                            {isMinting ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Minting Commemorative...</span>
                              </>
                            ) : (
                              <>
                                <span>🎨 Mint Travel Pass NFT</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Row 3: Transaction Feed Log (shows transaction receipts) */}
                {monadTransactions.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">
                      📡 Monad Testnet On-Chain Activity Log
                    </h4>
                    
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {monadTransactions.map((tx, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-4 text-xs font-mono font-bold leading-none ${
                            isDarkMode ? "bg-slate-950/45 border-slate-850" : "bg-white border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className={`w-2 h-2 rounded-full ${tx.status === 'success' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                            <div className="space-y-0.5">
                              <span className={isDarkMode ? "text-slate-200" : "text-slate-800"}>{tx.type}</span>
                              <span className="block text-[9px] text-slate-400 tracking-wider">Time: {tx.timestamp}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-black ${tx.status === 'success' ? 'text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded' : 'text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded animate-pulse'}`}>
                              {tx.status.toUpperCase()}
                            </span>
                            <a
                              href={`https://testnet.monadexplorer.com/tx/${tx.txHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-600 hover:text-purple-500 underline text-[10px]"
                            >
                              Tx: {tx.txHash.slice(0, 8)}...{tx.txHash.slice(-6)} ↗
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Not Connected Overlay Cover Prompt */}
                {!walletAddress && (
                  <div className={`p-6 rounded-2xl border text-center space-y-3.5 relative ${
                    isDarkMode ? "bg-slate-950/60 border-slate-800/60" : "bg-purple-100/10 border-purple-200/40"
                  }`}>
                    <p className="text-2xl animate-bounce">🦊</p>
                    <div className="space-y-1">
                      <h4 className={`text-sm font-extrabold ${isDarkMode ? "text-white" : "text-purple-950"}`}>MetaMask Wallet Not Connected</h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                        Authorize MetaMask and switch to the ultra-scalable Monad Testnet to unleash locked budget escrows and commemorative Web3 travel pass NFTs!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={connectWallet}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-extrabold text-xs py-2.5 px-6 rounded-xl text-white shadow-sm hover:shadow-md cursor-pointer transition-all scale-100 hover:scale-[1.02] uppercase tracking-wider"
                    >
                      Connect Wallet Now
                    </button>
                  </div>
                )}

              </div>

            </div>
          )}

        </section>

        {/* ── PAGE FOOTER ── */}
        <footer className={`backdrop-blur border-t py-6 px-6 mt-auto ${isDarkMode ? "bg-slate-950/60 border-slate-850" : "bg-white/60 border-[#F0EAEA]/60"}`}>
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400 font-bold">
            <span className="uppercase tracking-widest text-[9px]">🇮🇳 Discover Magnificent Pilgrimages, Temples, and Heritage Homes</span>
            <span>B.Tech Prototype Space</span>
          </div>
        </footer>

      </main>

      {/* ── PARTNERS DATABASE MANAGER DRAWER ── */}
      {isDbManagerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-end animate-fade-in" id="partners-db-drawer">
          <div className={`w-full max-w-2xl h-full flex flex-col shadow-2xl transition-all duration-300 ${isDarkMode ? "bg-slate-900 text-white border-l border-slate-800" : "bg-white text-slate-900 border-l border-slate-100"}`}>
            
            {/* Drawer Header */}
            <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg">Partner Stay Database</h3>
                  <p className="text-xs text-slate-400 font-bold tracking-tight uppercase font-mono">Manage Airbnb & Vrbo Inventories (No Oyo)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsDbManagerOpen(false);
                  setEditStayId(null);
                }}
                className={`p-2 rounded-full hover:bg-slate-100 ${isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-50 text-slate-500"}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* Part 1: Edit/Create Form */}
              <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-slate-50/60 border-slate-150"}`}>
                <h4 className="font-black text-xs uppercase tracking-wider text-orange-600 mb-4 flex items-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  <span>{editStayId ? "Edit Partner Stay Record" : "Add New Partner Stay Record"}</span>
                </h4>
                
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!formDest || !formName || !formPrice) return;

                    const newStayRecord: Stay = {
                      id: editStayId || `stay_${Date.now()}`,
                      name: formName,
                      price: Number(formPrice),
                      description: formDescription || "Elegant stay offering premium amenities and central city access.",
                      image: formImage || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
                      hostType: formHostType,
                      platform: formPlatform,
                      rating: Number(formRating) || 4.9
                    };

                    setEditableDb(prev => {
                      const updated = { ...prev };
                      const destNorm = Object.keys(updated).find(k => k.toLowerCase() === formDest.toLowerCase()) || formDest;
                      
                      if (!updated[destNorm]) {
                        updated[destNorm] = {
                          images: [getDestinationHeaderImage(destNorm)],
                          stays: []
                        };
                      }

                      if (editStayId) {
                        updated[destNorm].stays = updated[destNorm].stays.map(s => s.id === editStayId ? newStayRecord : s);
                      } else {
                        updated[destNorm].stays = [...updated[destNorm].stays, newStayRecord];
                      }

                      return updated;
                    });

                    // Clear fields
                    setFormName("");
                    setFormPrice("");
                    setFormDescription("");
                    setFormImage("");
                    setEditStayId(null);
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold"
                >
                  <div className="space-y-1">
                    <label className="text-slate-400">Destination (e.g. Rome, Varanasi)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Varanasi"
                      value={formDest}
                      onChange={e => setFormDest(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400">Stay Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ganga View Penthouse"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400">Nightly Rate (₹ INR)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 4500"
                      value={formPrice}
                      onChange={e => setFormPrice(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400">Rating (out of 5.0)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max="5"
                      placeholder="e.g. 4.95"
                      value={formRating}
                      onChange={e => setFormRating(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400">Host Class Badge</label>
                    <select
                      value={formHostType}
                      onChange={e => setFormHostType(e.target.value as any)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    >
                      <option value="Superhost">★ Superhost</option>
                      <option value="Guest Favorite">♥ Guest Favorite</option>
                      <option value="Premium Partner">🏡 Premium Partner</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400">Inventory Channel (Do Not Select Oyo)</label>
                    <select
                      value={formPlatform}
                      onChange={e => setFormPlatform(e.target.value as any)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    >
                      <option value="Airbnb">Airbnb Partnership Channel</option>
                      <option value="Vrbo">Vrbo Elite Feed</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-slate-400">Stay Image URL (Optional - leaves blank for automatic Unsplash rendering)</label>
                    <input
                      type="url"
                      placeholder="e.g. https://images.unsplash.com/photo-..."
                      value={formImage}
                      onChange={e => setFormImage(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-slate-400">Stay Description / Amenities summary</label>
                    <textarea
                      placeholder="e.g. Nestled right by the Ganga ghat, features standard high-contrast sandstone decks, private morning temple walking trails..."
                      value={formDescription}
                      rows={2}
                      onChange={e => setFormDescription(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                    />
                  </div>

                  <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                    {editStayId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditStayId(null);
                          setFormName("");
                          setFormPrice("");
                          setFormDescription("");
                          setFormImage("");
                        }}
                        className={`px-4 py-2 rounded-xl border ${isDarkMode ? "border-slate-800 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-100"}`}
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl text-white font-bold bg-orange-600 hover:bg-orange-500 shadow-sm"
                    >
                      {editStayId ? "Update Stay" : "Add Stay"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Part 2: Stay records directory */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h4 className="font-extrabold text-xs uppercase tracking-widest text-slate-400">Stays directory catalog</h4>
                  <input
                    type="text"
                    placeholder="Search stays database..."
                    value={dbSearchText}
                    onChange={e => setDbSearchText(e.target.value)}
                    className={`text-xs p-2 rounded-lg border max-w-xs ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"}`}
                  />
                </div>

                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                  {Object.entries(editableDb).map(([destKey, destObjVal]) => {
                    const destObj = destObjVal as DestinationData;
                    const filteredStays = destObj.stays.filter(s => 
                      s.name.toLowerCase().includes(dbSearchText.toLowerCase()) ||
                      destKey.toLowerCase().includes(dbSearchText.toLowerCase()) ||
                      (s.description || "").toLowerCase().includes(dbSearchText.toLowerCase())
                    );

                    if (filteredStays.length === 0) return null;

                    return (
                      <div key={destKey} className={`p-4 rounded-2xl border ${isDarkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-white border-slate-150"}`}>
                        <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-dashed border-slate-200/40">
                          <span className="font-extrabold text-sm text-slate-400 flex items-center gap-2">
                            📍 {destKey}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{filteredStays.length} Stays</span>
                        </div>

                        <div className="space-y-2.5">
                          {filteredStays.map((stay) => (
                            <div key={stay.id} className="flex items-center justify-between gap-4 text-xs">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-8 rounded bg-slate-100 overflow-hidden relative shrink-0 border border-slate-200/40">
                                  <img
                                    src={stay.image}
                                    alt={stay.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                    onError={e => { e.currentTarget.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=150&q=80"; }}
                                  />
                                </div>
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold leading-tight">{stay.name}</span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded font-mono ${stay.platform === "Vrbo" ? "text-sky-600 bg-sky-50" : "text-orange-600 bg-orange-50"}`}>{stay.platform}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 block font-mono">₹{stay.price.toLocaleString('en-IN')} / night · ⭐ {stay.rating || 4.9} rating</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditStayId(stay.id || null);
                                    setFormDest(destKey);
                                    setFormName(stay.name);
                                    setFormPrice(String(stay.price));
                                    setFormDescription(stay.description || "");
                                    setFormImage(stay.image || "");
                                    setFormHostType(stay.hostType || "Superhost");
                                    setFormPlatform(stay.platform || "Airbnb");
                                    setFormRating(String(stay.rating || 4.9));
                                  }}
                                  className={`p-1.5 rounded-lg border hover:scale-105 transition-all cursor-pointer ${isDarkMode ? "border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-850" : "border-slate-200 bg-white text-slate-650 hover:bg-slate-50"}`}
                                  title="Edit Record"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditableDb(prev => {
                                      const updated = { ...prev };
                                      if (updated[destKey]) {
                                        updated[destKey].stays = updated[destKey].stays.filter(s => s.id !== stay.id);
                                      }
                                      return updated;
                                    });
                                  }}
                                  className="p-1.5 rounded-lg border border-red-200/50 hover:border-red-500 bg-red-50/10 hover:bg-red-50 text-red-500 transition-all hover:scale-105 cursor-pointer"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Drawer Footer */}
            <div className={`p-6 border-t flex justify-end gap-3 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
              <button
                type="button"
                onClick={() => setIsDbManagerOpen(false)}
                className="px-5 py-2.5 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Close Database Manager
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── INTERACTIVE PARTNER BOOKING PORTAL MODAL ── */}
      {bookingModalStay && (() => {
        const d1 = new Date(bookingCheckIn);
        const d2 = new Date(bookingCheckOut);
        let nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
        if (isNaN(nights) || nights < 1) nights = 1;

        const baseRate = bookingModalStay.price;
        const lodgingTotal = baseRate * nights;
        const breakfastFee = bookingAddBreakfast ? 850 * nights * bookingGuests : 0;
        const guideFee = bookingAddGuide ? 1500 * nights : 0;
        const subtotal = lodgingTotal + breakfastFee + guideFee;
        const gst = Math.round(subtotal * 0.12);
        const totalAmount = subtotal + gst;

        const confirmBookingOffline = () => {
          const refCode = `BK-${Math.floor(100000 + Math.random() * 900000)}-${bookingModalStay.name.slice(0, 3).toUpperCase().replace(/\s+/g, 'Y')}`;
          const receiptObj = {
            id: refCode,
            stay: bookingModalStay,
            checkIn: bookingCheckIn,
            checkOut: bookingCheckOut,
            nights: nights,
            guests: bookingGuests,
            addBreakfast: bookingAddBreakfast,
            addGuide: bookingAddGuide,
            baseRate,
            lodgingTotal,
            breakfastFee,
            guideFee,
            subtotal,
            gst,
            totalAmount,
            txHash: null,
            paymentMethod: "Local Offline/Pay at Property",
            bookingDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          };
          setBookingsHistory(prev => [receiptObj, ...prev]);
          setActiveBookingReceipt(receiptObj);
          setBookingConfirmed(true);
          setBookingTxState('idle');
        };

        const initiateWeb3Payment = async () => {
          if (typeof window === "undefined" || !(window as any).ethereum) {
            setBookingTxError("MetaMask not found.");
            setBookingTxState('failed');
            return;
          }

          setBookingTxError(null);
          setBookingTxState('signing');

          try {
            // 1. Ensure connected
            let userAddress = walletAddress;
            if (!userAddress) {
              const accounts = await (window as any).ethereum.request({
                method: "eth_requestAccounts"
              });
              if (accounts && accounts.length > 0) {
                userAddress = accounts[0];
                setWalletAddress(userAddress);
                await updateBalance(userAddress);
              } else {
                throw new Error("No wallet accounts authorized.");
              }
            }

            // 2. Ensure on Monad Testnet (0x279f)
            let currentChain = chainId;
            if (currentChain !== "0x279f") {
              try {
                await (window as any).ethereum.request({
                  method: "wallet_switchEthereumChain",
                  params: [{ chainId: "0x279f" }]
                });
                currentChain = "0x279f";
                setChainId("0x279f");
              } catch (switchError: any) {
                if (switchError.code === 4902) {
                  await (window as any).ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [{
                      chainId: "0x279f",
                      chainName: "Monad Testnet",
                      nativeCurrency: { name: "MON", symbol: "MON", decimals: 18 },
                      rpcUrls: ["https://testnet-rpc.monad.xyz"],
                      blockExplorerUrls: ["https://testnet.monadexplorer.com"]
                    }]
                  });
                  currentChain = "0x279f";
                  setChainId("0x279f");
                } else {
                  throw switchError;
                }
              }
            }

            // 3. Trigger transaction request (0.02 MON per night)
            const monAmount = nights * 0.02;
            const weiValue = (monAmount * 1e18).toString(16);
            const hexValue = "0x" + weiValue.split('.')[0];

            const txParams = {
              from: userAddress,
              to: "0x279f000000000000000000000000000000000000", // System booking escrow address
              value: hexValue,
              data: "0x626f6f6b" // "book" in hex
            };

            const txHash = await (window as any).ethereum.request({
              method: "eth_sendTransaction",
              params: [txParams]
            });

            setBookingTxHash(txHash);

            // Record transaction in history
            const newTx = {
              txHash,
              type: `Booking Escrow Deposit (${monAmount} MON)`,
              destination: bookingModalStay.name,
              amount: `${monAmount} MON`,
              timestamp: new Date().toLocaleTimeString(),
              status: 'pending' as const
            };
            setMonadTransactions(prev => [newTx, ...prev]);

            // Create receipt
            const refCode = `BK-${Math.floor(100000 + Math.random() * 900000)}-${bookingModalStay.name.slice(0, 3).toUpperCase().replace(/\s+/g, 'X')}`;
            const receiptObj = {
              id: refCode,
              stay: bookingModalStay,
              checkIn: bookingCheckIn,
              checkOut: bookingCheckOut,
              nights: nights,
              guests: bookingGuests,
              addBreakfast: bookingAddBreakfast,
              addGuide: bookingAddGuide,
              baseRate,
              lodgingTotal,
              breakfastFee,
              guideFee,
              subtotal,
              gst,
              totalAmount,
              txHash: txHash,
              paymentMethod: "Secured via Monad Escrow Contract",
              bookingDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            };

            // Complete states
            setBookingsHistory(prev => [receiptObj, ...prev]);
            setActiveBookingReceipt(receiptObj);
            setBookingConfirmed(true);
            setBookingTxState('idle');

            // Set background timer to set tx as success
            setTimeout(() => {
              setMonadTransactions(prev => 
                prev.map(t => t.txHash === txHash ? { ...t, status: 'success' } : t)
              );
              if (userAddress) updateBalance(userAddress);
            }, 4000);

          } catch (err: any) {
            console.error("MetaMask booking payment failed", err);
            setBookingTxError(err.message || "User denied transaction signature or failed.");
            setBookingTxState('failed');
          }
        };

        const handleConfirm = () => {
          setBookingTxHash(null);
          setBookingTxError(null);

          if (typeof window === "undefined" || !(window as any).ethereum) {
            // No Metamask - proceed offline
            confirmBookingOffline();
            return;
          }

          // If Metamask is installed, ask for permission first
          setBookingTxState('prompt');
        };

        return (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div 
              className={`w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden transition-all duration-300 animate-scale-in relative ${
                isDarkMode 
                  ? "bg-slate-900 border-slate-800 text-white" 
                  : "bg-white border-slate-100 text-slate-900"
              }`}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setBookingModalStay(null)}
                className={`absolute right-5 top-5 p-2 rounded-full border transition-all z-10 cursor-pointer ${
                  isDarkMode 
                    ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750" 
                    : "bg-slate-50 border-slate-100 text-slate-650 hover:bg-slate-100"
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              {bookingTxState !== 'idle' ? (
                /* ── STEP 1.5: WEB3 TRANSACTIONS PERMISSION PROMPT & PROCESSING OVERLAYS ── */
                <div className="p-8 sm:p-12 text-center space-y-6 max-w-md mx-auto my-6 animate-fade-in">
                  {bookingTxState === 'prompt' && (
                    <div className="space-y-5">
                      <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-500 flex items-center justify-center mx-auto text-3xl animate-bounce">
                        🪙
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-black tracking-tight">Authorize Escrow Deposit?</h3>
                        <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-505 text-slate-500"} leading-relaxed font-semibold`}>
                          You are about to initiate a secure transaction from your MetaMask wallet to lock a dynamic booking deposit of <strong className="text-purple-500">{(nights * 0.02).toFixed(2)} MON</strong> (~₹50) on Monad Testnet.
                        </p>
                      </div>

                      <div className={`p-4 rounded-2xl border text-left space-y-2 text-xs font-mono font-bold leading-relaxed ${
                        isDarkMode ? "bg-slate-950/50 border-slate-800/80 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-650"
                      }`}>
                        <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">🔍 Transaction Manifest</div>
                        <div>• Escrow Action: <span className="text-purple-600">Dynamic Booking Reserve</span></div>
                        <div>• Wallet Address: <span className="text-orange-500">{walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : "Not connected (will prompt)"}</span></div>
                        <div>• Network: <span className="text-sky-500">Monad Testnet (Chain ID 10143)</span></div>
                        <div>• Escrow Deposit: <span className="text-emerald-500">{(nights * 0.02).toFixed(2)} MON</span></div>
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <button
                          type="button"
                          onClick={initiateWeb3Payment}
                          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black uppercase tracking-widest py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer text-xs select-none"
                        >
                          ⚡ Sign & Initiate Web3 Transaction
                        </button>
                        <button
                          type="button"
                          onClick={confirmBookingOffline}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border ${
                            isDarkMode 
                              ? "border-slate-800 hover:bg-slate-800 text-slate-400" 
                              : "border-slate-200 hover:bg-slate-100 text-slate-500"
                          }`}
                        >
                          Secure Offline (No Blockchain Deposit)
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookingTxState('idle')}
                          className="text-[10px] font-bold text-slate-400 hover:text-slate-500 block mx-auto uppercase tracking-wider cursor-pointer mt-1 bg-transparent border-0"
                        >
                          Cancel & Go Back
                        </button>
                      </div>
                    </div>
                  )}

                  {bookingTxState === 'signing' && (
                    <div className="space-y-6 py-6">
                      <div className="w-16 h-16 rounded-full border-4 border-purple-500/20 border-t-purple-600 animate-spin mx-auto"></div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-black tracking-tight animate-pulse">Awaiting MetaMask Approval...</h3>
                        <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"} leading-relaxed font-semibold max-w-xs mx-auto`}>
                          Please review the authorization popup in your MetaMask wallet extension. Once approved, your transaction will secure the booking instantly on the Monad network.
                        </p>
                      </div>
                      <div className="text-[10px] font-mono bg-purple-500/5 text-purple-600 dark:text-purple-400 border border-purple-500/10 py-2 px-4 rounded-xl inline-block font-bold">
                        🔐 Escrow Securing in Progress
                      </div>
                    </div>
                  )}

                  {bookingTxState === 'failed' && (
                    <div className="space-y-5">
                      <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto text-3xl">
                        ⚠️
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-black tracking-tight text-rose-500">Transaction Authorization Failed</h3>
                        <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"} leading-relaxed font-semibold max-w-sm`}>
                          {bookingTxError || "The transaction signature request was denied or network connection was interrupted."}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <button
                          type="button"
                          onClick={initiateWeb3Payment}
                          className="w-full bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white font-black uppercase tracking-widest py-3.5 rounded-xl shadow-lg transition-all duration-200 cursor-pointer text-xs"
                        >
                          Retry MetaMask Signature
                        </button>
                        <button
                          type="button"
                          onClick={confirmBookingOffline}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border ${
                            isDarkMode 
                              ? "border-slate-800 hover:bg-slate-800 text-slate-400" 
                              : "border-slate-200 hover:bg-slate-100 text-slate-500"
                          }`}
                        >
                          Bypass & Complete Offline Instead
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookingTxState('idle')}
                          className="text-[10px] font-bold text-slate-400 hover:text-slate-500 block mx-auto uppercase tracking-wider cursor-pointer mt-1 bg-transparent border-0"
                        >
                          Return to Checkout Form
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : !bookingConfirmed ? (
                /* ── STEP 1: ACTIVE CHECKOUT FORM ── */
                <div className="grid grid-cols-1 md:grid-cols-12">
                  
                  {/* Left Column: Form Configuration */}
                  <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-orange-500 font-mono">Verified Partner Checkout</span>
                      <h3 className="text-xl font-extrabold tracking-tight">Reserve Your Stay</h3>
                      <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"} font-medium`}>
                        Complete your booking at <strong className="text-orange-500">{bookingModalStay.name}</strong>. Stays are secured offline with dynamic local service agreements.
                      </p>
                    </div>

                    {/* Stay Preview Card */}
                    <div className={`p-4 rounded-2xl border flex items-center gap-4 ${isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-slate-50/70 border-slate-150"}`}>
                      <div className="w-16 h-12 rounded-xl overflow-hidden border border-slate-250 shrink-0 shadow-inner bg-slate-100 relative">
                        <img 
                          src={bookingModalStay.image || getFallbackStayImage(0, activeDestination)} 
                          alt={bookingModalStay.name}
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <h4 className="font-extrabold text-sm truncate leading-tight">{bookingModalStay.name}</h4>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                          <span className="text-orange-600">★ {bookingModalStay.platform || "Airbnb"} Partner</span>
                          <span>· Verified Safe</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Check-In */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-orange-500" /> Check-In
                        </label>
                        <input
                          type="date"
                          value={bookingCheckIn}
                          onChange={(e) => setBookingCheckIn(e.target.value)}
                          className={`w-full p-3 rounded-xl text-xs font-bold border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                            isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"
                          }`}
                        />
                      </div>

                      {/* Check-Out */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-pink-500" /> Check-Out
                        </label>
                        <input
                          type="date"
                          value={bookingCheckOut}
                          onChange={(e) => setBookingCheckOut(e.target.value)}
                          className={`w-full p-3 rounded-xl text-xs font-bold border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                            isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Guests Selector */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-sky-500" /> Total Guests
                      </label>
                      <div className="flex items-center gap-3">
                        {[1, 2, 3, 4, 5].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setBookingGuests(g)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              bookingGuests === g
                                ? "bg-orange-500 text-white shadow-sm scale-105"
                                : (isDarkMode ? "bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-850" : "bg-slate-50 border border-slate-150 text-slate-650 hover:bg-slate-100")
                            }`}
                          >
                            {g} Guest{g > 1 ? "s" : ""}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Premium Add-ons */}
                    <div className="space-y-3 pt-1">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">Premium Local Add-ons</h5>
                      
                      <div className="space-y-2.5">
                        {/* Option 1: Breakfast */}
                        <label className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                          bookingAddBreakfast 
                            ? "border-orange-500/30 bg-orange-500/5" 
                            : (isDarkMode ? "bg-slate-950/20 border-slate-850" : "bg-slate-50/50 border-slate-100")
                        }`}>
                          <div className="flex items-center gap-3">
                            <input 
                              type="checkbox" 
                              checked={bookingAddBreakfast} 
                              onChange={(e) => setBookingAddBreakfast(e.target.checked)}
                              className="accent-orange-500 w-4 h-4 cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-black block">🍱 Traditional Local Breakfast</span>
                              <span className="text-[10px] text-slate-400 font-medium">Daily authentic homecooked local cuisine.</span>
                            </div>
                          </div>
                          <span className="text-xs font-bold font-mono text-orange-600 shrink-0">₹850 / day per guest</span>
                        </label>

                        {/* Option 2: Tour Guide */}
                        <label className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                          bookingAddGuide 
                            ? "border-pink-500/30 bg-pink-500/5" 
                            : (isDarkMode ? "bg-slate-950/20 border-slate-850" : "bg-slate-50/50 border-slate-100")
                        }`}>
                          <div className="flex items-center gap-3">
                            <input 
                              type="checkbox" 
                              checked={bookingAddGuide} 
                              onChange={(e) => setBookingAddGuide(e.target.checked)}
                              className="accent-pink-500 w-4 h-4 cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-black block">🚶 Verified Local Sherpa / Guide</span>
                              <span className="text-[10px] text-slate-400 font-medium">Private customized temple walking & historic trail guide.</span>
                            </div>
                          </div>
                          <span className="text-xs font-bold font-mono text-pink-600 shrink-0">₹1,500 / day</span>
                        </label>
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Interactive Bill Breakdown */}
                  <div className={`md:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-t md:border-t-0 md:border-l ${
                    isDarkMode ? "bg-slate-950/30 border-slate-800" : "bg-slate-50/70 border-slate-150"
                  }`}>
                    <div className="space-y-5">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">Invoice Summary</h4>
                      
                      <div className="space-y-3 text-xs font-bold">
                        {/* Nightly breakdown */}
                        <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-200/40">
                          <span className="text-slate-400 font-medium">₹{baseRate.toLocaleString('en-IN')} x {nights} night{nights > 1 ? "s" : ""}</span>
                          <span className="font-mono">₹{lodgingTotal.toLocaleString('en-IN')}</span>
                        </div>

                        {/* Breakfast fee */}
                        {bookingAddBreakfast && (
                          <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-200/40 animate-fade-in">
                            <span className="text-slate-400 font-medium">Daily Organic Breakfast ({bookingGuests} Guest{bookingGuests > 1 ? "s" : ""})</span>
                            <span className="font-mono text-orange-600">₹{breakfastFee.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        {/* Guide fee */}
                        {bookingAddGuide && (
                          <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-200/40 animate-fade-in">
                            <span className="text-slate-400 font-medium">Private Guide (All {nights} Days)</span>
                            <span className="font-mono text-pink-600">₹{guideFee.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        {/* Subtotal */}
                        <div className="flex justify-between items-center pt-1 pb-1">
                          <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Subtotal</span>
                          <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
                        </div>

                        {/* GST & Service taxes */}
                        <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-200/40">
                          <span className="text-slate-400 font-medium">Taxes & Partner Service Fee (12%)</span>
                          <span className="font-mono text-slate-500">₹{gst.toLocaleString('en-IN')}</span>
                        </div>

                        {/* Grand Total */}
                        <div className="flex justify-between items-center pt-3">
                          <span className="text-sm font-extrabold uppercase">Total Amount</span>
                          <div className="text-right">
                            <span className="font-black font-mono text-lg text-orange-600">₹{totalAmount.toLocaleString('en-IN')}</span>
                            <span className="block text-[8px] uppercase tracking-widest text-slate-400 font-mono font-bold">Includes GST</span>
                          </div>
                        </div>
                      </div>

                      {/* Local Protection Notice */}
                      <div className={`p-3.5 rounded-xl text-[10px] leading-relaxed border font-medium ${
                        isDarkMode ? "bg-slate-950/60 border-slate-800 text-slate-400" : "bg-white border-slate-200 text-slate-500"
                      }`}>
                        🛡️ <strong>Partner Trust Cover:</strong> Stays are secured. In case of cancelation or dynamic route shifts, get an instant 100% refund.
                      </div>
                    </div>

                    <div className="pt-6 space-y-3">
                      <button
                        type="button"
                        onClick={handleConfirm}
                        className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-500 hover:to-pink-500 text-white font-black uppercase tracking-widest py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer text-xs select-none"
                      >
                        ⚡ Confirm Booking & Lock Rates
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingModalStay(null)}
                        className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                          isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500"
                        }`}
                      >
                        Go Back
                      </button>
                    </div>

                  </div>

                </div>
              ) : (
                /* ── STEP 2: GLORIOUS INVOICE RECEIPT DISPLAY ── */
                activeBookingReceipt && (
                  <div className="p-6 sm:p-8 max-w-xl mx-auto space-y-6">
                    
                    {/* Header Celebrations */}
                    <div className="text-center space-y-2 pt-2">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto text-2xl">
                        ✓
                      </div>
                      <h3 className="text-xl font-black tracking-tight text-emerald-500">Booking Confirmed!</h3>
                      <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"} font-semibold max-w-sm mx-auto leading-relaxed`}>
                        Your stay at {activeBookingReceipt.stay.name} has been successfully secured. We have compiled your traveler receipt.
                      </p>
                    </div>

                    {/* Aesthetic Dotted Invoice Card */}
                    <div className={`p-6 rounded-2xl border border-dashed relative overflow-hidden space-y-4 shadow-sm ${
                      isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                    }`}>
                      {/* Dotted Edge Decorative Circles */}
                      <div className={`absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-r ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}></div>
                      <div className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-l ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}></div>

                      {/* Booking Metadata */}
                      <div className="flex justify-between items-start text-xs border-b border-slate-200/30 pb-3 font-mono">
                        <div>
                          <span className="block text-[8px] uppercase tracking-widest text-slate-400 font-bold">Receipt Reference</span>
                          <span className="font-extrabold tracking-wider">{activeBookingReceipt.id}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[8px] uppercase tracking-widest text-slate-400 font-bold">Date Secured</span>
                          <span className="font-bold text-slate-500">{activeBookingReceipt.bookingDate}</span>
                        </div>
                      </div>

                      {/* Stay Info */}
                      <div className="space-y-1.5">
                        <span className="block text-[8px] uppercase tracking-widest text-orange-500 font-black font-mono">Secured Accommodation</span>
                        <h4 className="font-black text-sm leading-tight">{activeBookingReceipt.stay.name}</h4>
                        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold">
                          <span>📅 Check-in: <strong className="text-slate-500 font-mono">{activeBookingReceipt.checkIn}</strong></span>
                          <span>·</span>
                          <span>Check-out: <strong className="text-slate-500 font-mono">{activeBookingReceipt.checkOut}</strong></span>
                        </div>
                      </div>

                      {/* Addons summary */}
                      <div className="space-y-1.5 pt-1.5 border-t border-dashed border-slate-250/20 text-[11px] font-bold">
                        <div className="flex justify-between items-center text-slate-400 font-semibold">
                          <span>Nights Locked:</span>
                          <span className="font-mono text-slate-700 dark:text-white">{activeBookingReceipt.nights} Night{activeBookingReceipt.nights > 1 ? "s" : ""}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-400 font-semibold">
                          <span>Guests:</span>
                          <span className="font-mono text-slate-700 dark:text-white">{activeBookingReceipt.guests} Guest{activeBookingReceipt.guests > 1 ? "s" : ""}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-400 font-semibold">
                          <span>Local Organic Breakfast:</span>
                          <span className="font-mono text-slate-700 dark:text-white">{activeBookingReceipt.addBreakfast ? "🍱 Included" : "None"}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-400 font-semibold">
                          <span>Custom Sherpa Guide:</span>
                          <span className="font-mono text-slate-700 dark:text-white">{activeBookingReceipt.addGuide ? "🚶 Included" : "None"}</span>
                        </div>
                      </div>

                      {/* Payment Method & TxHash details */}
                      <div className="pt-2 border-t border-dashed border-slate-250/20 text-[10px] font-bold space-y-1 bg-purple-500/5 p-2.5 rounded-xl border border-purple-500/10">
                        <div className="flex justify-between items-center text-slate-400 font-semibold">
                          <span className="text-purple-600 dark:text-purple-400 uppercase text-[8px] tracking-wider font-mono">Payment Mechanism</span>
                          <span className="text-purple-700 dark:text-purple-300 font-black">{activeBookingReceipt.paymentMethod}</span>
                        </div>
                        {activeBookingReceipt.txHash && (
                          <div className="flex justify-between items-center text-slate-400 font-semibold pt-1">
                            <span className="text-purple-600 dark:text-purple-400 uppercase text-[8px] tracking-wider font-mono">Monad Tx Hash</span>
                            <a 
                              href={`https://testnet.monadexplorer.com/tx/${activeBookingReceipt.txHash}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="font-mono text-orange-600 hover:underline transition-all text-[9px] font-black truncate max-w-[200px]"
                              title="Verify on Explorer"
                            >
                              {activeBookingReceipt.txHash.slice(0, 10)}...{activeBookingReceipt.txHash.slice(-8)} ↗
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Price Sheet inside receipt */}
                      <div className="space-y-1 pt-3 border-t border-slate-200/30 text-xs">
                        <div className="flex justify-between items-center font-bold text-slate-400">
                          <span>Subtotal:</span>
                          <span className="font-mono text-slate-600 dark:text-slate-300">₹{activeBookingReceipt.subtotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center font-bold text-slate-400">
                          <span>GST (12%):</span>
                          <span className="font-mono text-slate-600 dark:text-slate-300">₹{activeBookingReceipt.gst.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 font-black">
                          <span className="uppercase text-[10px] tracking-wider text-slate-400">Total Charge Paid:</span>
                          <span className="font-mono text-orange-600 text-base">₹{activeBookingReceipt.totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      {/* Mock Security Barcode */}
                      <div className="pt-4 flex flex-col items-center justify-center gap-1 opacity-65">
                        <div className="font-mono text-[14px] leading-none tracking-[6px] text-slate-500 font-bold select-none">
                          ||||||| | ||||| | |||| || ||| |||| |
                        </div>
                        <span className="text-[7px] uppercase font-black tracking-widest text-slate-400 font-mono">Monad Secure Receipt Code</span>
                      </div>

                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            window.print();
                          }
                        }}
                        className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider border cursor-pointer ${
                          isDarkMode 
                            ? "border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-850" 
                            : "border-slate-200 bg-white text-slate-650 hover:bg-slate-50"
                        }`}
                      >
                        🖨️ Print Invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingModalStay(null)}
                        className="flex-1 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-500 hover:to-pink-500 text-white font-black uppercase tracking-widest py-3 rounded-xl shadow-md transition-all cursor-pointer text-xs select-none text-center"
                      >
                        Done & Continue
                      </button>
                    </div>

                  </div>
                )
              )}

            </div>
          </div>
        );
      })()}
    </div>
  );
}

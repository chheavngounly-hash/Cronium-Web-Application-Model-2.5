import type {
  ChannelMessage,
  DirectMessageThread,
  Nest,
  NotificationItem,
  PlanDefinition,
  PlanTier,
  RustChatMessage,
  SeedPost,
  UserProfile,
} from '../types/cronium';
import {
  buildInitialChannelMessages,
  type MemberDirectoryEntry,
} from './channelConversations';

// ============================================================================
// 19 BRAND-NEW 100% UNIQUE PORTRAIT AVATARS (Zero duplicates across profiles)
// ============================================================================
const PORTRAIT_JENNIES = '/src/assets/images/jennies_new_portrait_1797680843775.jpg';
const PORTRAIT_MARISOL = '/src/assets/images/fresh/avatar_marisol.jpg';
const PORTRAIT_TOBIAS = '/src/assets/images/fresh/avatar_tobias.jpg';
const PORTRAIT_AISHA = '/src/assets/images/fresh/avatar_aisha.jpg';
const PORTRAIT_DAIKI = '/src/assets/images/fresh/avatar_daiki.jpg';
const PORTRAIT_CLAIRE = '/src/assets/images/fresh/avatar_claire.jpg';
const PORTRAIT_ROHAN = '/src/assets/images/fresh/avatar_rohan.jpg';
const PORTRAIT_LEILA = '/src/assets/images/fresh/avatar_leila.jpg';
const PORTRAIT_CALLUM = '/src/assets/images/fresh/avatar_callum.jpg';
const PORTRAIT_SOOYEON = '/src/assets/images/fresh/avatar_sooyeon.jpg';
const PORTRAIT_RAFAEL = '/src/assets/images/fresh/avatar_rafael.jpg';
const PORTRAIT_INES = '/src/assets/images/fresh/avatar_ines.jpg';
const PORTRAIT_HENRIK = '/src/assets/images/fresh/avatar_henrik.jpg';
const PORTRAIT_CAMILA = '/src/assets/images/fresh/avatar_camila.jpg';
const PORTRAIT_KWAME = '/src/assets/images/fresh/avatar_kwame.jpg';
const PORTRAIT_MARTA = '/src/assets/images/fresh/avatar_marta.jpg';
const PORTRAIT_OMER = '/src/assets/images/fresh/avatar_omer.jpg';
const PORTRAIT_TESSA = '/src/assets/images/fresh/avatar_tessa.jpg';
const PORTRAIT_WEI = '/src/assets/images/fresh/avatar_wei.jpg';

// ============================================================================
// 19 BRAND-NEW 100% UNIQUE PROFILE COVER BACKGROUNDS (Zero overlap with posts)
// ============================================================================
const COVER_JENNIES = '/src/assets/images/jennies_new_cover_1797680848531.jpg';
const COVER_MARISOL = '/src/assets/images/fresh/cover_marisol.jpg';
const COVER_TOBIAS = '/src/assets/images/fresh/cover_tobias.jpg';
const COVER_AISHA = '/src/assets/images/fresh/cover_aisha.jpg';
const COVER_DAIKI = '/src/assets/images/fresh/cover_daiki.jpg';
const COVER_CLAIRE = '/src/assets/images/fresh/cover_claire.jpg';
const COVER_ROHAN = '/src/assets/images/fresh/cover_rohan.jpg';
const COVER_LEILA = '/src/assets/images/fresh/cover_leila.jpg';
const COVER_CALLUM = '/src/assets/images/fresh/cover_callum.jpg';
const COVER_SOOYEON = '/src/assets/images/fresh/cover_sooyeon.jpg';
const COVER_RAFAEL = '/src/assets/images/fresh/cover_rafael.jpg';
const COVER_INES = '/src/assets/images/fresh/cover_ines.jpg';
const COVER_HENRIK = '/src/assets/images/fresh/cover_henrik.jpg';
const COVER_CAMILA = '/src/assets/images/fresh/cover_camila.jpg';
const COVER_KWAME = '/src/assets/images/fresh/cover_kwame.jpg';
const COVER_MARTA = '/src/assets/images/fresh/cover_marta.jpg';
const COVER_OMER = '/src/assets/images/photo_desert_observatory_1797521430397.jpg';
const COVER_TESSA = '/src/assets/images/cover_edinburgh_stone_1797521383180.jpg';
const COVER_WEI = '/src/assets/images/photo_botanical_walk_1797521431998.jpg';

// ============================================================================
// 27 100% UNIQUE SEED POST MEDIA ASSETS (Zero duplicates & zero cover overlap)
// ============================================================================
const POST_JENNIES_DESK = '/src/assets/images/fresh/post_jennies_desk.jpg';
const POST_JENNIES_TRANSLATOR = '/src/assets/images/fresh/post_jennies_translator.jpg';
const POST_JENNIES_WORKSHOP = '/src/assets/images/fresh/post_jennies_workshop.jpg';
const POST_HARBOR = '/src/assets/images/cover_vancouver_harbor_1797521383124.jpg';
const POST_WATERFRONT = '/src/assets/images/photo_waterfront_trail_1797521433028.jpg';
const POST_SOLAR_HOME = '/src/assets/images/cover_solar_home_1797521384858.jpg';
const POST_ALPINE = '/src/assets/images/cover_alpine_sunrise_1797521339260.jpg';
const POST_PRIVACY_LAPTOP = '/src/assets/images/seed_zk_crypto_1797501609655.jpg';
const POST_COURTYARD = '/src/assets/images/photo_modern_courtyard_1797521431388.jpg';
const POST_AUDIO_STUDIO = '/src/assets/images/cover_audio_studio_1797521383711.jpg';
const POST_DESIGN_DESK = '/src/assets/images/cover_design_desk_1797521384586.jpg';
const POST_ROBOTICS_RIG = '/src/assets/images/seed_robotics_loop_1797501611879.jpg';
const POST_EDGE_CHIP = '/src/assets/images/seed_edge_ai_chip_1797519250661.jpg';
const POST_BRICK_LOFT = '/src/assets/images/cover_urban_brick_loft_1797519248289.jpg';
const POST_COASTAL_LIBRARY = '/src/assets/images/cover_coastal_library_1797521388228.jpg';
const POST_AI_STUDIO = '/src/assets/images/seed_agent_eval_1797501610178.jpg';
const POST_NORDIC_STUDIO = '/src/assets/images/cover_nordic_studio_1797521338857.jpg';
const POST_MAKER_BENCH = '/src/assets/images/photo_maker_bench_1797521433016.jpg';
const POST_KYOTO_DYE = '/src/assets/images/cover_kyoto_blossoms_1797519249917.jpg';
const POST_MONITOR_DESK = '/src/assets/images/seed_ebpf_probe_1797501607334.jpg';
const POST_SYSTEMS_OPS = '/src/assets/images/nest_systems_cover_1797500498732.jpg';
const POST_TOKYO_EVENING = '/src/assets/images/cover_tokyo_evening_1797521386857.jpg';
const POST_ML_VISUAL = '/src/assets/images/nest_ml_cover_1797500498837.jpg';
const POST_CREATIVE_SCREEN = '/src/assets/images/seed_webgpu_shader_1797501611308.jpg';
const POST_OPTICAL_LAB = '/src/assets/images/seed_orbital_optics_1797501608119.jpg';
const POST_COFFEE_COWORK = '/src/assets/images/cover_coffee_cowork_1797521385736.jpg';
const POST_MEETUP_TABLE = '/src/assets/images/photo_meetup_whiteboard_1797521432448.jpg';

export const VERIFIED_COVER_BACKDROPS: Array<{
  id: string;
  title: string;
  subtitle: string;
  url: string;
}> = [
  {
    id: 'mediterranean_terrace',
    title: 'Mediterranean Limestone Terrace',
    subtitle: 'Default Scene',
    url: COVER_JENNIES,
  },
  {
    id: 'barcelona_golden',
    title: 'Barcelona Modernist Plaza',
    subtitle: 'Golden Hour',
    url: COVER_MARISOL,
  },
  {
    id: 'norway_fjord',
    title: 'Nordic Fjord Boardwalk',
    subtitle: 'Mirror Twilight',
    url: COVER_HENRIK,
  },
  {
    id: 'nova_scotia_cove',
    title: 'Atlantic Lighthouse Cove',
    subtitle: 'Coastal Sunrise',
    url: COVER_CALLUM,
  },
  {
    id: 'seoul_pavilion',
    title: 'Seoul Bamboo Pavilion',
    subtitle: 'Minimalist Calm',
    url: COVER_SOOYEON,
  },
  {
    id: 'andean_cloud_forest',
    title: 'Andean Cloud Forest Trail',
    subtitle: 'Morning Sunbeams',
    url: COVER_CAMILA,
  },
  {
    id: 'krakow_glasshouse',
    title: 'Botanical Glasshouse Retreat',
    subtitle: 'Sunlit Conservatory',
    url: COVER_MARTA,
  },
];

export const SEED_MEDIA_PRESETS: Array<{ label: string; url: string; caption: string }> = [
  {
    label: 'Calm Interface Sketch Desk',
    url: POST_JENNIES_DESK,
    caption: 'Paper wireframe notebook alongside calm card prototypes on tablet',
  },
  {
    label: 'Offline Café Voice Pin',
    url: POST_JENNIES_TRANSLATOR,
    caption: 'Pocket matte-white translator pin tested over morning espresso',
  },
  {
    label: 'Paper Prototyping Sprint',
    url: POST_JENNIES_WORKSHOP,
    caption: 'Hands-on neighborhood card-sorting workshop in bright studio light',
  },
  {
    label: 'Maker Sensor Workbench',
    url: POST_MAKER_BENCH,
    caption: '3D-printed neighborhood weather sensor assembly at the community bench',
  },
  {
    label: 'Passive Solar Roof Study',
    url: POST_SOLAR_HOME,
    caption: 'Alpine passive-solar roof setup logged across a crisp winter morning',
  },
  {
    label: 'Saturday Coffee & Audio Table',
    url: POST_COFFEE_COWORK,
    caption: 'Weekend makers and indie creators swapping feedback over pour-overs',
  },
  {
    label: 'Waterfront Walk-and-Talk',
    url: POST_WATERFRONT,
    caption: 'Golden-hour neighborhood corridor audit along the tree-lined trail',
  },
];

export const PLAN_DEFINITIONS: Record<PlanTier, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free Plan',
    price: '$0/mo',
    tagline: 'Essential curated Nests and mindful daily Seeds reading.',
    nestsLimit: 2,
    seedsMinutesLimit: 20,
    connectionsLabel: 'Up to 20 Connections/wk',
    adsLabel: 'Standard Discovery',
    badgeLabel: 'No verification badge',
    highlights: [
      '2 default curated Nests',
      '20m Seeds reading cycle every 6 hours',
      '20 connections/week',
      'Rust AI helper & Nest matcher',
    ],
  },
  plus: {
    id: 'plus',
    name: 'Cronium Plus',
    price: '$4.99/mo',
    tagline: 'More community slots, longer Seeds sessions, and Purple badge verification.',
    nestsLimit: 5,
    seedsMinutesLimit: 30,
    connectionsLabel: 'Up to 50 Connections/day',
    adsLabel: 'Reduce Ads · Purple Badge',
    badgeLabel: 'Purple Badge',
    highlights: [
      'With 5 curated Nests joining',
      '30m Seeds reading cycle every 6 hours',
      'Purple badge verification & reduced ads',
      'Boost impressions & know who views your profile',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Cronium Pro',
    price: '$9.99/mo',
    tagline: 'Full community access, 10 Nests, Gold badge verification, and zero ads.',
    nestsLimit: 10,
    seedsMinutesLimit: 40,
    connectionsLabel: 'Unlimited Connections',
    adsLabel: 'No Ads · Gold Badge',
    badgeLabel: 'Gold Badge',
    highlights: [
      '10 curated Nests allowed',
      '40m Seeds reading cycle every 6 hours',
      'Gold badge verification & no ads',
      'AI-powered profile/post editing & job applications',
    ],
  },
};

// ============================================================================
// CURRENT USER PROFILE — Jennies Vance (Brand-new avatar, cover, bio & posts)
// ============================================================================
export const CURRENT_USER: UserProfile = {
  id: 'u_jennies',
  name: 'Jennies Vance',
  handle: '@jennies',
  role: 'Principal Interaction Designer & Calm Tech Builder',
  organization: 'Solstice Field Studio',
  email: 'jennies.vance@cronium.network',
  location: 'Austin, TX',
  avatar: PORTRAIT_JENNIES,
  coverImage: COVER_JENNIES,
  status: 'online',
  verifiedColor: 'slate',
  bio: 'Designing low-noise mobile tools, offline travel assistants, and neighborhood prototyping clubs where everyday people co-create calmer technology.',
  tier: 'free',
  nestsLimit: 2,
  bonusNestSlots: 0,
  seedsMinutesLimit: 20,
  seedsMinutesUsed: 8,
  bonusSeedsMinutes: 0,
  connectionsCount: 1480,
  impressionsCount: 4828,
  communitiesCount: 3,
  hideCommunitiesOnProfile: false,
  verifiedLinks: [
    {
      id: 'l_linkedin',
      label: 'LinkedIn Profile',
      url: 'https://linkedin.com/in/jennies-vance',
      platform: 'LinkedIn',
    },
    {
      id: 'l_github',
      label: 'GitHub Profile',
      url: 'https://github.com/jennies-vance',
      platform: 'GitHub',
    },
  ],
  achievements: [
    {
      id: 'ach_j1',
      title: 'Calm Technology Product Fellowship',
      organization: 'Austin Interaction Guild',
      year: '2026',
      summary:
        'Published an open field kit of 18 distraction-free mobile layouts adopted by 40+ independent app makers.',
    },
    {
      id: 'ach_j2',
      title: 'Offline Travel Companion Prototype Award',
      organization: 'Human-Centered AI Showcase',
      year: '2025',
      summary:
        'Built a pocket-sized voice phrase pin that translates 14 languages locally with zero cloud tracking.',
    },
  ],
  skills: [
    'Calm UI Design',
    'Paper Prototyping',
    'Offline Voice UX',
    'Community Research',
    'Design Systems',
  ],
  recentVisitors: [
    {
      id: 'u_marisol',
      name: 'Marisol Delgado',
      role: 'Urban Mobility & Transit Architect',
      organization: 'Vía Clara Barcelona',
      visitedAt: '12m ago',
      avatar: PORTRAIT_MARISOL,
    },
    {
      id: 'u_sooyeon',
      name: 'Sooyeon Park',
      role: 'Everyday AI Accessibility Designer',
      organization: 'Hangang Human Lab',
      visitedAt: '1h ago',
      avatar: PORTRAIT_SOOYEON,
    },
    {
      id: 'u_henrik',
      name: 'Henrik Solberg',
      role: 'Local-First Storage Architect',
      organization: 'FjordSync Collective',
      visitedAt: '3h ago',
      avatar: PORTRAIT_HENRIK,
    },
  ],
};

// ============================================================================
// 18 BRAND-NEW UNIQUE PEER PROFILES (6 Free · 6 Plus/Purple · 6 Pro/Gold)
// Every profile has a 100% unique avatar, 100% unique cover, and original bio
// ============================================================================
export const PEER_PROFILES: Record<string, UserProfile> = {
  u_marisol: {
    id: 'u_marisol',
    name: 'Marisol Delgado',
    handle: '@marisol',
    role: 'Urban Mobility & Transit Architect',
    organization: 'Vía Clara Barcelona',
    email: 'marisol.delgado@cronium.network',
    location: 'Barcelona, Spain',
    avatar: PORTRAIT_MARISOL,
    coverImage: COVER_MARISOL,
    status: 'online',
    verifiedColor: 'amber',
    bio: 'Reimagining sunlit superblocks, shaded cycling corridors, and open neighborhood transit maps so families can cross their city safely on foot.',
    tier: 'pro',
    nestsLimit: 10,
    bonusNestSlots: 0,
    seedsMinutesLimit: 40,
    seedsMinutesUsed: 16,
    bonusSeedsMinutes: 0,
    connectionsCount: 1640,
    impressionsCount: 7210,
    communitiesCount: 5,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_marisol_1',
        label: 'Open Transit Atlas',
        url: 'https://viaclara.org/marisol',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_marisol_1',
        title: 'European Walkable Streets Laureate',
        organization: 'Civic Urbanism Forum',
        year: '2026',
        summary:
          'Co-designed 14 car-free school plazas across Catalonia that lowered neighborhood noise by 34%.',
      },
    ],
    skills: ['Transit Mapping', 'Street Design', 'OpenStreetMap', 'Civic Workshops', 'GIS'],
    recentVisitors: [
      {
        id: 'u_tobias',
        name: 'Tobias Lindner',
        role: 'Climate Sensor & Microgrid Engineer',
        organization: 'AlpenWatt Systems',
        visitedAt: '20m ago',
        avatar: PORTRAIT_TOBIAS,
      },
    ],
  },

  u_tobias: {
    id: 'u_tobias',
    name: 'Tobias Lindner',
    handle: '@tobias',
    role: 'Climate Sensor & Microgrid Engineer',
    organization: 'AlpenWatt Systems',
    email: 'tobias.lindner@cronium.network',
    location: 'Munich, Germany',
    avatar: PORTRAIT_TOBIAS,
    coverImage: COVER_TOBIAS,
    status: 'online',
    verifiedColor: 'emerald',
    bio: 'Building open-source rooftop solar controllers and tiny alpine weather monitors that help rural villages share clean battery power.',
    tier: 'plus',
    nestsLimit: 5,
    bonusNestSlots: 0,
    seedsMinutesLimit: 30,
    seedsMinutesUsed: 11,
    bonusSeedsMinutes: 0,
    connectionsCount: 910,
    impressionsCount: 3890,
    communitiesCount: 4,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_tobias_1',
        label: 'GitHub Hardware Repos',
        url: 'https://github.com/tobias-alpenwatt',
        platform: 'GitHub',
      },
    ],
    achievements: [
      {
        id: 'ach_tobias_1',
        title: 'Community Microgrid Resilience Prize',
        organization: 'Bavarian Clean Energy Guild',
        year: '2025',
        summary:
          'Deployed 28 low-cost solar load balancers keeping mountain cabins powered through winter storms.',
      },
    ],
    skills: ['Solar Microgrids', 'Embedded Rust', 'Battery Telemetry', 'Weather Nodes', 'Open Hardware'],
    recentVisitors: [],
  },

  u_aisha: {
    id: 'u_aisha',
    name: 'Aisha Kamara',
    handle: '@aisha',
    role: 'Community Health & Privacy Researcher',
    organization: 'Savanna Trust Initiative',
    email: 'aisha.kamara@cronium.network',
    location: 'Nairobi, Kenya',
    avatar: PORTRAIT_AISHA,
    coverImage: COVER_AISHA,
    status: 'online',
    verifiedColor: 'amber',
    bio: 'Helping neighborhood clinics and public libraries adopt offline-first encrypted records and plain-language digital safety habits.',
    tier: 'pro',
    nestsLimit: 10,
    bonusNestSlots: 0,
    seedsMinutesLimit: 40,
    seedsMinutesUsed: 19,
    bonusSeedsMinutes: 0,
    connectionsCount: 1890,
    impressionsCount: 8340,
    communitiesCount: 6,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_aisha_1',
        label: 'Privacy Field Guides',
        url: 'https://savannatrust.org/aisha',
        platform: 'Research',
      },
    ],
    achievements: [
      {
        id: 'ach_aisha_1',
        title: 'Global Civic Privacy Fellow',
        organization: 'Open Digital Rights Forum',
        year: '2026',
        summary:
          'Trained 140+ community clinic coordinators in zero-leak patient intake using offline encrypted tablets.',
      },
    ],
    skills: ['Offline Encryption', 'Health Privacy', 'Passkey Clinics', 'Plain-Language Security', 'Local Sync'],
    recentVisitors: [],
  },

  u_daiki: {
    id: 'u_daiki',
    name: 'Daiki Morimoto',
    handle: '@daiki',
    role: 'Independent Game Audio & Synth Designer',
    organization: 'Snowpine Soundcraft',
    email: 'daiki.morimoto@cronium.network',
    location: 'Sapporo, Japan',
    avatar: PORTRAIT_DAIKI,
    coverImage: COVER_DAIKI,
    status: 'away',
    verifiedColor: 'slate',
    bio: 'Patching warm analog synths and snow-walk field recordings into gentle adaptive soundtracks for small indie story games.',
    tier: 'free',
    nestsLimit: 2,
    bonusNestSlots: 0,
    seedsMinutesLimit: 20,
    seedsMinutesUsed: 9,
    bonusSeedsMinutes: 0,
    connectionsCount: 540,
    impressionsCount: 2410,
    communitiesCount: 2,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_daiki_1',
        label: 'Bandcamp Sound Packs',
        url: 'https://snowpine.audio/daiki',
        platform: 'Audio',
      },
    ],
    achievements: [
      {
        id: 'ach_daiki_1',
        title: 'Best Indie Adaptive Score',
        organization: 'Tokyo Playcraft Festival',
        year: '2025',
        summary:
          'Composed a real-time winter weather synth engine that shifts harmonies with player footsteps.',
      },
    ],
    skills: ['Modular Synths', 'Field Recording', 'Game Audio', 'DSP Patches', 'Soundscapes'],
    recentVisitors: [],
  },

  u_claire: {
    id: 'u_claire',
    name: 'Claire Beaumont',
    handle: '@claire',
    role: 'Editorial Bookbinder & Type Designer',
    organization: 'Atelier Presse Lyon',
    email: 'claire.beaumont@cronium.network',
    location: 'Lyon, France',
    avatar: PORTRAIT_CLAIRE,
    coverImage: COVER_CLAIRE,
    status: 'online',
    verifiedColor: 'emerald',
    bio: 'Bridging tactile linen bookbinding with variable digital serif fonts designed for long-form screen reading without eye strain.',
    tier: 'plus',
    nestsLimit: 5,
    bonusNestSlots: 0,
    seedsMinutesLimit: 30,
    seedsMinutesUsed: 14,
    bonusSeedsMinutes: 0,
    connectionsCount: 1120,
    impressionsCount: 4960,
    communitiesCount: 4,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_claire_1',
        label: 'Type Foundry Specimens',
        url: 'https://atelierpresse.fr/claire',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_claire_1',
        title: 'European Editorial Type Distinction',
        organization: 'TypeCraft Biennial',
        year: '2026',
        summary:
          'Released Rhone Serif, an open-license reading typeface engineered for crisp legibility on e-ink and tablets.',
      },
    ],
    skills: ['Type Design', 'Bookbinding', 'Editorial Grids', 'Printmaking', 'Reading UX'],
    recentVisitors: [],
  },

  u_rohan: {
    id: 'u_rohan',
    name: 'Rohan Deshmukh',
    handle: '@rohan',
    role: 'Low-Power Robotics & Drone Guidance Lead',
    organization: 'Canopy Robotics Bengaluru',
    email: 'rohan.deshmukh@cronium.network',
    location: 'Bengaluru, India',
    avatar: PORTRAIT_ROHAN,
    coverImage: COVER_ROHAN,
    status: 'online',
    verifiedColor: 'amber',
    bio: 'Building featherweight vision controllers and orchard-monitoring micro-drones that navigate shaded tree canopies on tiny batteries.',
    tier: 'pro',
    nestsLimit: 10,
    bonusNestSlots: 0,
    seedsMinutesLimit: 40,
    seedsMinutesUsed: 18,
    bonusSeedsMinutes: 0,
    connectionsCount: 1730,
    impressionsCount: 6890,
    communitiesCount: 5,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_rohan_1',
        label: 'Open Flight Stack',
        url: 'https://github.com/rohan-canopy',
        platform: 'GitHub',
      },
    ],
    achievements: [
      {
        id: 'ach_rohan_1',
        title: 'Ultra-Low-Power Autonomy Honoree',
        organization: 'Asia Robotics Symposium',
        year: '2026',
        summary:
          'Cut onboard obstacle-avoidance power draw to 1.1W so smallholder farm drones fly 2x longer per charge.',
      },
    ],
    skills: ['Edge Vision', 'Autonomous Drones', 'C++ & Rust', 'PCB Design', 'Agri-Robotics'],
    recentVisitors: [],
  },

  u_leila: {
    id: 'u_leila',
    name: 'Leila Haddadi',
    handle: '@leila',
    role: 'Architectural Acoustics & Spatial Sound Artist',
    organization: 'Chambre Claire Acoustics',
    email: 'leila.haddadi@cronium.network',
    location: 'Montreal, Canada',
    avatar: PORTRAIT_LEILA,
    coverImage: COVER_LEILA,
    status: 'online',
    verifiedColor: 'slate',
    bio: 'Designing timber acoustic baffles and gentle soundscapes that turn echoey libraries, cafés, and community studios into calm listening spaces.',
    tier: 'free',
    nestsLimit: 2,
    bonusNestSlots: 0,
    seedsMinutesLimit: 20,
    seedsMinutesUsed: 7,
    bonusSeedsMinutes: 0,
    connectionsCount: 685,
    impressionsCount: 2940,
    communitiesCount: 2,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_leila_1',
        label: 'Spatial Listening Archive',
        url: 'https://chambreclaire.ca/leila',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_leila_1',
        title: 'Civic Acoustic Design Grant',
        organization: 'Montreal Architecture Council',
        year: '2025',
        summary:
          'Retrofit three historic neighborhood reading rooms with recycled wool diffusers that halved ambient echo.',
      },
    ],
    skills: ['Room Acoustics', 'Spatial Audio', 'Timber Craft', 'Sound Mapping', 'Studio Tuning'],
    recentVisitors: [],
  },

  u_callum: {
    id: 'u_callum',
    name: 'Callum Reid',
    handle: '@callum',
    role: 'Marine Conservation & Ocean Data Mapper',
    organization: 'North Cove Marine Lab',
    email: 'callum.reid@cronium.network',
    location: 'Halifax, Canada',
    avatar: PORTRAIT_CALLUM,
    coverImage: COVER_CALLUM,
    status: 'away',
    verifiedColor: 'emerald',
    bio: 'Tracking cold-water kelp forests and building open coastal tide-buoy dashboards with Atlantic fishers and citizen oceanographers.',
    tier: 'plus',
    nestsLimit: 5,
    bonusNestSlots: 0,
    seedsMinutesLimit: 30,
    seedsMinutesUsed: 15,
    bonusSeedsMinutes: 0,
    connectionsCount: 1035,
    impressionsCount: 4410,
    communitiesCount: 4,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_callum_1',
        label: 'Atlantic Buoy Telemetry',
        url: 'https://northcove.org/callum',
        platform: 'Research',
      },
    ],
    achievements: [
      {
        id: 'ach_callum_1',
        title: 'Open Ocean Stewardship Medal',
        organization: 'Atlantic Coast Science Network',
        year: '2026',
        summary:
          'Mapped 60 km of recovering eelgrass beds using solar-powered surface drifters built with local high schools.',
      },
    ],
    skills: ['Ocean Telemetry', 'Sonar Mapping', 'Citizen Science', 'Python GIS', 'Marine Ecology'],
    recentVisitors: [],
  },

  u_sooyeon: {
    id: 'u_sooyeon',
    name: 'Sooyeon Park',
    handle: '@sooyeon',
    role: 'Everyday AI Accessibility Designer',
    organization: 'Hangang Human Lab',
    email: 'sooyeon.park@cronium.network',
    location: 'Seoul, South Korea',
    avatar: PORTRAIT_SOOYEON,
    coverImage: COVER_SOOYEON,
    status: 'online',
    verifiedColor: 'amber',
    bio: 'Crafting transparent, easy-to-read AI interfaces and voice helpers tested directly with older adults and low-vision readers.',
    tier: 'pro',
    nestsLimit: 10,
    bonusNestSlots: 0,
    seedsMinutesLimit: 40,
    seedsMinutesUsed: 21,
    bonusSeedsMinutes: 0,
    connectionsCount: 1920,
    impressionsCount: 8910,
    communitiesCount: 6,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_sooyeon_1',
        label: 'Accessible AI Patterns',
        url: 'https://hanganglab.kr/sooyeon',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_sooyeon_1',
        title: 'Inclusive Interface Design Honor',
        organization: 'Seoul Design Biennale',
        year: '2026',
        summary:
          'Created plain-language confidence badges that increased older-adult comprehension of AI summaries by 62%.',
      },
    ],
    skills: ['Accessibility', 'AI Transparency', 'Voice UI', 'Usability Testing', 'Design Research'],
    recentVisitors: [],
  },

  u_rafael: {
    id: 'u_rafael',
    name: 'Rafael Nogueira',
    handle: '@rafael',
    role: 'Open Hardware & Civic Weather Builder',
    organization: 'Tejo Maker Cooperative',
    email: 'rafael.nogueira@cronium.network',
    location: 'Lisbon, Portugal',
    avatar: PORTRAIT_RAFAEL,
    coverImage: COVER_RAFAEL,
    status: 'online',
    verifiedColor: 'slate',
    bio: 'Designing repairable 3D-printed rainfall and air-quality stations that neighbors can assemble together in one sunny Saturday afternoon.',
    tier: 'free',
    nestsLimit: 2,
    bonusNestSlots: 0,
    seedsMinutesLimit: 20,
    seedsMinutesUsed: 10,
    bonusSeedsMinutes: 0,
    connectionsCount: 615,
    impressionsCount: 2780,
    communitiesCount: 2,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_rafael_1',
        label: 'Open Sensor Blueprints',
        url: 'https://github.com/rafael-tejo',
        platform: 'GitHub',
      },
    ],
    achievements: [
      {
        id: 'ach_rafael_1',
        title: 'Neighborhood Open Hardware Champion',
        organization: 'Iberian Maker Faire',
        year: '2025',
        summary:
          'Shared snap-fit weather station files downloaded by 1,200+ schools and community gardens.',
      },
    ],
    skills: ['3D Printing', 'ESP32 Sensors', 'Air Quality', 'Repairable Hardware', 'Maker Workshops'],
    recentVisitors: [],
  },

  u_ines: {
    id: 'u_ines',
    name: 'Ines Benali',
    handle: '@ines',
    role: 'Sustainable Textiles & Material Lab Founder',
    organization: 'Atlas Natural Dye Studio',
    email: 'ines.benali@cronium.network',
    location: 'Casablanca, Morocco',
    avatar: PORTRAIT_INES,
    coverImage: COVER_INES,
    status: 'online',
    verifiedColor: 'emerald',
    bio: 'Documenting zero-waste botanical pigments, indigo vats, and breathable woven fabrics crafted with women-led artisan cooperatives.',
    tier: 'plus',
    nestsLimit: 5,
    bonusNestSlots: 0,
    seedsMinutesLimit: 30,
    seedsMinutesUsed: 12,
    bonusSeedsMinutes: 0,
    connectionsCount: 1260,
    impressionsCount: 5340,
    communitiesCount: 4,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_ines_1',
        label: 'Botanical Pigment Index',
        url: 'https://atlasdye.ma/ines',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_ines_1',
        title: 'Circular Craft Innovator Award',
        organization: 'Mediterranean Design Collective',
        year: '2026',
        summary:
          'Open-sourced 45 low-water plant dye recipes reducing dye-house water consumption by 70%.',
      },
    ],
    skills: ['Natural Dyes', 'Circular Textiles', 'Color Archives', 'Material Science', 'Artisan Craft'],
    recentVisitors: [],
  },

  u_henrik: {
    id: 'u_henrik',
    name: 'Henrik Solberg',
    handle: '@henrik',
    role: 'Local-First Storage Architect',
    organization: 'FjordSync Collective',
    email: 'henrik.solberg@cronium.network',
    location: 'Oslo, Norway',
    avatar: PORTRAIT_HENRIK,
    coverImage: COVER_HENRIK,
    status: 'online',
    verifiedColor: 'amber',
    bio: 'Stewarding calm, peer-to-peer sync engines and crisp developer docs so small teams can own their files without cloud lock-in.',
    tier: 'pro',
    nestsLimit: 10,
    bonusNestSlots: 0,
    seedsMinutesLimit: 40,
    seedsMinutesUsed: 14,
    bonusSeedsMinutes: 0,
    connectionsCount: 1580,
    impressionsCount: 6420,
    communitiesCount: 5,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_henrik_1',
        label: 'FjordSync Open Repo',
        url: 'https://github.com/henrik-fjordsync',
        platform: 'GitHub',
      },
    ],
    achievements: [
      {
        id: 'ach_henrik_1',
        title: 'Open-Source Maintainer Stewardship Grant',
        organization: 'Nordic Software Commons',
        year: '2026',
        summary:
          'Built a zero-config local mesh sync library powering 90+ offline-capable note and study apps.',
      },
    ],
    skills: ['Local-First Sync', 'CRDTs', 'Systems Engineering', 'Developer Docs', 'Open Source'],
    recentVisitors: [],
  },

  u_camila: {
    id: 'u_camila',
    name: 'Camila Orozco',
    handle: '@camila',
    role: 'Documentary Photographer & Trail Cartographer',
    organization: 'Cordillera Field Notes',
    email: 'camila.orozco@cronium.network',
    location: 'Bogotá, Colombia',
    avatar: PORTRAIT_CAMILA,
    coverImage: COVER_CAMILA,
    status: 'online',
    verifiedColor: 'slate',
    bio: 'Photographing misty Andean cloud-forest trails and leading slow weekend photo walks where strangers trade coffee and film rolls.',
    tier: 'free',
    nestsLimit: 2,
    bonusNestSlots: 0,
    seedsMinutesLimit: 20,
    seedsMinutesUsed: 12,
    bonusSeedsMinutes: 0,
    connectionsCount: 790,
    impressionsCount: 3620,
    communitiesCount: 2,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_camila_1',
        label: 'Cloud Forest Photo Essays',
        url: 'https://cordilleranotes.co/camila',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_camila_1',
        title: 'Latin America Outdoor Storytelling Award',
        organization: 'Andean Conservation Press',
        year: '2025',
        summary:
          'Mapped 12 community-stewarded hiking loops with illustrated pocket trail guides.',
      },
    ],
    skills: ['35mm Photography', 'Trail Mapping', 'Visual Storytelling', 'Photo Walks', 'Conservation'],
    recentVisitors: [],
  },

  u_kwame: {
    id: 'u_kwame',
    name: 'Kwame Boateng',
    handle: '@kwame',
    role: 'Fintech Safety & Passkey UX Engineer',
    organization: 'GoldCoast Trust Labs',
    email: 'kwame.boateng@cronium.network',
    location: 'Accra, Ghana',
    avatar: PORTRAIT_KWAME,
    coverImage: COVER_KWAME,
    status: 'online',
    verifiedColor: 'emerald',
    bio: 'Replacing confusing security codes with one-tap biometric passkeys and friendly scam-awareness cards for mobile-first small businesses.',
    tier: 'plus',
    nestsLimit: 5,
    bonusNestSlots: 0,
    seedsMinutesLimit: 30,
    seedsMinutesUsed: 13,
    bonusSeedsMinutes: 0,
    connectionsCount: 1185,
    impressionsCount: 4780,
    communitiesCount: 4,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_kwame_1',
        label: 'WebAuthn Starter Kit',
        url: 'https://github.com/kwame-trustlabs',
        platform: 'GitHub',
      },
    ],
    achievements: [
      {
        id: 'ach_kwame_1',
        title: 'African Mobile Security UX Award',
        organization: 'West Africa Builders Summit',
        year: '2026',
        summary:
          'Helped 30+ neighborhood shops switch to hardware-backed passkeys, cutting phishing losses by 81%.',
      },
    ],
    skills: ['Passkeys & WebAuthn', 'Mobile Security', 'Friendly UX', 'TypeScript', 'Payments Safety'],
    recentVisitors: [],
  },

  u_marta: {
    id: 'u_marta',
    name: 'Marta Zielinska',
    handle: '@marta',
    role: 'Botanical Illustrator & Citizen Science Host',
    organization: 'Vistula Herbarium Studio',
    email: 'marta.zielinska@cronium.network',
    location: 'Kraków, Poland',
    avatar: PORTRAIT_MARTA,
    coverImage: COVER_MARTA,
    status: 'away',
    verifiedColor: 'slate',
    bio: 'Painting watercolor flora studies and building interactive open-source plant guides for curious weekend park explorers.',
    tier: 'free',
    nestsLimit: 2,
    bonusNestSlots: 0,
    seedsMinutesLimit: 20,
    seedsMinutesUsed: 6,
    bonusSeedsMinutes: 0,
    connectionsCount: 640,
    impressionsCount: 2890,
    communitiesCount: 2,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_marta_1',
        label: 'Digital Herbarium',
        url: 'https://vistulaherbarium.pl/marta',
        platform: 'Portfolio',
      },
    ],
    achievements: [
      {
        id: 'ach_marta_1',
        title: 'Botanical Art & Science Showcase',
        organization: 'Kraków Natural History Museum',
        year: '2025',
        summary:
          'Illustrated 80 native meadow species paired with interactive leaf-vein identification cards.',
      },
    ],
    skills: ['Botanical Illustration', 'WebGL Viewers', 'Citizen Science', 'Watercolor', 'Nature Walks'],
    recentVisitors: [],
  },

  u_omer: {
    id: 'u_omer',
    name: 'Omer Demir',
    handle: '@omer',
    role: 'Precision Optics & Amateur Telescope Maker',
    organization: 'Bosphorus Sky Workshop',
    email: 'omer.demir@cronium.network',
    location: 'Istanbul, Turkey',
    avatar: PORTRAIT_OMER,
    coverImage: COVER_OMER,
    status: 'online',
    verifiedColor: 'amber',
    bio: 'Hand-grinding parabolic telescope mirrors, running sidewalk stargazing nights, and sharing simple optical benches for student physics clubs.',
    tier: 'pro',
    nestsLimit: 10,
    bonusNestSlots: 0,
    seedsMinutesLimit: 40,
    seedsMinutesUsed: 17,
    bonusSeedsMinutes: 0,
    connectionsCount: 1490,
    impressionsCount: 6150,
    communitiesCount: 5,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_omer_1',
        label: 'Mirror Grinding Notes',
        url: 'https://bosphorussky.org/omer',
        platform: 'Research',
      },
    ],
    achievements: [
      {
        id: 'ach_omer_1',
        title: 'Public Astronomy Outreach Medal',
        organization: 'Anatolian Optics Society',
        year: '2026',
        summary:
          'Guided 22 student teams to grind and collimate their own portable 8-inch backyard telescopes.',
      },
    ],
    skills: ['Optical Benches', 'Telescope Mirrors', 'Astrophotography', 'Physics Clubs', 'Laser Interferometry'],
    recentVisitors: [],
  },

  u_tessa: {
    id: 'u_tessa',
    name: 'Tessa Gallagher',
    handle: '@tessa',
    role: 'Indie Podcast Producer & Community Host',
    organization: 'Liffey Tape House',
    email: 'tessa.gallagher@cronium.network',
    location: 'Dublin, Ireland',
    avatar: PORTRAIT_TESSA,
    coverImage: COVER_TESSA,
    status: 'online',
    verifiedColor: 'emerald',
    bio: 'Producing warm narrative audio documentaries and organizing Saturday morning pastry-and-editing tables for independent storytellers.',
    tier: 'plus',
    nestsLimit: 5,
    bonusNestSlots: 0,
    seedsMinutesLimit: 30,
    seedsMinutesUsed: 10,
    bonusSeedsMinutes: 0,
    connectionsCount: 1090,
    impressionsCount: 4620,
    communitiesCount: 4,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_tessa_1',
        label: 'Liffey Audio Stories',
        url: 'https://liffeytape.ie/tessa',
        platform: 'Podcast',
      },
    ],
    achievements: [
      {
        id: 'ach_tessa_1',
        title: 'Independent Audio Storytelling Prize',
        organization: 'Dublin Radio & Podcast Guild',
        year: '2025',
        summary:
          'Hosted 40+ neighborhood live listening sessions celebrating local craftspeople and founders.',
      },
    ],
    skills: ['Podcast Production', 'Audio Editing', 'Interview Craft', 'Community Meetups', 'Voice Storytelling'],
    recentVisitors: [],
  },

  u_wei: {
    id: 'u_wei',
    name: 'Wei-Lin Zhou',
    handle: '@weilin',
    role: 'Urban Farming & Smart Greenhouse Tinkerer',
    organization: 'Formosa Rooftop Greens',
    email: 'weilin.zhou@cronium.network',
    location: 'Taipei, Taiwan',
    avatar: PORTRAIT_WEI,
    coverImage: COVER_WEI,
    status: 'online',
    verifiedColor: 'slate',
    bio: 'Wiring gentle solar misting pumps and open hydroponic dashboards that turn apartment balconies into thriving herb gardens.',
    tier: 'free',
    nestsLimit: 2,
    bonusNestSlots: 0,
    seedsMinutesLimit: 20,
    seedsMinutesUsed: 8,
    bonusSeedsMinutes: 0,
    connectionsCount: 575,
    impressionsCount: 2530,
    communitiesCount: 2,
    hideCommunitiesOnProfile: false,
    verifiedLinks: [
      {
        id: 'l_wei_1',
        label: 'Balcony Hydroponics Guide',
        url: 'https://github.com/weilin-greens',
        platform: 'GitHub',
      },
    ],
    achievements: [
      {
        id: 'ach_wei_1',
        title: 'Taipei Urban Greenery Innovation Award',
        organization: 'City Rooftop Collective',
        year: '2026',
        summary:
          'Helped 16 apartment buildings install low-water rooftop basil and greens beds monitored via local Wi-Fi.',
      },
    ],
    skills: ['Hydroponics', 'Urban Farming', 'IoT Sensors', 'Plant Care', 'Community Gardens'],
    recentVisitors: [],
  },
};

function makeMember(profile: UserProfile, sharedInterests: number): Nest['members'][number] {
  return {
    id: profile.id,
    name: profile.name,
    role: profile.role,
    organization: profile.organization,
    location: profile.location,
    bio: profile.bio,
    skills: profile.skills,
    sharedInterests,
    verified: profile.tier !== 'free',
    verifiedColor:
      profile.tier === 'pro'
        ? 'amber'
        : profile.tier === 'plus'
          ? 'emerald'
          : undefined,
    avatar: profile.avatar,
    active: profile.status === 'online',
  };
}

// ============================================================================
// CURATED NESTS (Wired cleanly to the 18 brand-new peers + Jennies Vance)
// ============================================================================
export const INITIAL_NESTS: Nest[] = [
  {
    id: 'comm_ml',
    name: 'Neural Vision & Generative AI',
    category: 'Creative AI & Tools',
    description:
      'Friendly makers, researchers, and designers exploring practical everyday AI, visual craft, and private on-device helpers.',
    coverImage: POST_ML_VISUAL,
    accentHex: '#4F39F6',
    activeMembers: 342,
    totalMembers: 1840,
    matchPercent: 98,
    tags: ['Machine Learning', 'Digital Art', 'Research'],
    joined: true,
    channels: [
      {
        id: 'ch_ml_general',
        name: 'general',
        topic: 'Everyday AI wins, visual craft, and helpful private tools',
        unreadCount: 0,
      },
      {
        id: 'ch_ml_local',
        name: 'local-conversation',
        topic: 'Gallery visits, sketchbook coffee hours, and nearby creative meetups',
        unreadCount: 3,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_sooyeon, 6),
      makeMember(PEER_PROFILES.u_claire, 5),
      makeMember(PEER_PROFILES.u_rohan, 5),
      makeMember(PEER_PROFILES.u_marta, 4),
      makeMember(PEER_PROFILES.u_tessa, 4),
      makeMember(PEER_PROFILES.u_daiki, 4),
      makeMember(CURRENT_USER, 6),
    ],
  },
  {
    id: 'oss_systems',
    name: 'High-Throughput OSS Systems',
    category: 'Open-Source & Builders',
    description:
      'Welcoming open-source maintainers, product makers, and local coffee chapters building fast, dependable everyday software.',
    coverImage: POST_SYSTEMS_OPS,
    accentHex: '#0F766E',
    activeMembers: 374,
    totalMembers: 2190,
    matchPercent: 95,
    tags: ['Open-Source', 'AI Startup', 'Systems'],
    joined: true,
    channels: [
      {
        id: 'ch_sys_general',
        name: 'general',
        topic: 'Friendly open-source craft, welcoming docs, and calm launches',
        unreadCount: 0,
      },
      {
        id: 'ch_sys_local',
        name: 'local-conversation',
        topic: 'Neighborhood coffee mornings, walk-and-talks, and coworking tables',
        unreadCount: 2,
      },
      {
        id: 'ch_sys_workflows',
        name: 'team-workflows',
        topic: 'Simple boards, async handoffs, and stress-free team habits',
        unreadCount: 1,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_henrik, 5),
      makeMember(PEER_PROFILES.u_marisol, 5),
      makeMember(PEER_PROFILES.u_tobias, 5),
      makeMember(PEER_PROFILES.u_kwame, 4),
      makeMember(PEER_PROFILES.u_rafael, 4),
      makeMember(PEER_PROFILES.u_callum, 4),
      makeMember(PEER_PROFILES.u_wei, 3),
      makeMember(CURRENT_USER, 6),
    ],
  },
  {
    id: 'comm_cyber',
    name: 'Zero-Trust Cyber Defense',
    category: 'Everyday Digital Safety',
    description:
      'Making online privacy, passkeys, and safe family tech effortless and welcoming for everyone.',
    coverImage: POST_PRIVACY_LAPTOP,
    accentHex: '#6D28D9',
    activeMembers: 218,
    totalMembers: 1260,
    matchPercent: 91,
    tags: ['Online Safety', 'Privacy', 'Workshops'],
    joined: true,
    channels: [
      {
        id: 'ch_cyber_general',
        name: 'general',
        topic: 'Simple passkey tips, scam-spotting guides, and everyday digital peace of mind',
        unreadCount: 1,
      },
      {
        id: 'ch_cyber_local',
        name: 'local-conversation',
        topic: 'Community library safety clinics and neighborhood Q&A mornings',
        unreadCount: 0,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_aisha, 5),
      makeMember(PEER_PROFILES.u_kwame, 5),
      makeMember(PEER_PROFILES.u_henrik, 4),
      makeMember(PEER_PROFILES.u_sooyeon, 4),
      makeMember(CURRENT_USER, 5),
    ],
  },
  {
    id: 'comm_robotics',
    name: 'Space & Robotics Builders',
    category: 'Makers & Exploration',
    description:
      'Hands-on rover builders, weekend makerspaces, backyard astronomers, and clean-energy tinkerers.',
    coverImage: COVER_OMER,
    accentHex: '#B45309',
    activeMembers: 264,
    totalMembers: 1490,
    matchPercent: 89,
    tags: ['Robotics', 'Space Tech', 'Hardware'],
    joined: false,
    channels: [
      {
        id: 'ch_robo_general',
        name: 'general',
        topic: 'Drone prototypes, student maker kits, and backyard astronomy wins',
        unreadCount: 2,
      },
      {
        id: 'ch_robo_local',
        name: 'local-conversation',
        topic: 'Stargazing carpools, open workshop nights, and spare-part swaps',
        unreadCount: 0,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_rohan, 5),
      makeMember(PEER_PROFILES.u_omer, 5),
      makeMember(PEER_PROFILES.u_tobias, 4),
      makeMember(PEER_PROFILES.u_rafael, 4),
      makeMember(PEER_PROFILES.u_wei, 4),
    ],
  },
  {
    id: 'comm_startups',
    name: 'AI Builders & Startup Hub',
    category: 'Startups & Hackathons',
    description:
      'Founders, hackers, and product makers building AI startups, finding co-founders, forming hackathon teams, and shipping MVPs.',
    coverImage: POST_MEETUP_TABLE,
    accentHex: '#4F46E5',
    activeMembers: 264,
    totalMembers: 1620,
    matchPercent: 96,
    tags: ['AI Startup', 'Co-Founder', 'Hackathon Team', 'Ship an MVP', 'Startups'],
    joined: false,
    channels: [
      {
        id: 'ch_start_general',
        name: 'general',
        topic: 'Daily founder standups, MVP feedback, and launch milestones',
        unreadCount: 3,
      },
      {
        id: 'ch_start_hackathon',
        name: 'hackathon-teams',
        topic: 'Forming weekend squads and finding technical co-founders',
        unreadCount: 4,
      },
      {
        id: 'ch_start_local',
        name: 'local-conversation',
        topic: 'Founder coffees, demo nights, and local coworking tables',
        unreadCount: 2,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_ines, 5),
      makeMember(PEER_PROFILES.u_kwame, 5),
      makeMember(PEER_PROFILES.u_sooyeon, 4),
      makeMember(PEER_PROFILES.u_henrik, 4),
    ],
  },
  {
    id: 'comm_trailblazers',
    name: 'Global Trailblazers & Coffee Club',
    category: 'Outdoors & Offline Fun',
    description:
      'Weekend hikers, specialty coffee lovers, street photographers, and chess players hosting real-world walks and cafe meetups.',
    coverImage: POST_WATERFRONT,
    accentHex: '#059669',
    activeMembers: 228,
    totalMembers: 1180,
    matchPercent: 92,
    tags: ['Hiking', 'Coffee', 'Photography', 'Chess', 'Travel'],
    joined: false,
    channels: [
      {
        id: 'ch_trail_general',
        name: 'general',
        topic: 'Favorite trail routes, pour-over brews, and weekend chess matches',
        unreadCount: 1,
      },
      {
        id: 'ch_trail_local',
        name: 'local-conversation',
        topic: 'Saturday morning hikes, coffee crawls, and photo walks near you',
        unreadCount: 2,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_camila, 5),
      makeMember(PEER_PROFILES.u_marisol, 5),
      makeMember(PEER_PROFILES.u_callum, 4),
      makeMember(PEER_PROFILES.u_tessa, 4),
    ],
  },
  {
    id: 'comm_creatives',
    name: 'Digital Artists & Visual Creators',
    category: 'Design & Creative Craft',
    description:
      'Concept artists, UI designers, photographers, and creative technologists sharing sketchbook critiques and design systems.',
    coverImage: POST_DESIGN_DESK,
    accentHex: '#7C3AED',
    activeMembers: 186,
    totalMembers: 980,
    matchPercent: 90,
    tags: ['Digital Art', 'Photography', 'Design Systems', 'Product Design', 'Indie Games'],
    joined: false,
    channels: [
      {
        id: 'ch_art_general',
        name: 'general',
        topic: 'Share visual experiments, typography studies, and portfolio reviews',
        unreadCount: 2,
      },
      {
        id: 'ch_art_local',
        name: 'local-conversation',
        topic: 'Sketch walks, gallery visits, and neighborhood design studio nights',
        unreadCount: 1,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_claire, 5),
      makeMember(PEER_PROFILES.u_ines, 5),
      makeMember(PEER_PROFILES.u_marta, 4),
      makeMember(PEER_PROFILES.u_camila, 4),
    ],
  },
  {
    id: 'comm_music',
    name: 'Sound Design & Music Producers',
    category: 'Audio & Creativity',
    description:
      'Audio engineers, synth tinkerers, beatmakers, and podcast creators exchanging track feedback and studio workflows.',
    coverImage: POST_AUDIO_STUDIO,
    accentHex: '#2563EB',
    activeMembers: 152,
    totalMembers: 760,
    matchPercent: 87,
    tags: ['Music', 'Music Production', 'Synths', 'Podcast', 'Audio'],
    joined: false,
    channels: [
      {
        id: 'ch_music_general',
        name: 'general',
        topic: 'Track feedback, modular synths, and bedroom studio tips',
        unreadCount: 1,
      },
      {
        id: 'ch_music_local',
        name: 'local-conversation',
        topic: 'Vinyl listening sessions, open mic nights, and local studio jams',
        unreadCount: 1,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_daiki, 5),
      makeMember(PEER_PROFILES.u_leila, 5),
      makeMember(PEER_PROFILES.u_tessa, 4),
    ],
  },
  {
    id: 'comm_physics',
    name: 'Deep Tech & Quantum Research',
    category: 'Science & Academia',
    description:
      'Physics enthusiasts, machine learning researchers, and study groups breaking down optics, oceanography, and frontier preprints.',
    coverImage: POST_COASTAL_LIBRARY,
    accentHex: '#0284C7',
    activeMembers: 174,
    totalMembers: 890,
    matchPercent: 93,
    tags: ['Physics', 'Quantum Computing', 'Machine Learning', 'Publish Research', 'Study Group'],
    joined: false,
    channels: [
      {
        id: 'ch_phys_general',
        name: 'general',
        topic: 'Weekly paper breakdowns, optical builds, and mentorship threads',
        unreadCount: 2,
      },
      {
        id: 'ch_phys_local',
        name: 'local-conversation',
        topic: 'University seminar visits, journal clubs, and quiet reading groups',
        unreadCount: 1,
      },
    ],
    members: [
      makeMember(PEER_PROFILES.u_omer, 5),
      makeMember(PEER_PROFILES.u_callum, 4),
      makeMember(PEER_PROFILES.u_aisha, 4),
      makeMember(PEER_PROFILES.u_rohan, 4),
    ],
  },
];

// Build full directory map for channel conversations
const ALL_MEMBER_DIRECTORY: Record<string, MemberDirectoryEntry> = Object.fromEntries(
  [CURRENT_USER, ...Object.values(PEER_PROFILES)].map((p) => [
    p.id,
    { id: p.id, name: p.name, role: p.role, avatar: p.avatar },
  ])
);

export const INITIAL_CHANNEL_MESSAGES: Record<string, ChannelMessage[]> =
  buildInitialChannelMessages(ALL_MEMBER_DIRECTORY);

// ============================================================================
// DIRECT MESSAGE THREADS (Brand-new peers)
// ============================================================================
export const INITIAL_DIRECT_MESSAGES: DirectMessageThread[] = [
  {
    id: 'dm_henrik',
    peerId: 'u_henrik',
    peerName: 'Henrik Solberg',
    peerRole: 'Local-First Storage Architect',
    peerAvatar: PORTRAIT_HENRIK,
    peerStatus: 'online',
    lastTimestamp: '21:12',
    unreadCount: 1,
    messages: [
      {
        id: 'dm_h_1',
        senderId: 'u_henrik',
        senderName: 'Henrik Solberg',
        content:
          'Hey Jennies! Loved the paper wireframe sketches and offline phrase-pin demo you posted earlier today.',
        timestamp: '21:05',
      },
      {
        id: 'dm_h_2',
        senderId: 'u_jennies',
        senderName: 'Jennies Vance',
        content:
          'Thanks so much, Henrik! Would love to compare notes on your FjordSync local-first checklists whenever you have a quiet 15 minutes.',
        timestamp: '21:09',
      },
      {
        id: 'dm_h_3',
        senderId: 'u_henrik',
        senderName: 'Henrik Solberg',
        content: "Let me know if you're around — no rush at all.",
        timestamp: '21:12',
      },
    ],
  },
  {
    id: 'dm_marisol',
    peerId: 'u_marisol',
    peerName: 'Marisol Delgado',
    peerRole: 'Urban Mobility & Transit Architect',
    peerAvatar: PORTRAIT_MARISOL,
    peerStatus: 'online',
    lastTimestamp: 'Just now',
    unreadCount: 0,
    messages: [
      {
        id: 'dm_m_1',
        senderId: 'u_marisol',
        senderName: 'Marisol Delgado',
        content: 'Sharing our Barcelona pedestrian map notes soon!',
        timestamp: 'Just now',
      },
    ],
  },
];

// ============================================================================
// 27 BRAND-NEW 100% UNIQUE SEED POSTS
// Every profile (Jennies + all 18 peers) has 1-3 brand-new posts.
// ZERO duplicate descriptions. ZERO duplicate mediaImage. ZERO cover overlap.
// ============================================================================
export const INITIAL_SEEDS: SeedPost[] = [
  // 1. JENNIES VANCE — Brand-new Post #1 (Image)
  {
    id: 'seed_1',
    authorId: CURRENT_USER.id,
    authorName: CURRENT_USER.name,
    authorRole: CURRENT_USER.role,
    authorAvatar: CURRENT_USER.avatar,
    nestId: 'comm_ml',
    nestName: 'Neural Vision & Generative AI',
    timestamp: '18m ago',
    audience: 'anyone',
    content:
      'Spent a quiet morning sketching calm three-card mobile layouts on paper before touching a single screen. Removing badges and secondary chrome cut user decision time in half during our Austin studio tests.',
    mediaImage: POST_JENNIES_DESK,
    mediaCaption: 'Paper wireframe notebook alongside calm card prototypes on tablet',
    mediaType: 'image',
    tags: ['CalmUI', 'Wireframes', 'ProductDesign'],
    reactions: { like: 142, brilliant: 54, insightful: 68, celebrate: 31 },
    userReaction: null,
    repostsCount: 24,
    repostedByUser: false,
    saved: false,
    comments: [
      {
        id: 'c_1_1',
        authorName: 'Sooyeon Park',
        authorRole: 'Everyday AI Accessibility Designer',
        authorAvatar: PORTRAIT_SOOYEON,
        content: 'Paper-first layouts always feel noticeably kinder on the eyes once they ship.',
        timestamp: '9m ago',
      },
    ],
  },

  // 2. MARISOL DELGADO — Post #1 (Image)
  {
    id: 'seed_2',
    authorId: 'u_marisol',
    authorName: PEER_PROFILES.u_marisol.name,
    authorRole: PEER_PROFILES.u_marisol.role,
    authorAvatar: PORTRAIT_MARISOL,
    nestId: 'oss_systems',
    nestName: 'High-Throughput OSS Systems',
    timestamp: '42m ago',
    audience: 'anyone',
    content:
      'We open-sourced our twilight bike-lane demand heatmap built from anonymous counter loops along the harbor promenade. City planners already spotted two missing shaded crossings.',
    mediaImage: POST_HARBOR,
    mediaCaption: 'Dusk harbor corridor surveyed for safer cycling and pedestrian crossings',
    mediaType: 'image',
    tags: ['UrbanMobility', 'OpenData', 'WalkableCities'],
    reactions: { like: 118, brilliant: 47, insightful: 63, celebrate: 28 },
    userReaction: null,
    repostsCount: 19,
    repostedByUser: false,
    saved: false,
    comments: [
      {
        id: 'c_2_1',
        authorName: 'Tobias Lindner',
        authorRole: 'Climate Sensor & Microgrid Engineer',
        authorAvatar: PORTRAIT_TOBIAS,
        content: 'Pairing open traffic loops with tree-canopy shade data is brilliant, Marisol.',
        timestamp: '22m ago',
      },
    ],
  },

  // 3. JENNIES VANCE — Brand-new Post #2 (Video)
  {
    id: 'seed_3',
    authorId: CURRENT_USER.id,
    authorName: CURRENT_USER.name,
    authorRole: CURRENT_USER.role,
    authorAvatar: CURRENT_USER.avatar,
    nestId: 'comm_ml',
    nestName: 'Neural Vision & Generative AI',
    timestamp: '1h ago',
    audience: 'anyone',
    content:
      'Quick outdoor café test of our pocket offline phrase pin—zero Wi-Fi, zero cloud recordings, and crisp two-way translations in under half a second even with espresso machines humming nearby.',
    mediaImage: POST_JENNIES_TRANSLATOR,
    mediaCaption: 'Live 72-second café field clip testing our matte-white offline voice pin',
    mediaType: 'video',
    mediaDuration: '1:12',
    tags: ['OfflineAI', 'VoiceUX', 'HardwareDemo'],
    reactions: { like: 196, brilliant: 83, insightful: 74, celebrate: 52 },
    userReaction: null,
    repostsCount: 41,
    repostedByUser: false,
    saved: true,
    comments: [
      {
        id: 'c_3_1',
        authorName: 'Henrik Solberg',
        authorRole: 'Local-First Storage Architect',
        authorAvatar: PORTRAIT_HENRIK,
        content: 'Half-second latency completely offline is the exact gold standard for travel tools!',
        timestamp: '35m ago',
      },
    ],
  },

  // 4. ROHAN DESHMUKH — Post #1 (Video)
  {
    id: 'seed_4',
    authorId: 'u_rohan',
    authorName: PEER_PROFILES.u_rohan.name,
    authorRole: PEER_PROFILES.u_rohan.role,
    authorAvatar: PORTRAIT_ROHAN,
    nestId: 'comm_robotics',
    nestName: 'Space & Robotics Builders',
    timestamp: '2h ago',
    audience: 'anyone',
    content:
      'Recorded our autonomous orchard micro-drone weaving cleanly around low mango branches using a single stereo camera and a lightweight optical-flow loop running at 90 fps.',
    mediaImage: POST_ROBOTICS_RIG,
    mediaCaption: 'Bench-to-canopy obstacle-avoidance telemetry clip from Bengaluru test flight',
    mediaType: 'video',
    mediaDuration: '1:26',
    tags: ['Robotics', 'AutonomousFlight', 'EdgeVision'],
    reactions: { like: 164, brilliant: 79, insightful: 58, celebrate: 43 },
    userReaction: null,
    repostsCount: 33,
    repostedByUser: false,
    saved: false,
    comments: [
      {
        id: 'c_4_1',
        authorName: 'Omer Demir',
        authorRole: 'Precision Optics & Amateur Telescope Maker',
        authorAvatar: PORTRAIT_OMER,
        content: 'That optical-flow smoothness under dappled sunlight is seriously impressive, Rohan.',
        timestamp: '1h ago',
      },
    ],
  },

  // 5. AISHA KAMARA — Post #1 (Image)
  {
    id: 'seed_5',
    authorId: 'u_aisha',
    authorName: PEER_PROFILES.u_aisha.name,
    authorRole: PEER_PROFILES.u_aisha.role,
    authorAvatar: PORTRAIT_AISHA,
    nestId: 'comm_cyber',
    nestName: 'Zero-Trust Cyber Defense',
    timestamp: '2h ago',
    audience: 'anyone',
    content:
      'Published a one-page encrypted intake kit for rural health volunteers so laptops automatically lock, sync locally over encrypted USB backups, and never leave patient names exposed on shared screens.',
    mediaImage: POST_PRIVACY_LAPTOP,
    mediaCaption: 'Offline-first clinic privacy workstation tested during Nairobi training week',
    mediaType: 'image',
    tags: ['DigitalPrivacy', 'HealthTech', 'ZeroTrust'],
    reactions: { like: 175, brilliant: 62, insightful: 89, celebrate: 47 },
    userReaction: null,
    repostsCount: 37,
    repostedByUser: false,
    saved: false,
    comments: [
      {
        id: 'c_5_1',
        authorName: 'Kwame Boateng',
        authorRole: 'Fintech Safety & Passkey UX Engineer',
        authorAvatar: PORTRAIT_KWAME,
        content: 'Sharing this with our Accra community clinic volunteers tomorrow—thank you Aisha!',
        timestamp: '1h ago',
      },
    ],
  },

  // 6. SOOYEON PARK — Post #1 (Image)
  {
    id: 'seed_6',
    authorId: 'u_sooyeon',
    authorName: PEER_PROFILES.u_sooyeon.name,
    authorRole: PEER_PROFILES.u_sooyeon.role,
    authorAvatar: PORTRAIT_SOOYEON,
    nestId: 'comm_ml',
    nestName: 'Neural Vision & Generative AI',
    timestamp: '3h ago',
    audience: 'anyone',
    content:
      'Tested three plain-language AI uncertainty indicators with 18 senior smartphone readers in Seoul. Replacing percentages with clear phrases like "Verified from 2 receipts" boosted trust and accuracy dramatically.',
    mediaImage: POST_AI_STUDIO,
    mediaCaption: 'Usability lab comparison of honest plain-language AI confidence cards',
    mediaType: 'image',
    tags: ['Accessibility', 'AITransparency', 'UXResearch'],
    reactions: { like: 158, brilliant: 71, insightful: 94, celebrate: 29 },
    userReaction: null,
    repostsCount: 28,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 7. DAIKI MORIMOTO — Post #1 (Video)
  {
    id: 'seed_7',
    authorId: 'u_daiki',
    authorName: PEER_PROFILES.u_daiki.name,
    authorRole: PEER_PROFILES.u_daiki.role,
    authorAvatar: PORTRAIT_DAIKI,
    nestId: 'comm_music',
    nestName: 'Sound Design & Music Producers',
    timestamp: '3h ago',
    audience: 'anyone',
    content:
      'Broke down how I layered freshly recorded Sapporo snowfall crunch under a warm four-voice polyphonic synth patch so our cozy mountain adventure game feels alive at dusk.',
    mediaImage: POST_AUDIO_STUDIO,
    mediaCaption: '2-minute studio patch walkthrough blending foley snow recordings and analog chords',
    mediaType: 'video',
    mediaDuration: '2:04',
    tags: ['SynthDesign', 'GameAudio', 'Soundscape'],
    reactions: { like: 129, brilliant: 56, insightful: 42, celebrate: 38 },
    userReaction: null,
    repostsCount: 21,
    repostedByUser: false,
    saved: false,
    comments: [
      {
        id: 'c_7_1',
        authorName: 'Leila Haddadi',
        authorRole: 'Architectural Acoustics & Spatial Sound Artist',
        authorAvatar: PORTRAIT_LEILA,
        content: 'That soft low-pass filter sweep around 1:10 gave me instant chills—gorgeous texture!',
        timestamp: '2h ago',
      },
    ],
  },

  // 8. TOBIAS LINDNER — Post #1 (Image)
  {
    id: 'seed_8',
    authorId: 'u_tobias',
    authorName: PEER_PROFILES.u_tobias.name,
    authorRole: PEER_PROFILES.u_tobias.role,
    authorAvatar: PORTRAIT_TOBIAS,
    nestId: 'oss_systems',
    nestName: 'High-Throughput OSS Systems',
    timestamp: '4h ago',
    audience: 'anyone',
    content:
      'Our open-source home solar microgrid controller just wrapped 90 consecutive winter days with zero manual intervention—automatically shifting heat-pump cycles to sunny midday windows.',
    mediaImage: POST_SOLAR_HOME,
    mediaCaption: 'Passive solar residential roof running open-source load-balancing firmware',
    mediaType: 'image',
    tags: ['CleanEnergy', 'SolarMicrogrid', 'OpenSource'],
    reactions: { like: 147, brilliant: 52, insightful: 61, celebrate: 44 },
    userReaction: null,
    repostsCount: 26,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 9. HENRIK SOLBERG — Post #1 (Image)
  {
    id: 'seed_9',
    authorId: 'u_henrik',
    authorName: PEER_PROFILES.u_henrik.name,
    authorRole: PEER_PROFILES.u_henrik.role,
    authorAvatar: PORTRAIT_HENRIK,
    nestId: 'oss_systems',
    nestName: 'High-Throughput OSS Systems',
    timestamp: '4h ago',
    audience: 'anyone',
    content:
      'Synced a 4,200-note research workspace across three offline laptops on a ferry across the Oslo fjord—zero conflicts, sub-40ms merge time, and end-to-end keys that never leave the devices.',
    mediaImage: POST_MONITOR_DESK,
    mediaCaption: 'Local-first conflict-free sync telemetry benchmark across three test machines',
    mediaType: 'image',
    tags: ['LocalFirst', 'CRDT', 'SystemsCraft'],
    reactions: { like: 184, brilliant: 73, insightful: 81, celebrate: 34 },
    userReaction: null,
    repostsCount: 39,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 10. CLAIRE BEAUMONT — Post #1 (Image)
  {
    id: 'seed_10',
    authorId: 'u_claire',
    authorName: PEER_PROFILES.u_claire.name,
    authorRole: PEER_PROFILES.u_claire.role,
    authorAvatar: PORTRAIT_CLAIRE,
    nestId: 'comm_creatives',
    nestName: 'Digital Artists & Visual Creators',
    timestamp: '5h ago',
    audience: 'anyone',
    content:
      'Just finished printing linen swatch cards and optical-size proofs for Rhone Serif v1.4. Tuning ink traps for crisp print unexpectedly made 13px mobile body copy way cleaner too.',
    mediaImage: POST_DESIGN_DESK,
    mediaCaption: 'Morning proofing desk with variable serif print proofs and color swatches',
    mediaType: 'image',
    tags: ['Typography', 'EditorialDesign', 'Craft'],
    reactions: { like: 136, brilliant: 61, insightful: 48, celebrate: 35 },
    userReaction: null,
    repostsCount: 18,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 11. KWAME BOATENG — Post #1 (Video)
  {
    id: 'seed_11',
    authorId: 'u_kwame',
    authorName: PEER_PROFILES.u_kwame.name,
    authorRole: PEER_PROFILES.u_kwame.role,
    authorAvatar: PORTRAIT_KWAME,
    nestId: 'comm_cyber',
    nestName: 'Zero-Trust Cyber Defense',
    timestamp: '5h ago',
    audience: 'anyone',
    content:
      'Short 52-second walkthrough of the one-tap passkey login we rolled out for neighborhood merchants in Accra—checkout drop-off fell by 38% and SMS code delays disappeared overnight.',
    mediaImage: POST_ML_VISUAL,
    mediaCaption: '52-second passkey UX demo replacing slow SMS verification codes',
    mediaType: 'video',
    mediaDuration: '0:52',
    tags: ['Passkeys', 'FintechUX', 'OnlineSafety'],
    reactions: { like: 162, brilliant: 67, insightful: 76, celebrate: 49 },
    userReaction: null,
    repostsCount: 31,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 12. CALLUM REID — Post #1 (Video)
  {
    id: 'seed_12',
    authorId: 'u_callum',
    authorName: PEER_PROFILES.u_callum.name,
    authorRole: PEER_PROFILES.u_callum.role,
    authorAvatar: PORTRAIT_CALLUM,
    nestId: 'comm_physics',
    nestName: 'Deep Tech & Quantum Research',
    timestamp: '6h ago',
    audience: 'anyone',
    content:
      'Reviewed six weeks of Halifax harbor tide-buoy sonar sweeps from our coastal reading loft—cold-water kelp canopy density is up 19% along the protected eastern shoals.',
    mediaImage: POST_COASTAL_LIBRARY,
    mediaCaption: 'Harbor reading room walkthrough of autumn Atlantic kelp sonar logs',
    mediaType: 'video',
    mediaDuration: '1:38',
    tags: ['MarineScience', 'OpenData', 'OceanMapping'],
    reactions: { like: 138, brilliant: 49, insightful: 64, celebrate: 41 },
    userReaction: null,
    repostsCount: 22,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 13. JENNIES VANCE — Brand-new Post #3 (Image)
  {
    id: 'seed_13',
    authorId: CURRENT_USER.id,
    authorName: CURRENT_USER.name,
    authorRole: CURRENT_USER.role,
    authorAvatar: CURRENT_USER.avatar,
    nestId: 'comm_startups',
    nestName: 'AI Builders & Startup Hub',
    timestamp: '7h ago',
    audience: 'anyone',
    content:
      'Hosted a two-hour paper card-sorting sprint with eight Austin neighbors to simplify our onboarding flow. Watching non-designers rearrange sticky notes uncovered three jargon terms we deleted on the spot.',
    mediaImage: POST_JENNIES_WORKSHOP,
    mediaCaption: 'Afternoon studio card-sorting sprint mapping simpler everyday onboarding steps',
    mediaType: 'image',
    tags: ['UserResearch', 'CoDesign', 'CommunityBuild'],
    reactions: { like: 171, brilliant: 59, insightful: 82, celebrate: 37 },
    userReaction: null,
    repostsCount: 27,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 14. RAFAEL NOGUEIRA — Post #1 (Video)
  {
    id: 'seed_14',
    authorId: 'u_rafael',
    authorName: PEER_PROFILES.u_rafael.name,
    authorRole: PEER_PROFILES.u_rafael.role,
    authorAvatar: PORTRAIT_RAFAEL,
    nestId: 'comm_robotics',
    nestName: 'Space & Robotics Builders',
    timestamp: '8h ago',
    audience: 'anyone',
    content:
      'Time-lapse from our Lisbon maker bench snapping together a tool-free, weatherproof rainfall and particulate node—costs €26 in parts and streams live neighborhood microclimate readings.',
    mediaImage: POST_MAKER_BENCH,
    mediaCaption: '65-second workbench assembly clip for the open-source Tejo weather station',
    mediaType: 'video',
    mediaDuration: '1:05',
    tags: ['OpenHardware', 'CivicTech', 'MakerBench'],
    reactions: { like: 124, brilliant: 53, insightful: 49, celebrate: 30 },
    userReaction: null,
    repostsCount: 25,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 15. INES BENALI — Post #1 (Image)
  {
    id: 'seed_15',
    authorId: 'u_ines',
    authorName: PEER_PROFILES.u_ines.name,
    authorRole: PEER_PROFILES.u_ines.role,
    authorAvatar: PORTRAIT_INES,
    nestId: 'comm_creatives',
    nestName: 'Digital Artists & Visual Creators',
    timestamp: '9h ago',
    audience: 'anyone',
    content:
      'Documented fallen-petal botanical pigment baths gathered during our spring dye exchange—pairing pomegranate rind mordants with rainwater gave soft rose-blush linen with zero synthetic runoff.',
    mediaImage: POST_KYOTO_DYE,
    mediaCaption: 'Spring botanical color field notes inspiring our low-water rose linen dye batch',
    mediaType: 'image',
    tags: ['NaturalDyes', 'SustainableCraft', 'ColorStudy'],
    reactions: { like: 151, brilliant: 64, insightful: 46, celebrate: 53 },
    userReaction: null,
    repostsCount: 20,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 16. LEILA HADDADI — Post #1 (Image)
  {
    id: 'seed_16',
    authorId: 'u_leila',
    authorName: PEER_PROFILES.u_leila.name,
    authorRole: PEER_PROFILES.u_leila.role,
    authorAvatar: PORTRAIT_LEILA,
    nestId: 'comm_music',
    nestName: 'Sound Design & Music Producers',
    timestamp: '10h ago',
    audience: 'anyone',
    content:
      'Measured reverb decay before and after hanging modular cedar-and-wool acoustic baffles in a converted Montreal brick loft—reverberation dropped from 1.8s to a cozy 0.45s without losing warmth.',
    mediaImage: POST_BRICK_LOFT,
    mediaCaption: 'Converted brick studio loft tuned for natural acoustic conversation and recording',
    mediaType: 'image',
    tags: ['RoomAcoustics', 'Architecture', 'CalmSpaces'],
    reactions: { like: 112, brilliant: 48, insightful: 57, celebrate: 23 },
    userReaction: null,
    repostsCount: 16,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 17. CAMILA OROZCO — Post #1 (Image)
  {
    id: 'seed_17',
    authorId: 'u_camila',
    authorName: PEER_PROFILES.u_camila.name,
    authorRole: PEER_PROFILES.u_camila.role,
    authorAvatar: PORTRAIT_CAMILA,
    nestId: 'comm_trailblazers',
    nestName: 'Global Trailblazers & Coffee Club',
    timestamp: '11h ago',
    audience: 'anyone',
    content:
      'Led a slow evening lantern photo walk with nine fellow travelers—everyone shot on one fixed 35mm focal length and traded favorite neighborhood tea stops at the end of the route.',
    mediaImage: POST_TOKYO_EVENING,
    mediaCaption: 'Warm twilight alleyway study captured during our slow 35mm community walk',
    mediaType: 'image',
    tags: ['StreetPhotography', 'PhotoWalk', 'TravelNotes'],
    reactions: { like: 168, brilliant: 59, insightful: 34, celebrate: 46 },
    userReaction: null,
    repostsCount: 23,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 18. MARTA ZIELINSKA — Post #1 (Image)
  {
    id: 'seed_18',
    authorId: 'u_marta',
    authorName: PEER_PROFILES.u_marta.name,
    authorRole: PEER_PROFILES.u_marta.role,
    authorAvatar: PORTRAIT_MARTA,
    nestId: 'comm_creatives',
    nestName: 'Digital Artists & Visual Creators',
    timestamp: '12h ago',
    audience: 'anyone',
    content:
      'Finished an interactive browser leaf-vein explorer that lets weekend walkers zoom into high-res scans of our watercolor herbarium plates and compare native meadow species offline.',
    mediaImage: POST_CREATIVE_SCREEN,
    mediaCaption: 'Interactive shader preview zooming into botanical vein structures on desktop',
    mediaType: 'image',
    tags: ['BotanicalArt', 'CitizenScience', 'CreativeCode'],
    reactions: { like: 134, brilliant: 68, insightful: 51, celebrate: 33 },
    userReaction: null,
    repostsCount: 19,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 19. OMER DEMIR — Post #1 (Image)
  {
    id: 'seed_19',
    authorId: 'u_omer',
    authorName: PEER_PROFILES.u_omer.name,
    authorRole: PEER_PROFILES.u_omer.role,
    authorAvatar: PORTRAIT_OMER,
    nestId: 'comm_physics',
    nestName: 'Deep Tech & Quantum Research',
    timestamp: '14h ago',
    audience: 'anyone',
    content:
      'After 16 hours of hand-polishing with cerium oxide, our student club’s 8-inch parabolic mirror just passed its Foucault knife-edge bench test within 1/10th wave—ready for Saturday’s sidewalk Jupiter watch!',
    mediaImage: POST_OPTICAL_LAB,
    mediaCaption: 'Precision optical test bench checking mirror curvature before first light',
    mediaType: 'image',
    tags: ['Optics', 'Astronomy', 'MakerScience'],
    reactions: { like: 179, brilliant: 88, insightful: 65, celebrate: 61 },
    userReaction: null,
    repostsCount: 34,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 20. TESSA GALLAGHER — Post #1 (Image)
  {
    id: 'seed_20',
    authorId: 'u_tessa',
    authorName: PEER_PROFILES.u_tessa.name,
    authorRole: PEER_PROFILES.u_tessa.role,
    authorAvatar: PORTRAIT_TESSA,
    nestId: 'comm_trailblazers',
    nestName: 'Global Trailblazers & Coffee Club',
    timestamp: '16h ago',
    audience: 'anyone',
    content:
      'Twelve Dublin storytellers, podcasters, and writers packed our Saturday coffee-and-edit table—shared rough two-minute audio cuts, traded cardamom buns, and everyone left with a finished episode intro.',
    mediaImage: POST_COFFEE_COWORK,
    mediaCaption: 'Saturday morning Dublin storytelling and podcast feedback table',
    mediaType: 'image',
    tags: ['IndiePodcast', 'CoffeeClub', 'Storytelling'],
    reactions: { like: 143, brilliant: 41, insightful: 39, celebrate: 58 },
    userReaction: null,
    repostsCount: 15,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 21. WEI-LIN ZHOU — Post #1 (Video)
  {
    id: 'seed_21',
    authorId: 'u_wei',
    authorName: PEER_PROFILES.u_wei.name,
    authorRole: PEER_PROFILES.u_wei.role,
    authorAvatar: PORTRAIT_WEI,
    nestId: 'comm_startups',
    nestName: 'AI Builders & Startup Hub',
    timestamp: '18h ago',
    audience: 'anyone',
    content:
      'Walked neighbors through our rooftop hydroponic basil schedule board—simple moisture alerts and a shared harvest calendar turned one unused concrete terrace into 40 weekly baskets of fresh greens.',
    mediaImage: POST_MEETUP_TABLE,
    mediaCaption: '80-second community walkthrough mapping our Taipei rooftop harvest rotation',
    mediaType: 'video',
    mediaDuration: '1:20',
    tags: ['UrbanFarming', 'Hydroponics', 'NeighborhoodTech'],
    reactions: { like: 132, brilliant: 49, insightful: 55, celebrate: 45 },
    userReaction: null,
    repostsCount: 21,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 22. MARISOL DELGADO — Post #2 (Video)
  {
    id: 'seed_22',
    authorId: 'u_marisol',
    authorName: PEER_PROFILES.u_marisol.name,
    authorRole: PEER_PROFILES.u_marisol.role,
    authorAvatar: PORTRAIT_MARISOL,
    nestId: 'comm_trailblazers',
    nestName: 'Global Trailblazers & Coffee Club',
    timestamp: '1d ago',
    audience: 'anyone',
    content:
      'Filmed a breezy walk-and-talk audit along the newly resurfaced waterfront path—measuring bench spacing, stroller ramps, and shade cover with six neighborhood residents.',
    mediaImage: POST_WATERFRONT,
    mediaCaption: '1:45 golden-hour waterfront accessibility walk with local cyclists and parents',
    mediaType: 'video',
    mediaDuration: '1:45',
    tags: ['PedestrianFirst', 'CivicWalk', 'UrbanDesign'],
    reactions: { like: 119, brilliant: 42, insightful: 53, celebrate: 27 },
    userReaction: null,
    repostsCount: 14,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 23. TOBIAS LINDNER — Post #2 (Video)
  {
    id: 'seed_23',
    authorId: 'u_tobias',
    authorName: PEER_PROFILES.u_tobias.name,
    authorRole: PEER_PROFILES.u_tobias.role,
    authorAvatar: PORTRAIT_TOBIAS,
    nestId: 'comm_robotics',
    nestName: 'Space & Robotics Builders',
    timestamp: '1d ago',
    audience: 'anyone',
    content:
      'Hiked up before sunrise to calibrate two ridge-line wind and barometric sensors—captured a crisp 58-second check showing the solar capacitor staying at 96% charge at -6°C.',
    mediaImage: POST_ALPINE,
    mediaCaption: '58-second alpine sunrise ridge calibration check for sub-zero telemetry nodes',
    mediaType: 'video',
    mediaDuration: '0:58',
    tags: ['AlpineSensors', 'FieldEngineering', 'CleanTech'],
    reactions: { like: 148, brilliant: 57, insightful: 46, celebrate: 36 },
    userReaction: null,
    repostsCount: 18,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 24. AISHA KAMARA — Post #2 (Image)
  {
    id: 'seed_24',
    authorId: 'u_aisha',
    authorName: PEER_PROFILES.u_aisha.name,
    authorRole: PEER_PROFILES.u_aisha.role,
    authorAvatar: PORTRAIT_AISHA,
    nestId: 'comm_cyber',
    nestName: 'Zero-Trust Cyber Defense',
    timestamp: '1d ago',
    audience: 'anyone',
    content:
      'Over 45 public librarians met in our sunlit courtyard workshop to practice printing large-font passkey guides for first-time smartphone owners. Warm tea beats scary security slides every single time.',
    mediaImage: POST_COURTYARD,
    mediaCaption: 'Sunlit courtyard venue for Nairobi’s neighborhood digital safety clinic',
    mediaType: 'image',
    tags: ['CommunityClinics', 'DigitalLiteracy', 'Privacy'],
    reactions: { like: 166, brilliant: 54, insightful: 71, celebrate: 62 },
    userReaction: null,
    repostsCount: 29,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 25. ROHAN DESHMUKH — Post #2 (Image)
  {
    id: 'seed_25',
    authorId: 'u_rohan',
    authorName: PEER_PROFILES.u_rohan.name,
    authorRole: PEER_PROFILES.u_rohan.role,
    authorAvatar: PORTRAIT_ROHAN,
    nestId: 'comm_robotics',
    nestName: 'Space & Robotics Builders',
    timestamp: '2d ago',
    audience: 'anyone',
    content:
      'Rev C of our thumb-sized vision accelerator board just came off the reflow oven—runs quantized leaf-blight detection on-device at 1.15W so farmers never need cellular coverage in remote orchards.',
    mediaImage: POST_EDGE_CHIP,
    mediaCaption: 'Close-up of the Rev C ultra-low-power edge vision module',
    mediaType: 'image',
    tags: ['EdgeAI', 'PCBDesign', 'AgriTech'],
    reactions: { like: 155, brilliant: 74, insightful: 62, celebrate: 38 },
    userReaction: null,
    repostsCount: 27,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 26. SOOYEON PARK — Post #2 (Image)
  {
    id: 'seed_26',
    authorId: 'u_sooyeon',
    authorName: PEER_PROFILES.u_sooyeon.name,
    authorRole: PEER_PROFILES.u_sooyeon.role,
    authorAvatar: PORTRAIT_SOOYEON,
    nestId: 'comm_creatives',
    nestName: 'Digital Artists & Visual Creators',
    timestamp: '2d ago',
    audience: 'anyone',
    content:
      'Measured eye-fatigue scores across six warm off-white surface palettes in natural morning daylight. Pairing `#F8F9FB` canvas contrast with slightly taller line heights kept readers comfortable 30% longer.',
    mediaImage: POST_NORDIC_STUDIO,
    mediaCaption: 'Daylight studio reading-comfort desk testing low-glare neutral palettes',
    mediaType: 'image',
    tags: ['DesignSystems', 'ReadingComfort', 'UIResearch'],
    reactions: { like: 139, brilliant: 58, insightful: 77, celebrate: 24 },
    userReaction: null,
    repostsCount: 23,
    repostedByUser: false,
    saved: false,
    comments: [],
  },

  // 27. HENRIK SOLBERG — Post #2 (Image)
  {
    id: 'seed_27',
    authorId: 'u_henrik',
    authorName: PEER_PROFILES.u_henrik.name,
    authorRole: PEER_PROFILES.u_henrik.role,
    authorAvatar: PORTRAIT_HENRIK,
    nestId: 'oss_systems',
    nestName: 'High-Throughput OSS Systems',
    timestamp: '2d ago',
    audience: 'anyone',
    content:
      'Shared our team’s calm Tuesday release checklist: 3-bullet plain-English release notes, automated rollback dry-run, and zero Friday deploys. Maintainer burnout dropped immediately.',
    mediaImage: POST_SYSTEMS_OPS,
    mediaCaption: 'Calm systems operations blueprint adopted by 12 open-source maintainer squads',
    mediaType: 'image',
    tags: ['CalmEngineering', 'ReleaseNotes', 'Maintainers'],
    reactions: { like: 161, brilliant: 63, insightful: 84, celebrate: 40 },
    userReaction: null,
    repostsCount: 35,
    repostedByUser: false,
    saved: false,
    comments: [],
  },
];

// ============================================================================
// NOTIFICATIONS (Wired to brand-new peers & brand-new Seeds)
// ============================================================================
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    category: 'mention',
    title: 'Sooyeon Park replied in #general',
    body: 'Shared her plain-language AI confidence study inside Neural Vision & Generative AI.',
    timestamp: '8m ago',
    read: false,
    actorName: 'Sooyeon Park',
    actorAvatar: PORTRAIT_SOOYEON,
    targetSection: 'nests',
    targetNestId: 'comm_ml',
    targetChannelId: 'ch_ml_general',
  },
  {
    id: 'notif_2',
    category: 'rust',
    title: 'Rust matched 2 new high-fit Nests',
    body: 'Space & Robotics Builders (89% fit) and AI Builders & Startup Hub match your recent Seeds.',
    timestamp: '24m ago',
    read: false,
    actorName: 'Rust AI',
    targetSection: 'rust',
  },
  {
    id: 'notif_3',
    category: 'seed',
    title: 'Henrik Solberg published a new Seed',
    body: 'Synced 4,200 offline research notes across three laptops with zero merge conflicts.',
    timestamp: '2h ago',
    read: false,
    actorName: 'Henrik Solberg',
    actorAvatar: PORTRAIT_HENRIK,
    targetSection: 'seeds',
    targetSeedId: 'seed_9',
  },
  {
    id: 'notif_4',
    category: 'nest',
    title: '3 unread messages in #local-conversation',
    body: 'Marisol Delgado, Tessa Gallagher, and Camila Orozco posted about Saturday builders coffee.',
    timestamp: '5h ago',
    read: true,
    actorName: 'Marisol Delgado',
    actorAvatar: PORTRAIT_MARISOL,
    targetSection: 'nests',
    targetNestId: 'oss_systems',
    targetChannelId: 'ch_sys_local',
  },
  {
    id: 'notif_5',
    category: 'seed',
    title: 'Your Seed reply received 14 helpful marks',
    body: 'Members in Space & Robotics Builders appreciated your note on Rohan Deshmukh’s orchard drone clip.',
    timestamp: '1d ago',
    read: true,
    actorName: 'Aisha Kamara',
    actorAvatar: PORTRAIT_AISHA,
    targetSection: 'seeds',
    targetSeedId: 'seed_4',
  },
];

export const INITIAL_RUST_MESSAGES: RustChatMessage[] = [
  {
    id: 'rust_welcome',
    role: 'assistant',
    mode: 'general',
    timestamp: 'Now',
    content:
      'Hi! I am Rust, your friendly Cronium assistant. I can match you to welcoming Nests, summarize community discussions, help you draft clear Seed posts, or spark warm icebreakers in your groups.',
  },
];

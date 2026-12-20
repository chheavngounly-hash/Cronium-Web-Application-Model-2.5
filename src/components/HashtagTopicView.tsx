import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronRight,
  Clock,
  Globe,
  MapPin,
  Plus,
  Share2,
  Sparkles,
  SquarePen,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { ReactionType, SeedPost } from '../types/cronium';
import { SeedCard } from './SeedCard';

export interface RelevantPageItem {
  id: string;
  monogram: string;
  bgHex: string;
  accentHex: string;
  name: string;
  sector: string;
  city: string;
  followers: string;
  website: string;
  summary: string;
  focusTags: string[];
}

interface TopicDomainConfig {
  id: string;
  category: string;
  badgeBg: string;
  accentBar: string;
  keywords: string[];
  descriptionTemplate: (tagLabel: string) => string;
  relatedPool: string[];
  pages: RelevantPageItem[];
}

const TOPIC_DOMAINS: TopicDomainConfig[] = [
  {
    id: 'hardware',
    category: 'Ideas & Systems',
    badgeBg: '#4F46E5',
    accentBar: '#A5B4FC',
    keywords: [
      'hardware',
      'hardwaredemo',
      'openhardware',
      'pcbdesign',
      'makerbench',
      'waferscale',
      'aihardware',
      'riscv',
      'siliconphotonics',
      'silicon',
      'chip',
      'fpga',
      'embedded',
    ],
    descriptionTemplate: (label) =>
      `First-principles essays, working prototypes, and thoughtful exchanges exploring ${label}.`,
    relatedPool: ['WaferScale', 'AIHardware', 'RISCV', 'SiliconPhotonics', 'OpenHardware', 'PCBDesign'],
    pages: [
      {
        id: 'cerebras',
        monogram: 'WSE',
        bgHex: '#111827',
        accentHex: '#22D3EE',
        name: 'Cerebras Systems',
        sector: 'AI Semiconductors',
        city: 'Sunnyvale',
        followers: '84.5K followers',
        website: 'cerebras.ai',
        summary:
          'Architecting wafer-scale compute engines and high-bandwidth interconnects purpose-built for frontier model training and ultra-low-latency inference.',
        focusTags: ['WaferScale', 'AIHardware', 'HardwareDemo'],
      },
      {
        id: 'riscv-intl',
        monogram: 'RV',
        bgHex: '#1E293B',
        accentHex: '#F59E0B',
        name: 'RISC-V International',
        sector: 'Open Silicon ISA',
        city: 'Zurich',
        followers: '73.1K followers',
        website: 'riscv.org',
        summary:
          'Global non-profit stewarding open-standard instruction set architecture specifications, verification suites, and open silicon collaboration.',
        focusTags: ['RISCV', 'OpenHardware', 'PCBDesign'],
      },
      {
        id: 'nvidia-compute',
        monogram: 'CUDA',
        bgHex: '#0F172A',
        accentHex: '#84CC16',
        name: 'NVIDIA Compute',
        sector: 'GPU Architecture',
        city: 'Santa Clara',
        followers: '318.9K followers',
        website: 'developer.nvidia.com',
        summary:
          'Accelerated computing platforms, parallel kernel libraries, and next-generation hardware systems powering simulation and machine intelligence.',
        focusTags: ['AIHardware', 'SiliconPhotonics', 'HardwareDemo'],
      },
    ],
  },
  {
    id: 'ai-edge',
    category: 'AI & Local Intelligence',
    badgeBg: '#633BF5',
    accentBar: '#C4B5FD',
    keywords: [
      'offlineai',
      'edgeai',
      'edgevision',
      'aitransparency',
      'voiceux',
      'localmodel',
      'ml',
      'ai',
    ],
    descriptionTemplate: (label) =>
      `Practical benchmarks, on-device architectures, and human-centered research around ${label}.`,
    relatedPool: ['OfflineAI', 'EdgeAI', 'VoiceUX', 'AITransparency', 'EdgeVision', 'LocalFirst'],
    pages: [
      {
        id: 'huggingface-hub',
        monogram: 'HF',
        bgHex: '#18181B',
        accentHex: '#FACC15',
        name: 'Hugging Face Research',
        sector: 'Open Weights & Eval',
        city: 'Brooklyn',
        followers: '241.4K followers',
        website: 'huggingface.co',
        summary:
          'Open-source datasets, transparent evaluation leaderboards, and quantized model tooling for collaborative machine learning.',
        focusTags: ['OfflineAI', 'AITransparency', 'EdgeAI'],
      },
      {
        id: 'ollama-lab',
        monogram: 'OLL',
        bgHex: '#0F172A',
        accentHex: '#38BDF8',
        name: 'Ollama Local Runtime',
        sector: 'On-Device Inference',
        city: 'Palo Alto',
        followers: '112.8K followers',
        website: 'ollama.com',
        summary:
          'Lightweight local model runners enabling private, offline-capable assistants across laptops, workstations, and edge boards.',
        focusTags: ['OfflineAI', 'EdgeAI', 'VoiceUX'],
      },
      {
        id: 'allen-ai',
        monogram: 'AI2',
        bgHex: '#1E1B4B',
        accentHex: '#34D399',
        name: 'Allen Institute for AI',
        sector: 'Open Scientific AI',
        city: 'Seattle',
        followers: '96.2K followers',
        website: 'allenai.org',
        summary:
          'Non-profit research institute publishing fully open language models, training recipes, and transparency frameworks.',
        focusTags: ['AITransparency', 'EdgeVision', 'OpenSource'],
      },
    ],
  },
  {
    id: 'robotics',
    category: 'Robotics & Field Systems',
    badgeBg: '#0284C7',
    accentBar: '#7DD3FC',
    keywords: [
      'robotics',
      'autonomousflight',
      'alpinesensors',
      'fieldengineering',
      'drones',
      'mechatronics',
      'sensors',
    ],
    descriptionTemplate: (label) =>
      `Field logs, control loops, and real-world telemetry notes from builders working on ${label}.`,
    relatedPool: ['Robotics', 'AutonomousFlight', 'EdgeVision', 'FieldEngineering', 'AlpineSensors', 'PCBDesign'],
    pages: [
      {
        id: 'open-robotics',
        monogram: 'ROS',
        bgHex: '#0F172A',
        accentHex: '#38BDF8',
        name: 'Open Robotics Foundation',
        sector: 'Robot Operating System',
        city: 'Mountain View',
        followers: '104.2K followers',
        website: 'openrobotics.org',
        summary:
          'Stewards of ROS and Gazebo simulation stacks powering research labs, autonomous vehicles, and field robotics worldwide.',
        focusTags: ['Robotics', 'AutonomousFlight', 'OpenSource'],
      },
      {
        id: 'eth-rsl',
        monogram: 'RSL',
        bgHex: '#1E293B',
        accentHex: '#FB923C',
        name: 'ETH Robotic Systems Lab',
        sector: 'Alpine & Legged Robotics',
        city: 'Zurich',
        followers: '61.7K followers',
        website: 'rsl.ethz.ch',
        summary:
          'Pioneering rugged autonomous locomotion, high-altitude sensor arrays, and resilient perception in extreme outdoor terrain.',
        focusTags: ['AlpineSensors', 'FieldEngineering', 'Robotics'],
      },
      {
        id: 'px4-autopilot',
        monogram: 'PX4',
        bgHex: '#111827',
        accentHex: '#A78BFA',
        name: 'PX4 Dronecode Collective',
        sector: 'Open Flight Control',
        city: 'San Francisco',
        followers: '48.9K followers',
        website: 'px4.io',
        summary:
          'Community-maintained open flight stack for autonomous aerial mapping, environmental sensing, and rapid search-and-rescue drones.',
        focusTags: ['AutonomousFlight', 'EdgeVision', 'OpenHardware'],
      },
    ],
  },
  {
    id: 'design-ui',
    category: 'Design & Interfaces',
    badgeBg: '#7C3AED',
    accentBar: '#DDD6FE',
    keywords: [
      'calmui',
      'wireframes',
      'productdesign',
      'typography',
      'editorialdesign',
      'craft',
      'designsystems',
      'readingcomfort',
      'uiresearch',
      'accessibility',
      'uxresearch',
      'userresearch',
      'codesign',
      'fintechux',
    ],
    descriptionTemplate: (label) =>
      `Interface teardowns, typographic craft, and calm product patterns exploring ${label}.`,
    relatedPool: ['CalmUI', 'DesignSystems', 'Typography', 'ReadingComfort', 'Accessibility', 'ProductDesign'],
    pages: [
      {
        id: 'linear-craft',
        monogram: 'LIN',
        bgHex: '#111827',
        accentHex: '#818CF8',
        name: 'Linear Design Practice',
        sector: 'Interface Craft',
        city: 'San Francisco',
        followers: '158.4K followers',
        website: 'linear.app',
        summary:
          'Essays and interaction studies on keyboard-first workflows, visual clarity, and high-precision software design.',
        focusTags: ['CalmUI', 'ProductDesign', 'DesignSystems'],
      },
      {
        id: 'stripe-press',
        monogram: 'STP',
        bgHex: '#1E1B4B',
        accentHex: '#34D399',
        name: 'Stripe Design & Press',
        sector: 'Editorial & Systems',
        city: 'Dublin',
        followers: '192.0K followers',
        website: 'press.stripe.com',
        summary:
          'Publishing long-form design documentation, accessible typography benchmarks, and clean financial interface guidelines.',
        focusTags: ['Typography', 'EditorialDesign', 'FintechUX'],
      },
      {
        id: 'w3c-wai',
        monogram: 'WAI',
        bgHex: '#0F172A',
        accentHex: '#2DD4BF',
        name: 'W3C Accessibility Initiative',
        sector: 'Inclusive Standards',
        city: 'Cambridge',
        followers: '88.3K followers',
        website: 'w3.org/WAI',
        summary:
          'Open specifications, contrast research, and screen-reader patterns helping teams craft readable digital spaces for everyone.',
        focusTags: ['Accessibility', 'ReadingComfort', 'UXResearch'],
      },
    ],
  },
  {
    id: 'systems-oss',
    category: 'Systems & Open Source',
    badgeBg: '#3730A3',
    accentBar: '#A5B4FC',
    keywords: [
      'localfirst',
      'crdt',
      'systemscraft',
      'opensource',
      'calmengineering',
      'releasenotes',
      'maintainers',
      'creativecode',
    ],
    descriptionTemplate: (label) =>
      `Architecture notes, maintainer playbooks, and resilient software patterns centered on ${label}.`,
    relatedPool: ['LocalFirst', 'CRDT', 'SystemsCraft', 'OpenSource', 'CalmEngineering', 'Maintainers'],
    pages: [
      {
        id: 'ink-and-switch',
        monogram: 'I&S',
        bgHex: '#18181B',
        accentHex: '#F472B6',
        name: 'Ink & Switch Lab',
        sector: 'Local-First Research',
        city: 'San Francisco',
        followers: '67.4K followers',
        website: 'inkandswitch.com',
        summary:
          'Independent research studio inventing CRDT sync engines, malleable tools for thought, and offline-resilient collaboration software.',
        focusTags: ['LocalFirst', 'CRDT', 'SystemsCraft'],
      },
      {
        id: 'oxide-computer',
        monogram: 'OXD',
        bgHex: '#0F172A',
        accentHex: '#34D399',
        name: 'Oxide Computer Co.',
        sector: 'Rack-Scale Systems',
        city: 'Emeryville',
        followers: '94.1K followers',
        website: 'oxide.computer',
        summary:
          'Co-designing open firmware, Rust control planes, and transparent cloud hardware with deep public engineering logs.',
        focusTags: ['SystemsCraft', 'CalmEngineering', 'OpenSource'],
      },
      {
        id: 'oss-collective',
        monogram: 'OSC',
        bgHex: '#1E293B',
        accentHex: '#60A5FA',
        name: 'Open Source Collective',
        sector: 'Maintainer Sustainability',
        city: 'New York',
        followers: '53.8K followers',
        website: 'oscollective.org',
        summary:
          'Fiscal host and sustainability hub supporting thousands of independent open-source maintainers and community tools.',
        focusTags: ['Maintainers', 'ReleaseNotes', 'OpenSource'],
      },
    ],
  },
  {
    id: 'privacy-security',
    category: 'Privacy & Trust',
    badgeBg: '#0F766E',
    accentBar: '#5EEAD4',
    keywords: [
      'digitalprivacy',
      'privacy',
      'zerotrust',
      'passkeys',
      'onlinesafety',
      'security',
      'healthtech',
    ],
    descriptionTemplate: (label) =>
      `Threat models, zero-knowledge patterns, and human-friendly safeguards advancing ${label}.`,
    relatedPool: ['DigitalPrivacy', 'ZeroTrust', 'Passkeys', 'OnlineSafety', 'HealthTech', 'LocalFirst'],
    pages: [
      {
        id: 'signal-foundation',
        monogram: 'SIG',
        bgHex: '#0F172A',
        accentHex: '#38BDF8',
        name: 'Signal Technology Foundation',
        sector: 'Encrypted Communications',
        city: 'Mountain View',
        followers: '209.6K followers',
        website: 'signal.org',
        summary:
          'Non-profit advancing end-to-end cryptographic protocols, metadata minimization, and accessible private messaging.',
        focusTags: ['DigitalPrivacy', 'ZeroTrust', 'OnlineSafety'],
      },
      {
        id: 'fido-alliance',
        monogram: 'FIDO',
        bgHex: '#111827',
        accentHex: '#34D399',
        name: 'FIDO Alliance',
        sector: 'Passkey Authentication',
        city: 'San Jose',
        followers: '64.2K followers',
        website: 'fidoalliance.org',
        summary:
          'Open authentication standards replacing fragile passwords with phishing-resistant hardware-backed passkeys.',
        focusTags: ['Passkeys', 'FintechUX', 'OnlineSafety'],
      },
      {
        id: 'trail-of-bits',
        monogram: 'TOB',
        bgHex: '#18181B',
        accentHex: '#FB7185',
        name: 'Trail of Bits Security',
        sector: 'Audits & Cryptography',
        city: 'New York',
        followers: '78.9K followers',
        website: 'trailofbits.com',
        summary:
          'Security research engineers publishing open-source static analyzers, cryptography reviews, and zero-trust blueprints.',
        focusTags: ['ZeroTrust', 'Privacy', 'OpenSource'],
      },
    ],
  },
  {
    id: 'clean-energy',
    category: 'Climate & Energy',
    badgeBg: '#059669',
    accentBar: '#6EE7B7',
    keywords: [
      'cleanenergy',
      'solarmicrogrid',
      'cleantech',
      'urbanfarming',
      'hydroponics',
      'agritech',
      'sustainablecraft',
      'solar',
    ],
    descriptionTemplate: (label) =>
      `Microgrid builds, ecological data, and neighborhood sustainability work exploring ${label}.`,
    relatedPool: ['CleanEnergy', 'SolarMicrogrid', 'CleanTech', 'UrbanFarming', 'Hydroponics', 'AgriTech'],
    pages: [
      {
        id: 'electricity-maps',
        monogram: 'EM',
        bgHex: '#064E3B',
        accentHex: '#34D399',
        name: 'Electricity Maps',
        sector: 'Open Grid Telemetry',
        city: 'Copenhagen',
        followers: '71.4K followers',
        website: 'electricitymaps.com',
        summary:
          'Real-time open carbon intensity data and grid-aware scheduling tools helping communities align energy loads with renewables.',
        focusTags: ['CleanEnergy', 'SolarMicrogrid', 'OpenData'],
      },
      {
        id: 'form-energy',
        monogram: 'FRM',
        bgHex: '#0F172A',
        accentHex: '#FBBF24',
        name: 'Form Energy Labs',
        sector: 'Multi-Day Grid Storage',
        city: 'Somerville',
        followers: '58.6K followers',
        website: 'formenergy.com',
        summary:
          'Developing low-cost iron-air storage systems that keep local grids resilient and 100% renewable through multi-day weather shifts.',
        focusTags: ['CleanTech', 'CleanEnergy', 'FieldEngineering'],
      },
      {
        id: 'open-ag-network',
        monogram: 'OAG',
        bgHex: '#14532D',
        accentHex: '#A3E635',
        name: 'Civic Hydroponics Lab',
        sector: 'Neighborhood Food Tech',
        city: 'Portland',
        followers: '39.2K followers',
        website: 'civichydro.org',
        summary:
          'Open sensor schematics, nutrient recipes, and rooftop micro-farm guides built by urban growers and engineers.',
        focusTags: ['UrbanFarming', 'Hydroponics', 'AgriTech'],
      },
    ],
  },
  {
    id: 'audio-sound',
    category: 'Sound & Storytelling',
    badgeBg: '#9333EA',
    accentBar: '#E9D5FF',
    keywords: [
      'synthdesign',
      'gameaudio',
      'soundscape',
      'roomacoustics',
      'indiepodcast',
      'storytelling',
      'audio',
    ],
    descriptionTemplate: (label) =>
      `Acoustic studies, patch breakdowns, and studio notes from creators shaping ${label}.`,
    relatedPool: ['SynthDesign', 'GameAudio', 'Soundscape', 'RoomAcoustics', 'IndiePodcast', 'Storytelling'],
    pages: [
      {
        id: 'teenage-eng',
        monogram: 'TE',
        bgHex: '#18181B',
        accentHex: '#FB923C',
        name: 'Teenage Engineering',
        sector: 'Tactile Audio Instruments',
        city: 'Stockholm',
        followers: '184.7K followers',
        website: 'teenage.engineering',
        summary:
          'Industrial design and portable synthesizer engineering blending tactile hardware interfaces with expressive sound synthesis.',
        focusTags: ['SynthDesign', 'Soundscape', 'OpenHardware'],
      },
      {
        id: 'ableton-research',
        monogram: 'ABL',
        bgHex: '#111827',
        accentHex: '#38BDF8',
        name: 'Ableton Sound Lab',
        sector: 'Interactive Music Tools',
        city: 'Berlin',
        followers: '227.3K followers',
        website: 'ableton.com',
        summary:
          'Interactive browser synth tutorials, Max for Live patch libraries, and field-recording workshops for modern producers.',
        focusTags: ['GameAudio', 'SynthDesign', 'Soundscape'],
      },
      {
        id: 'transistor-audio',
        monogram: 'TRS',
        bgHex: '#1E1B4B',
        accentHex: '#C084FC',
        name: 'Transistor Indie Radio',
        sector: 'Creator Storytelling',
        city: 'Chicago',
        followers: '52.1K followers',
        website: 'transistor.fm',
        summary:
          'Practical recording guides, room-treatment acoustics, and community directories for independent audio storytellers.',
        focusTags: ['IndiePodcast', 'Storytelling', 'RoomAcoustics'],
      },
    ],
  },
  {
    id: 'urban-civic',
    category: 'Cities & Civic Tech',
    badgeBg: '#2563EB',
    accentBar: '#93C5FD',
    keywords: [
      'urbanmobility',
      'opendata',
      'walkablecities',
      'pedestrianfirst',
      'civicwalk',
      'urbandesign',
      'civictech',
      'architecture',
      'calmspaces',
      'neighborhoodtech',
      'communitybuild',
      'communityclinics',
      'digitalliteracy',
      'coffeeclub',
    ],
    descriptionTemplate: (label) =>
      `Street-level observations, open municipal datasets, and neighborhood builds advancing ${label}.`,
    relatedPool: ['UrbanMobility', 'WalkableCities', 'OpenData', 'CivicTech', 'UrbanDesign', 'CalmSpaces'],
    pages: [
      {
        id: 'transit-center',
        monogram: 'TRC',
        bgHex: '#0F172A',
        accentHex: '#38BDF8',
        name: 'TransitCenter Research',
        sector: 'Public Mobility Policy',
        city: 'New York',
        followers: '68.5K followers',
        website: 'transitcenter.org',
        summary:
          'Civic research foundation publishing open transit reliability metrics, pedestrian safety audits, and street-redesign toolkits.',
        focusTags: ['UrbanMobility', 'WalkableCities', 'PedestrianFirst'],
      },
      {
        id: 'osm-foundation',
        monogram: 'OSM',
        bgHex: '#14532D',
        accentHex: '#4ADE80',
        name: 'OpenStreetMap Commons',
        sector: 'Community Cartography',
        city: 'Cambridge',
        followers: '143.2K followers',
        website: 'openstreetmap.org',
        summary:
          'Global volunteer mapping initiative maintaining free, editable street, bike-lane, and accessibility maps for every neighborhood.',
        focusTags: ['OpenData', 'CivicTech', 'CivicWalk'],
      },
      {
        id: 'gehl-studio',
        monogram: 'GHL',
        bgHex: '#1E293B',
        accentHex: '#F59E0B',
        name: 'Gehl People-First Cities',
        sector: 'Human-Scale Architecture',
        city: 'Copenhagen',
        followers: '91.4K followers',
        website: 'gehlpeople.com',
        summary:
          'Urban design research practice measuring how daylight, acoustics, and walkable plazas shape thriving neighborhood life.',
        focusTags: ['UrbanDesign', 'Architecture', 'CalmSpaces'],
      },
    ],
  },
  {
    id: 'science-nature',
    category: 'Open Science & Discovery',
    badgeBg: '#0369A1',
    accentBar: '#7DD3FC',
    keywords: [
      'marinescience',
      'oceanmapping',
      'optics',
      'astronomy',
      'makerscience',
      'citizenscience',
      'botanicalart',
    ],
    descriptionTemplate: (label) =>
      `Field notebooks, open instruments, and collaborative observations advancing ${label}.`,
    relatedPool: ['MarineScience', 'OceanMapping', 'Astronomy', 'Optics', 'CitizenScience', 'MakerScience'],
    pages: [
      {
        id: 'whoi-ocean',
        monogram: 'WHOI',
        bgHex: '#0C4A6E',
        accentHex: '#38BDF8',
        name: 'Woods Hole Oceanographic',
        sector: 'Deep-Sea Exploration',
        city: 'Falmouth',
        followers: '119.3K followers',
        website: 'whoi.edu',
        summary:
          'Autonomous underwater gliders, open bathymetry datasets, and marine ecology collaborations mapping Earth’s oceans.',
        focusTags: ['MarineScience', 'OceanMapping', 'CitizenScience'],
      },
      {
        id: 'rubin-obs',
        monogram: 'VRO',
        bgHex: '#1E1B4B',
        accentHex: '#A78BFA',
        name: 'Vera C. Rubin Observatory',
        sector: 'Wide-Field Astronomy',
        city: 'La Serena',
        followers: '86.7K followers',
        website: 'rubinobservatory.org',
        summary:
          'Public sky-survey observatory opening nightly time-lapse astronomical alerts to researchers and citizen astronomers.',
        focusTags: ['Astronomy', 'Optics', 'MakerScience'],
      },
      {
        id: 'public-lab',
        monogram: 'PLB',
        bgHex: '#111827',
        accentHex: '#34D399',
        name: 'Public Lab Instruments',
        sector: 'DIY Environmental Science',
        city: 'New Orleans',
        followers: '44.8K followers',
        website: 'publiclab.org',
        summary:
          'Community-designed spectrometers, water-quality sensors, and botanical field guides built for everyday citizen scientists.',
        focusTags: ['CitizenScience', 'MakerScience', 'BotanicalArt'],
      },
    ],
  },
  {
    id: 'visual-craft',
    category: 'Visual Arts & Craft',
    badgeBg: '#DB2777',
    accentBar: '#F9A8D4',
    keywords: [
      'streetphotography',
      'photowalk',
      'travelnotes',
      'naturaldyes',
      'colorstudy',
      'photoshare',
    ],
    descriptionTemplate: (label) =>
      `Visual studies, material experiments, and candid stories celebrating ${label}.`,
    relatedPool: ['StreetPhotography', 'PhotoWalk', 'ColorStudy', 'NaturalDyes', 'TravelNotes', 'BotanicalArt'],
    pages: [
      {
        id: 'leica-akademie',
        monogram: 'LKA',
        bgHex: '#18181B',
        accentHex: '#EF4444',
        name: 'Leica Street Akademie',
        sector: 'Documentary Photography',
        city: 'Wetzlar',
        followers: '164.5K followers',
        website: 'leica-camera.com',
        summary:
          'Guided photo walks, visual storytelling critiques, and framing studies for documentary and street photographers.',
        focusTags: ['StreetPhotography', 'PhotoWalk', 'TravelNotes'],
      },
      {
        id: 'kew-botanical',
        monogram: 'KEW',
        bgHex: '#14532D',
        accentHex: '#86EFAC',
        name: 'Kew Botanical Pigment Archive',
        sector: 'Natural Dyes & Flora',
        city: 'London',
        followers: '79.2K followers',
        website: 'kew.org',
        summary:
          'Historical plant-dye notebooks, sustainable textile chemistry, and botanical illustration archives open to contemporary makers.',
        focusTags: ['NaturalDyes', 'ColorStudy', 'BotanicalArt'],
      },
      {
        id: 'processing-fdn',
        monogram: 'P5',
        bgHex: '#1E1B4B',
        accentHex: '#F472B6',
        name: 'Processing Foundation',
        sector: 'Creative Coding & Color',
        city: 'Los Angeles',
        followers: '132.6K followers',
        website: 'processingfoundation.org',
        summary:
          'Empowering artists, illustrators, and designers to explore generative palettes, motion studies, and interactive visual art.',
        focusTags: ['CreativeCode', 'ColorStudy', 'EditorialDesign'],
      },
    ],
  },
];

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildMonogram(tag: string): string {
  const cleaned = tag.replace(/[^a-zA-Z0-9]/g, '');
  if (!cleaned) return 'TAG';
  // Prefer uppercase initials if CamelCase has 2-3 capitals (e.g., CalmUI -> CUI, OpenData -> OD)
  const capitals = cleaned.match(/[A-Z]/g);
  if (capitals && capitals.length >= 2 && capitals.length <= 3 && cleaned.length > 4) {
    return capitals.join('').slice(0, 3);
  }
  return cleaned.slice(0, 3).toUpperCase();
}

function humanizeTag(tag: string): string {
  return tag
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .toLowerCase();
}

export interface ResolvedHashtagMeta {
  tag: string;
  monogram: string;
  category: string;
  badgeBg: string;
  accentBar: string;
  followersCount: number;
  weeklyPostsCount: number;
  description: string;
  relatedTopics: string[];
  relevantPages: RelevantPageItem[];
  domainId: string;
}

export function resolveHashtagTopicMeta(rawTag: string): ResolvedHashtagMeta {
  const cleanTag = rawTag.replace(/^#/, '').trim() || 'Hardware';
  const lower = cleanTag.toLowerCase();
  const seedHash = hashString(lower);

  const matchedDomain =
    TOPIC_DOMAINS.find((domain) =>
      domain.keywords.some((kw) => lower === kw || lower.includes(kw) || kw.includes(lower))
    ) ?? TOPIC_DOMAINS[seedHash % TOPIC_DOMAINS.length];

  const isHardwareExact = lower === 'hardware';
  const followersCount = isHardwareExact
    ? 25383
    : 4200 + (seedHash % 38900);
  const weeklyPostsCount = isHardwareExact
    ? 763
    : 85 + (seedHash % 940);

  const relatedTopics = matchedDomain.relatedPool
    .filter((t) => t.toLowerCase() !== lower)
    .slice(0, 4);

  return {
    tag: cleanTag,
    monogram: buildMonogram(cleanTag),
    category: matchedDomain.category,
    badgeBg: matchedDomain.badgeBg,
    accentBar: matchedDomain.accentBar,
    followersCount,
    weeklyPostsCount,
    description: matchedDomain.descriptionTemplate(humanizeTag(cleanTag)),
    relatedTopics,
    relevantPages: matchedDomain.pages,
    domainId: matchedDomain.id,
  };
}

function getEngagementScore(seed: SeedPost): number {
  return (
    seed.reactions.like +
    seed.reactions.brilliant +
    seed.reactions.insightful +
    seed.reactions.celebrate +
    seed.comments.length * 3 +
    seed.repostsCount * 2
  );
}

interface HashtagTopicViewProps {
  tag: string;
  allSeeds: SeedPost[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  currentUserRole?: string;
  followedAuthorIds: string[];
  followedTopics: string[];
  followedPageIds: string[];
  onBack: () => void;
  onSelectTag: (nextTag: string) => void;
  onToggleFollowTopic: (tag: string) => void;
  onToggleFollowPage: (pageId: string) => void;
  onStartPostWithTag: (tag: string) => void;
  onToggleFollowAuthor: (authorId: string, authorName: string) => void;
  onReactSeed: (seedId: string, reaction: ReactionType) => void;
  onToggleSaveSeed: (seedId: string) => void;
  onRepostSeed: (seedId: string, commentary?: string) => void;
  onAddSeedComment: (seedId: string, content: string) => void;
  onDeleteSeedComment?: (seedId: string, commentId: string) => void;
  onDeleteSeed?: (seedId: string) => void;
  onOpenNest: (nestId: string) => void;
  onOpenUserProfile: (profileId: string) => void;
}

export function HashtagTopicView({
  tag,
  allSeeds,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentUserRole,
  followedAuthorIds,
  followedTopics,
  followedPageIds,
  onBack,
  onSelectTag,
  onToggleFollowTopic,
  onToggleFollowPage,
  onStartPostWithTag,
  onToggleFollowAuthor,
  onReactSeed,
  onToggleSaveSeed,
  onRepostSeed,
  onAddSeedComment,
  onDeleteSeedComment,
  onDeleteSeed,
  onOpenNest,
  onOpenUserProfile,
}: HashtagTopicViewProps) {
  const [sortMode, setSortMode] = useState<'top' | 'recent'>('top');
  const [copiedShare, setCopiedShare] = useState(false);
  const [activePageModal, setActivePageModal] = useState<RelevantPageItem | null>(null);

  const meta = useMemo(() => resolveHashtagTopicMeta(tag), [tag]);
  const isTopicFollowed = followedTopics.some((t) => t.toLowerCase() === meta.tag.toLowerCase());

  const topicSeeds = useMemo(() => {
    const lowerTag = meta.tag.toLowerCase();
    const relatedLower = new Set(meta.relatedTopics.map((t) => t.toLowerCase()));
    const domain = TOPIC_DOMAINS.find((d) => d.id === meta.domainId);
    const domainKeywords = new Set(domain?.keywords ?? []);

    const exactMatches: SeedPost[] = [];
    const domainMatches: SeedPost[] = [];

    for (const seed of allSeeds) {
      const hasExact =
        seed.tags.some((t) => t.toLowerCase() === lowerTag) ||
        seed.content.toLowerCase().includes(lowerTag);
      if (hasExact) {
        exactMatches.push(seed);
        continue;
      }
      const hasDomain = seed.tags.some((t) => {
        const tl = t.toLowerCase();
        return relatedLower.has(tl) || domainKeywords.has(tl);
      });
      if (hasDomain) {
        domainMatches.push(seed);
      }
    }

    let combined = [...exactMatches, ...domainMatches];
    if (combined.length < 3) {
      // Ensure every custom hashtag page feels alive with relevant community posts
      const used = new Set(combined.map((s) => s.id));
      for (const seed of allSeeds) {
        if (!used.has(seed.id)) {
          combined.push(seed);
          used.add(seed.id);
        }
        if (combined.length >= 4) break;
      }
    }

    if (sortMode === 'top') {
      // Keep exact matches prioritized at top, sorted by engagement
      const exactSet = new Set(exactMatches.map((s) => s.id));
      return [...combined].sort((a, b) => {
        const aExact = exactSet.has(a.id) ? 1 : 0;
        const bExact = exactSet.has(b.id) ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return getEngagementScore(b) - getEngagementScore(a);
      });
    }

    // Recent order preserves chronological newest-first order
    return combined;
  }, [allSeeds, meta, sortMode]);

  const displayedFollowers = meta.followersCount + (isTopicFollowed ? 1 : 0);

  const handleShareTopic = () => {
    const shareUrl = `${window.location.origin}/#topic-${encodeURIComponent(meta.tag)}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1800);
  };

  return (
    <div className="view-enter w-full max-w-[600px] space-y-4">
      {/* Top Bar matching reference screenshot (Back arrow left + Share button right) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Seeds"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-[18px] h-[18px]" />
        </button>

        <span className="text-[13.5px] font-bold text-slate-700 dark:text-slate-200 truncate px-2">
          #{meta.tag}
        </span>

        <button
          type="button"
          onClick={handleShareTopic}
          aria-label="Share topic"
          title={copiedShare ? 'Link copied!' : 'Copy topic link'}
          className="h-9 px-2.5 rounded-full flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {copiedShare ? (
            <>
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                Copied
              </span>
            </>
          ) : (
            <Share2 className="w-[18px] h-[18px]" />
          )}
        </button>
      </div>

      {/* Hero Topic Card (Matches Screenshot 2) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[24px] p-5 shadow-xs">
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-[18px] flex flex-col items-center justify-center shrink-0 text-white shadow-sm select-none"
            style={{ backgroundColor: meta.badgeBg }}
          >
            <span className="text-[15px] font-black tracking-tight leading-none">
              {meta.monogram}
            </span>
            <span
              className="w-6 h-[2.5px] rounded-full mt-1.5"
              style={{ backgroundColor: meta.accentBar }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-[21px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              #{meta.tag}
            </h1>
            <span className="mt-1.5 inline-flex items-center px-3 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300">
              {meta.category}
            </span>
          </div>
        </div>

        <p className="mt-4 text-[13px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {displayedFollowers.toLocaleString()} followers · {meta.weeklyPostsCount.toLocaleString()}{' '}
          posts this week
        </p>

        <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-800 dark:text-slate-200">
          {meta.description}
        </p>

        {/* Follow & Start a post Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onToggleFollowTopic(meta.tag)}
            className={`h-11 rounded-full text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isTopicFollowed
                ? 'bg-[#F5F3FF] dark:bg-indigo-950/70 text-[#6B33FA] dark:text-[#A5B4FC] border border-[#6B33FA]/35'
                : 'bg-[#6B33FA] hover:bg-[#5A24E8] text-white shadow-[0_6px_16px_rgba(107,51,250,0.28)]'
            }`}
          >
            {isTopicFollowed ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Following</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Follow</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onStartPostWithTag(meta.tag)}
            className="h-11 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <SquarePen className="w-4 h-4 text-[#6B33FA] dark:text-[#818CF8]" />
            <span>Start a post</span>
          </button>
        </div>

        {/* Related Topics */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-[#6B33FA] dark:text-[#818CF8]" />
            <span>Related Topics</span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {meta.relatedTopics.map((related) => (
              <button
                key={related}
                type="button"
                onClick={() => onSelectTag(related)}
                className="px-3.5 py-1.5 rounded-full bg-[#F4F6FA] dark:bg-slate-800/90 hover:bg-[#EEF2FF] dark:hover:bg-indigo-950/60 border border-slate-200/80 dark:border-slate-700 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
              >
                #{related}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Relevant Pages Card (Matches Screenshot 2 & 3) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[24px] p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400" />
            <h2 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
              Relevant Pages
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
            {meta.relevantPages.length} featured
          </span>
        </div>

        <div className="space-y-2.5">
          {meta.relevantPages.map((page) => {
            const isFollowingPage = followedPageIds.includes(page.id);
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => setActivePageModal(page)}
                className="w-full p-3.5 rounded-[18px] border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/40 hover:bg-[#F5F3FF]/45 dark:hover:bg-indigo-950/25 hover:border-[#6B33FA]/35 flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-[14px] flex flex-col items-center justify-center shrink-0 text-white shadow-xs select-none"
                    style={{ backgroundColor: page.bgHex }}
                  >
                    <span className="text-[11px] font-black tracking-tight leading-none">
                      {page.monogram}
                    </span>
                    <span
                      className="w-5 h-[2px] rounded-full mt-1.5"
                      style={{ backgroundColor: page.accentHex }}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[14px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate transition-colors">
                        {page.name}
                      </span>
                      {isFollowingPage && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold shrink-0">
                          Following
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {page.sector} · {page.city}
                    </div>
                    <div className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-0.5 tabular-nums">
                      {page.followers}
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6B33FA] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Posts Count & Top / Recent Segmented Filter Bar (Matches Screenshot 3) */}
      <div className="px-1 pt-1 flex items-center justify-between gap-3">
        <div className="text-[13.5px] font-bold text-slate-900 dark:text-white tabular-nums truncate">
          {topicSeeds.length} {topicSeeds.length === 1 ? 'post' : 'posts'} in{' '}
          <span className="text-[#6B33FA] dark:text-[#818CF8]">#{meta.tag}</span>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => setSortMode('top')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              sortMode === 'top'
                ? 'bg-[#6B33FA] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Top</span>
          </button>

          <button
            type="button"
            onClick={() => setSortMode('recent')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              sortMode === 'recent'
                ? 'bg-[#6B33FA] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Recent</span>
          </button>
        </div>
      </div>

      {/* Topic Posts Feed */}
      <div className="space-y-4">
        {topicSeeds.map((seed) => (
          <SeedCard
            key={seed.id}
            seed={seed}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatar={currentUserAvatar}
            currentUserRole={currentUserRole}
            isFollowingAuthor={followedAuthorIds.includes(seed.authorId)}
            onToggleFollow={onToggleFollowAuthor}
            onReact={onReactSeed}
            onToggleSave={onToggleSaveSeed}
            onRepost={onRepostSeed}
            onAddComment={onAddSeedComment}
            onDeleteComment={onDeleteSeedComment}
            onDeleteSeed={onDeleteSeed}
            onSelectTag={onSelectTag}
            onOpenNest={onOpenNest}
            onClickAuthorProfile={onOpenUserProfile}
          />
        ))}
      </div>

      {/* Top-Anchored Relevant Page Detail Modal */}
      {activePageModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePageModal.name}
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-10 sm:pt-16 px-4 pb-6 overflow-y-auto"
            onClick={() => setActivePageModal(null)}
          >
            <div
              className="w-full max-w-[460px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <Building2 className="w-4 h-4 text-[#6B33FA] dark:text-[#818CF8]" />
                  <span>Featured Page</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePageModal(null)}
                  aria-label="Close page preview"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 text-white shadow-sm"
                    style={{ backgroundColor: activePageModal.bgHex }}
                  >
                    <span className="text-[13px] font-black tracking-tight leading-none">
                      {activePageModal.monogram}
                    </span>
                    <span
                      className="w-6 h-[2.5px] rounded-full mt-1.5"
                      style={{ backgroundColor: activePageModal.accentHex }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                      {activePageModal.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#6B33FA] dark:text-[#818CF8] mt-0.5">
                      {activePageModal.sector}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {activePageModal.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {activePageModal.followers}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5" />
                        {activePageModal.website}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {activePageModal.summary}
                </p>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Explore Topic Pages
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activePageModal.focusTags.map((focusTag) => (
                      <button
                        key={focusTag}
                        type="button"
                        onClick={() => {
                          setActivePageModal(null);
                          onSelectTag(focusTag);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#F4F6FA] dark:bg-slate-800 hover:bg-[#EEF2FF] dark:hover:bg-indigo-950/60 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
                      >
                        #{focusTag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleFollowPage(activePageModal.id)}
                    className={`flex-1 h-10 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      followedPageIds.includes(activePageModal.id)
                        ? 'bg-[#F5F3FF] dark:bg-indigo-950/70 text-[#6B33FA] dark:text-[#A5B4FC] border border-[#6B33FA]/35'
                        : 'bg-[#6B33FA] hover:bg-[#5A24E8] text-white shadow-[0_4px_12px_rgba(107,51,250,0.24)]'
                    }`}
                  >
                    {followedPageIds.includes(activePageModal.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Following Page</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Follow Page</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePageModal(null)}
                    className="h-10 px-4 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

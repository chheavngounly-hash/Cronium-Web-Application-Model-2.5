import { useEffect, useMemo, useState } from 'react';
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

export interface TopicPalette {
  primary: string;
  softBg: string;
  softBorder: string;
  accentText: string;
  topAccent: string;
  badgeBg: string;
  accentBar: string;
}

interface TopicDomainConfig {
  id: string;
  category: string;
  badgeBg: string;
  accentBar: string;
  palette: TopicPalette;
  subPalettes?: TopicPalette[];
  neighborDomainIds: string[];
  keywords: string[];
  descriptionTemplate: (tagLabel: string) => string;
  relatedPool: string[];
  pages: RelevantPageItem[];
}

const TOPIC_DOMAINS: TopicDomainConfig[] = [
  {
    id: 'hardware',
    category: 'Ideas & Systems',
    badgeBg: '#0F172A',
    accentBar: '#38BDF8',
    palette: {
      primary: '#1E3A8A',
      softBg: '#EFF6FF',
      softBorder: '#BFDBFE',
      accentText: '#1D4ED8',
      topAccent: 'linear-gradient(90deg, #0F172A 0%, #1E3A8A 55%, #0284C7 100%)',
      badgeBg: '#0F172A',
      accentBar: '#38BDF8',
    },
    subPalettes: [
      {
        primary: '#0F766E',
        softBg: '#F0FDFA',
        softBorder: '#99F6E4',
        accentText: '#0F766E',
        topAccent: 'linear-gradient(90deg, #134E4A 0%, #0F766E 55%, #14B8A6 100%)',
        badgeBg: '#134E4A',
        accentBar: '#2DD4BF',
      },
      {
        primary: '#B45309',
        softBg: '#FFFBEB',
        softBorder: '#FDE68A',
        accentText: '#B45309',
        topAccent: 'linear-gradient(90deg, #451A03 0%, #92400E 55%, #D97706 100%)',
        badgeBg: '#292524',
        accentBar: '#F59E0B',
      },
      {
        primary: '#334155',
        softBg: '#F1F5F9',
        softBorder: '#CBD5E1',
        accentText: '#334155',
        topAccent: 'linear-gradient(90deg, #0F172A 0%, #334155 55%, #64748B 100%)',
        badgeBg: '#1E293B',
        accentBar: '#94A3B8',
      },
    ],
    neighborDomainIds: ['robotics', 'systems-oss', 'ai-edge'],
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
      'chipletdesign',
      'hbm4memory',
      'clusterinterconnects',
      'thermalcooling',
      'opensilicon',
      'fpgaprototyping',
      'fpga',
      'embedded',
      'embeddedsystems',
      'opticalinterconnects',
      'tensorkernels',
      'customasic',
      'kicadschematics',
      'signalintegrity',
      'firmwaredev',
    ],
    descriptionTemplate: (label) =>
      `First-principles essays, working prototypes, and thoughtful exchanges exploring ${label}.`,
    relatedPool: [
      'WaferScale',
      'AIHardware',
      'RISCV',
      'SiliconPhotonics',
      'OpenHardware',
      'PCBDesign',
      'ChipletDesign',
      'FPGAPrototyping',
      'SignalIntegrity',
      'ThermalCooling',
      'FirmwareDev',
      'CustomASIC',
    ],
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
    badgeBg: '#1E1B4B',
    accentBar: '#818CF8',
    palette: {
      primary: '#3730A3',
      softBg: '#EEF2FF',
      softBorder: '#C7D2FE',
      accentText: '#3730A3',
      topAccent: 'linear-gradient(90deg, #1E1B4B 0%, #3730A3 55%, #0284C7 100%)',
      badgeBg: '#1E1B4B',
      accentBar: '#818CF8',
    },
    subPalettes: [
      {
        primary: '#0E7490',
        softBg: '#ECFEFF',
        softBorder: '#A5F3FC',
        accentText: '#0E7490',
        topAccent: 'linear-gradient(90deg, #164E63 0%, #0E7490 55%, #06B6D4 100%)',
        badgeBg: '#083344',
        accentBar: '#22D3EE',
      },
      {
        primary: '#1E3A8A',
        softBg: '#EFF6FF',
        softBorder: '#BFDBFE',
        accentText: '#1E40AF',
        topAccent: 'linear-gradient(90deg, #172554 0%, #1E40AF 55%, #3B82F6 100%)',
        badgeBg: '#172554',
        accentBar: '#60A5FA',
      },
    ],
    neighborDomainIds: ['hardware', 'systems-oss', 'privacy-security'],
    keywords: [
      'offlineai',
      'edgeai',
      'edgevision',
      'aitransparency',
      'voiceux',
      'localmodel',
      'quantization',
      'ggufmodels',
      'privateassistants',
      'localrag',
      'tinyml',
      'npuoptimization',
      'ondevicevision',
      'speechsynthesis',
      'ambientcomputing',
      'opendatasets',
      'modelcards',
      'evalbenchmarks',
      'auditableai',
      'camerapipelines',
      'realtimeslam',
      'aiinference',
      'neuralcompilers',
      'ml',
      'ai',
    ],
    descriptionTemplate: (label) =>
      `Practical benchmarks, on-device architectures, and human-centered research around ${label}.`,
    relatedPool: [
      'OfflineAI',
      'EdgeAI',
      'VoiceUX',
      'AITransparency',
      'EdgeVision',
      'Quantization',
      'LocalRAG',
      'TinyML',
      'ModelCards',
      'EvalBenchmarks',
      'AmbientComputing',
      'LocalFirst',
    ],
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
    badgeBg: '#0C4A6E',
    accentBar: '#38BDF8',
    palette: {
      primary: '#0369A1',
      softBg: '#F0F9FF',
      softBorder: '#BAE6FD',
      accentText: '#0369A1',
      topAccent: 'linear-gradient(90deg, #0C4A6E 0%, #0369A1 55%, #0EA5E9 100%)',
      badgeBg: '#0C4A6E',
      accentBar: '#38BDF8',
    },
    subPalettes: [
      {
        primary: '#C2410C',
        softBg: '#FFF7ED',
        softBorder: '#FED7AA',
        accentText: '#C2410C',
        topAccent: 'linear-gradient(90deg, #431407 0%, #C2410C 55%, #F97316 100%)',
        badgeBg: '#292524',
        accentBar: '#FB923C',
      },
    ],
    neighborDomainIds: ['hardware', 'ai-edge', 'science-nature'],
    keywords: [
      'robotics',
      'autonomousflight',
      'alpinesensors',
      'fieldengineering',
      'drones',
      'mechatronics',
      'sensors',
      'sensorfusion',
      'actuators',
      'flightcontrol',
      'leggedlocomotion',
      'lidar',
      'depthsensing',
      'opticalflow',
    ],
    descriptionTemplate: (label) =>
      `Field logs, control loops, and real-world telemetry notes from builders working on ${label}.`,
    relatedPool: [
      'Robotics',
      'AutonomousFlight',
      'EdgeVision',
      'FieldEngineering',
      'AlpineSensors',
      'SensorFusion',
      'FlightControl',
      'LeggedLocomotion',
      'DepthSensing',
      'PCBDesign',
    ],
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
    badgeBg: '#292524',
    accentBar: '#F59E0B',
    palette: {
      primary: '#B45309',
      softBg: '#FFFBEB',
      softBorder: '#FDE68A',
      accentText: '#B45309',
      topAccent: 'linear-gradient(90deg, #292524 0%, #92400E 55%, #D97706 100%)',
      badgeBg: '#292524',
      accentBar: '#F59E0B',
    },
    subPalettes: [
      {
        primary: '#0F766E',
        softBg: '#F0FDFA',
        softBorder: '#99F6E4',
        accentText: '#0F766E',
        topAccent: 'linear-gradient(90deg, #134E4A 0%, #0F766E 55%, #14B8A6 100%)',
        badgeBg: '#134E4A',
        accentBar: '#2DD4BF',
      },
      {
        primary: '#334155',
        softBg: '#F8FAFC',
        softBorder: '#CBD5E1',
        accentText: '#334155',
        topAccent: 'linear-gradient(90deg, #0F172A 0%, #334155 55%, #64748B 100%)',
        badgeBg: '#1E293B',
        accentBar: '#CBD5E1',
      },
    ],
    neighborDomainIds: ['visual-craft', 'systems-oss', 'urban-civic'],
    keywords: [
      'calmui',
      'wireframes',
      'productdesign',
      'typography',
      'editorialdesign',
      'craft',
      'designsystems',
      'designtokens',
      'componentapis',
      'variablefonts',
      'readingcomfort',
      'uiresearch',
      'accessibility',
      'keyboardnav',
      'screenreaders',
      'inclusivedesign',
      'uxresearch',
      'userresearch',
      'codesign',
      'fintechux',
      'minimalsoftware',
      'microinteractions',
      'conversationaldesign',
      'informationarch',
    ],
    descriptionTemplate: (label) =>
      `Interface teardowns, typographic craft, and calm product patterns exploring ${label}.`,
    relatedPool: [
      'CalmUI',
      'DesignSystems',
      'Typography',
      'ReadingComfort',
      'Accessibility',
      'ProductDesign',
      'DesignTokens',
      'VariableFonts',
      'KeyboardNav',
      'InclusiveDesign',
      'MinimalSoftware',
      'EditorialDesign',
    ],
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
    badgeBg: '#18181B',
    accentBar: '#2DD4BF',
    palette: {
      primary: '#115E59',
      softBg: '#F0FDFA',
      softBorder: '#99F6E4',
      accentText: '#0F766E',
      topAccent: 'linear-gradient(90deg, #18181B 0%, #115E59 55%, #0D9488 100%)',
      badgeBg: '#18181B',
      accentBar: '#2DD4BF',
    },
    subPalettes: [
      {
        primary: '#1E293B',
        softBg: '#F1F5F9',
        softBorder: '#CBD5E1',
        accentText: '#1E293B',
        topAccent: 'linear-gradient(90deg, #0F172A 0%, #1E293B 55%, #475569 100%)',
        badgeBg: '#0F172A',
        accentBar: '#38BDF8',
      },
    ],
    neighborDomainIds: ['hardware', 'privacy-security', 'ai-edge'],
    keywords: [
      'localfirst',
      'crdt',
      'systemscraft',
      'opensource',
      'calmengineering',
      'releasenotes',
      'maintainers',
      'creativecode',
      'syncengines',
      'offlinestorage',
      'memorysafety',
      'baremetalrust',
      'observability',
      'publicgoods',
      'distributedstate',
      'malleablesoftware',
    ],
    descriptionTemplate: (label) =>
      `Architecture notes, maintainer playbooks, and resilient software patterns centered on ${label}.`,
    relatedPool: [
      'LocalFirst',
      'CRDT',
      'SystemsCraft',
      'OpenSource',
      'CalmEngineering',
      'Maintainers',
      'SyncEngines',
      'MemorySafety',
      'Observability',
      'DistributedState',
      'MalleableSoftware',
      'PublicGoods',
    ],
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
    badgeBg: '#064E3B',
    accentBar: '#34D399',
    palette: {
      primary: '#047857',
      softBg: '#ECFDF5',
      softBorder: '#A7F3D0',
      accentText: '#047857',
      topAccent: 'linear-gradient(90deg, #022C22 0%, #047857 55%, #10B981 100%)',
      badgeBg: '#064E3B',
      accentBar: '#34D399',
    },
    subPalettes: [
      {
        primary: '#1E3A8A',
        softBg: '#EFF6FF',
        softBorder: '#BFDBFE',
        accentText: '#1E40AF',
        topAccent: 'linear-gradient(90deg, #0F172A 0%, #1E3A8A 55%, #2563EB 100%)',
        badgeBg: '#0F172A',
        accentBar: '#60A5FA',
      },
    ],
    neighborDomainIds: ['systems-oss', 'ai-edge', 'urban-civic'],
    keywords: [
      'digitalprivacy',
      'privacy',
      'zerotrust',
      'passkeys',
      'onlinesafety',
      'security',
      'healthtech',
      'zeroknowledge',
      'webauthn',
      'hardwarekeys',
      'threatmodeling',
      'encryptedbackups',
      'deviceprivacy',
      'dataminimization',
    ],
    descriptionTemplate: (label) =>
      `Threat models, zero-knowledge patterns, and human-friendly safeguards advancing ${label}.`,
    relatedPool: [
      'DigitalPrivacy',
      'ZeroTrust',
      'Passkeys',
      'OnlineSafety',
      'ZeroKnowledge',
      'WebAuthn',
      'HardwareKeys',
      'ThreatModeling',
      'EncryptedBackups',
      'HealthTech',
    ],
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
    badgeBg: '#14532D',
    accentBar: '#4ADE80',
    palette: {
      primary: '#15803D',
      softBg: '#F0FDF4',
      softBorder: '#BBF7D0',
      accentText: '#15803D',
      topAccent: 'linear-gradient(90deg, #14532D 0%, #15803D 55%, #22C55E 100%)',
      badgeBg: '#14532D',
      accentBar: '#4ADE80',
    },
    subPalettes: [
      {
        primary: '#A16207',
        softBg: '#FEFCE8',
        softBorder: '#FEF08A',
        accentText: '#A16207',
        topAccent: 'linear-gradient(90deg, #422006 0%, #A16207 55%, #EAB308 100%)',
        badgeBg: '#422006',
        accentBar: '#FACC15',
      },
    ],
    neighborDomainIds: ['urban-civic', 'science-nature', 'hardware'],
    keywords: [
      'cleanenergy',
      'solarmicrogrid',
      'cleantech',
      'urbanfarming',
      'hydroponics',
      'agritech',
      'sustainablecraft',
      'solar',
      'gridstorage',
      'heatpumps',
      'communitysolar',
      'batteryinverters',
      'verticalgardens',
      'soilmicrobiome',
    ],
    descriptionTemplate: (label) =>
      `Microgrid builds, ecological data, and neighborhood sustainability work exploring ${label}.`,
    relatedPool: [
      'CleanEnergy',
      'SolarMicrogrid',
      'CleanTech',
      'UrbanFarming',
      'Hydroponics',
      'AgriTech',
      'GridStorage',
      'CommunitySolar',
      'HeatPumps',
      'VerticalGardens',
    ],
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
    badgeBg: '#3B0764',
    accentBar: '#E879F9',
    palette: {
      primary: '#7E22CE',
      softBg: '#FAF5FF',
      softBorder: '#E9D5FF',
      accentText: '#7E22CE',
      topAccent: 'linear-gradient(90deg, #3B0764 0%, #7E22CE 55%, #C026D3 100%)',
      badgeBg: '#3B0764',
      accentBar: '#E879F9',
    },
    subPalettes: [
      {
        primary: '#9A3412',
        softBg: '#FFF7ED',
        softBorder: '#FED7AA',
        accentText: '#9A3412',
        topAccent: 'linear-gradient(90deg, #431407 0%, #9A3412 55%, #EA580C 100%)',
        badgeBg: '#292524',
        accentBar: '#FB923C',
      },
    ],
    neighborDomainIds: ['visual-craft', 'design-ui', 'hardware'],
    keywords: [
      'synthdesign',
      'gameaudio',
      'soundscape',
      'roomacoustics',
      'indiepodcast',
      'storytelling',
      'audio',
      'modulareurorack',
      'fmsynthesis',
      'analogfilters',
      'dspalgorithms',
      'fieldrecording',
      'spatialaudio',
    ],
    descriptionTemplate: (label) =>
      `Acoustic studies, patch breakdowns, and studio notes from creators shaping ${label}.`,
    relatedPool: [
      'SynthDesign',
      'GameAudio',
      'Soundscape',
      'RoomAcoustics',
      'IndiePodcast',
      'Storytelling',
      'ModularEurorack',
      'DSPAlgorithms',
      'FieldRecording',
      'SpatialAudio',
    ],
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
    badgeBg: '#1E293B',
    accentBar: '#60A5FA',
    palette: {
      primary: '#1D4ED8',
      softBg: '#EFF6FF',
      softBorder: '#BFDBFE',
      accentText: '#1D4ED8',
      topAccent: 'linear-gradient(90deg, #1E293B 0%, #1D4ED8 55%, #3B82F6 100%)',
      badgeBg: '#1E293B',
      accentBar: '#60A5FA',
    },
    subPalettes: [
      {
        primary: '#0F766E',
        softBg: '#F0FDFA',
        softBorder: '#99F6E4',
        accentText: '#0F766E',
        topAccent: 'linear-gradient(90deg, #134E4A 0%, #0F766E 55%, #14B8A6 100%)',
        badgeBg: '#134E4A',
        accentBar: '#5EEAD4',
      },
    ],
    neighborDomainIds: ['clean-energy', 'design-ui', 'science-nature'],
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
      'superblocks',
      'protectedbikelanes',
      'publicplazas',
      'micromobility',
    ],
    descriptionTemplate: (label) =>
      `Street-level observations, open municipal datasets, and neighborhood builds advancing ${label}.`,
    relatedPool: [
      'UrbanMobility',
      'WalkableCities',
      'OpenData',
      'CivicTech',
      'UrbanDesign',
      'CalmSpaces',
      'Superblocks',
      'ProtectedBikeLanes',
      'PublicPlazas',
      'Micromobility',
    ],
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
    badgeBg: '#083344',
    accentBar: '#22D3EE',
    palette: {
      primary: '#0E7490',
      softBg: '#ECFEFF',
      softBorder: '#A5F3FC',
      accentText: '#0E7490',
      topAccent: 'linear-gradient(90deg, #083344 0%, #0E7490 55%, #06B6D4 100%)',
      badgeBg: '#083344',
      accentBar: '#22D3EE',
    },
    subPalettes: [
      {
        primary: '#1E3A8A',
        softBg: '#EFF6FF',
        softBorder: '#BFDBFE',
        accentText: '#1E40AF',
        topAccent: 'linear-gradient(90deg, #0F172A 0%, #1E3A8A 55%, #38BDF8 100%)',
        badgeBg: '#0F172A',
        accentBar: '#7DD3FC',
      },
    ],
    neighborDomainIds: ['clean-energy', 'robotics', 'visual-craft'],
    keywords: [
      'marinescience',
      'oceanmapping',
      'optics',
      'astronomy',
      'makerscience',
      'citizenscience',
      'botanicalart',
      'coralrestoration',
      'deepsearov',
      'bathymetry',
      'astrophotography',
      'exoplanettransits',
      'radiotelescopes',
      'darkskyparks',
    ],
    descriptionTemplate: (label) =>
      `Field notebooks, open instruments, and collaborative observations advancing ${label}.`,
    relatedPool: [
      'MarineScience',
      'OceanMapping',
      'Astronomy',
      'Optics',
      'CitizenScience',
      'MakerScience',
      'DeepSeaROV',
      'Astrophotography',
      'RadioTelescopes',
      'Bathymetry',
    ],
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
    badgeBg: '#4C0519',
    accentBar: '#FB7185',
    palette: {
      primary: '#BE123C',
      softBg: '#FFF1F2',
      softBorder: '#FECDD3',
      accentText: '#BE123C',
      topAccent: 'linear-gradient(90deg, #4C0519 0%, #9F1239 55%, #E11D48 100%)',
      badgeBg: '#4C0519',
      accentBar: '#FB7185',
    },
    subPalettes: [
      {
        primary: '#9A3412',
        softBg: '#FFF7ED',
        softBorder: '#FED7AA',
        accentText: '#9A3412',
        topAccent: 'linear-gradient(90deg, #431407 0%, #9A3412 55%, #EA580C 100%)',
        badgeBg: '#431407',
        accentBar: '#FDBA74',
      },
    ],
    neighborDomainIds: ['design-ui', 'audio-sound', 'science-nature'],
    keywords: [
      'streetphotography',
      'photowalk',
      'travelnotes',
      'naturaldyes',
      'colorstudy',
      'photoshare',
      'rangefindercraft',
      'availablelight',
      'monochromestudy',
      'visualsequencing',
      'textilechemistry',
      'printmaking',
    ],
    descriptionTemplate: (label) =>
      `Visual studies, material experiments, and candid stories celebrating ${label}.`,
    relatedPool: [
      'StreetPhotography',
      'PhotoWalk',
      'ColorStudy',
      'NaturalDyes',
      'TravelNotes',
      'BotanicalArt',
      'RangefinderCraft',
      'AvailableLight',
      'MonochromeStudy',
      'Printmaking',
    ],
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

const TAG_SPECIFIC_RELATED: Record<string, string[]> = {
  // Hardware & Silicon
  hardware: ['WaferScale', 'OpenHardware', 'PCBDesign', 'RISCV'],
  waferscale: ['ChipletDesign', 'HBM4Memory', 'ClusterInterconnects', 'ThermalCooling'],
  aihardware: ['TensorKernels', 'CustomASIC', 'NeuralCompilers', 'EdgeAccelerators'],
  riscv: ['OpenSilicon', 'FPGAPrototyping', 'BareMetalRust', 'EmbeddedSystems'],
  siliconphotonics: ['OpticalInterconnects', 'LaserPackaging', 'DataCenterOptics', 'LowPowerCompute'],
  openhardware: ['KiCadSchematics', 'RightToRepair', 'FirmwareDev', 'MakerBench'],
  pcbdesign: ['SignalIntegrity', 'PowerDelivery', 'SurfaceMount', 'KiCadSchematics'],
  hardwaredemo: ['MakerBench', 'PCBDesign', 'FPGAPrototyping', 'FirmwareDev'],
  chipletdesign: ['SiliconPhotonics', 'HBM4Memory', 'CustomASIC', 'ThermalCooling'],
  fpgaprototyping: ['Verilator', 'BareMetalRust', 'SignalIntegrity', 'OpenSilicon'],

  // AI & Local Intelligence
  offlineai: ['Quantization', 'GGUFModels', 'LocalRAG', 'PrivateAssistants'],
  edgeai: ['TinyML', 'NPUOptimization', 'OnDeviceVision', 'SensorFusion'],
  voiceux: ['ConversationalDesign', 'SpeechSynthesis', 'AmbientComputing', 'HandsFreeUI'],
  aitransparency: ['OpenDatasets', 'ModelCards', 'EvalBenchmarks', 'AuditableAI'],
  edgevision: ['CameraPipelines', 'RealTimeSLAM', 'DepthSensing', 'OpticalFlow'],
  quantization: ['GGUFModels', 'TensorKernels', 'LowPowerCompute', 'NPUOptimization'],
  localrag: ['OfflineStorage', 'PrivateAssistants', 'SyncEngines', 'DevicePrivacy'],
  tinyml: ['EmbeddedSystems', 'SensorFusion', 'FirmwareDev', 'NPUOptimization'],
  modelcards: ['EvalBenchmarks', 'AuditableAI', 'OpenDatasets', 'ResponsibleML'],

  // Robotics & Field Systems
  robotics: ['AutonomousFlight', 'LeggedLocomotion', 'SensorFusion', 'FieldEngineering'],
  autonomousflight: ['FlightControl', 'RealTimeSLAM', 'OpticalFlow', 'AlpineSensors'],
  alpinesensors: ['FieldEngineering', 'ThermalCooling', 'BatteryInverters', 'DeepSeaROV'],
  fieldengineering: ['Actuators', 'OffGridResilience', 'SensorFusion', 'MakerScience'],
  sensorfusion: ['DepthSensing', 'FlightControl', 'EdgeVision', 'EmbeddedSystems'],

  // Design & Interfaces
  calmui: ['MinimalSoftware', 'QuietNotifications', 'SpatialHierarchy', 'ReadingComfort'],
  designsystems: ['DesignTokens', 'ComponentAPIs', 'GridSystems', 'MotionSpecs'],
  typography: ['VariableFonts', 'EditorialDesign', 'OpticalSizing', 'LongformReading'],
  readingcomfort: ['EInkDisplays', 'SerifPairings', 'LineMeasure', 'InclusiveDesign'],
  accessibility: ['KeyboardNav', 'ContrastRatios', 'ScreenReaders', 'InclusiveDesign'],
  productdesign: ['InformationArch', 'ServiceDesign', 'MicroInteractions', 'UXResearch'],
  designtokens: ['ComponentAPIs', 'DarkModeCraft', 'ContrastRatios', 'GridSystems'],
  variablefonts: ['OpticalSizing', 'EditorialDesign', 'TypeHierarchy', 'Printmaking'],
  uxresearch: ['CoDesign', 'InformationArch', 'Accessibility', 'ServiceDesign'],
  fintechux: ['Passkeys', 'ProductDesign', 'TrustSignals', 'Accessibility'],

  // Systems & Open Source
  localfirst: ['SyncEngines', 'OfflineStorage', 'MalleableSoftware', 'ZeroLatencyApps'],
  crdt: ['DistributedState', 'MultiplayerEditing', 'ConflictResolution', 'SyncEngines'],
  systemscraft: ['MemorySafety', 'ZeroCopyIO', 'Observability', 'ProfilingTools'],
  opensource: ['PublicGoods', 'MaintainerHealth', 'RFCWorkflows', 'CommunityDocs'],
  calmengineering: ['Observability', 'ReleaseNotes', 'MaintainerHealth', 'MinimalSoftware'],
  maintainers: ['PublicGoods', 'CommunityDocs', 'RFCWorkflows', 'OpenSource'],
  syncengines: ['CRDT', 'EncryptedBackups', 'OfflineStorage', 'DistributedState'],

  // Privacy & Trust
  digitalprivacy: ['ZeroKnowledge', 'MetadataProtection', 'EncryptedBackups', 'DataMinimization'],
  zerotrust: ['HardwareKeys', 'MutualTLS', 'ThreatModeling', 'SupplyChainSec'],
  passkeys: ['WebAuthn', 'BiometricAuth', 'HardwareKeys', 'AccountRecovery'],
  onlinesafety: ['ThreatModeling', 'DataMinimization', 'DigitalLiteracy', 'AuditableAI'],
  healthtech: ['DevicePrivacy', 'ZeroKnowledge', 'AccessibleDesign', 'CitizenScience'],
  zeroknowledge: ['MutualTLS', 'EncryptedBackups', 'WebAuthn', 'LocalFirst'],

  // Climate & Energy
  cleanenergy: ['GridStorage', 'HeatPumps', 'CommunitySolar', 'CarbonAccounting'],
  solarmicrogrid: ['BatteryInverters', 'OffGridResilience', 'SmartMeters', 'PeerEnergyTrading'],
  cleantech: ['GridStorage', 'DemandResponse', 'HeatPumps', 'CarbonAccounting'],
  urbanfarming: ['VerticalGardens', 'SoilMicrobiome', 'RooftopGreenhouses', 'SeedLibraries'],
  hydroponics: ['VerticalGardens', 'NutrientSensors', 'UrbanFarming', 'AgriTech'],
  agritech: ['SoilMicrobiome', 'Hydroponics', 'AlpineSensors', 'OpenData'],

  // Sound & Storytelling
  synthdesign: ['ModularEurorack', 'FMSynthesis', 'AnalogFilters', 'DSPAlgorithms'],
  gameaudio: ['SpatialAudio', 'FieldRecording', 'DSPAlgorithms', 'InteractiveScore'],
  soundscape: ['FieldRecording', 'RoomAcoustics', 'SpatialAudio', 'AmbientComputing'],
  roomacoustics: ['AcousticPanels', 'StudioMonitors', 'CalmSpaces', 'FieldRecording'],
  indiepodcast: ['Storytelling', 'VoiceUX', 'RoomAcoustics', 'EditorialDesign'],
  storytelling: ['VisualSequencing', 'IndiePodcast', 'TravelNotes', 'EditorialDesign'],

  // Cities & Civic Tech
  urbanmobility: ['ProtectedBikeLanes', 'BusRapidTransit', 'Micromobility', 'TransitSignals'],
  walkablecities: ['Superblocks', 'PublicPlazas', 'DaylightZoning', 'PedestrianFirst'],
  opendata: ['CivicCartography', 'TransitSignals', 'CarbonAccounting', 'CitizenScience'],
  civictech: ['CivicCartography', 'DigitalLiteracy', 'PublicGoods', 'CommunityClinics'],
  urbandesign: ['Superblocks', 'CalmSpaces', 'Architecture', 'DaylightZoning'],
  calmspaces: ['Architecture', 'RoomAcoustics', 'DaylightZoning', 'PublicPlazas'],

  // Open Science & Discovery
  marinescience: ['CoralRestoration', 'DeepSeaROV', 'OceanAcoustics', 'Bathymetry'],
  oceanmapping: ['Bathymetry', 'DeepSeaROV', 'OpenData', 'MarineScience'],
  astronomy: ['Astrophotography', 'ExoplanetTransits', 'RadioTelescopes', 'DarkSkyParks'],
  optics: ['LaserPackaging', 'Astrophotography', 'CameraPipelines', 'MakerScience'],
  citizenscience: ['MakerScience', 'DarkSkyParks', 'BotanicalArt', 'OpenDatasets'],
  makerscience: ['OpenHardware', 'Optics', 'CitizenScience', 'FieldEngineering'],

  // Visual Arts & Craft
  streetphotography: ['RangefinderCraft', 'AvailableLight', 'MonochromeStudy', 'VisualSequencing'],
  photowalk: ['AvailableLight', 'TravelNotes', 'UrbanDesign', 'StreetPhotography'],
  colorstudy: ['NaturalDyes', 'Printmaking', 'OpticalSizing', 'CreativeCode'],
  naturaldyes: ['TextileChemistry', 'BotanicalArt', 'SustainableCraft', 'ColorStudy'],
  travelnotes: ['PhotoWalk', 'WalkableCities', 'Storytelling', 'RangefinderCraft'],
  botanicalart: ['NaturalDyes', 'Printmaking', 'CitizenScience', 'ColorStudy'],
};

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
  palette: TopicPalette;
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
    TOPIC_DOMAINS.find((domain) => domain.keywords.some((kw) => lower === kw)) ??
    TOPIC_DOMAINS.find((domain) =>
      domain.keywords.some((kw) => lower.includes(kw) || kw.includes(lower))
    ) ??
    TOPIC_DOMAINS[seedHash % TOPIC_DOMAINS.length];

  const isHardwareExact = lower === 'hardware';
  const followersCount = isHardwareExact
    ? 25383
    : 4200 + (seedHash % 38900);
  const weeklyPostsCount = isHardwareExact
    ? 763
    : 85 + (seedHash % 940);

  // Pick a distinct, domain-appropriate professional palette (rotates across curated sub-palettes per tag)
  const paletteChoices: TopicPalette[] = [
    matchedDomain.palette,
    ...(matchedDomain.subPalettes ?? []),
  ];
  const isPrimaryDomainTag =
    matchedDomain.keywords[0] === lower || matchedDomain.relatedPool[0]?.toLowerCase() === lower;
  const palette = isPrimaryDomainTag
    ? matchedDomain.palette
    : paletteChoices[seedHash % paletteChoices.length];

  // Resolve genuinely different, topic-specific related hashtags for this specific page
  let relatedTopics: string[] = [];
  const explicitRelated = TAG_SPECIFIC_RELATED[lower];
  if (explicitRelated && explicitRelated.length > 0) {
    relatedTopics = explicitRelated.filter((t) => t.toLowerCase() !== lower).slice(0, 4);
  } else {
    const neighborPools = matchedDomain.neighborDomainIds.flatMap((nid) => {
      const nd = TOPIC_DOMAINS.find((d) => d.id === nid);
      return nd ? nd.relatedPool.slice(0, 3) : [];
    });
    const candidatePool = Array.from(
      new Set([...matchedDomain.relatedPool, ...neighborPools])
    ).filter((t) => t.toLowerCase() !== lower);

    const startIdx = candidatePool.length > 0 ? seedHash % candidatePool.length : 0;
    const picked: string[] = [];
    for (let i = 0; i < candidatePool.length && picked.length < 4; i += 1) {
      const item = candidatePool[(startIdx + i * 2) % candidatePool.length];
      if (!picked.includes(item)) {
        picked.push(item);
      }
    }
    relatedTopics = picked;
  }

  // Prioritize Relevant Pages whose focusTags best match the current hashtag
  const relevantPages = [...matchedDomain.pages].sort((a, b) => {
    const aDirect = a.focusTags.some((t) => t.toLowerCase() === lower) ? 1 : 0;
    const bDirect = b.focusTags.some((t) => t.toLowerCase() === lower) ? 1 : 0;
    return bDirect - aDirect;
  });

  return {
    tag: cleanTag,
    monogram: buildMonogram(cleanTag),
    category: matchedDomain.category,
    badgeBg: palette.badgeBg,
    accentBar: palette.accentBar,
    palette,
    followersCount,
    weeklyPostsCount,
    description: matchedDomain.descriptionTemplate(humanizeTag(cleanTag)),
    relatedTopics,
    relevantPages,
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tag]);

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

      {/* Hero Topic Card with Domain-Appropriate Professional Color Palette */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[24px] overflow-hidden shadow-xs">
        <div
          aria-hidden="true"
          className="h-2 w-full"
          style={{ background: meta.palette.topAccent }}
        />

        <div className="p-5">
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
              <span
                className="mt-1.5 inline-flex items-center px-3 py-0.5 rounded-full border text-[11.5px] font-semibold dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-200"
                style={{
                  backgroundColor: meta.palette.softBg,
                  borderColor: meta.palette.softBorder,
                  color: meta.palette.accentText,
                }}
              >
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
              style={
                isTopicFollowed
                  ? {
                      backgroundColor: meta.palette.softBg,
                      color: meta.palette.accentText,
                      borderColor: meta.palette.softBorder,
                    }
                  : {
                      backgroundColor: meta.palette.primary,
                    }
              }
              className={`h-11 rounded-full text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isTopicFollowed
                  ? 'border dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100'
                  : 'text-white hover:brightness-95 shadow-sm'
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
              <SquarePen
                className="w-4 h-4 shrink-0"
                style={{ color: meta.palette.accentText }}
              />
              <span>Start a post</span>
            </button>
          </div>

          {/* Related Topics (Topic-Specific & Non-Repeating) */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: meta.palette.accentText }}
              />
              <span>Related Topics</span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {meta.relatedTopics.map((related) => (
                <button
                  key={related}
                  type="button"
                  onClick={() => onSelectTag(related)}
                  className="px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                >
                  #{related}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Relevant Pages Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[24px] p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2
              className="w-[18px] h-[18px]"
              style={{ color: meta.palette.accentText }}
            />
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
                className="w-full p-3.5 rounded-[18px] border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/40 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70 hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer group"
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
                      <span className="text-[14px] font-extrabold text-slate-900 dark:text-white truncate transition-colors">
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

                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Posts Count & Top / Recent Segmented Filter Bar */}
      <div className="px-1 pt-1 flex items-center justify-between gap-3">
        <div className="text-[13.5px] font-bold text-slate-900 dark:text-white tabular-nums truncate">
          {topicSeeds.length} {topicSeeds.length === 1 ? 'post' : 'posts'} in{' '}
          <span style={{ color: meta.palette.accentText }}>#{meta.tag}</span>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => setSortMode('top')}
            style={sortMode === 'top' ? { backgroundColor: meta.palette.primary } : undefined}
            className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              sortMode === 'top'
                ? 'text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Top</span>
          </button>

          <button
            type="button"
            onClick={() => setSortMode('recent')}
            style={sortMode === 'recent' ? { backgroundColor: meta.palette.primary } : undefined}
            className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              sortMode === 'recent'
                ? 'text-white shadow-xs'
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

      {/* Top-Anchored Relevant Page Detail Modal with Brand-Appropriate Colors */}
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
              {/* Branded Executive Top Banner */}
              <div
                className="px-5 py-4 flex items-center justify-between gap-3 text-white relative"
                style={{
                  background: `linear-gradient(125deg, ${activePageModal.bgHex} 0%, ${activePageModal.bgHex} 72%, ${activePageModal.accentHex}38 100%)`,
                }}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-white/90">
                  <Building2
                    className="w-4 h-4 shrink-0"
                    style={{ color: activePageModal.accentHex }}
                  />
                  <span>Featured Page</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePageModal(null)}
                  aria-label="Close page preview"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/15 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[3px]"
                  style={{ backgroundColor: activePageModal.accentHex }}
                />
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
                    <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                      {activePageModal.sector}
                    </span>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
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
                        className="px-3 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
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
                    style={
                      followedPageIds.includes(activePageModal.id)
                        ? undefined
                        : { backgroundColor: activePageModal.bgHex }
                    }
                    className={`flex-1 h-10 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      followedPageIds.includes(activePageModal.id)
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'text-white hover:brightness-110 shadow-sm'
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

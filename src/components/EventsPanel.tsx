import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  Link2,
  MapPin,
  Mic,
  MicOff,
  Plus,
  Radio,
  Search,
  Share2,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import type { Nest, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

export interface EventSessionItem {
  time: string;
  title: string;
  speakerId?: string;
  speakerName?: string;
  speakerAvatar?: string;
  speakerRoleBadge?: string;
  guidedBy?: string;
}

export interface RichCommunityEvent {
  id: string;
  title: string;
  nestId: string;
  communityName: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
  dateLabel: string;
  mode: 'online' | 'hybrid' | 'in-person';
  modeBadgeLabel: string;
  detailModeLabel: string;
  coverImage: string;
  baseAttending: number;
  tags: string[];
  hostId: string;
  hostName: string;
  hostAvatar: string;
  overviewShort: string;
  overviewExtra: string;
  prerequisites: string[];
  sessions: EventSessionItem[];
  venueTitle: string;
  venueUrl: string;
  attendeeAvatars: Array<{ name: string; avatar?: string }>;
}

const DEFAULT_EVENTS: RichCommunityEvent[] = [
  {
    id: 'side_evt_1',
    title: 'Making Everyday Apps Faster & Smoother',
    nestId: 'oss_systems',
    communityName: 'High-Throughput OSS Systems',
    dayShort: 'SAT',
    dayNum: '19',
    monthShort: 'DEC',
    dateLabel: 'Sat, Dec 19 · 6:30 PM PST',
    mode: 'online',
    modeBadgeLabel: 'Online',
    detailModeLabel: 'Live Workshop',
    coverImage: '/src/assets/images/fresh/cover_henrik.jpg',
    baseAttending: 47,
    tags: ['#FastApps', '#FriendlyWorkshop'],
    hostId: 'u_sooyeon',
    hostName: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park',
    hostAvatar: PEER_PROFILES.u_sooyeon?.avatar ?? '',
    overviewShort:
      'Join friendly builders for a practical evening learning simple ways to make everyday apps load faster, feel smoother, and stay reliable even when lots of people visit at once.',
    overviewExtra:
      'We will walk through real before-and-after examples in plain English, share easy speed-up habits anyone can try, and leave plenty of time for open Q&A on your own projects.',
    prerequisites: [
      'No advanced setup needed—just curiosity about making everyday apps feel snappier',
      'Optional: bring a slow screen or small project you would like friendly tips on',
    ],
    sessions: [
      {
        time: '6:30 PM',
        title: 'Why Apps Feel Slow (And Easy Ways to Spot It)',
        speakerId: 'u_sooyeon',
        speakerName: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park',
        speakerAvatar: PEER_PROFILES.u_sooyeon?.avatar,
        speakerRoleBadge: 'Host',
      },
      {
        time: '7:15 PM',
        title: 'Keeping Your App Calm & Smooth During Busy Hours',
        speakerId: 'u_henrik',
        speakerName: PEER_PROFILES.u_henrik?.name ?? 'Henrik Solberg',
        speakerAvatar: PEER_PROFILES.u_henrik?.avatar,
        speakerRoleBadge: 'Community Lead',
      },
      {
        time: '8:00 PM',
        title: 'Friendly Speed Check-In & Open Q&A',
        guidedBy: 'Guided by High-Throughput OSS Systems hosts',
      },
    ],
    venueTitle: 'Cronium Live Room #1',
    venueUrl: 'cronium.live/faster-smoother-apps',
    attendeeAvatars: [
      { name: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park', avatar: PEER_PROFILES.u_sooyeon?.avatar },
      { name: PEER_PROFILES.u_henrik?.name ?? 'Henrik Solberg', avatar: PEER_PROFILES.u_henrik?.avatar },
      { name: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner', avatar: PEER_PROFILES.u_tobias?.avatar },
    ],
  },
  {
    id: 'side_evt_2',
    title: 'Friendly Walking Robots & Maker Workshop',
    nestId: 'comm_robotics',
    communityName: 'Autonomous Systems & Field Robotics',
    dayShort: 'TUE',
    dayNum: '22',
    monthShort: 'DEC',
    dateLabel: 'Tue, Dec 22 · 11:00 AM CET',
    mode: 'hybrid',
    modeBadgeLabel: 'Hybrid',
    detailModeLabel: 'Maker Workshop',
    coverImage: '/src/assets/images/fresh/cover_marisol.jpg',
    baseAttending: 32,
    tags: ['#Robotics', '#WeekendMakers'],
    hostId: 'u_marisol',
    hostName: PEER_PROFILES.u_marisol?.name ?? 'Marisol Delgado',
    hostAvatar: PEER_PROFILES.u_marisol?.avatar ?? '',
    overviewShort:
      'See how small walking robots keep their balance, move gently around people, and come together from simple, affordable parts anyone can learn to build with.',
    overviewExtra:
      'Bring your sketches, weekend prototypes, or just your curiosity—our hosts will demo live walking models, share starter parts lists, and answer beginner questions together.',
    prerequisites: [
      'Open to curious beginners and weekend makers—no prior robotics experience needed',
      'Optional: share a quick photo or clip of something you are building in the Nest',
    ],
    sessions: [
      {
        time: '11:00 AM',
        title: 'Inside a Walking Robot: Motors & Safety Made Simple',
        speakerId: 'u_marisol',
        speakerName: PEER_PROFILES.u_marisol?.name ?? 'Marisol Delgado',
        speakerAvatar: PEER_PROFILES.u_marisol?.avatar,
        speakerRoleBadge: 'Host',
      },
      {
        time: '11:45 AM',
        title: 'Helping Small Robots Walk Steadily on Bumpy Ground',
        speakerId: 'u_kwame',
        speakerName: PEER_PROFILES.u_kwame?.name ?? 'Kwame Boateng',
        speakerAvatar: PEER_PROFILES.u_kwame?.avatar,
        speakerRoleBadge: 'Maker Lead',
      },
      {
        time: '12:30 PM',
        title: 'Workbench Show-and-Tell & Spare Parts Swap',
        guidedBy: 'Guided by Autonomous Systems & Field Robotics mentors',
      },
    ],
    venueTitle: 'Zurich Maker Studio & Cronium Live Room',
    venueUrl: 'cronium.live/friendly-walking-robots',
    attendeeAvatars: [
      { name: PEER_PROFILES.u_marisol?.name ?? 'Marisol Delgado', avatar: PEER_PROFILES.u_marisol?.avatar },
      { name: PEER_PROFILES.u_kwame?.name ?? 'Kwame Boateng', avatar: PEER_PROFILES.u_kwame?.avatar },
      { name: PEER_PROFILES.u_rohan?.name ?? 'Rohan Deshmukh', avatar: PEER_PROFILES.u_rohan?.avatar },
    ],
  },
  {
    id: 'evt_1',
    title: 'Bay Area Everyday AI Workshop',
    nestId: 'comm_ml',
    communityName: 'Machine Learning Enthusiasts',
    dayShort: 'THU',
    dayNum: '22',
    monthShort: 'NOV',
    dateLabel: 'Thu, Nov 22 · 6:30 PM PST',
    mode: 'online',
    modeBadgeLabel: 'Online',
    detailModeLabel: 'Live Session',
    coverImage:
      '/src/assets/images/fresh/cover_henrik.jpg',
    baseAttending: 120,
    tags: ['#EverydayAI', '#Hands-On'],
    hostId: 'u_henrik',
    hostName: PEER_PROFILES.u_henrik?.name ?? 'Henrik Solberg',
    hostAvatar: PEER_PROFILES.u_henrik?.avatar ?? '',
    overviewShort:
      'Join fellow community members for a welcoming evening exploring practical ways to use AI helpers for everyday projects, organize notes faster, and try simple tools together.',
    overviewExtra:
      'We will walk step by step through beginner-friendly examples, compare favorite everyday apps side by side, and wrap up with an open Q&A where mentors help with your ideas.',
    prerequisites: [
      'No coding required—just bring your curiosity and a laptop or tablet if you like',
      'Optional: bring one everyday task or project you want to make easier',
    ],
    sessions: [
      {
        time: '6:30 PM',
        title: 'Everyday AI Habits That Actually Save Time',
        speakerId: 'u_henrik',
        speakerName: PEER_PROFILES.u_henrik?.name ?? 'Henrik Solberg',
        speakerAvatar: PEER_PROFILES.u_henrik?.avatar,
        speakerRoleBadge: 'Host',
      },
      {
        time: '7:15 PM',
        title: 'Guided Practice: Building Your First Helpful Shortcut',
        speakerId: 'u_marisol',
        speakerName: PEER_PROFILES.u_marisol?.name ?? 'Marisol Delgado',
        speakerAvatar: PEER_PROFILES.u_marisol?.avatar,
        speakerRoleBadge: 'Workshop Lead',
      },
      {
        time: '8:00 PM',
        title: 'Live Practice Table & Open Q&A',
        guidedBy: 'Guided by Machine Learning Enthusiasts mentors',
      },
    ],
    venueTitle: 'Cronium Live Room & Google Meet',
    venueUrl: 'cronium.live/everyday-ai-workshop',
    attendeeAvatars: [
      { name: PEER_PROFILES.u_henrik?.name ?? 'Henrik Solberg', avatar: PEER_PROFILES.u_henrik?.avatar },
      { name: PEER_PROFILES.u_marisol?.name ?? 'Marisol Delgado', avatar: PEER_PROFILES.u_marisol?.avatar },
      { name: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner', avatar: PEER_PROFILES.u_tobias?.avatar },
    ],
  },
  {
    id: 'evt_2',
    title: 'Everyday AI Helpers Live Demo Day',
    nestId: 'comm_startups',
    communityName: 'AI Builders & Startup Hub',
    dayShort: 'FRI',
    dayNum: '23',
    monthShort: 'NOV',
    dateLabel: 'Fri, Nov 23 · 5:00 PM PST',
    mode: 'hybrid',
    modeBadgeLabel: 'Hybrid',
    detailModeLabel: 'Hybrid Live',
    coverImage:
      '/src/assets/images/fresh/cover_sooyeon.jpg',
    baseAttending: 86,
    tags: ['#DemoDay', '#AITools'],
    hostId: 'u_sooyeon',
    hostName: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park',
    hostAvatar: PEER_PROFILES.u_sooyeon?.avatar ?? '',
    overviewShort:
      'Watch community members show off helpful everyday AI tools in relaxed 5-minute live demos—no slide decks, just real walkthroughs, kind feedback, and friendly networking.',
    overviewExtra:
      'Whether you are sharing your very first weekend idea or polishing a tool for real people, grab a front-row seat online or drop by in person for coffee and demos.',
    prerequisites: [
      'Open to all creators, beginners, and curious newcomers',
      'Demo presenters: prepare a relaxed 5-minute live screen walkthrough',
    ],
    sessions: [
      {
        time: '5:00 PM',
        title: 'Welcome & Everyday AI Showcase Kickoff',
        speakerId: 'u_sooyeon',
        speakerName: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park',
        speakerAvatar: PEER_PROFILES.u_sooyeon?.avatar,
        speakerRoleBadge: 'Host',
      },
      {
        time: '5:30 PM',
        title: 'Quick Live Demos: 6 Community Projects',
        speakerId: 'u_rohan',
        speakerName: PEER_PROFILES.u_rohan?.name ?? 'Rohan Deshmukh',
        speakerAvatar: PEER_PROFILES.u_rohan?.avatar,
        speakerRoleBadge: 'Demo Lead',
      },
      {
        time: '6:30 PM',
        title: 'Feedback Tables & Friendly Mingling',
        guidedBy: 'Guided by AI Builders & Startup Hub hosts',
      },
    ],
    venueTitle: 'Cronium Live Room & SF Community Loft',
    venueUrl: 'cronium.live/everyday-ai-demo-day',
    attendeeAvatars: [
      { name: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park', avatar: PEER_PROFILES.u_sooyeon?.avatar },
      { name: PEER_PROFILES.u_marta?.name ?? 'Marta Zielinska', avatar: PEER_PROFILES.u_marta?.avatar },
      { name: PEER_PROFILES.u_rohan?.name ?? 'Rohan Deshmukh', avatar: PEER_PROFILES.u_rohan?.avatar },
    ],
  },
  {
    id: 'evt_3',
    title: 'Saturday Coffee & Casual Coworking Morning',
    nestId: 'oss_systems',
    communityName: 'High-Throughput OSS Systems',
    dayShort: 'SAT',
    dayNum: '24',
    monthShort: 'NOV',
    dateLabel: 'Sat, Nov 24 · 9:30 AM PST',
    mode: 'in-person',
    modeBadgeLabel: 'Austin',
    detailModeLabel: 'In-Person',
    coverImage:
      '/src/assets/images/fresh/cover_claire.jpg',
    baseAttending: 38,
    tags: ['#CoffeeChat', '#Community'],
    hostId: 'u_claire',
    hostName: PEER_PROFILES.u_claire?.name ?? 'Claire Beaumont',
    hostAvatar: PEER_PROFILES.u_claire?.avatar ?? '',
    overviewShort:
      'Bring your laptop, notebook, or weekend side project for two calm hours of focused coworking, friendly check-ins, and great local pour-over coffee.',
    overviewExtra:
      'No pressure or strict agenda—start with a quick 1-minute hello around the table, enjoy quiet focus time together, and celebrate small wins before lunch.',
    prerequisites: [
      'Bring whatever you want to work on, read, or sketch',
      'First-timers warmly welcomed—look for the Cronium table sign',
    ],
    sessions: [
      {
        time: '9:30 AM',
        title: 'Coffee Grab & 1-Minute Hello Circle',
        speakerId: 'u_claire',
        speakerName: PEER_PROFILES.u_claire?.name ?? 'Claire Beaumont',
        speakerAvatar: PEER_PROFILES.u_claire?.avatar,
        speakerRoleBadge: 'Host',
      },
      {
        time: '10:00 AM',
        title: 'Quiet Focus & Coffee Hour',
        guidedBy: 'Guided by community regulars',
      },
      {
        time: '11:15 AM',
        title: 'Show & Tell: Small Wins Wrap-Up',
        speakerId: 'u_tobias',
        speakerName: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner',
        speakerAvatar: PEER_PROFILES.u_tobias?.avatar,
        speakerRoleBadge: 'Community Lead',
      },
    ],
    venueTitle: 'Houndstooth Coffee Patio · Austin, TX',
    venueUrl: 'cronium.live/austin-coffee-morning',
    attendeeAvatars: [
      { name: PEER_PROFILES.u_claire?.name ?? 'Claire Beaumont', avatar: PEER_PROFILES.u_claire?.avatar },
      { name: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner', avatar: PEER_PROFILES.u_tobias?.avatar },
      { name: PEER_PROFILES.u_marisol?.name ?? 'Marisol Delgado', avatar: PEER_PROFILES.u_marisol?.avatar },
    ],
  },
  {
    id: 'evt_4',
    title: 'Weekend Makers & Gadget Show-and-Tell',
    nestId: 'comm_robotics',
    communityName: 'Beyond Earth Explorers',
    dayShort: 'SUN',
    dayNum: '25',
    monthShort: 'NOV',
    dateLabel: 'Sun, Nov 25 · 11:00 AM PST',
    mode: 'online',
    modeBadgeLabel: 'Online',
    detailModeLabel: 'Live Session',
    coverImage:
      '/src/assets/images/fresh/cover_rohan.jpg',
    baseAttending: 64,
    tags: ['#Makers', '#ShowAndTell'],
    hostId: 'u_tobias',
    hostName: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner',
    hostAvatar: PEER_PROFILES.u_tobias?.avatar ?? '',
    overviewShort:
      'Point your webcam at whatever is on your table—from tiny plant sensors and cardboard mockups to 3D-printed gadgets—and swap friendly tips with fellow makers.',
    overviewExtra:
      'Great for curious beginners and weekend tinkerers alike. Everyone leaves with fresh ideas and beginner-friendly supply lists shared right in the Nest.',
    prerequisites: [
      'No finished project needed—half-built experiments are our favorite',
      'Optional: share a quick photo of your desk setup in the Nest beforehand',
    ],
    sessions: [
      {
        time: '11:00 AM',
        title: 'Desk Tour & Beginner Kit Walkthrough',
        speakerId: 'u_tobias',
        speakerName: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner',
        speakerAvatar: PEER_PROFILES.u_tobias?.avatar,
        speakerRoleBadge: 'Host',
      },
      {
        time: '11:40 AM',
        title: 'Community Project Spotlights',
        speakerId: 'u_marta',
        speakerName: PEER_PROFILES.u_marta?.name ?? 'Marta Zielinska',
        speakerAvatar: PEER_PROFILES.u_marta?.avatar,
        speakerRoleBadge: 'Maker Lead',
      },
      {
        time: '12:20 PM',
        title: 'Parts Swap & Beginner Q&A',
        guidedBy: 'Guided by Beyond Earth Explorers mentors',
      },
    ],
    venueTitle: 'Cronium Live Room #2',
    venueUrl: 'cronium.live/weekend-makers-sunday',
    attendeeAvatars: [
      { name: PEER_PROFILES.u_tobias?.name ?? 'Tobias Lindner', avatar: PEER_PROFILES.u_tobias?.avatar },
      { name: PEER_PROFILES.u_marta?.name ?? 'Marta Zielinska', avatar: PEER_PROFILES.u_marta?.avatar },
      { name: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park', avatar: PEER_PROFILES.u_sooyeon?.avatar },
    ],
  },
];

interface EventsPanelProps {
  nests: Nest[];
  user: UserProfile;
  initialSelectedEventId?: string | null;
  eventSelectionNonce?: number;
  onCloseEventsView: () => void;
  onSelectNest: (nestId: string) => void;
  onOpenUserProfile: (profileId: string) => void;
}

export function EventsPanel({
  nests,
  user,
  initialSelectedEventId = null,
  eventSelectionNonce = 0,
  onCloseEventsView,
  onSelectNest,
  onOpenUserProfile,
}: EventsPanelProps) {
  const [events, setEvents] = useState<RichCommunityEvent[]>(DEFAULT_EVENTS);
  const [rsvpIds, setRsvpIds] = useState<string[]>(['side_evt_1', 'evt_1', 'evt_2']);
  const [activeTab, setActiveTab] = useState<'all' | 'joined'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBarOpen, setFilterBarOpen] = useState(false);
  const [modeFilter, setModeFilter] = useState<'all' | 'online' | 'hybrid' | 'in-person'>('all');

  // Event Detail view state (Screenshots 2 & 3)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(initialSelectedEventId);
  const [overviewExpanded, setOverviewExpanded] = useState(false);
  const [prereqsOpen, setPrereqsOpen] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [calendarAdded, setCalendarAdded] = useState(false);

  useEffect(() => {
    setSelectedEventId(initialSelectedEventId ?? null);
    setOverviewExpanded(false);
    setPrereqsOpen(false);
    setCopiedNotice(false);
    setCalendarAdded(false);
  }, [initialSelectedEventId, eventSelectionNonce]);

  // Live room stage state when user taps "Join Live Room ↗"
  const [activeLiveEventId, setActiveLiveEventId] = useState<string | null>(null);
  const [liveMicOn, setLiveMicOn] = useState(false);

  // Add Event inline modal/drawer
  const [addEventOpen, setAddEventOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNestId, setNewNestId] = useState(nests[0]?.id ?? 'comm_ml');
  const [newDateLabel, setNewDateLabel] = useState('Sat, Nov 30 · 10:00 AM PST');
  const [newMode, setNewMode] = useState<'online' | 'hybrid' | 'in-person'>('online');
  const [newVenue, setNewVenue] = useState('Cronium Live Room & Google Meet');
  const [newOverview, setNewOverview] = useState('');

  const selectedEvent = useMemo(
    () => (selectedEventId ? events.find((e) => e.id === selectedEventId) ?? null : null),
    [events, selectedEventId]
  );

  const activeLiveEvent = useMemo(
    () => (activeLiveEventId ? events.find((e) => e.id === activeLiveEventId) ?? null : null),
    [events, activeLiveEventId]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (activeTab === 'joined' && !rsvpIds.includes(evt.id)) return false;
      if (modeFilter !== 'all' && evt.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.communityName.toLowerCase().includes(q) ||
        evt.hostName.toLowerCase().includes(q) ||
        evt.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [events, activeTab, rsvpIds, modeFilter, searchQuery]);

  const toggleRsvp = (eventId: string) => {
    setRsvpIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const openEventDetail = (eventId: string) => {
    setSelectedEventId(eventId);
    setOverviewExpanded(false);
    setPrereqsOpen(false);
    setCopiedNotice(false);
    setCalendarAdded(false);
  };

  const handleCopyEventLink = (evt: RichCommunityEvent) => {
    const url = `https://${evt.venueUrl}`;
    try {
      void navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback ignored in restricted frames
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 1800);
  };

  const handleDownloadCalendar = (evt: RichCommunityEvent) => {
    const safeTitle = evt.title.replace(/[,;\n]/g, ' ');
    const safeDesc = `${evt.overviewShort} ${evt.overviewExtra}`.replace(/\n/g, ' ');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Cronium//Community Events//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${safeTitle}`,
      `DESCRIPTION:${safeDesc}`,
      `LOCATION:${evt.venueTitle}`,
      'DTSTART:20261122T183000Z',
      'DTEND:20261122T203000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    try {
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${evt.id}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(href);
    } catch {
      // Safe fallback
    }
    setCalendarAdded(true);
    window.setTimeout(() => setCalendarAdded(false), 2200);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const nest = nests.find((n) => n.id === newNestId) ?? nests[0];
    const id = `evt_custom_${Date.now()}`;
    const created: RichCommunityEvent = {
      id,
      title,
      nestId: nest?.id ?? 'comm_ml',
      communityName: nest?.name ?? 'Cronium Community',
      dayShort: 'SAT',
      dayNum: '30',
      monthShort: 'NOV',
      dateLabel: newDateLabel.trim() || 'Sat, Nov 30 · 10:00 AM PST',
      mode: newMode,
      modeBadgeLabel: newMode === 'online' ? 'Online' : newMode === 'hybrid' ? 'Hybrid' : 'Local',
      detailModeLabel:
        newMode === 'online' ? 'Live Session' : newMode === 'hybrid' ? 'Hybrid Live' : 'In-Person',
      coverImage:
        nest?.coverImage ||
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
      baseAttending: 1,
      tags: ['#Community', newMode === 'online' ? '#Live' : '#Meetup'],
      hostId: user.id,
      hostName: user.name,
      hostAvatar: user.avatar,
      overviewShort:
        newOverview.trim() ||
        'Join fellow community members for a welcoming session to share notes, meet new peers, and build together.',
      overviewExtra:
        'All experience levels are welcome—bring your questions, ideas, or current work-in-progress.',
      prerequisites: ['No special setup required—just drop in and say hello'],
      sessions: [
        {
          time: '10:00 AM',
          title: 'Welcome & Introductions',
          speakerId: user.id,
          speakerName: user.name,
          speakerAvatar: user.avatar,
          speakerRoleBadge: 'Host',
        },
        {
          time: '10:30 AM',
          title: 'Open Discussion & Live Q&A',
          guidedBy: `Guided by ${nest?.name ?? 'Cronium'} members`,
        },
      ],
      venueTitle: newVenue.trim() || 'Cronium Live Room',
      venueUrl: `cronium.live/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 26)}`,
      attendeeAvatars: [
        { name: user.name, avatar: user.avatar },
        { name: PEER_PROFILES.u_sooyeon?.name ?? 'Sooyeon Park', avatar: PEER_PROFILES.u_sooyeon?.avatar },
      ],
    };
    setEvents((prev) => [created, ...prev]);
    setRsvpIds((prev) => [...prev, id]);
    setNewTitle('');
    setNewOverview('');
    setAddEventOpen(false);
    openEventDetail(id);
  };

  /* ======================== EVENT DETAIL VIEW (Screenshots 2 & 3) ======================== */
  if (selectedEvent) {
    const isAttending = rsvpIds.includes(selectedEvent.id);
    const totalAttending = selectedEvent.baseAttending + (isAttending ? 1 : 0);
    const isLiveNow = activeLiveEventId === selectedEvent.id;

    return (
      <div className="flex flex-col h-full bg-white dark:bg-slate-900">
        {/* Top Bar: Back arrow, centered Community pill, Share button (slightly smaller) */}
        <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSelectedEventId(null)}
            aria-label="Back to all events"
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseEventsView();
              onSelectNest(selectedEvent.nestId);
            }}
            className="px-3 py-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-[#6338F6]/50 text-[11.5px] font-bold text-slate-900 dark:text-white truncate max-w-[220px] transition-colors cursor-pointer"
          >
            {selectedEvent.communityName}
          </button>

          <button
            type="button"
            onClick={() => handleCopyEventLink(selectedEvent)}
            aria-label="Share event link"
            title={copiedNotice ? 'Link copied!' : 'Share event'}
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            {copiedNotice ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Active Live Room Stage Banner (when user clicks Join Live Room) */}
        {isLiveNow && activeLiveEvent && (
          <div className="mx-4 sm:mx-5 mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#5B3CF5] to-[#7C3AED] text-white flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-indigo-100">
                <Radio className="w-3.5 h-3.5" />
                <span>LIVE ROOM · CONNECTED</span>
              </div>
              <div className="text-xs font-extrabold truncate mt-0.5">{activeLiveEvent.title}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLiveMicOn((m) => !m)}
                className={`h-8 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                  liveMicOn
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                {liveMicOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                <span>{liveMicOn ? 'Live' : 'Muted'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveLiveEventId(null);
                  setLiveMicOn(false);
                }}
                className="h-8 px-3 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Leave
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Event Details Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-4">
          {/* Hero Cover Banner with Date Badge + Live Session Badge (slightly smaller) */}
          <div className="relative h-36 sm:h-40 w-full rounded-2xl overflow-hidden bg-slate-900">
            <img
              src={selectedEvent.coverImage}
              alt={selectedEvent.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2.5 left-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-2.5 py-1 text-center shadow-sm leading-tight">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {selectedEvent.dayShort}
              </div>
              <div className="text-[17px] font-extrabold text-slate-900 dark:text-white leading-none my-0.5 tabular-nums">
                {selectedEvent.dayNum}
              </div>
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {selectedEvent.monthShort}
              </div>
            </div>

            <div className="absolute top-2.5 right-2.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 dark:text-white shadow-sm inline-flex items-center gap-1.5">
              {selectedEvent.mode === 'online' ? (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              ) : selectedEvent.mode === 'hybrid' ? (
                <Globe className="w-3 h-3 text-emerald-600" />
              ) : (
                <MapPin className="w-3 h-3 text-[#5B43F6]" />
              )}
              <span>{selectedEvent.detailModeLabel}</span>
            </div>
          </div>

          {/* Date, Title, Attendee Stack & Copy Link */}
          <div className="space-y-2.5">
            <div className="space-y-0.5">
              <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                {selectedEvent.dateLabel}
              </p>
              <h2 className="text-[16.5px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
                {selectedEvent.title}
              </h2>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center -space-x-2 shrink-0">
                  {selectedEvent.attendeeAvatars.slice(0, 3).map((person, i) => (
                    <Avatar
                      key={`${selectedEvent.id}_att_${i}`}
                      name={person.name}
                      src={person.avatar}
                      size="sm"
                      shape="circle"
                      className="w-8 h-8 ring-2 ring-white dark:ring-slate-900"
                    />
                  ))}
                </div>
                <span className="text-[13px] font-bold text-slate-900 dark:text-white tabular-nums truncate">
                  {totalAttending} attending
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyEventLink(selectedEvent)}
                className="h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                {copiedNotice ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Overview Section */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h3 className="text-[14px] font-extrabold text-slate-900 dark:text-white">Overview</h3>
            <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedEvent.overviewShort}
              {overviewExpanded && ` ${selectedEvent.overviewExtra}`}
            </p>
            <button
              type="button"
              onClick={() => setOverviewExpanded((v) => !v)}
              className="text-xs font-semibold text-slate-500 hover:text-[#5B43F6] dark:text-slate-400 dark:hover:text-[#818CF8] cursor-pointer"
            >
              {overviewExpanded ? 'Show less' : '...See more'}
            </button>
          </div>

          {/* Collapsible Prerequisites Row */}
          <div className="py-3 border-y border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPrereqsOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 text-[13px] font-bold text-slate-900 dark:text-white">
                <span className="w-5 h-5 rounded-full border-[1.75px] border-slate-400 dark:border-slate-500 inline-flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" strokeWidth={2.75} />
                </span>
                <span>Prerequisites ({selectedEvent.prerequisites.length})</span>
              </span>
              {prereqsOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {prereqsOpen && (
              <ul className="mt-3 pl-7 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc">
                {selectedEvent.prerequisites.map((item, idx) => (
                  <li key={`${selectedEvent.id}_pre_${idx}`}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Schedule & Speakers Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-extrabold text-slate-900 dark:text-white">
                Schedule &amp; Speakers
              </h3>
              <span className="text-xs font-medium text-slate-400">
                {selectedEvent.sessions.length} sessions
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {selectedEvent.sessions.map((session, idx) => (
                <div
                  key={`${selectedEvent.id}_sess_${idx}`}
                  className="py-3.5 first:pt-1 flex items-start gap-4"
                >
                  <span className="w-16 shrink-0 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-0.5">
                    {session.time}
                  </span>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                      {session.title}
                    </div>

                    {session.speakerName ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            session.speakerId && onOpenUserProfile(session.speakerId)
                          }
                          className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-[#5B43F6] dark:hover:text-[#818CF8] cursor-pointer"
                        >
                          <Avatar
                            name={session.speakerName}
                            src={session.speakerAvatar}
                            size="xs"
                            shape="circle"
                            className="w-6 h-6"
                          />
                          <span>{session.speakerName}</span>
                        </button>
                        {session.speakerRoleBadge && (
                          <span className="px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            {session.speakerRoleBadge}
                          </span>
                        )}
                      </div>
                    ) : (
                      session.guidedBy && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {session.guidedBy}
                        </p>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Venue / Live Room Row + "+ Calendar" */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6338F6] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                <MapPin className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug truncate">
                  {selectedEvent.venueTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {selectedEvent.venueUrl}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDownloadCalendar(selectedEvent)}
              className="h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {calendarAdded ? '✓ Added' : '+ Calendar'}
            </button>
          </div>

          {/* Hosted By Footer Row */}
          <div className="pt-4 pb-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onOpenUserProfile(selectedEvent.hostId)}
              className="inline-flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <Avatar
                name={selectedEvent.hostName}
                src={selectedEvent.hostAvatar}
                size="sm"
                shape="circle"
                className="w-9 h-9"
              />
              <span className="text-[13px] text-slate-500 dark:text-slate-400">
                Hosted by{' '}
                <strong className="font-bold text-slate-900 dark:text-white group-hover:text-[#5B43F6] dark:group-hover:text-[#818CF8] transition-colors">
                  {selectedEvent.hostName}
                </strong>
              </span>
            </button>
          </div>
        </div>

        {/* Sticky Bottom Bar: Attending toggle + Join Live Room CTA */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => toggleRsvp(selectedEvent.id)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-[13px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
              isAttending
                ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 hover:border-[#6338F6]'
            }`}
          >
            {isAttending && (
              <Check
                className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 shrink-0"
                strokeWidth={2.5}
              />
            )}
            <span>{isAttending ? 'Attending' : 'Attend'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isAttending) toggleRsvp(selectedEvent.id);
              setActiveLiveEventId(isLiveNow ? null : selectedEvent.id);
            }}
            className="flex-1 h-11 px-5 rounded-full bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] hover:brightness-105 text-white text-sm font-bold shadow-[0_8px_20px_rgba(91,60,245,0.28)] inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.99] cursor-pointer"
          >
            <span>{isLiveNow ? 'Leave Live Room' : 'Join Live Room'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ======================== EVENTS LIST VIEW (Screenshot 1) ======================== */
  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Header Row: Back arrow + Calendar badge + Events + "+ Add" purple pill */}
      <div className="px-4 sm:px-5 pt-4 pb-3 space-y-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onCloseEventsView}
              aria-label="Back to Nest"
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <span className="w-9 h-9 rounded-full bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6338F6] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
              <Calendar className="w-4.5 h-4.5" />
            </span>
            <h2 className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
              Events
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAddEventOpen((o) => !o)}
            className="h-9 px-4 rounded-full bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] hover:brightness-105 text-white text-xs font-bold shadow-[0_6px_16px_rgba(91,60,245,0.28)] inline-flex items-center gap-1.5 shrink-0 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* 2-Column Pill Switcher: All Events | Joined (count) */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`h-10 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] text-white shadow-[0_6px_16px_rgba(91,60,245,0.26)]'
                : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#FAF9FF] hover:border-[#6338F6]/40 dark:hover:bg-slate-800'
            }`}
          >
            All Events
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('joined')}
            className={`h-10 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'joined'
                ? 'bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] text-white shadow-[0_6px_16px_rgba(91,60,245,0.26)]'
                : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#FAF9FF] hover:border-[#6338F6]/40 dark:hover:bg-slate-800'
            }`}
          >
            <span>Joined</span>
            <span
              className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums inline-flex items-center justify-center ${
                activeTab === 'joined'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {rsvpIds.length}
            </span>
          </button>
        </div>

        {/* Rounded White Search Bar with Right Filter Icon */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events..."
            className="w-full h-10 pl-10 pr-11 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#6338F6] focus:ring-2 focus:ring-[#6338F6]/15 transition-all"
          />
          <button
            type="button"
            onClick={() => setFilterBarOpen((o) => !o)}
            aria-label="Filter events by format"
            className={`absolute right-1.5 w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              filterBarOpen || modeFilter !== 'all'
                ? 'bg-[#EEF0FF] dark:bg-indigo-950 text-[#6338F6] dark:text-[#A5B4FC]'
                : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Collapsible Format Filter Pills */}
        {filterBarOpen && (
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            {(
              [
                { id: 'all', label: 'All formats' },
                { id: 'online', label: 'Online' },
                { id: 'hybrid', label: 'Hybrid' },
                { id: 'in-person', label: 'In-Person' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModeFilter(opt.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  modeFilter === opt.id
                    ? 'bg-[#6338F6] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inline Add Event Form */}
      {addEventOpen && (
        <form
          onSubmit={handleCreateEvent}
          className="mx-4 sm:mx-5 mt-3 p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-[#F8FAFF] dark:bg-slate-950/70 space-y-2.5 shrink-0"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              Create Community Event
            </span>
            <button
              type="button"
              onClick={() => setAddEventOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Event title (e.g., AI Prototype Jam)"
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={newNestId}
              onChange={(e) => setNewNestId(e.target.value)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            >
              {nests.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newDateLabel}
              onChange={(e) => setNewDateLabel(e.target.value)}
              placeholder="Thu, Nov 30 · 6:30 PM PST"
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={newVenue}
              onChange={(e) => setNewVenue(e.target.value)}
              placeholder="Venue or Live Room"
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <input
            type="text"
            value={newOverview}
            onChange={(e) => setNewOverview(e.target.value)}
            placeholder="Short overview of what attendees will build or discuss..."
            className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              {(['online', 'hybrid', 'in-person'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setNewMode(m)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize cursor-pointer ${
                    newMode === m
                      ? 'bg-[#6338F6] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold cursor-pointer"
            >
              Publish Event
            </button>
          </div>
        </form>
      )}

      {/* Scrollable Rich Photo Event Cards */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              No matching events found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try a different search keyword or switch back to All Events.
            </p>
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const isAttending = rsvpIds.includes(evt.id);
            const attendingCount = evt.baseAttending + (isAttending ? 1 : 0);

            return (
              <article
                key={evt.id}
                onClick={() => openEventDetail(evt.id)}
                className="rounded-3xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 shadow-[0_6px_22px_rgba(15,23,42,0.04)] hover:border-indigo-200 dark:hover:border-indigo-800 transition-all p-3.5 space-y-3 cursor-pointer"
              >
                {/* Cover Image with Top-Left Date Card & Top-Right Mode Pill */}
                <div className="relative h-44 w-full rounded-2xl overflow-hidden bg-slate-900">
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute top-2.5 left-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-2.5 py-1.5 text-center shadow-sm leading-tight">
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {evt.dayShort}
                    </div>
                    <div className="text-[19px] font-extrabold text-slate-900 dark:text-white leading-none my-0.5 tabular-nums">
                      {evt.dayNum}
                    </div>
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {evt.monthShort}
                    </div>
                  </div>

                  <div className="absolute top-2.5 right-2.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-slate-900 dark:text-white shadow-sm inline-flex items-center gap-1.5">
                    {evt.mode === 'online' ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    ) : evt.mode === 'hybrid' ? (
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-[#5B43F6]" />
                    )}
                    <span>{evt.modeBadgeLabel}</span>
                  </div>
                </div>

                {/* Title, Date + Attending Count, Tags */}
                <div className="px-0.5 space-y-2.5">
                  <h3 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-snug">
                    {evt.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{evt.dateLabel}</span>
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>{attendingCount} attending</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {evt.tags.map((tag) => (
                      <span
                        key={`${evt.id}_${tag}`}
                        className="px-3 py-1 rounded-full bg-[#F1F5F9] dark:bg-slate-800/90 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Host Avatar + Name & Attending Button */}
                  <div className="pt-1 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenUserProfile(evt.hostId);
                      }}
                      className="flex items-center gap-2 min-w-0 text-left group cursor-pointer"
                    >
                      <Avatar
                        name={evt.hostName}
                        src={evt.hostAvatar}
                        size="sm"
                        shape="circle"
                        className="w-8 h-8 shrink-0"
                      />
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Hosted by{' '}
                        <span className="font-semibold text-slate-700 dark:text-slate-200 group-hover:text-[#5B43F6]">
                          {evt.hostName}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRsvp(evt.id);
                      }}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                        isAttending
                          ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                          : 'bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] text-white font-semibold shadow-xs hover:brightness-105'
                      }`}
                    >
                      {isAttending && (
                        <Check
                          className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 shrink-0"
                          strokeWidth={2.5}
                        />
                      )}
                      <span>{isAttending ? 'Attending' : 'Attend'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

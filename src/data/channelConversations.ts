import type { ChannelMessage } from '../types/cronium';

export interface MemberDirectoryEntry {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

interface RawChatLine {
  authorId: string;
  content: string;
  timestamp: string;
  reactions?: Array<{ emoji: string; count: number }>;
}

export const NEST_ICEBREAKER_SCRIPTS: Record<
  string,
  {
    main: [string, string, string];
    local: [string, string, string];
  }
> = {
  oss_systems: {
    main: [
      "What's one tiny tool or shortcut that saved your week? 🛠️",
      "Small wins keep momentum alive — drop something you fixed or shipped lately!",
      "Always fun seeing new setups here. Which simple habit makes your daily work feel calmer? ✨",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local meetup? 👋",
      "Nothing beats a change of scenery — what's your go-to coffee shop or sunny park bench in town? ☕",
      "Drop your city below so folks around the corner can plan a casual weekend coworking morning!",
    ],
  },
  comm_ml: {
    main: [
      "What's the most unexpectedly helpful way you used an AI tool this week? ✨",
      "Fresh ideas start small — share one creative project or sketch you're excited to try next!",
      "Curious what's inspiring everyone today. Which app or daily habit genuinely made your life easier lately? 💡",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local coffee & sketch meetup? 👋",
      "Good talks happen best offline — any fun design exhibits or talks happening in your city this weekend? 🎨",
      "Share your city and favorite local hangout spot so nearby creators can say hi!",
    ],
  },
  comm_cyber: {
    main: [
      "What's one easy digital safety habit you shared with a friend or family member lately? 🔒",
      "Clear everyday tips beat complicated jargon — drop a simple privacy win everyone should know!",
      "Always great welcoming new faces here. What online safety topic would you love explained in plain English? ✨",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a casual neighborhood coffee chat? 👋",
      "Have you spotted any friendly library workshops or local tech mornings around town this week? ☕",
      "Drop your city below if you'd enjoy a relaxed weekend walk-and-talk with fellow members!",
    ],
  },
  comm_robotics: {
    main: [
      "What was the very first hands-on gadget or cardboard prototype you ever built? 🤖",
      "Tinkering is half the joy here — share one playful hardware idea sitting in your notebook!",
      "Love seeing weekend builds come to life. What part of your current project are you most proud of? ✨",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local makerspace visit or meetup? 👋",
      "Clear night skies bring out the best chats — where do you like to stargaze or test gear near your city? 🌌",
      "Drop your city below if you want a buddy for a casual weekend workshop or hardware show-and-tell!",
    ],
  },
  comm_startups: {
    main: [
      "What small weekend project or fresh idea are you most excited to try this week? 🚀",
      "Early momentum starts with one honest chat — tell us what you're building in one friendly sentence!",
      "Founders learn fastest together. What's one helpful lesson you'd share with someone launching their first idea? 💡",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local meetup? 👋",
      "Building feels way less lonely over coffee — anyone planning a casual founder walk or demo night nearby? ☕",
      "Drop your city and favorite brainstorming café so nearby builders can connect this week!",
    ],
  },
  comm_trailblazers: {
    main: [
      "What's the most memorable trail or sunrise walk you've taken recently? 🥾",
      "Fresh air always sparks great stories — tell us one snack or item you never leave out of your daypack!",
      "Planning our next adventures together. Which scenic spot is at the very top of your bucket list right now? 🌲",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local morning walk or hike? 👋",
      "Post-hike coffee and pastries are practically a tradition — what's your favorite local trailhead and bakery combo? ☕",
      "Share your city below if you'd like friendly company for an easy weekend park loop!",
    ],
  },
  comm_creatives: {
    main: [
      "What book, film, poster, or color palette caught your eye this week? 🎨",
      "Half-finished sketches often turn into favorites — share something you're noodling on for gentle feedback!",
      "Inspiration hides in everyday moments. What small detail made you pause and smile today? ✨",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local café sketching or photo walk? 👋",
      "Indie bookstores and local galleries are goldmines — where do you wander when you need fresh creative energy? ☕",
      "Drop your city below if you want to join a laid-back weekend art hangout nearby!",
    ],
  },
  comm_music: {
    main: [
      "What song or album has been on repeat for you all week? 🎵",
      "A great track flips the whole afternoon — drop a recommendation everyone should queue up today!",
      "Always fun hearing what people are practicing. What instrument, melody, or beat are you playing with lately? 🎸",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local listening session or jam? 👋",
      "Live acoustic sets hit differently in person — what's your favorite cozy vinyl café or open-mic night around town? ☕",
      "Share your city below if you'd love to trade playlists or strum together in the park this weekend!",
    ],
  },
  comm_physics: {
    main: [
      "What fascinating science fact or everyday mystery made you smile recently? 🔭",
      "Big questions start simple — drop one space or nature topic you could happily chat about for hours!",
      "Love turning tricky ideas into clear stories. What's the coolest thing you learned this month? ✨",
    ],
    local: [
      "Hey neighbors! Anyone nearby up for a local museum visit or coffee chat? 👋",
      "Evening sky-watches are always better with curious friends — any fun exhibits or talks coming up near you? 🌌",
      "Drop your city below if you'd enjoy a relaxed weekend science book or tea meetup!",
    ],
  },
};

export function getNestIcebreakers(
  nestId: string,
  nestName: string,
  channelName: string
): [string, string, string] {
  const scripts = NEST_ICEBREAKER_SCRIPTS[nestId];
  const isLocal = channelName === 'local-conversation';
  if (scripts && (channelName === 'general' || isLocal)) {
    return isLocal ? scripts.local : scripts.main;
  }
  if (isLocal) {
    return [
      "Hey neighbors! Anyone nearby up for a local meetup? 👋",
      "Nothing beats good conversation over a warm drink — what's your favorite neighborhood café or park walk? ☕",
      `Drop your city below so nearby members in ${nestName} can plan a casual weekend catch-up!`,
    ];
  }
  if (channelName !== 'general') {
    const readableTopic = channelName.replace(/-/g, ' ');
    return [
      `Hey everyone! What's on your mind around ${readableTopic} today? 👋`,
      `Always helpful swapping notes here — share one quick tip, link, or question to kick things off!`,
      `Curious how folks are tackling ${readableTopic} this week. Anyone want to brainstorm together? ✨`,
    ];
  }
  return [
    `Hey everyone! What's one project, curiosity, or everyday win on your mind this week? 👋`,
    `Always fun welcoming new faces to ${nestName} — feel free to drop a quick hello below!`,
    `What's one helpful tip or favorite story you'd love to share with the group today? ✨`,
  ];
}

const RAW_CONVERSATIONS: Record<string, RawChatLine[]> = {
  // 1. High-Throughput OSS Systems — #general (21 friendly, practical messages from 16+ people)
  ch_sys_general: [
    {
      authorId: 'u_marisol',
      content: 'Morning everyone! We just refreshed our one-page setup guide so new teammates can run the project in under five minutes instead of an hour.',
      timestamp: '09:04',
      reactions: [{ emoji: '✨', count: 6 }],
    },
    {
      authorId: 'u_henrik',
      content: 'Love seeing short setup guides. Whenever a project starts with three clear steps and zero guesswork, twice as many first-time helpers stick around.',
      timestamp: '09:08',
      reactions: [{ emoji: '🙌', count: 5 }],
    },
    {
      authorId: 'u_claire',
      content: 'Agreed! We also added a tiny sample spreadsheet file to our welcome folder so anyone can test our search tool right away without hunting for data.',
      timestamp: '09:12',
    },
    {
      authorId: 'u_tobias',
      content: 'That is such a thoughtful touch, Claire. Having real sample files ready makes learning a new tool feel friendly from minute one.',
      timestamp: '09:16',
      reactions: [{ emoji: '💡', count: 4 }],
    },
    {
      authorId: 'u_jennies',
      content: 'We started recording a 90-second voice walkthrough for every big update. People actually watch it over morning coffee and ask way better questions.',
      timestamp: '09:21',
      reactions: [{ emoji: '🔥', count: 7 }],
    },
    {
      authorId: 'u_tessa',
      content: 'Short 90-second demos beat ten-page manuals every time. Bonus points when they include captions for folks watching on the train.',
      timestamp: '09:25',
    },
    {
      authorId: 'u_kwame',
      content: 'Quick question for the group: how do you keep Friday releases calm so nobody has to fix surprises over the weekend?',
      timestamp: '09:30',
    },
    {
      authorId: 'u_wei',
      content: 'Our rule is simple: Friday is for polish, tiny bug fixes, and writing friendly release notes. Big launches always happen on Tuesday morning.',
      timestamp: '09:34',
      reactions: [{ emoji: '🙌', count: 9 }],
    },
    {
      authorId: 'u_callum',
      content: 'Tuesday launches saved our sanity too! We also run a 10-minute plain-English checklist before anything goes live.',
      timestamp: '09:39',
    },
    {
      authorId: 'u_aisha',
      content: 'We pair every launch with a "what changed for everyday users" summary—three bullet points max, no confusing jargon.',
      timestamp: '09:44',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_daiki',
      content: 'I borrowed that exact three-bullet release note style for our audio app last week and our support inbox dropped by almost half!',
      timestamp: '09:48',
    },
    {
      authorId: 'u_marta',
      content: 'That is a huge win, Daiki! Clear writing really is one of the best engineering tools we have.',
      timestamp: '09:52',
    },
    {
      authorId: 'u_tessa',
      content: 'Has anyone tried pairing newcomers with a buddy for their first week? We started doing 15-minute welcome chats and the vibe completely transformed.',
      timestamp: '09:57',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
    {
      authorId: 'u_camila',
      content: 'Yes! A friendly 15-minute coffee chat removes so much nervousness when joining a busy open-source community.',
      timestamp: '10:02',
    },
    {
      authorId: 'u_leila',
      content: 'Count me in if anyone wants a welcome buddy this month—I love showing people around our open templates and shared docs.',
      timestamp: '10:07',
      reactions: [{ emoji: '✨', count: 4 }],
    },
    {
      authorId: 'u_omer',
      content: 'We just published our monthly community thank-you board! Highlighting folks who write helpful answers and tidy docs means so much.',
      timestamp: '10:12',
    },
    {
      authorId: 'u_rohan',
      content: 'Love that, Omer. Some of the best contributions are someone spotting a confusing button label or answering a beginner question kindly.',
      timestamp: '10:17',
    },
    {
      authorId: 'u_rafael',
      content: 'Quick tip: we moved our weekly planning call to a shared written thread on Mondays, and everyone got an hour of quiet focus time back.',
      timestamp: '10:22',
      reactions: [{ emoji: '⚡', count: 8 }],
    },
    {
      authorId: 'u_ines',
      content: 'Read-at-your-own-pace Monday updates are gold. You can catch up with a mug of tea and reply whenever you are ready.',
      timestamp: '10:28',
    },
    {
      authorId: 'u_sooyeon',
      content: 'Anyone sharing a small win from this week? Even cleaning up an old folder or helping a teammate counts!',
      timestamp: '10:34',
    },
    {
      authorId: 'u_marisol',
      content: 'My small win: we made our server status page readable on a phone screen with clear green/amber icons—my mom even understood it on the first try!',
      timestamp: '10:39',
      reactions: [{ emoji: '🎉', count: 11 }],
    },
  ],

  // 2. High-Throughput OSS Systems — #local-conversation (21 friendly local meetup messages)
  ch_sys_local: [
    {
      authorId: 'u_marisol',
      content: 'Hi everyone! Dropping a quick hello from Vancouver—if you are looking for a cozy coworking table this week, share your neighborhood to help spark a small coffee meetup near you!',
      timestamp: '14:05',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_tessa',
      content: "Thank you to everyone who brought pastries to Saturday's builders coffee & coworking morning — best way to start the weekend!",
      timestamp: '14:12',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
    {
      authorId: 'u_camila',
      content: "Weather looks gorgeous for this weekend's High-Throughput OSS Systems walk-and-talk — bring sunglasses and comfy shoes!",
      timestamp: '14:18',
      reactions: [{ emoji: '🛠️', count: 7 }],
    },
    {
      authorId: 'u_leila',
      content: 'Always amazes me how quickly online Open-Source chats turn into effortless real-life conversations.',
      timestamp: '14:24',
      reactions: [{ emoji: '⚡', count: 8 }],
    },
    {
      authorId: 'u_henrik',
      content: 'Checking in from Rennes! We had six local builders meet at the corner bakery this morning and ended up swapping balcony solar tips for two hours.',
      timestamp: '14:29',
    },
    {
      authorId: 'u_claire',
      content: 'Edinburgh folks—anyone up for a quiet laptop hour at the courtyard cafe near the meadows on Thursday afternoon?',
      timestamp: '14:35',
      reactions: [{ emoji: '☕', count: 5 }],
    },
    {
      authorId: 'u_jennies',
      content: 'If anyone is passing through Austin this month, I know a sunlit coffee roastery with giant oak tables and plenty of outlets.',
      timestamp: '14:40',
    },
    {
      authorId: 'u_tobias',
      content: 'Just got back from an evening riverside walk in Tokyo with three Cronium members. Stepping away from our screens gave us our best ideas all week.',
      timestamp: '14:45',
      reactions: [{ emoji: '✨', count: 6 }],
    },
    {
      authorId: 'u_kwame',
      content: 'Love these neighborhood chapters! Anyone in Toronto interested in a casual Friday lunch near the waterfront?',
      timestamp: '14:51',
    },
    {
      authorId: 'u_marta',
      content: 'Yes Kwame! Count me in for Friday lunch—I can bring the sketchbook mockups we talked about earlier.',
      timestamp: '14:56',
      reactions: [{ emoji: '🙌', count: 4 }],
    },
    {
      authorId: 'u_callum',
      content: 'Madrid chapter update: we booked a sunny courtyard table for Sunday morning. Beginners, designers, and curious friends are all welcome!',
      timestamp: '15:02',
    },
    {
      authorId: 'u_tessa',
      content: 'Stockholm crew brought homemade cardamom buns to our library study morning today. Highly recommend adding baked goods to every meetup.',
      timestamp: '15:08',
      reactions: [{ emoji: '🔥', count: 9 }],
    },
    {
      authorId: 'u_daiki',
      content: 'Cardamom buns might convince me to book a flight to Stockholm! In Chicago we are doing a warm acoustic studio hang next Wednesday.',
      timestamp: '15:14',
    },
    {
      authorId: 'u_aisha',
      content: 'Our London group did a "no laptops for the first 30 minutes" rule and everyone immediately relaxed and had the best conversations.',
      timestamp: '15:19',
      reactions: [{ emoji: '💡', count: 7 }],
    },
    {
      authorId: 'u_wei',
      content: 'Stealing that 30-minute no-laptop rule for our Warsaw meetup! It makes newcomers feel welcomed right away.',
      timestamp: '15:25',
    },
    {
      authorId: 'u_omer',
      content: 'Any morning runners or cyclists in the group? A 20-minute sunrise loop before coffee is my favorite way to kick off Thursdays.',
      timestamp: '15:31',
    },
    {
      authorId: 'u_rohan',
      content: 'Definitely in for a sunrise bike ride, Omer! Slow conversational pace only so we can actually talk along the waterfront.',
      timestamp: '15:36',
    },
    {
      authorId: 'u_rafael',
      content: 'We started a tiny book-swap shelf at our Osaka coworking meetup—brought two design books and went home with a great biography.',
      timestamp: '15:42',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_ines',
      content: 'A book swap at coffee mornings is genius! Bringing two favorite creative-work books to this Saturday’s gathering.',
      timestamp: '15:47',
    },
    {
      authorId: 'u_sooyeon',
      content: 'Reminder to snap a quick photo of your coffee table or walking trail this weekend—love seeing where everyone is tuning in from!',
      timestamp: '15:53',
    },
    {
      authorId: 'u_marisol',
      content: 'Pinned the Saturday 9:30 AM meetup spot in Events too—see lots of familiar and new faces there!',
      timestamp: '15:58',
      reactions: [{ emoji: '🙌', count: 8 }],
    },
  ],

  // 3. High-Throughput OSS Systems — #team-workflows (20 friendly messages)
  ch_sys_workflows: [
    {
      authorId: 'u_wei',
      content: 'Hey team! What is your favorite way to keep a shared project board tidy without spending half your week updating cards?',
      timestamp: '11:02',
    },
    {
      authorId: 'u_tobias',
      content: 'We limit ourselves to just three columns: Up Next, In Progress, and Shipped. Anything more complicated ends up ignored.',
      timestamp: '11:06',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
    {
      authorId: 'u_marisol',
      content: 'Three columns is the sweet spot! We also archive completed items every Monday so the board stays calm and focused.',
      timestamp: '11:11',
    },
    {
      authorId: 'u_henrik',
      content: 'A tip from our volunteer contributors: tag beginner-friendly tasks clearly with a 2-sentence hint on where to start.',
      timestamp: '11:16',
    },
    {
      authorId: 'u_claire',
      content: 'We started adding a quick "Why this matters" line at the top of every task. Decisions happen twice as fast when everyone knows the goal.',
      timestamp: '11:20',
      reactions: [{ emoji: '💡', count: 5 }],
    },
    {
      authorId: 'u_jennies',
      content: 'Love "Why this matters" lines. We also put a friendly emoji next to tasks that welcome a quick second pair of eyes.',
      timestamp: '11:24',
    },
    {
      authorId: 'u_tessa',
      content: 'On the design side, sharing rough paper sketches early saves days of rework later. Perfection can wait until round two!',
      timestamp: '11:29',
    },
    {
      authorId: 'u_kwame',
      content: 'So true, Tessa. Half our best improvements came from someone commenting on a quick napkin sketch before a single screen was polished.',
      timestamp: '11:34',
    },
    {
      authorId: 'u_callum',
      content: 'Anyone use quiet no-meeting Wednesdays? Our team tried it last month and everyone looks forward to it all week.',
      timestamp: '11:39',
      reactions: [{ emoji: '✨', count: 7 }],
    },
    {
      authorId: 'u_marta',
      content: 'No-meeting Wednesdays changed everything for us! Deep creative work finally has uninterrupted room to breathe.',
      timestamp: '11:43',
    },
    {
      authorId: 'u_tessa',
      content: 'We pair no-meeting Wednesdays with a 15-minute Thursday show-and-tell where anyone can share something cool they tried.',
      timestamp: '11:48',
    },
    {
      authorId: 'u_camila',
      content: 'Show-and-tell beats status meetings by a mile—it feels celebratory instead of like a chore.',
      timestamp: '11:52',
    },
    {
      authorId: 'u_leila',
      content: 'One small habit I love: ending every written handoff with "Next gentle step" so the next person knows exactly where to pick up.',
      timestamp: '11:57',
      reactions: [{ emoji: '🙌', count: 5 }],
    },
    {
      authorId: 'u_aisha',
      content: 'We keep a short "Decisions Log" document—just one paragraph per decision so new teammates never have to wonder why something was built a certain way.',
      timestamp: '12:03',
    },
    {
      authorId: 'u_daiki',
      content: 'A one-paragraph Decisions Log would have saved me so much detective work last year! Starting one today.',
      timestamp: '12:08',
    },
    {
      authorId: 'u_omer',
      content: 'We also rotate who leads our weekly wrap-up note. Everyone gets a voice and fresh perspectives pop up naturally.',
      timestamp: '12:13',
    },
    {
      authorId: 'u_rohan',
      content: 'Rotating hosts keeps the energy fresh! Plus you learn how other disciplines think about the same project.',
      timestamp: '12:18',
    },
    {
      authorId: 'u_rafael',
      content: 'For hardware and software folks collaborating together, posting a quick 10-second phone video of the prototype working solves 90% of misunderstandings.',
      timestamp: '12:24',
    },
    {
      authorId: 'u_ines',
      content: 'Phone clips of real prototypes are undefeated! Much warmer and clearer than long email chains.',
      timestamp: '12:29',
    },
    {
      authorId: 'u_sooyeon',
      content: 'Saving this whole thread—these calm teamwork habits should be a mini handbook for every new Nest!',
      timestamp: '12:34',
      reactions: [{ emoji: '🔥', count: 8 }],
    },
  ],

  // 4. Neural Vision & Generative AI — #general (21 warm, approachable messages)
  ch_ml_general: [
    {
      authorId: 'u_sooyeon',
      content: 'Welcome to our weekly Everyday AI check-in! What is one creative or practical task that felt noticeably easier with an AI helper this week?',
      timestamp: '10:02',
      reactions: [{ emoji: '✨', count: 7 }],
    },
    {
      authorId: 'u_jennies',
      content: 'We tested our pocket voice translator at a bustling neighborhood market without any Wi-Fi—ordering lunch in a new language felt effortless!',
      timestamp: '10:06',
      reactions: [{ emoji: '🙌', count: 9 }],
    },
    {
      authorId: 'u_ines',
      content: 'I used an offline mood-board organizer to group 400 sketchbook photos by color palette in ten seconds. Freed up my whole afternoon to actually draw!',
      timestamp: '10:11',
    },
    {
      authorId: 'u_tessa',
      content: 'Love tools that handle the repetitive sorting so humans get to stay in the creative driver seat.',
      timestamp: '10:15',
      reactions: [{ emoji: '💡', count: 6 }],
    },
    {
      authorId: 'u_marta',
      content: 'Our team added gentle "Here is how sure I am" labels instead of pretending every answer is 100% certain. Users instantly trusted the app more.',
      timestamp: '10:20',
    },
    {
      authorId: 'u_aisha',
      content: 'Honesty in design goes such a long way, Marta! Saying "Double-check this detail" feels like working with a thoughtful colleague.',
      timestamp: '10:24',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_daiki',
      content: 'We built a tiny voice cleaner for independent podcasters recording in noisy apartments—one click and street traffic fades right out.',
      timestamp: '10:29',
    },
    {
      authorId: 'u_tessa',
      content: 'As someone who records community interviews in coffee shops, Daiki, I need that tool yesterday!',
      timestamp: '10:33',
      reactions: [{ emoji: '🔥', count: 6 }],
    },
    {
      authorId: 'u_kwame',
      content: 'Anyone experimenting with private, laptop-only study helpers? My sister uses one to quiz herself on medical notes while offline on flights.',
      timestamp: '10:38',
    },
    {
      authorId: 'u_claire',
      content: 'Offline laptop helpers are my favorite trend this year—fast, private, and they keep working when cafe Wi-Fi drops.',
      timestamp: '10:42',
    },
    {
      authorId: 'u_henrik',
      content: 'We tested a simple plain-language summarizer for long city council PDFs so neighbors can actually read local park proposals in two minutes.',
      timestamp: '10:47',
      reactions: [{ emoji: '🙌', count: 8 }],
    },
    {
      authorId: 'u_camila',
      content: 'Making civic documents easier to read is such a meaningful everyday use of AI. Would love to see how you formatted the summaries!',
      timestamp: '10:51',
    },
    {
      authorId: 'u_leila',
      content: 'Question for the visual artists here: what keeps your personal style front and center when exploring new color palettes digitally?',
      timestamp: '10:56',
    },
    {
      authorId: 'u_wei',
      content: 'I always start on real paper with ink or watercolor first, then only use digital tools to preview how colors look on different surfaces.',
      timestamp: '11:01',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_callum',
      content: 'Same here! Starting with a real camera walk or notebook sketch keeps the work grounded in real life.',
      timestamp: '11:05',
    },
    {
      authorId: 'u_tobias',
      content: 'We just got our instant photo-caption helper running smoothly on older laptops too—great tools should not require brand-new expensive hardware.',
      timestamp: '11:10',
      reactions: [{ emoji: '⚡', count: 7 }],
    },
    {
      authorId: 'u_omer',
      content: 'Making AI lighter and gentler on battery life is huge for sustainability too. Every watt saved adds up.',
      timestamp: '11:14',
    },
    {
      authorId: 'u_rafael',
      content: 'Our workshop camera now spots when a 3D print starts slipping and pauses automatically—saved three spools of filament this month!',
      timestamp: '11:19',
    },
    {
      authorId: 'u_rohan',
      content: 'Wait, auto-pausing a slipping print is every maker’s dream! Dropping a heart on that immediately.',
      timestamp: '11:24',
      reactions: [{ emoji: '🛠️', count: 6 }],
    },
    {
      authorId: 'u_marisol',
      content: 'This group always leaves me feeling optimistic about technology—everything shared here is practical, warm, and genuinely helpful.',
      timestamp: '11:29',
    },
    {
      authorId: 'u_sooyeon',
      content: 'Could not agree more, Marisol! Remember our casual live demo night is Tuesday at 5 PM—bring any rough idea you want friendly feedback on.',
      timestamp: '11:33',
      reactions: [{ emoji: '🙌', count: 9 }],
    },
  ],

  // 5. Neural Vision & Generative AI — #local-conversation (20 friendly local creative messages)
  ch_ml_local: [
    {
      authorId: 'u_ines',
      content: 'Hi local creatives! Anyone heading to a photography walk, art gallery, or sketchbook coffee hour in your city this weekend?',
      timestamp: '16:02',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_tessa',
      content: 'We are meeting at the botanical conservatory on Saturday afternoon to sketch plants and trade color-palette tips. All skill levels welcome!',
      timestamp: '16:06',
      reactions: [{ emoji: '🙌', count: 7 }],
    },
    {
      authorId: 'u_sooyeon',
      content: 'Just discovered a sunlit public library overlooking the coast with giant timber desks—best quiet spot to read papers and draw.',
      timestamp: '16:11',
    },
    {
      authorId: 'u_wei',
      content: 'Oh that sounds dreamy! Our local architecture museum is doing free Thursday evening entry all month—anyone want to join?',
      timestamp: '16:16',
    },
    {
      authorId: 'u_jennies',
      content: 'Hosting a casual show-and-tell at our Austin studio next Tuesday evening! Bring a laptop, sketchbook, or just your curiosity.',
      timestamp: '16:21',
      reactions: [{ emoji: '🔥', count: 6 }],
    },
    {
      authorId: 'u_marta',
      content: 'Count me in for the Austin stream if you record the highlights! Our Toronto meetup is doing a cozy chai-and-demos afternoon.',
      timestamp: '16:26',
    },
    {
      authorId: 'u_daiki',
      content: 'If anyone is in Chicago and wants to test podcast mics or swap creative playlists over espresso, our studio door is open Friday 2–5 PM!',
      timestamp: '16:31',
    },
    {
      authorId: 'u_tessa',
      content: 'Love how generous everyone is with their workspaces. Our weekend coffee club grew from 4 people to 18 in two months!',
      timestamp: '16:36',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_callum',
      content: 'Anyone have favorite indie art bookshops to visit while traveling? Building a shared map for the community!',
      timestamp: '16:41',
    },
    {
      authorId: 'u_tobias',
      content: 'Add Daikanyama T-Site in Tokyo to that map—incredible architecture, design magazines, and a peaceful coffee lounge upstairs.',
      timestamp: '16:45',
      reactions: [{ emoji: '💡', count: 6 }],
    },
    {
      authorId: 'u_claire',
      content: 'In Edinburgh, Fruitmarket bookshop right next to the station is a hidden gem for photography and design books.',
      timestamp: '16:50',
    },
    {
      authorId: 'u_henrik',
      content: 'Adding our tiny printmaking cooperative in Rennes—they host open risograph workshops every first Sunday!',
      timestamp: '16:55',
    },
    {
      authorId: 'u_camila',
      content: 'Risograph workshops are so much fun! Getting ink on your fingers reminds you how tactile visual craft can be.',
      timestamp: '17:00',
    },
    {
      authorId: 'u_leila',
      content: 'We started doing 1-hour photo walks where everyone picks a single color to spot around the neighborhood. Super relaxing!',
      timestamp: '17:05',
      reactions: [{ emoji: '🙌', count: 7 }],
    },
    {
      authorId: 'u_aisha',
      content: 'Single-color photo walks sound like instant therapy after a busy week! Trying warm yellow this Sunday.',
      timestamp: '17:10',
    },
    {
      authorId: 'u_kwame',
      content: 'Quick heads up: if you are new to the city and shy about joining your first meetup, feel free to DM me first and we can walk in together.',
      timestamp: '17:16',
      reactions: [{ emoji: '✨', count: 10 }],
    },
    {
      authorId: 'u_marisol',
      content: 'That is the kindest offer, Kwame. Walking into a room with one friendly face makes all the difference.',
      timestamp: '17:21',
    },
    {
      authorId: 'u_rafael',
      content: 'Bringing my instant film camera to Saturday’s meetup so everyone can take home a real printed snapshot!',
      timestamp: '17:26',
    },
    {
      authorId: 'u_rohan',
      content: 'Instant film prints at meetups are an instant classic—save one frame for the group table photo!',
      timestamp: '17:31',
    },
    {
      authorId: 'u_omer',
      content: 'Cannot wait to see everyone’s weekend photos and sketches—this corner of Cronium always brightens my week.',
      timestamp: '17:36',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
  ],

  // 6. Zero-Trust Cyber Defense — #general (20 friendly, clear everyday safety messages)
  ch_cyber_general: [
    {
      authorId: 'u_aisha',
      content: 'Welcome everyone! Let us kick off with a practical topic: what is the easiest way you helped a non-technical friend upgrade their account safety?',
      timestamp: '13:02',
      reactions: [{ emoji: '✨', count: 6 }],
    },
    {
      authorId: 'u_jennies',
      content: 'Setting up one-tap fingerprint sign-in with my parents took five minutes—they were thrilled to stop memorizing tricky passwords!',
      timestamp: '13:07',
      reactions: [{ emoji: '🙌', count: 8 }],
    },
    {
      authorId: 'u_tobias',
      content: 'Passkeys are a game changer for families. No more sticky notes taped under the keyboard!',
      timestamp: '13:12',
    },
    {
      authorId: 'u_marisol',
      content: 'We made a 1-page "Spot a Fake Delivery Text" fridge card for our community center—super clear examples and zero scary language.',
      timestamp: '13:17',
      reactions: [{ emoji: '💡', count: 7 }],
    },
    {
      authorId: 'u_henrik',
      content: 'Zero scary language is key! People tune out fear tactics, but practical everyday examples stick immediately.',
      timestamp: '13:21',
    },
    {
      authorId: 'u_tessa',
      content: 'From a design angle, replacing tiny cryptic warning boxes with plain-English action buttons doubles how often people make the safe choice.',
      timestamp: '13:26',
    },
    {
      authorId: 'u_claire',
      content: 'I love apps that store my personal notes right on my own device by default—knowing my drafts stay private lets me think freely.',
      timestamp: '13:31',
    },
    {
      authorId: 'u_kwame',
      content: 'Quick tip for travelers: turning on automatic device lock after 1 minute saved my coworker when he left his tablet at an airport cafe.',
      timestamp: '13:36',
      reactions: [{ emoji: '⚡', count: 5 }],
    },
    {
      authorId: 'u_marta',
      content: 'Another easy win: checking which old apps still have access to your email once a season—takes two minutes and feels like spring cleaning!',
      timestamp: '13:41',
    },
    {
      authorId: 'u_callum',
      content: 'Seasonal digital spring cleaning is such a great framing! We put a 10-minute reminder on our team calendar every quarter.',
      timestamp: '13:46',
    },
    {
      authorId: 'u_wei',
      content: 'Anyone have a favorite way to share Wi-Fi with guests at home without handing out your main router password?',
      timestamp: '13:51',
    },
    {
      authorId: 'u_omer',
      content: 'Yes! Most home routers let you tap "Guest Network" and print a cute little QR code card for the hallway table. Guests love it.',
      timestamp: '13:55',
      reactions: [{ emoji: '✨', count: 6 }],
    },
    {
      authorId: 'u_tessa',
      content: 'A framed guest Wi-Fi QR card in the entryway is both classy and smart—making one for my apartment this weekend.',
      timestamp: '14:00',
    },
    {
      authorId: 'u_camila',
      content: 'We also taught our local small-business owners how to set up automatic offline backups for invoices—peace of mind in ten minutes.',
      timestamp: '14:05',
    },
    {
      authorId: 'u_leila',
      content: 'Love seeing privacy tools built for neighborhood bakeries and freelancers, not just giant corporations.',
      timestamp: '14:10',
      reactions: [{ emoji: '🙌', count: 7 }],
    },
    {
      authorId: 'u_daiki',
      content: 'For podcasters and creators: always verify sponsor emails by checking the sender domain carefully—saved two friends from lookalike links recently.',
      timestamp: '14:15',
    },
    {
      authorId: 'u_rohan',
      content: 'Good call, Daiki. A five-second pause before clicking any urgent-sounding link prevents 95% of headaches.',
      timestamp: '14:20',
    },
    {
      authorId: 'u_rafael',
      content: 'Even in smart homes, picking lights and sensors that work locally without needing an outside cloud feels way snappier and more private.',
      timestamp: '14:25',
    },
    {
      authorId: 'u_ines',
      content: 'Plus local smart lamps still turn on when the internet goes out during a storm!',
      timestamp: '14:30',
      reactions: [{ emoji: '💡', count: 5 }],
    },
    {
      authorId: 'u_aisha',
      content: 'Thank you all for keeping online safety approachable and welcoming—feel free to share any everyday question here anytime!',
      timestamp: '14:35',
      reactions: [{ emoji: '🙌', count: 9 }],
    },
  ],

  // 7. Zero-Trust Cyber Defense — #local-conversation (20 friendly neighborhood workshop messages)
  ch_cyber_local: [
    {
      authorId: 'u_aisha',
      content: 'Hey neighbors! We just hosted our monthly "Tea & Safe Phones" drop-in at the community library—14 seniors left feeling confident signing in without tricky passwords!',
      timestamp: '15:04',
      reactions: [{ emoji: '✨', count: 9 }],
    },
    {
      authorId: 'u_henrik',
      content: 'That warms my heart, Aisha! Doing it over tea makes digital safety feel neighborly instead of intimidating.',
      timestamp: '15:09',
    },
    {
      authorId: 'u_tessa',
      content: 'If anyone wants to volunteer at a neighborhood library clinic next month, drop your city—we have a friendly 1-page checklist you can print!',
      timestamp: '15:14',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
    {
      authorId: 'u_jennies',
      content: 'Count me in for the Austin library morning! Bringing extra phone charging cables and printed large-font guides.',
      timestamp: '15:19',
    },
    {
      authorId: 'u_marisol',
      content: 'Large-font printed guides are a superpower at community clinics—people love having something simple to take home.',
      timestamp: '15:24',
    },
    {
      authorId: 'u_claire',
      content: 'Edinburgh community center asked if we can run a quick "Safe Online Shopping" coffee chat before the holidays—anyone nearby want to co-host?',
      timestamp: '15:29',
    },
    {
      authorId: 'u_tessa',
      content: 'Love that idea, Claire! We ran one in Stockholm and the #1 favorite tip was showing how virtual one-time store cards work.',
      timestamp: '15:34',
    },
    {
      authorId: 'u_tobias',
      content: 'Our Tokyo meetup group partnered with a local cafe for a casual privacy Q&A—turns out half the room just wanted help backing up family photos!',
      timestamp: '15:39',
      reactions: [{ emoji: '💡', count: 5 }],
    },
    {
      authorId: 'u_camila',
      content: 'Family photo backups are such a universal need! Nobody ever regrets having a second copy of treasured memories.',
      timestamp: '15:44',
    },
    {
      authorId: 'u_leila',
      content: 'Anyone grabbing coffee after Thursday’s live demo? A few of us are heading to the courtyard bakery around 4:30 PM.',
      timestamp: '15:49',
    },
    {
      authorId: 'u_kwame',
      content: 'I will be there! Saving a table near the window if anyone wants to chat about calm, private messaging tools.',
      timestamp: '15:54',
    },
    {
      authorId: 'u_marta',
      content: 'Just joined this Nest today—already love how welcoming and down-to-earth everyone is here!',
      timestamp: '15:59',
      reactions: [{ emoji: '✨', count: 7 }],
    },
    {
      authorId: 'u_callum',
      content: 'Welcome Marta! Grab a virtual seat—every Thursday we also swap favorite neighborhood cafes with reliable quiet corners.',
      timestamp: '16:04',
    },
    {
      authorId: 'u_wei',
      content: 'Our local book club just switched to an encrypted group chat so we can coordinate meetups without ads or spam—everyone picked it up in two minutes.',
      timestamp: '16:09',
    },
    {
      authorId: 'u_omer',
      content: 'Zero spam and zero clutter is the whole reason I enjoy checking in here every evening.',
      timestamp: '16:14',
    },
    {
      authorId: 'u_daiki',
      content: 'Bringing extra notebooks to Saturday’s neighborhood meetup if anyone wants to map out simple backup checklists together.',
      timestamp: '16:19',
    },
    {
      authorId: 'u_rohan',
      content: 'I will bring a portable solar battery pack so nobody runs out of charge during the park hangout!',
      timestamp: '16:24',
      reactions: [{ emoji: '⚡', count: 5 }],
    },
    {
      authorId: 'u_rafael',
      content: 'Love a practical maker move, Rohan! See everyone around the table this weekend.',
      timestamp: '16:29',
    },
    {
      authorId: 'u_ines',
      content: 'Just printed 20 colorful "Passkeys in 3 Easy Steps" postcards to leave at our local coffee shop bulletin board.',
      timestamp: '16:34',
      reactions: [{ emoji: '🔥', count: 8 }],
    },
    {
      authorId: 'u_aisha',
      content: 'Those postcards are going to help so many neighbors, Ines—please share a photo once they are up!',
      timestamp: '16:39',
    },
  ],

  // 8. Space & Robotics Builders — #general (20 friendly, inspiring maker messages)
  ch_robo_general: [
    {
      authorId: 'u_rohan',
      content: 'Hey makers! Just finished testing our self-cleaning dust shield for moon rover wheels—watching fine sand shake right off never gets old!',
      timestamp: '11:05',
      reactions: [{ emoji: '🚀', count: 10 }],
    },
    {
      authorId: 'u_rafael',
      content: 'That is awesome, Rohan! Dust is always the sneakiest problem in outdoor and space robotics—simple mechanical solutions are the best.',
      timestamp: '11:10',
    },
    {
      authorId: 'u_omer',
      content: 'We tested a small solar charging tray on our rover prototype in chilly morning light and got 20% more power than last month’s layout.',
      timestamp: '11:15',
      reactions: [{ emoji: '✨', count: 6 }],
    },
    {
      authorId: 'u_henrik',
      content: 'Love seeing solar ideas cross over between space hardware and everyday home projects!',
      timestamp: '11:20',
    },
    {
      authorId: 'u_sooyeon',
      content: 'Quick question for weekend builders: what is a fun beginner robot kit you would recommend for a curious 12-year-old niece?',
      timestamp: '11:25',
    },
    {
      authorId: 'u_rafael',
      content: 'Start with a simple light-following rover on a snap-together wooden frame! Kids light up the moment it chases a flashlight across the floor.',
      timestamp: '11:30',
      reactions: [{ emoji: '🙌', count: 8 }],
    },
    {
      authorId: 'u_ines',
      content: 'Adding googly eyes to the front sensor immediately makes any robot 10x friendlier for younger builders too.',
      timestamp: '11:35',
      reactions: [{ emoji: '🔥', count: 7 }],
    },
    {
      authorId: 'u_jennies',
      content: 'Googly eyes should honestly be mandatory on every prototype!',
      timestamp: '11:39',
    },
    {
      authorId: 'u_marta',
      content: 'Did anyone catch the bright Jupiter pass last night? Even with simple binoculars from a city balcony, three moons were crystal clear.',
      timestamp: '11:44',
    },
    {
      authorId: 'u_callum',
      content: 'Yes! I stepped out onto the rooftop right after sunset and got a crisp snapshot through my backyard refractor.',
      timestamp: '11:49',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_wei',
      content: 'Our studio designed a foldable cardboard star-finder wheel for local schools—teachers can print and assemble one in five minutes.',
      timestamp: '11:54',
    },
    {
      authorId: 'u_tessa',
      content: 'Wei-Lin, please share that printable star wheel! Low-cost hands-on science tools make astronomy welcoming for everyone.',
      timestamp: '11:59',
    },
    {
      authorId: 'u_marisol',
      content: 'We built a tiny weather-station sensor for our community garden that texts volunteers when frost is expected overnight.',
      timestamp: '12:04',
      reactions: [{ emoji: '💡', count: 7 }],
    },
    {
      authorId: 'u_claire',
      content: 'A garden frost alert! That is everyday robotics at its absolute finest.',
      timestamp: '12:09',
    },
    {
      authorId: 'u_kwame',
      content: 'Anyone else enjoy organizing their workbench almost as much as building? Just labeled all my tiny screw drawers and feel unstoppable.',
      timestamp: '12:14',
    },
    {
      authorId: 'u_daiki',
      content: 'A tidy workbench is half the magic—also keeps you from accidentally stepping on stray parts!',
      timestamp: '12:19',
    },
    {
      authorId: 'u_aisha',
      content: 'We are testing quiet motors for an indoor library book-return cart so it glides along without disturbing readers.',
      timestamp: '12:24',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
    {
      authorId: 'u_tessa',
      content: 'A quiet library helper robot?! That sounds straight out of a cozy Studio Ghibli film.',
      timestamp: '12:29',
    },
    {
      authorId: 'u_camila',
      content: 'Counting down to Saturday’s desert observatory trip—bringing thermoses of hot cocoa and extra blankets for everyone!',
      timestamp: '12:34',
    },
    {
      authorId: 'u_rohan',
      content: 'Hot cocoa under clear desert stars is undefeated—drop a wave if you want to carpool from town!',
      timestamp: '12:39',
      reactions: [{ emoji: '✨', count: 8 }],
    },
  ],

  // 9. Space & Robotics Builders — #local-conversation (20 friendly stargazing & makerspace messages)
  ch_robo_local: [
    {
      authorId: 'u_rafael',
      content: 'Hey local makers! Our neighborhood workshop is hosting an open build night this Friday—plenty of spare parts, 3D printers, and warm tea.',
      timestamp: '17:02',
      reactions: [{ emoji: '🛠️', count: 6 }],
    },
    {
      authorId: 'u_rohan',
      content: 'Bringing two extra rover wheel prototypes so anyone can spin them and test the dust brushes firsthand!',
      timestamp: '17:07',
    },
    {
      authorId: 'u_camila',
      content: 'Forecast for Saturday night’s observatory overlook is 0% clouds! Best stargazing window we have had all winter.',
      timestamp: '17:12',
      reactions: [{ emoji: '✨', count: 9 }],
    },
    {
      authorId: 'u_leila',
      content: 'Bringing a red-light flashlight and folding chairs—cannot wait to see Orion rise over the ridge.',
      timestamp: '17:17',
    },
    {
      authorId: 'u_omer',
      content: 'I have three seats open in my car leaving from the downtown train station at 6:30 PM Saturday if anyone wants a ride!',
      timestamp: '17:22',
      reactions: [{ emoji: '🙌', count: 5 }],
    },
    {
      authorId: 'u_callum',
      content: 'Claiming one seat, Omer! I will bring warm empanadas for the drive up.',
      timestamp: '17:27',
    },
    {
      authorId: 'u_marta',
      content: 'Empanadas + stargazing?! Claiming seat number two right now!',
      timestamp: '17:32',
    },
    {
      authorId: 'u_henrik',
      content: 'Wishing our local builders a crystal-clear sky from France! Our astronomy club is setting up telescopes by the riverfront park tonight.',
      timestamp: '17:37',
    },
    {
      authorId: 'u_claire',
      content: 'Does anyone in the local group have a spare soldering stand I could borrow for a weekend school workshop?',
      timestamp: '17:42',
    },
    {
      authorId: 'u_tobias',
      content: 'I have two extra stands in my maker bin, Claire—happy to drop one off at tomorrow’s coffee meetup!',
      timestamp: '17:47',
      reactions: [{ emoji: '🙌', count: 6 }],
    },
    {
      authorId: 'u_jennies',
      content: 'Love how quickly tools and tips circulate in this neighborhood. Makes trying new hobbies so much less expensive.',
      timestamp: '17:52',
    },
    {
      authorId: 'u_ines',
      content: 'Our makerspace just added a laser-cut wooden puzzle corner for younger siblings who tag along on Saturdays.',
      timestamp: '17:57',
    },
    {
      authorId: 'u_tessa',
      content: 'Family-friendly makerspaces are the best—making curiosity welcoming for every age!',
      timestamp: '18:02',
    },
    {
      authorId: 'u_daiki',
      content: 'Recording ambient night-sky audio while we stargaze Saturday—love mixing nature sounds with warm synth pads.',
      timestamp: '18:07',
      reactions: [{ emoji: '✨', count: 5 }],
    },
    {
      authorId: 'u_tessa',
      content: 'Can we listen to a preview over coffee next week, Daiki? That sounds so peaceful.',
      timestamp: '18:12',
    },
    {
      authorId: 'u_wei',
      content: 'Bringing printed constellation maps for first-timers on Saturday—super easy to spot the Big Dipper and Pleiades.',
      timestamp: '18:17',
    },
    {
      authorId: 'u_aisha',
      content: 'First-timer here! Thank you Wei-Lin, a simple paper sky map makes me feel way more prepared.',
      timestamp: '18:22',
    },
    {
      authorId: 'u_marisol',
      content: 'Pro tip from last winter: pack wool socks and a beanie even if the afternoon feels mild—desert air cools fast after sunset!',
      timestamp: '18:27',
      reactions: [{ emoji: '💡', count: 7 }],
    },
    {
      authorId: 'u_kwame',
      content: 'Packing extra hand warmers for the group too. See everyone under the stars!',
      timestamp: '18:32',
    },
    {
      authorId: 'u_rafael',
      content: 'Let us meet near the trailhead sign at 7:15 PM—cannot wait for a great evening with this crew!',
      timestamp: '18:37',
      reactions: [{ emoji: '🚀', count: 8 }],
    },
  ],
};

export function buildInitialChannelMessages(
  directory: Record<string, MemberDirectoryEntry>
): Record<string, ChannelMessage[]> {
  const result: Record<string, ChannelMessage[]> = {};

  for (const [channelId, lines] of Object.entries(RAW_CONVERSATIONS)) {
    result[channelId] = lines.map((line, index) => {
      const author = directory[line.authorId];
      return {
        id: `${channelId}_msg_${index + 1}`,
        channelId,
        authorId: line.authorId,
        authorName: author?.name ?? 'Cronium Member',
        authorRole: author?.role ?? 'Community Member',
        authorAvatar: author?.avatar,
        content: line.content,
        timestamp: line.timestamp,
        reactions: line.reactions?.map((r) => ({ ...r, reacted: false })) ?? [],
      };
    });
  }

  return result;
}

/**
 * Tweak Insights Academy (TIA) — Centralized Site Data
 * Edit text, courses, team photos, or verified social links here.
 */

const TIA_CONFIG = {
  brandName: 'Tweak Insights Academy',
  shortName: 'TIA',
  tagline: 'LEARN | CREATE | GROW',
  motto: 'Imagine it. Create it.',
  founded: 2020,
  learnersTrained: '15,000+',
  location: 'Kano State, Nigeria',
  email: 'abdulmuminaboki54@gmail.com',
  phones: ['+234 912 152 4809', '+234 906 692 9110'],
  whatsappPrimary: '2349121524809',
  whatsappSecondary: '2349066929110',
  /**
   * Step 1 Form Backend: Paste your deployed Google Apps Script Web App URL (/exec) below.
   * See backend/SETUP_FORM_BACKEND.md for the 4-step setup guide.
   */
  formEndpoint: '',
  formTimeoutMs: 9000,
  /**
   * Add your verified profile URLs inside `url` when ready.
   * Empty strings render as clearly marked "Coming Soon" slots without linking unofficial accounts.
   */
  socialLinks: [
    { id: 'facebook', name: 'Facebook', icon: 'bi-facebook', url: '' },
    { id: 'instagram', name: 'Instagram', icon: 'bi-instagram', url: '' },
    { id: 'x', name: 'X (Twitter)', icon: 'bi-twitter-x', url: '' },
    { id: 'linkedin', name: 'LinkedIn', icon: 'bi-linkedin', url: '' },
    { id: 'youtube', name: 'YouTube', icon: 'bi-youtube', url: '' }
  ]
};

const TIA_COURSES = [
  {
    id: 'graphic-design',
    title: 'Graphic Design & Brand Identity',
    category: 'Design & Media',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Online + Practical Projects',
    badge: 'Core Track',
    icon: 'bi-palette-fill',
    accent: 'navy',
    summary:
      'Master digital graphics, visual communication, brand identity, logo creation, and high-converting social media flyers.',
    outcomes: [
      'Digital graphics & visual communication',
      'Brand identity & logo design',
      'Social media graphics & advertising materials',
      'Professional design techniques'
    ]
  },
  {
    id: 'video-editing-motion',
    title: 'Video Editing & Motion Graphics',
    category: 'Design & Media',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Online + Practical Projects',
    badge: 'Popular',
    icon: 'bi-camera-reels-fill',
    accent: 'navy-gold',
    summary:
      'Create promotional videos, engaging reels, motion graphics, and visual effects using both smartphones and computers.',
    outcomes: [
      'Video editing & production workflow',
      'Promotional & advertising videos',
      'Motion graphics & visual effects',
      'Smartphone-based video production'
    ]
  },
  {
    id: 'web-development',
    title: 'Web Development',
    category: 'Tech & Development',
    device: 'PC / Laptop',
    level: 'Beginner Friendly',
    format: 'Online + Mentorship',
    badge: 'Core Track',
    icon: 'bi-code-slash',
    accent: 'royal-navy',
    summary:
      'Learn how modern websites are designed, coded, launched, and maintained—from core web technologies to live deployment.',
    outcomes: [
      'Website design & front-end development',
      'Introduction to core web technologies',
      'Responsive layouts for mobile & desktop',
      'Website management & maintenance'
    ]
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing & Social Media Management',
    category: 'Digital Literacy & Growth',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Online + Practical Projects',
    badge: 'Smartphone Ready',
    icon: 'bi-megaphone-fill',
    accent: 'gold',
    summary:
      'Grow brands online with practical digital marketing strategies, content planning, audience engagement, and social media management.',
    outcomes: [
      'Digital marketing strategies',
      'Social media management systems',
      'Online brand promotion',
      'Content planning & audience engagement'
    ]
  },
  {
    id: 'data-science-analysis',
    title: 'Data Science & Data Analysis',
    category: 'Data & AI',
    device: 'PC / Laptop',
    level: 'Beginner to Intermediate',
    format: 'Online + Mentorship',
    badge: 'Core Track',
    icon: 'bi-bar-chart-line-fill',
    accent: 'navy',
    summary:
      'Turn raw numbers into clear decisions through data analytics, processing, visualization, and structured reporting.',
    outcomes: [
      'Introduction to data analytics',
      'Data processing & visualization',
      'Data interpretation & reporting',
      'Data-driven decision-making'
    ]
  },
  {
    id: 'artificial-intelligence',
    title: 'Artificial Intelligence & Productivity',
    category: 'Data & AI',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Online + Practical Tutorials',
    badge: 'In Demand',
    icon: 'bi-cpu-fill',
    accent: 'navy-gold',
    summary:
      'Harness modern AI tools and practical artificial intelligence workflows to supercharge learning, creativity, and daily productivity.',
    outcomes: [
      'Introduction to AI tools & applications',
      'AI-assisted workflow productivity',
      'Prompting & creative workflows',
      'Practical applications of AI'
    ]
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    category: 'Design & Media',
    device: 'PC / Laptop',
    level: 'Beginner Friendly',
    format: 'Online + Mentorship',
    badge: 'Core Track',
    icon: 'bi-layout-text-window-reverse',
    accent: 'royal-navy',
    summary:
      'Design intuitive apps and digital products grounded in user interface craft and real-world user experience principles.',
    outcomes: [
      'User interface (UI) visual design',
      'User experience (UX) principles',
      'Wireframing & digital product design',
      'Interactive portfolio project'
    ]
  },
  {
    id: 'smartphone-content-creation',
    title: 'Smartphone Content Creation',
    category: 'Design & Media',
    device: 'Smartphone Only',
    level: 'Beginner Friendly',
    format: 'Mobile-First Training',
    badge: 'Smartphone Ready',
    icon: 'bi-phone-fill',
    accent: 'gold',
    summary:
      'No laptop needed—shoot mobile photography and videography, plan content, edit cleanly, and tell compelling digital stories.',
    outcomes: [
      'Mobile photography & videography',
      'Content planning & production',
      'Digital storytelling & mobile editing',
      'Creator workflow setup'
    ]
  },
  {
    id: 'cybersecurity-awareness',
    title: 'Cybersecurity Awareness & Digital Literacy',
    category: 'Tech & Development',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Online + Tutorials',
    badge: 'Essential Skill',
    icon: 'bi-shield-lock-fill',
    accent: 'royal-navy',
    summary:
      'Build rock-solid computer appreciation, digital literacy, and essential cybersecurity awareness for safe personal and business tech use.',
    outcomes: [
      'Computer appreciation & digital literacy',
      'Cybersecurity awareness & online safety',
      'Account protection & scam prevention',
      'Workplace digital readiness'
    ]
  },
  {
    id: '3d-cartoon-animation',
    title: '3D Cartoon Animation',
    category: 'Design & Media',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Practical Tutorials',
    badge: 'Creative Track',
    icon: 'bi-film',
    accent: 'navy-gold',
    summary:
      'Bring characters and stories to life with accessible 3D cartoon animation fundamentals tailored for young creators and storytellers.',
    outcomes: [
      '3D cartoon character & scene basics',
      'Storyboarding & visual storytelling',
      'Rendering short animated clips',
      'Creative portfolio piece'
    ]
  },
  {
    id: 'affiliate-marketing',
    title: 'Affiliate Marketing & Digital Commerce',
    category: 'Digital Literacy & Growth',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Online + Mentorship',
    badge: 'Entrepreneurship',
    icon: 'bi-graph-up-arrow',
    accent: 'navy',
    summary:
      'Learn ethical affiliate marketing, audience trust-building, and digital product promotion strategies to unlock online income streams.',
    outcomes: [
      'Affiliate marketing fundamentals',
      'Product positioning & funnel basics',
      'Conversion-focused content writing',
      'Performance tracking'
    ]
  },
  {
    id: 'emerging-technologies',
    title: 'Emerging Digital Technologies Bootcamp',
    category: 'Tech & Development',
    device: 'Smartphone & PC',
    level: 'Beginner Friendly',
    format: 'Virtual Cohort',
    badge: 'Future Skills',
    icon: 'bi-stars',
    accent: 'gold',
    summary:
      'Explore emerging technology trends, cloud collaboration tools, and practical digital workflows preparing you for the global economy.',
    outcomes: [
      'Introduction to emerging digital tech',
      'Remote collaboration & cloud tools',
      'Career pathways in tech',
      'Capstone digital readiness task'
    ]
  }
];

/**
 * TIA Team (from official Board Poster & Company Profile).
 * To swap an avatar for a real portrait later, set `photo: 'assets/images/team/filename.webp'`.
 */
const TIA_TEAM = [
  {
    id: 'abdulmumin-aboki',
    name: 'Abdulmumin Ibrahim Aboki',
    posterName: 'Ibrahim Abdulmumin Aboki',
    role: 'Founder, Chairman & Head Instructor',
    tier: 'leadership',
    specialty: 'Digital Education, Graphic Design & Youth Empowerment',
    initials: 'AA',
    theme: 'navy',
    photo: 'assets/images/team/abdulmumin-aboki.webp',
    bio: 'Digital skills educator, entrepreneur, graphic designer, and technology enthusiast leading TIA since 2020 to make practical digital education accessible across Nigeria and beyond.'
  },
  {
    id: 'sunusi-i',
    name: 'Sunusi Ibrahim Aboki',
    role: 'Co-Founder, TIA',
    tier: 'leadership',
    specialty: 'Academy Strategy & Training Operations',
    initials: 'SI',
    theme: 'royal-navy',
    photo: 'assets/images/team/sunusi-i.webp',
    bio: 'Co-founder supporting curriculum quality, student outreach, and organizational growth across TIA cohorts.'
  },
  {
    id: 'musbah-i-famous',
    name: 'Musbahu Abdullahi Iliyasu',
    role: 'Co-Founder, TIA',
    tier: 'leadership',
    specialty: 'Community Engagement & Programme Delivery',
    initials: 'MA',
    theme: 'gold',
    photo: 'assets/images/team/musbah-i-famous.webp',
    bio: 'Co-founder driving learner engagement, mentorship coordination, and campus-wide digital training initiatives.'
  },
  {
    id: 'yusuf-abubakar',
    name: 'Yusuf Abubakar',
    role: 'Pro UI/UX Designer',
    tier: 'instructor',
    specialty: 'User Interface & Product Experience',
    initials: 'YA',
    theme: 'royal-navy',
    photo: 'assets/images/team/yusuf-abubakar.webp',
    bio: 'Guides learners through user-centered interface craft, wireframing, and modern digital product workflows.'
  },
  {
    id: 'aliyu-morenzy',
    name: 'Aliyu Morenzy',
    role: 'Pro Video Editor',
    tier: 'instructor',
    specialty: 'Video Editing & Motion Storytelling',
    initials: 'AM',
    theme: 'navy-gold',
    photo: 'assets/images/team/aliyu-morenzy.webp',
    bio: 'Mentors students in promotional video production, motion editing, and smartphone-based video storytelling.'
  },
  {
    id: 'ritasteph-isoh',
    name: 'Ritasteph Isoh',
    role: 'Pro Graphic Designer',
    tier: 'instructor',
    specialty: 'Visual Identity & Advertising Design',
    initials: 'RI',
    theme: 'navy',
    photo: 'assets/images/team/ritasteph-isoh.webp',
    bio: 'Equips learners with strong visual hierarchy, social media campaign design, and brand identity fundamentals.'
  },
  {
    id: 'sahal-al-amin',
    name: 'Sahal Al amin Muhammad',
    role: 'Pro Graphic Designer',
    tier: 'instructor',
    specialty: 'Brand Graphics & Practical Design',
    initials: 'SM',
    theme: 'gold',
    photo: 'assets/images/team/sahal-al-amin.webp',
    bio: 'Focuses on hands-on design projects that turn creative ideas into client-ready visual materials.'
  },
  {
    id: 'selassie',
    name: 'Selassie',
    role: 'Pro Graphic Designer',
    tier: 'instructor',
    specialty: 'Creative Direction & Layout Systems',
    initials: 'SL',
    theme: 'royal-navy',
    photo: 'assets/images/team/selassie.webp',
    bio: 'Helps beginners master typography, composition, and repeatable creative design systems.'
  },
  {
    id: 'rukayat-balogun',
    name: 'Rukayat Olushola Balogun',
    role: 'Pro Graphic Designer',
    tier: 'instructor',
    specialty: 'Social Media Graphics & Mentorship',
    initials: 'RB',
    theme: 'navy-gold',
    photo: 'assets/images/team/rukayat-balogun.webp',
    bio: 'Champions inclusive creative learning, mentoring women, students, and small business owners in visual branding.'
  },
  {
    id: 'okafor-esther',
    name: 'Okafor Esther',
    role: 'Pro Graphic Designer',
    tier: 'instructor',
    specialty: 'Digital Communication & Design Craft',
    initials: 'OE',
    theme: 'navy',
    photo: 'assets/images/team/okafor-esther.webp',
    bio: 'Supports practical tutorials and beginner critiques so new learners gain confidence quickly.'
  },
  {
    id: 'samuel-eze',
    name: 'Samuel Chukwuebuka Eze',
    role: 'Pro Graphic Designer',
    tier: 'instructor',
    specialty: 'Brand Design & Visual Storytelling',
    initials: 'SE',
    theme: 'gold',
    photo: 'assets/images/team/samuel-eze.webp',
    bio: 'Delivers practical graphic design training centered on creativity, real-world briefs, and portfolio building.'
  }
];

const TIA_APPROACH = [
  {
    step: 1,
    title: 'Online Training',
    description:
      'Virtual learning opportunities accessible to participants from Kano, across Nigeria, and beyond.'
  },
  {
    step: 2,
    title: 'Practical Tutorials',
    description:
      'Clear, step-by-step lessons designed to help learners understand concepts and apply new skills immediately.'
  },
  {
    step: 3,
    title: 'Smartphone-Based Learning',
    description:
      'Making digital education accessible directly through smartphones for learners without access to computers.'
  },
  {
    step: 4,
    title: 'Practical Projects',
    description:
      'Hands-on assignments and real-world exercises that build confidence and tangible creative portfolios.'
  },
  {
    step: 5,
    title: 'Dedicated Mentorship',
    description:
      'Direct guidance, feedback, and encouragement from experienced instructors to sharpen your craft.'
  },
  {
    step: 6,
    title: 'Continuous Learning',
    description:
      'Ongoing community support and resources helping learners keep growing well beyond their initial cohort.'
  }
];

const TIA_TARGET_AUDIENCE = [
  'University & College Students',
  'Graduates & Undergraduates',
  'Young Entrepreneurs',
  'Women & Girls',
  'Job Seekers',
  'Small Business Owners',
  'Working Professionals',
  'Tech Career Starters'
];

const TIA_IMPACT_HIGHLIGHTS = [
  {
    tag: 'Campus Outreach Milestone',
    title: 'Empowering 1,000 ADUSTECH Students with Graphic Design Skills',
    metric: '1,000+ Students',
    summary:
      'In collaboration with the ADUSTECH Faculties Pro Forum, TIA mobilized its leadership and specialist instructors to equip university students with practical graphic design and visual communication skills.',
    highlights: [
      'Campus-wide practical design empowerment',
      'Led by Head Instructor Abdulmumin Ibrahim Aboki & TIA Specialist Team',
      'Focused on real creative outputs & career readiness'
    ]
  },
  {
    tag: 'National Reach Since 2020',
    title: '15,000+ Learners Trained Across Digital Disciplines',
    metric: '15,000+ Alumni',
    summary:
      'Since 2020, Tweak Insights Academy has consistently trained students, entrepreneurs, women, and job seekers across Nigeria in high-demand creative and technical skills.',
    highlights: [
      '9+ core technology & creative training areas',
      'Accessible online & virtual delivery model',
      'Strong track record of youth empowerment'
    ]
  },
  {
    tag: 'Inclusive Access',
    title: 'Smartphone-First Digital Education Model',
    metric: 'Smartphone + PC',
    summary:
      'By designing tutorials specifically for smartphones alongside computers, TIA removes hardware barriers so learners from any financial background can Learn, Create, and Grow.',
    highlights: [
      'Graphic design & video editing on mobile',
      'Content creation & digital marketing workflows',
      'Bridging the digital divide across communities'
    ]
  }
];

const TIA_PARTNERSHIP_AREAS = [
  {
    icon: 'bi-people-fill',
    title: 'Joint Digital Skills Programmes',
    text: 'Co-deliver targeted digital literacy and technical training cohorts for youth, campuses, and communities.'
  },
  {
    icon: 'bi-award-fill',
    title: 'International Certifications & Prof. Development',
    text: 'Connect local learners with globally recognized certification pathways and professional standards.'
  },
  {
    icon: 'bi-journal-code',
    title: 'Training Content & Curriculum Development',
    text: 'Combine international curriculum expertise with TIA’s practical, accessible Nigerian learning experience.'
  },
  {
    icon: 'bi-arrow-left-right',
    title: 'Instructor & Student Exchanges',
    text: 'Foster cross-institutional knowledge sharing, guest masterclasses, and collaborative mentorship.'
  },
  {
    icon: 'bi-laptop',
    title: 'Online Learning & Mentorship Initiatives',
    text: 'Scale virtual bootcamps and structured mentorship pipelines for underserved regions.'
  },
  {
    icon: 'bi-globe-africa',
    title: 'Youth Empowerment & Digital Inclusion Projects',
    text: 'Partner on NGO, university, and CSR-backed impact initiatives empowering women, students, and SMEs.'
  }
];

const TIA_WHY_PARTNER = [
  'Established presence in Kano State, Nigeria since 2020',
  'Proven track record with over 15,000 learners trained',
  'Direct access to a broad student, youth, and campus audience',
  'Deep understanding of the Nigerian educational & digital environment',
  'Tested expertise in online and smartphone-based training delivery',
  'Strong commitment to practical, accessible, and inclusive education',
  'Ready for sustainable local and international institutional partnerships'
];

const TIA_TESTIMONIALS = [
  {
    quote:
      'Starting with only my smartphone, TIA’s practical graphic design tutorials gave me the confidence to design flyers for local businesses around Kano.',
    name: 'Amina S.',
    role: 'Graphic Design Learner',
    initials: 'AS'
  },
  {
    quote:
      'The ADUSTECH empowerment programme opened my eyes to practical creative skills we rarely get inside regular lecture halls. Everything was step-by-step.',
    name: 'Ibrahim M.',
    role: 'ADUSTECH Student Participant',
    initials: 'IM'
  },
  {
    quote:
      'What makes Tweak Insights Academy stand out is the mentorship. Instructors review your projects honestly and guide you until you improve.',
    name: 'Fatima K.',
    role: 'UI/UX & Digital Marketing Cohort',
    initials: 'FK'
  },
  {
    quote:
      'I joined as a complete beginner in video editing and content creation. Today I produce promotional reels for small businesses from my phone.',
    name: 'Chinedu O.',
    role: 'Smartphone Content Creation Graduate',
    initials: 'CO'
  },
  {
    quote:
      'TIA’s AI productivity and data analysis sessions helped me organize my workflow and present reports clearly at work.',
    name: 'Zainab B.',
    role: 'Working Professional',
    initials: 'ZB'
  }
];

const TIA_FAQS = [
  {
    question: 'Can I learn with Tweak Insights Academy using only a smartphone?',
    answer:
      'Yes! Smartphone-based learning is one of TIA’s core pillars. Programmes like Graphic Design, Video Editing, Digital Marketing, Smartphone Content Creation, and AI Productivity are specifically structured so learners without a laptop can start and build real projects on their phone.'
  },
  {
    question: 'Are the courses beginner-friendly?',
    answer:
      'Absolutely. Our courses start from the fundamentals with step-by-step practical tutorials and hands-on assignments. When you register, you can also select whether you are a Beginner or Experienced learner so our team guides you into the right level.'
  },
  {
    question: 'How are classes and mentorship delivered?',
    answer:
      'TIA delivers training through structured online and virtual sessions, practical tutorials, hands-on projects, and dedicated mentorship—making quality tech education accessible no matter your location.'
  },
  {
    question: 'How do I enroll in a course?',
    answer:
      'Click "Start Learning" or "Enroll Now" on any course to open our quick registration form. Once submitted, you will receive an instant confirmation with a direct option to continue with our admissions team on WhatsApp.'
  },
  {
    question: 'Where is Tweak Insights Academy located?',
    answer:
      'Our Head Office is in Kano State, Nigeria, and we have trained over 15,000 learners since 2020 through virtual cohorts and campus initiatives across Nigeria.'
  },
  {
    question: 'Can universities, NGOs, or tech companies partner with TIA?',
    answer:
      'Yes. We actively welcome local and international partnerships for joint digital training, certifications, curriculum development, youth empowerment, and campus programmes. Visit our Partnerships page or email abdulmuminaboki54@gmail.com.'
  }
];

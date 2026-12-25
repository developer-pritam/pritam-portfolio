/**
 * Kinds of project. The key is the `line` field of a work entry (the name is historical: the first version of this
 * site drew each kind as a transit line). `name` is the heading on /work, `one` the label for a single project.
 */
export const lines = {
  products: { name: 'Products', short: 'Products', one: 'Product', color: '#4F8CFF', blurb: 'Hosted products I built and run' },
  apps: { name: 'Mac apps', short: 'Mac apps', one: 'Mac app', color: '#B18CFF', blurb: 'Native macOS utilities, free and open source' },
  tools: { name: 'Developer tools', short: 'Developer tools', one: 'Developer tool', color: '#2ED3E6', blurb: 'CLIs, plugins and small utilities' },
  games: { name: 'Games', short: 'Games', one: 'Game', color: '#3DD68C', blurb: 'Finished and unfinished' },
  lab: { name: 'Experiments', short: 'Experiments', one: 'Experiment', color: '#FFC63D', blurb: 'Hardware and side projects' },
  ai: { name: 'AI and voice', short: 'AI and voice', one: 'AI and voice', color: '#FF5FA2', blurb: 'Speech, models, evals' },
  lingopanda: { name: 'Lingopanda', short: 'Lingopanda', one: 'Lingopanda', color: '#FF7A1A', blurb: 'Platform work at the company' },
} as const;

export type LineId = keyof typeof lines;
export const lineOrder: LineId[] = ['products', 'apps', 'tools', 'games', 'lab', 'ai', 'lingopanda'];

export const site = {
  brand: 'Developer Pritam',
  name: 'Pritam Kumar',
  handle: 'developerpritam',
  url: 'https://developerpritam.in',
  title: 'Developer Pritam — Pritam Kumar, founding engineer',
  description:
    'Pritam Kumar, founding engineer at Lingopanda (3M+ downloads). I build backends, first versions of products and AI pipelines for startups, and ship products of my own.',
  positioning: 'Founding engineer who builds backends, first versions of products and AI pipelines, and ships products of his own.',
  email: 'hellopritamsingh@gmail.com',
  location: 'New Delhi, India',
  timezone: 'Asia/Kolkata',
  role: {
    title: 'Founding Engineer · Backend & Platform',
    company: 'Lingopanda (PingoLearn)',
    since: 2021,
  },
  links: {
    github: 'https://github.com/developer-pritam',
    linkedin: 'https://www.linkedin.com/in/developerpritam',
    x: 'https://x.com/developerpritam',
    youtube: 'https://www.youtube.com/@impritam45',
    npm: 'https://www.npmjs.com/~developerpritam',
    credly: 'https://www.credly.com/users/pritam-kumar.c2705064/badges',
    leetcode: 'https://leetcode.com/u/developerpritam/',
    instagram: 'https://www.instagram.com/developerpritam/',
  },
  stats: [
    { label: 'Lingopanda downloads', value: '3M+', note: '2M+ Google Play · 1M+ App Store' },
    { label: 'Store rating', value: '4.8 / 4.5', note: '21K App Store ratings · 96K Play reviews' },
    { label: 'Pritam Explains', value: '17.6K', note: 'YouTube subscribers · 92 daily shorts made with /reel' },
    { label: 'npm downloads', value: '4k+', note: 'node-proxylens · promptdeploy · create-vibe-project' },
  ],
  certifications: [
    {
      name: 'Google Cloud Professional Cloud Architect',
      issued: '2026-07',
      expires: '2028-07',
      url: 'https://www.credly.com/badges/33d9ebfb-449a-400f-8c47-cf952b1a8ab7',
    },
    {
      name: 'Google Cloud Associate Cloud Engineer',
      issued: '2024-09',
      expires: '2027-09',
      url: 'https://www.credly.com/badges/be7e9084-5476-4321-bf61-ea6a72a31112',
    },
  ],
  skillBadges: [
    { name: 'Cloud Architecture: Design, Implement, and Manage', issued: '2026-06', url: 'https://www.credly.com/badges/524eabee-d4f9-4719-99cb-4ab3c3bdc4de' },
    { name: 'Develop Serverless Applications on Cloud Run', issued: '2026-06', url: 'https://www.credly.com/badges/c0f6f9ce-a2a2-4537-9424-028d54684f4b' },
    { name: 'Engineer AI Agents with Agent Development Kit', issued: '2026-05', url: 'https://www.credly.com/badges/d88b9e9a-137e-48c9-93db-e795b30f9ec8' },
    { name: 'Manage Kubernetes in Google Cloud', issued: '2026-05', url: 'https://www.credly.com/badges/0ed3dbc9-c624-4acd-bdd5-8537ad802c76' },
    { name: 'Develop Your Google Cloud Network', issued: '2024-07', url: 'https://www.credly.com/badges/d9b61cf2-2d2c-445a-9453-4ece6a350274' },
    { name: 'Build Infrastructure with Terraform on Google Cloud', issued: '2024-07', url: 'https://www.credly.com/badges/9936a79d-9a42-43c2-8a53-6edc98c1cdb9' },
    { name: 'Build a Secure Google Cloud Network', issued: '2024-07', url: 'https://www.credly.com/badges/c3cf9d55-eda7-4ddd-9148-4c864ffe3547' },
    { name: 'Set Up an App Dev Environment on Google Cloud', issued: '2024-06', url: 'https://www.credly.com/badges/f1b55b65-60d7-4acc-8cc6-f79c9aa51346' },
    { name: 'Implement Load Balancing on Compute Engine', issued: '2024-06', url: 'https://www.credly.com/badges/88d2df72-5dd2-4e65-8ca3-b39f3e62298e' },
  ],
  /** Consulting offer (user, 2026-11-30): part-time alongside Lingopanda; contact by email and WhatsApp. */
  consulting: {
    availability: 'Available for consulting and freelance projects.',
    // WhatsApp number in international format, digits only (e.g. '9198XXXXXXXX'). Empty = the WhatsApp button is hidden.
    whatsapp: '',
    services: [
      {
        id: 'backend',
        name: 'Backend & platform',
        pitch: 'Your backend, built or fixed by someone who runs one in production.',
        forWho: 'Teams whose API is slow, expensive or fragile, or who need a platform built right the first time.',
        get: ['API and data design, built on Cloudflare or Google Cloud', 'Scaling, reliability and cloud-cost reviews with the fixes shipped', 'Architecture review with a written plan your team can follow'],
        proof: 'I run the backend and platform for Lingopanda: 3M+ downloads. Google Cloud Professional Cloud Architect.',
        link: { href: '/lingopanda', label: 'See the Lingopanda work' },
      },
      {
        id: 'mvp',
        name: 'MVP in weeks',
        pitch: 'From idea to a product real users can sign up for.',
        forWho: 'Founders who need a first version in front of users, not a six-month build.',
        get: ['One engineer for the whole route: backend, app or web front end, deploy', 'A working product on your own accounts and domain, with the code handed over', 'Scope cut to what proves the idea'],
        proof: "I built Lingopanda's first app alone in 2021: 15k+ downloads before the company was incorporated. PortBar took two days.",
        link: { href: '/work', label: 'See products I shipped' },
      },
      {
        id: 'video',
        name: 'AI video automation',
        pitch: 'A pipeline that turns a topic into a finished short video.',
        forWho: 'Creators and marketing teams who want daily short-form video without a daily edit.',
        get: ['Research, script, voice, visuals, captions and render, automated end to end', 'Your brand kit, voice and formats built in', 'A dashboard for the output, posting and analytics'],
        proof: 'My open-source /reel pipeline runs a YouTube channel with 17.6K subscribers and 92 daily shorts.',
        link: { href: '/work/reel', label: 'See /reel' },
      },
    ],
  },
  timeline: [
    { from: '2022', to: 'now', title: 'Founding Engineer · Backend & Platform', org: 'Lingopanda (PingoLearn)', note: 'Own the app backend, the edge platform, voice and AI services, and internal tooling.' },
    { from: '2021', to: '2021', title: 'Built the first PingoLearn app, solo', org: 'PingoLearn', note: '15k+ downloads and 3k+ monthly users before the company was incorporated; helped raise the ₹2 Cr pre-seed round.' },
    { from: '2020', to: '2020', title: 'App Developer', org: 'Retouch Reform', note: 'MVP service-booking app with an admin panel, published on the Play Store.' },
    { from: '2017', to: '2020', title: 'Self-taught Android apps', org: 'Independent', note: '10K+ installs on the Play Store.' },
  ],
  education: [
    { degree: 'B.Tech, Computer Science', school: 'DPG Institute of Technology and Management, Gurugram', years: '2020–2023' },
    { degree: 'Diploma, Civil Engineering', school: 'Pusa Institute of Technology, New Delhi', years: '2017–2020' },
  ],
} as const;

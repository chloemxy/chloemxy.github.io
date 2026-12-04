

const PROJECT = {
  client: 'Medical device startup',
  vendor: 'GoInvo',
  title:  'Participant Adherence',

  eyebrow: 'Heart Study and GoInvo project',

  lede: 'A 12-week engagement to find what keeps participants engaged, and to design ' +
        'for it across enrollment, the mobile app, e-mail and onboarding.',

  currentWeek: 12,
  totalWeeks:  12,
  startDate:   '2025-01-13',   // Monday of week 1; drives the dates on the week ruler

  scheduleIsDraft: false,

  researchQuestion:
    'What are the most viable gamification and engagement tactics for ' +
    'the startup’s digital footprint? And how do we design for meaningful ' +
    'engagement, across utility, emotion, social connection, personalization, ' +
    'and narrative, within enrollment flows, mobile apps, e-mail campaigns, ' +
    'and onboarding?',

  contactEmail: null,     // e.g. 'study-engagement@goinvo.com'

  lastUpdated: 'DD.MON.YYYY',
  updatedBy:   null,
};


const GOALS = [
  { n: 1, tier: 'mission', name: 'Faster, smaller, better trials',
    short: 'Useful answers with fewer participants and less time.',
    d: 'Continuous data from everyday life, rather than snapshots taken at visits, should let a trial reach a more useful answer with fewer participants and less time. That is the whole proposition, and every operational goal below exists to serve it.',
    ux: 'Shorten the distance between enrolling and producing a usable signal.' },
  { n: 2, tier: 'mission', name: 'Easier for patients and researchers',
    short: 'Less burden on participants and on research teams.',
    d: 'Taking part should cost a participant very little, and running a study should cost a site and a research team less than it does today. Burden on either side is the thing that limits how many trials can run at all.',
    ux: 'Fewer steps, less to read, and nothing that needs explaining twice.' },
  { n: 3, name: 'Good quality data',
    short: 'Complete, continuous readings with no unnoticed gaps.',
    d: 'Complete, continuous and analysable readings. A week with gaps is worth less than a shorter week without them, and data nobody noticed failing to arrive is worth nothing.',
    ux: 'Confirmation that data arrived, and gap detection that reaches out first.' },
  { n: 4, name: 'Adherence to protocol',
    short: 'Participants doing what the study requires, for as long as it requires.',
    d: 'Participants doing what the study design requires, for the window it requires. What matters is whether the data is sufficient, not whether a person scored well.',
    ux: 'Say whether the window produced enough, never a percentage on the person.' },
  { n: 5, name: 'Longitudinal participation',
    short: 'People staying enrolled for the full cycle and returning for the next.',
    d: 'People staying enrolled across the full cycle and returning for the next. Continuity over time is what separates this from a snapshot, and it is where boredom does its damage.',
    ux: 'Vary the experience over the study, and treat the end of a cycle as a handoff rather than a stop.' },
  { n: 6, name: 'Lower cost to support', assumed: true,
    short: 'Fewer support calls and fewer replacement devices.',
    d: 'Fewer calls to answer and fewer replacements to post. R1 suggests most calls are people asking whether they are doing it right, which is a design problem before it is a staffing one.',
    ux: 'Answer "am I doing this right" on the home screen, before anyone picks up the phone.' },
];


const TEAM = [];


const STATS = [
  { k: 'Engagement week', v: String(PROJECT.currentWeek), unit: '/ ' + PROJECT.totalWeeks, note: '[What is due this week]' },
  { k: 'Active phase',    v: '3', note: '[Phase name]' },
  { k: 'Deliverables delivered', v: '5', unit: '/ 8', note: '[Latest deliverable]' },
];


const PHASES = [
  { id: 'p1', n: 1, name: '[Name]', weeks: [1, 4], status: 'delivered',
    objective: '[What this phase sets out to learn]', activities: ['[Activity]', '[Activity]'], deliverables: [1, 2] },
  { id: 'p2', n: 2, name: '[Name]', weeks: [4, 9], status: 'delivered',
    objective: '[What this phase sets out to make]', activities: ['[Activity]', '[Activity]'], deliverables: [3, 4, 5] },
  { id: 'p3', n: 3, name: '[Name]', weeks: [10, 12], status: 'in-progress',
    objective: '[What this phase sets out to prove]', activities: ['[Activity]', '[Activity]'], deliverables: [6, 7, 8] },
];


const WEEK_BLOCKS = [
  { weeks: [1, 2],   phase: 'p1', items: [['[Activity]', 1], '[Activity]'] },
  { weeks: [3, 4],   phase: 'p1', items: [['[Activity]', 2], '[Activity]'] },
  { weeks: [5, 6],   phase: 'p2', items: [['[Activity]', 3], '[Activity]'] },
  { weeks: [7, 8],   phase: 'p2', items: [['[Activity]', 4], ['[Activity]', 5]] },
  { weeks: [9, 10],  phase: 'p3', items: [['[Activity]', 6], '[Activity]'] },
  { weeks: [11, 12], phase: 'p3', items: [['[Activity]', 7], ['[Activity]', 8]] },
];


const DELIVERABLES = [
  { n: 1, name: '[Deliverable name]', phase: 1, status: 'delivered',   due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
  { n: 2, name: '[Deliverable name]', phase: 1, status: 'delivered',   due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
  { n: 3, name: '[Deliverable name]', phase: 2, status: 'delivered',   due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
  { n: 4, name: 'Usability Test Plan and Prototype', phase: 2, status: 'delivered', due: 'DD.MON.YYYY', note: 'The one deliverable that opens here: the prototype', href: 'prototype.html', cta: 'View deliverable' },
  { n: 5, name: '[Deliverable name]', phase: 2, status: 'delivered',   due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
  { n: 6, name: '[Deliverable name]', phase: 3, status: 'in-progress', due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
  { n: 7, name: '[Deliverable name]', phase: 3, status: null,          due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
  { n: 8, name: '[Deliverable name]', phase: 3, status: null,          due: 'DD.MON.YYYY', note: '[One line on what it is and who it is for]', href: null },
];


const RESOURCES = [
  { name: '[Client-provided resource]',
    note: 'Client-provided resources go here: brand guides, data, past research',
    href: null },
];


const DESIGN_LINKS = [
  { name: 'Journey Map and Personas', unlocks: 'Phase 1 · Weeks 1–3',  live: false, href: null,
    note: 'Participant journey with annotated engagement opportunities, plus personas and JTBD' },
  { name: 'UI Concepts v01–v03',      unlocks: 'Phase 2 · Weeks 5–7',  live: false, href: null,
    note: 'Gamification components, interaction patterns, and motivational loops across touchpoints' },
  { name: 'Interactive Prototype',    unlocks: 'Phase 2 · Weeks 8–9',  live: false, href: null,
    note: 'The prototype concept validation testing is run against' },
  { name: 'Final Prototype', unlocks: 'Phase 3 · Weeks 11–12', live: false, href: null,
    note: 'Final prototype and recommendations for implementation' },
];



const PROJECT = {
  client: 'Medical device startup',
  vendor: 'GoInvo',
  title:  'Participant Engagement',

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

  lastUpdated: '04.APR.2025',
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
  { k: 'Engagement week', v: String(PROJECT.currentWeek), unit: '/ ' + PROJECT.totalWeeks, note: 'Recommendations and the handoff kit due week 12' },
  { k: 'Active phase',    v: '3', note: 'Validation and Recommendations' },
  { k: 'Deliverables delivered', v: '14', unit: '/ 16', note: 'Through the second prototype' },
];


const PHASES = [
  {
    id: 'p1', n: 1, name: 'Discovery and Research',
    weeks: [1, 4], status: 'delivered',
    objective: 'Understand what keeps participants going, and what makes them stop, before designing anything.',
    activities: [
      'Interviews with people who have taken part in at-home studies',
      'A review of study apps and adjacent health products',
      'Journey mapping from the kit arriving to the end of a cycle',
    ],
    deliverables: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'p2', n: 2, name: 'Concepting and Design',
    weeks: [4, 9], status: 'delivered',
    objective: 'Turn the findings into concepts, then into one app a participant can click through.',
    activities: [
      'Two rounds of concept sketches, reviewed with the product and clinical teams',
      'A service blueprint across the app, the devices and the study team',
      'A clickable prototype and the plan to test it',
    ],
    deliverables: [7, 8, 9, 10, 11, 12],
  },
  {
    id: 'p3', n: 3, name: 'Validation and Recommendations',
    weeks: [10, 12], status: 'in-progress',
    objective: 'Test the prototype with participants and hand over a clear direction.',
    activities: [
      'Usability sessions with study participants',
      'A second prototype from what the sessions showed',
      'Prioritized recommendations and a handoff kit',
    ],
    deliverables: [13, 14, 15, 16],
  },
];


const WEEK_BLOCKS = [
  { weeks: [1, 2],   phase: 'p1', items: [['Research plan', 1], ['Kickoff workshop', 2], ['Landscape review', 6]] },
  { weeks: [3, 4],   phase: 'p1', items: [['Participant interviews', 3], ['Journey map', 4], ['Personas', 5]] },
  { weeks: [5, 6],   phase: 'p2', items: [['Opportunity areas', 7], ['Concept sketches, round 1', 8]] },
  { weeks: [7, 8],   phase: 'p2', items: [['Concept sketches, round 2', 9], ['Service blueprint', 10]] },
  { weeks: [9, 10],  phase: 'p3', items: [['Clickable prototype', 11], ['Usability sessions', 13]] },
  { weeks: [11, 12], phase: 'p3', items: [['Prototype v2', 14], ['Recommendations and handoff', 15]] },
];


const DELIVERABLES = [
  { n: 1,  name: 'Research Plan and Screener',        phase: 1, status: 'delivered', due: '17.JAN.2025', note: 'Who to talk to, what to ask, how to recruit', href: null },
  { n: 2,  name: 'Kickoff Workshop Readout',          phase: 1, status: 'delivered', due: '24.JAN.2025', note: 'Goals, constraints and open questions from the product and clinical teams', href: null },
  { n: 3,  name: 'Participant Interviews',            phase: 1, status: 'delivered', due: '31.JAN.2025', note: 'Moderated remote sessions and their synthesis', href: null },
  { n: 4,  name: 'Participant Journey Map',           phase: 1, status: 'delivered', due: '07.FEB.2025', note: 'From the kit arriving to the end of a cycle', href: null },
  { n: 5,  name: 'Personas and Jobs to Be Done',      phase: 1, status: 'delivered', due: '07.FEB.2025', note: 'What different participants need from the app', href: null },
  { n: 6,  name: 'Landscape Review',                  phase: 1, status: 'delivered', due: '31.JAN.2025', note: 'Study apps, health trackers and what they teach', href: null },
  { n: 7,  name: 'Opportunity Areas',                 phase: 2, status: 'delivered', due: '14.FEB.2025', note: 'Where design can keep people in the study', href: null },
  { n: 8,  name: 'Concept Sketches, Round 1',         phase: 2, status: 'delivered', due: '21.FEB.2025', note: 'Early concepts across setup, daily use and check-ins', href: null },
  { n: 9,  name: 'Concept Sketches, Round 2',         phase: 2, status: 'delivered', due: '28.FEB.2025', note: 'Refined concepts after the first review', href: null },
  { n: 10, name: 'Service Blueprint',                 phase: 2, status: 'delivered', due: '07.MAR.2025', note: 'The app, the devices and the study team, step by step', href: null },
  { n: 11, name: 'Clickable Prototype',               phase: 2, status: 'delivered', due: '14.MAR.2025', note: 'One app across a participant\'s first 90 days', href: null },
  { n: 12, name: 'Usability Test Plan and Prototype', phase: 2, status: 'delivered', due: '14.MAR.2025', note: 'The plan, and the prototype participants tried', href: 'prototype.html', cta: 'View deliverable' },
  { n: 13, name: 'Usability Test Findings',           phase: 3, status: 'delivered', due: '21.MAR.2025', note: 'What worked, what didn\'t, and what to change', href: null },
  { n: 14, name: 'Prototype v2',                      phase: 3, status: 'delivered', due: '28.MAR.2025', note: 'The prototype after the usability sessions', href: null },
  { n: 15, name: 'Design Recommendations',            phase: 3, status: 'in-progress', due: '04.APR.2025', note: 'Prioritized, with the evidence behind each', href: null },
  { n: 16, name: 'Handoff Kit',                       phase: 3, status: null, due: '04.APR.2025', note: 'Specs and flows for the build team', href: null },
];


const RESOURCES = [
  { name: 'Interview prototype',
    note: 'The white-labelled heart study app, prototype v05',
    href: 'prototype.html' },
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

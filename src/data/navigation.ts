import { conference } from './conference';

export interface NavigationItem {
  label: string;
  href: string;
  description: string;
}

export interface NavigationGroup extends NavigationItem {
  items: NavigationItem[];
}

export const navigation: NavigationGroup[] = [
  {
    label: 'Attend',
    href: '/attend/',
    description: 'Plan your visit',
    items: [
      {
        label: 'Registration',
        href: '/registration/',
        description: 'Fees and access',
      },
      {
        label: 'Venue & travel',
        href: '/venue/',
        description: `Getting to ${conference.city}`,
      },
      {
        label: 'Code of conduct',
        href: '/code-of-conduct/',
        description: 'Community expectations',
      },
    ],
  },
  {
    label: 'Submit',
    href: '/submit/',
    description: 'Share your work',
    items: [
      {
        label: 'Calls & tracks',
        href: '/calls/',
        description: 'Find the right format',
      },
      {
        label: 'Important dates',
        href: '/submit/important-dates/',
        description: 'Explore every deadline',
      },
      {
        label: 'Author guidelines',
        href: '/guidelines/authors/',
        description: 'Prepare a submission',
      },
    ],
  },
  {
    label: 'Review',
    href: '/review/',
    description: 'Evaluate contributions',
    items: [
      {
        label: 'Reviewer guidelines',
        href: '/guidelines/reviewers/',
        description: 'Fair, useful reviews',
      },
      {
        label: 'Review timeline',
        href: '/submit/important-dates/',
        description: 'Decision milestones',
      },
    ],
  },
  {
    label: 'Program',
    href: '/program/',
    description: 'Build your week',
    items: [
      {
        label: 'Schedule',
        href: '/program/',
        description: 'Days, rooms and sessions',
      },
      {
        label: 'Workshops',
        href: '/events/workshops/',
        description: 'Focused community events',
      },
      {
        label: 'Colocated events',
        href: '/events/colocated/',
        description: 'Alongside EuroVis',
      },
    ],
  },
  {
    label: 'About',
    href: '/about/',
    description: 'Meet EuroVis',
    items: [
      { label: 'News', href: '/news/', description: 'Conference updates' },
      {
        label: 'Previous editions',
        href: '/about/archive/',
        description: 'EuroVis across Europe',
      },
      {
        label: 'Organizers',
        href: '/about/?section=organizers#organizers',
        description: 'People behind the conference',
      },
      {
        label: 'Contact',
        href: '/about/?section=contact#contact',
        description: 'Who to ask',
      },
    ],
  },
];


/**
 * @fileOverview Centralized mock data for the CampusConnect application.
 */

export const MOCK_PROJECTS = [
  {
    id: 'p1',
    title: 'Blockchain Campus Vote',
    status: 'Active',
    timeLeft: '2 days left',
    summary: 'A decentralized voting system for student government elections using Solidity and React.',
    tags: ['Solidity', 'React', 'Ethers.js'],
    owner: 'Alex Rivers',
    members: 2,
    maxMembers: 4,
    daysOffset: 1, 
    category: 'Technical',
    isVerified: true,
  },
  {
    id: 'p2',
    title: 'Campus Marketing Campaign',
    status: 'Active',
    timeLeft: '5 days left',
    summary: 'Designing a strategic outreach program to increase student engagement for spring events.',
    tags: ['Strategy', 'Social Media', 'Content'],
    owner: 'Sara Chen',
    members: 3,
    maxMembers: 5,
    daysOffset: 5,
    category: 'Non Technical',
    isVerified: false,
  },
  {
    id: 'p3',
    title: 'AI Study Companion',
    status: 'Active',
    timeLeft: '1 week left',
    summary: 'LLM-powered tool to summarize lecture notes and generate custom practice quizzes.',
    tags: ['Python', 'OpenAI', 'Next.js'],
    owner: 'You',
    members: 1,
    maxMembers: 3,
    daysOffset: 7,
    category: 'Technical',
    isVerified: true,
  }
];

export const MOCK_SESSIONS = [
  {
    id: 's1',
    title: 'Mastering Git & GitHub',
    instructor: 'Alex Rivers',
    topic: 'Version Control',
    description: 'Learn the essentials of branching, merging, and collaboration in a production environment.',
    msOffset: 1800000, 
    attendees: 12,
    meetLink: 'meet.google.com/abc-defg-hij'
  }
];

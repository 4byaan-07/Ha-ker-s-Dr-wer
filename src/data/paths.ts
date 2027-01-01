import { LearningPath } from '../types/library';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'security-foundations',
    title: 'Security foundations',
    description:
      'Start with core networking, Linux operations, fundamental security principles, and zero-trust architecture.',
    level: 'Beginner',
    estimatedHours: '14 hours',
    bookIds: [
      'network-security-guide',
      'linux-command-line',
      'nist-intro-infosec',
      'nist-zero-trust',
    ],
  },
  {
    id: 'secure-software',
    title: 'Secure software',
    description:
      'Learn how to design, verify, and ship resilient applications using OWASP standards and NIST SSDLC guidance.',
    level: 'Intermediate',
    estimatedHours: '18 hours',
    bookIds: [
      'owasp-developer-guide',
      'owasp-cheat-sheet-series',
      'nist-ssdf',
      'security-engineering',
    ],
  },
  {
    id: 'cloud-incident-response',
    title: 'Cloud and incident response',
    description:
      'Build reliable cloud systems, defend containerized workloads, and execute structured incident response playbooks.',
    level: 'Intermediate',
    estimatedHours: '16 hours',
    bookIds: [
      'google-sre',
      'building-secure-reliable-systems',
      'nist-zero-trust',
      'nist-incident-response',
    ],
  },
  {
    id: 'bug-bounty-web-offensive',
    title: 'Bug bounty & web offensive',
    description:
      'Master modern web vulnerability hunting, API authorization testing, reconnaissance, and responsible disclosure.',
    level: 'Advanced',
    estimatedHours: '20 hours',
    bookIds: [
      'web-hacking-101',
      'real-world-bug-hunting',
      'bug-bounty-bootcamp',
      'owasp-asvs',
    ],
  },
];

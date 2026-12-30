// Kept apart from the page text so the footer doesn't pull it into the main bundle.
export const legalPages = [
  {
    name: 'company',
    path: '/company',
    label: 'Company and contact',
    description:
      'Learn about Gulovar and how to get in touch about the closed beta, your wallet or an issue with the service.',
  },
  {
    name: 'terms',
    path: '/legal/terms',
    label: 'Terms of service',
    description:
      'Terms for using Gulovar, including wallet access, prepaid credit, model licenses and service availability.',
  },
  {
    name: 'privacy',
    path: '/legal/privacy',
    label: 'Privacy policy',
    description:
      'Read how Gulovar handles prompts, wallet data, payments, website visits and correspondence.',
  },
  {
    name: 'acceptable-use',
    path: '/legal/acceptable-use',
    label: 'Acceptable use',
    description: 'Read the rules for using Gulovar and how to report misuse of the service.',
  },
  {
    name: 'refunds',
    path: '/legal/refunds',
    label: 'Refunds',
    description: 'Learn what to do if a payment fails or a voucher or wallet balance looks wrong.',
  },
  {
    name: 'cookies',
    path: '/legal/cookies',
    label: 'Cookies',
    description:
      'Find out what the website keeps in browser memory and what happens when you close your tab.',
  },
  {
    name: 'security',
    path: '/legal/security',
    label: 'Report a vulnerability',
    description:
      'How to report a security issue privately, what to include and what to expect after reporting.',
  },
  {
    name: 'licenses',
    path: '/legal/licenses',
    label: 'Licenses',
    description: 'Model, software, icon and font licenses and third-party notices for Gulovar.',
  },
]
export const legalByPath = (path: string) =>
  legalPages.find((page) => page.path === path.replace(/\/$/, ''))

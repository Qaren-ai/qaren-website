export const NAV_LINKS = [
  { href: '/#how', label: 'How it works' },
  { href: '/#jobs', label: 'What it does' },
  { href: '/#systems', label: 'Connections' },
  { href: '/#control', label: 'Control' },
] as const

export const CHORES: readonly { text: string; owner: 'qaren' | 'lawyer' }[] = [
  { text: 'Retype the enquiry form', owner: 'qaren' },
  { text: 'Search for conflicts', owner: 'qaren' },
  { text: 'Take the client or not', owner: 'lawyer' },
  { text: 'Write back', owner: 'qaren' },
  { text: 'Collect the consultation fee', owner: 'qaren' },
  { text: 'Find a time that suits everyone', owner: 'qaren' },
  { text: 'Open the matter', owner: 'qaren' },
  { text: 'Create the folders', owner: 'qaren' },
  { text: 'Send the receipt', owner: 'qaren' },
  { text: 'Give the advice', owner: 'lawyer' },
  { text: 'Type up the notes', owner: 'qaren' },
  { text: 'Fill in the retainer', owner: 'qaren' },
  { text: 'Chase the signature', owner: 'qaren' },
  { text: 'Record the deposit', owner: 'qaren' },
  { text: 'Sign the retainer', owner: 'lawyer' },
]

export const STAGES = [
  {
    id: 'enquiry',
    title: 'The enquiry',
    screen: 'What the person deciding sees',
    work: 'A form or an email starts the workflow. Qaren reads the answers, looks for conflicts in the firm and in Clio, and writes a recommendation that follows your own screening policy.',
    question: 'A new enquiry needs a decision',
    asks: 'The person who decides on new clients',
  },
  {
    id: 'booking',
    title: 'The booking',
    screen: 'The client’s private page, after the email went out',
    work: 'The client gets a private page. They pay the consultation fee there, then choose a free time from the lawyer’s Outlook calendar. The matter, the folders and the receipt are made only after the payment.',
    question: 'An email is ready to check',
    asks: 'The lawyer or secretary who sends it',
  },
  {
    id: 'meeting',
    title: 'The meeting',
    screen: 'The notes, ready to correct',
    work: 'Qaren turns the transcript of the consultation into notes for the file and works out what comes next, whether that is a retainer, a follow up in a few days or a polite goodbye.',
    question: 'Notes of a consultation are ready to check',
    asks: 'The lawyer who held the meeting',
  },
  {
    id: 'retainer',
    title: 'The retainer',
    screen: 'Once it is out for signature',
    work: 'Qaren collects the details that are missing, fills in the right template for the practice area. Once a lawyer has read it, Adobe Sign sends it out and reminds everyone who still has to sign.',
    question: 'A retainer is ready to check',
    asks: 'The responsible lawyer',
  },
  {
    id: 'deposit',
    title: 'The deposit',
    screen: 'When a part has arrived',
    work: 'The client pays through a private link. Qaren records the payment once, prepares the trust deposit in QuickBooks and asks for the rest if only a part arrived.',
    question: 'A deposit came in. Sign the retainer?',
    asks: 'The responsible lawyer',
  },
] as const

/** What the client journey writes once a consultation is paid. A system the firm leaves out has no step; email it cannot leave out. */
export const PAYMENT_WRITES = [
  { system: 'Clio', writes: 'A new matter with the lawyer in charge', optional: true },
  { system: 'OneDrive', writes: 'The set of folders every matter gets', optional: true },
  { system: 'QuickBooks', writes: 'The receipt for the consultation', optional: true },
  {
    system: 'Outlook',
    writes: 'The client’s receipt, once approved',
    optional: false,
  },
] as const

export const MORE_SYSTEMS = [
  'Adobe Sign',
  'DocuSign',
  'Microsoft Teams',
  'SharePoint',
  'Word',
  'Excel',
  'Jotform',
  'Calendly',
  'Zoom',
  'Google Drive',
  'Google Calendar',
  'Dropbox',
  'Box',
  'Slack',
  'Stripe',
] as const

export const DIFFERENCES = [
  {
    title: 'Conflicts and ethical walls',
    text: 'A person behind an ethical wall is taken out of every question about that matter, in the app, in Teams and in the answers Qaren gives.',
  },
  {
    title: 'Email with a real sender',
    text: 'No email leaves before a person has read it. It goes out from the address of the lawyer or secretary who approved it, with their name at the end.',
  },
  {
    title: 'A sandbox to try it in',
    text: 'Try every workflow before it reaches a client. Emails, documents, agreements and bookings are held in an outbox, so you can see what would have been sent.',
  },
  {
    title: 'A record of who opened what',
    text: 'The access log shows who looked at a client or a matter, and can be checked for changes.',
  },
  {
    title: 'An installation of your own',
    text: 'Each firm runs its own copy of Qaren with its own database. You choose the AI model, including one that runs on your own hardware.',
  },
] as const

export const BENEFITS = [
  {
    who: 'Lawyers',
    text: 'open a conflict result, a recommendation and a finished draft instead of an inbox.',
  },
  {
    who: 'Staff',
    text: 'stop typing the same client into four systems and spend that time with the client.',
  },
  {
    who: 'Whoever runs the firm',
    text: 'sees what is waiting, who has it and for how long, on one page.',
  },
] as const

// The interactive parts of the Qaren landing page. All names and records are samples.
// Each flow: what arrives, three things Qaren does, one decision, and what follows a yes (ok) or a no (ko).
const FLOWS = [
  { name: 'Client intake', log: 'New enquiry: Maya Chen',
    intro: 'An enquiry arrives. Qaren checks it, recommends what to do and waits. Once you accept, the file is opened and the booking email is written.',
    from: 'Website form', ask: 'Maya Chen was dismissed after five years',
    jobs: [['Checks for conflicts', 'Clio: no match found'], ['Reads the enquiry', 'Employment, with a deadline'], ['Recommends', 'Accept, and says why']],
    role: 'Operations manager', title: 'Take on Maya Chen?', rows: [['Matter', 'Dismissal, offered six weeks of pay'], ['Conflict check', 'Clear'], ['AI suggests', 'Accept']],
    yes: 'Accept', no: 'Decline', saidYes: 'You accepted', saidNo: 'You declined', dYes: 'Accepted', dNo: 'Declined',
    ok: [['Client added', 'Clio'], ['Client folder opened', 'OneDrive'], ['Booking email drafted', 'Your secretary approves it']],
    ko: [['Decline email drafted', 'Your secretary approves it'], ['Nothing added', 'Clio stays clean'], ['Team told', 'In Teams']] },
  { name: 'Client relations', log: 'Reply to Maya Chen',
    intro: 'A client writes. Qaren finds the matter, sends the routine things itself and drafts an answer to the rest for someone to approve.',
    from: 'Client email', ask: '“Can I send my contract? And what should I bring?”',
    jobs: [['Finds the client', 'Clio: Maya Chen, employment'], ['Sends an upload link', 'Routine, so no approval needed'], ['Drafts the answer', 'From your firm’s own notes']],
    role: 'Secretary', title: 'Send this reply?', rows: [['To', 'Maya Chen'], ['Draft', '“Please bring your contract, the dismissal letter and a short timeline of events.”']],
    yes: 'Send', no: 'Don’t send', saidYes: 'You approved it', saidNo: 'You held it back', dYes: 'Sent', dNo: 'Not sent',
    ok: [['Reply sent', 'Outlook, from the firm’s address'], ['Documents filed', 'OneDrive, as they are uploaded'], ['Team told', 'In Teams']],
    ko: [['Reply not sent', 'Nothing leaves the firm'], ['Upload link still works', 'It went out separately'], ['Team told', 'In Teams']] },
  { name: 'Retainers and deposits', log: 'Retainer for Maya Chen',
    intro: 'The client wants to go ahead. Qaren prepares the retainer and chases what is missing. The lawyer checks it before the client sees it.',
    from: 'After the consultation', ask: 'Maya wants the firm to act',
    jobs: [['Writes up the meeting', 'Notes, ready for Clio'], ['Finds the template', 'Employment retainer'], ['Chases missing details', 'By email, until complete']],
    role: 'Lawyer', title: 'Send the retainer to Maya Chen?', rows: [['Fee', '$2,500'], ['Client details', 'Complete'], ['Template', 'Employment retainer']],
    yes: 'Send', no: 'Hold', saidYes: 'You approved it', saidNo: 'You put it on hold', dYes: 'Sent', dNo: 'On hold',
    ok: [['Out for signature', 'Adobe Sign, with reminders'], ['Deposit link sent', 'As soon as the client signs'], ['Deposit recorded', 'Clio and QuickBooks']],
    ko: [['Retainer on hold', 'Nothing goes to the client'], ['Notes kept', 'Clio'], ['Team told', 'In Teams']] },
  { name: 'Tasks and data entry',
    intro: 'Ask for a task in Teams, in your own words. Qaren does the looking up and the typing, and checks with you first. Pick an example.',
    examples: [
      { name: 'Data entry', log: 'Data entry: Chen matter',
        from: 'Message in Teams', ask: '“Chen’s discovery is 14 March at 10. Add a prep task.”',
        jobs: [['Finds the matter', 'Clio: Maya Chen, employment'], ['Picks out the details', 'One date and one task'], ['Fills in the entries', 'Ready for you to check']],
        role: 'Paralegal', title: 'Add these to the Chen matter?', rows: [['Key date', 'Discovery, 14 March at 10:00'], ['Task', 'Prepare for discovery'], ['Note', 'Date given by you today']],
        yes: 'Add them', no: 'Cancel', saidYes: 'You confirmed', saidNo: 'You cancelled', dYes: 'Confirmed', dNo: 'Cancelled',
        ok: [['Date set', 'Clio'], ['Task created', 'Clio'], ['Note added', 'Clio']],
        ko: [['Nothing changed', 'Clio stays as it was'], ['Correct it in a message', 'Qaren fills it in again'], ['Ask again any time', 'In Teams']] },
      { name: 'ATIP request', log: 'ATIP request: Tessa Sample',
        from: 'Message in Teams', ask: '“File an ATIP request for Tessa Sample”',
        jobs: [['Finds the client', 'Clio, among your matters only'], ['Checks the consent', 'Signed and still valid'], ['Gathers the documents', 'Consent and ID, from OneDrive']],
        role: 'Paralegal', title: 'Is this the right client?', rows: [['Client', 'Tessa Sample'], ['Asking for', 'Officer’s notes (GCMS)'], ['Consent', 'Signed, still valid']],
        yes: 'Yes, go on', no: 'No, stop', saidYes: 'You confirmed', saidNo: 'You stopped it', dYes: 'Confirmed', dNo: 'Stopped',
        ok: [['Form filled in', 'On IRCC’s own website'], ['Documents attached', 'Consent and ID'], ['Last page shown to you', 'Check it before it is filed']],
        ko: [['Request stopped', 'IRCC’s form is not opened'], ['Nothing leaves the firm', 'Documents stay in OneDrive'], ['Ask again any time', 'In Teams']] },
      { name: 'Document tracking', log: 'Document received: Maya Chen',
        from: 'Message in Teams', ask: '“Maya Chen’s dismissal letter came in”',
        jobs: [['Finds the document', 'On the list for this matter'], ['Finds the open task', 'Ask Maya for the letter'], ['Prepares the update', 'Ready for you to check']],
        role: 'Paralegal', title: 'Mark the letter as received?', rows: [['Document', 'Dismissal letter'], ['New status', 'Received'], ['Task to close', 'Ask Maya for the letter']],
        yes: 'Yes, update', no: 'Cancel', saidYes: 'You confirmed', saidNo: 'You cancelled', dYes: 'Confirmed', dNo: 'Cancelled',
        ok: [['Status updated', 'Dismissal letter: received'], ['Task closed', 'Clio'], ['Note added', 'Clio']],
        ko: [['Nothing changed', 'Still marked as missing'], ['Task stays open', 'Clio'], ['Ask again any time', 'In Teams']] },
    ] },
];
const ASKS = [
  { q: 'What do we have on Maya Chen?', a: 'Employment matter, lawyer Rahimi.\nRetainer signed and deposit paid in full.\nNext step: demand letter, due Friday.', n: 'Answered from the firm’s records in Clio and OneDrive.' },
  { q: 'Log 1.5 hours on Chen for drafting', a: 'Maya Chen, employment. 1.5 hours, billable, “Drafting”.\nShall I add this to Clio?', n: 'Nothing changes until the person says yes.' },
  { q: 'What is happening on the Singh matter?', a: 'I can’t find a matter by that name.', n: 'The person asking is not on that matter, so Qaren answers as if it does not exist.' },
];
const PLACES = [
  { wall: 'Your office', name: 'Local AI model', where: 'On a server your firm owns', note: 'Requests and documents go to the AI on your own server, not to an outside AI company. Online tools you already use, such as Teams and Clio, stay where they are.' },
  { wall: 'Your firm', name: 'Cloud AI model', where: 'From a provider you choose', note: 'Text the AI needs is sent to the provider your firm has chosen. There is no AI server to buy or look after.' },
];

const $ = (id) => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value; };
const el = (tag, content) => { const node = document.createElement(tag); if (content) node.textContent = content; return node; };
const press = (group, index) => [...group.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
const stillness = matchMedia('(prefers-reduced-motion: reduce)');

let tab = 0;
let example = 0;
let decisions = 0;
let timers = [];

const flow = () => (FLOWS[tab].examples ? FLOWS[tab].examples[example] : FLOWS[tab]);

function cards(list, items) {
  list.replaceChildren(...items.map(([title, detail]) => {
    const li = el('li');
    const card = el('div');
    card.append(el('strong', title), el('span', detail));
    li.append(card);
    return li;
  }));
}

function showFlow() {
  timers.forEach(clearTimeout);
  timers = [];
  const f = flow();
  press($('tabs'), tab);
  text('intro', FLOWS[tab].intro);
  const examples = FLOWS[tab].examples || [];
  $('examples').hidden = !examples.length;
  if ($('examples').children.length !== examples.length) {
    $('examples').replaceChildren(...examples.map((x, i) => {
      const b = el('button', x.name);
      b.type = 'button';
      b.addEventListener('click', () => { example = i; showFlow(); });
      return b;
    }));
  }
  press($('examples'), example);
  text('from', f.from);
  text('ask', f.ask);
  cards($('jobs-list'), f.jobs);
  text('role', f.role);
  text('question', f.title);
  $('facts').replaceChildren(...f.rows.map(([k, v]) => {
    const row = el('div');
    row.append(el('dt', k), el('dd', v));
    return row;
  }));
  text('yes', f.yes);
  text('no', f.no);
  text('said', '');
  $('choice').hidden = false;
  $('decided').hidden = true;
  $('decision').classList.remove('done');
  $('out-link').className = 'link waiting';
  cards($('results'), f.ok);
}

function decide(yes) {
  const f = flow();
  $('choice').hidden = true;
  $('decided').hidden = false;
  text('said', yes ? f.saidYes : f.saidNo);
  $('again').focus({ preventScroll: true });
  $('decision').classList.add('done');
  $('out-link').className = 'link moving';
  cards($('results'), yes ? f.ok : f.ko);
  [...$('results').querySelectorAll('li > div')].forEach((card, i) => {
    const light = () => card.classList.add('lit');
    if (stillness.matches) light();
    else timers.push(setTimeout(light, 280 * (i + 1)));
  });
  record(f, yes ? f.dYes : f.dNo);
}

function record(f, decision) {
  decisions += 1;
  const now = new Date().toLocaleTimeString('en-GB');
  const row = el('tr');
  row.className = 'you';
  row.append(el('td', now), el('td', f.log), el('td', 'You, as ' + f.role.toLowerCase()), el('td', decision));
  $('log').prepend(row);
  while ($('log').children.length > 6) $('log').lastElementChild.remove();
  text('proof-title', 'You just used AI. Here is the proof');
  text('proof-text', (decisions === 1 ? 'Your decision is on the first line' : 'Your decisions are at the top')
    + ': what the AI prepared, who decided and when. Every use of Qaren in your firm is kept like this.');
}

[...$('tabs').children].forEach((b, i) => b.addEventListener('click', () => { tab = i; example = 0; showFlow(); }));
$('yes').addEventListener('click', () => decide(true));
$('no').addEventListener('click', () => decide(false));
$('again').addEventListener('click', () => { showFlow(); $('yes').focus({ preventScroll: true }); });

[...$('prompts').children].forEach((b, i) => b.addEventListener('click', () => {
  press($('prompts'), i);
  text('chat-q', ASKS[i].q);
  text('chat-a', ASKS[i].a);
  text('chat-n', ASKS[i].n);
}));

[...$('switch').children].forEach((b, i) => b.addEventListener('click', () => {
  press($('switch'), i);
  $('place').classList.toggle('cloud', i === 1);
  text('wall', PLACES[i].wall);
  text('ai-name', PLACES[i].name);
  text('ai-where', PLACES[i].where);
  text('ai-note', PLACES[i].note);
}));

// The address is put together here so that it is not in the page's source, where spam bots collect it.
const address = ['nima', 'lexaren.com'].join('@');
const mail = el('a', address);
mail.href = 'mailto:' + address + '?subject=Qaren%20demo';
$('email').replaceChildren(mail);

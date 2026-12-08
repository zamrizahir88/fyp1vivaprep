// Shared helpers for the live poll (student phone page + presenter screen)
const BAD = ['fuck','shit','bitch','bastard','asshole','dick','pussy','cunt','sial','babi','bodoh','pukimak','puki','lancau','celaka','bangang','pantat','kimak','sohai','butoh','bangsat'];
const BAD_RE = new RegExp('\\b(' + BAD.join('|') + ')\\w*', 'gi');

export function cleanText(t){
  return String(t).replace(/\s+/g, ' ').trim().slice(0, 200).replace(BAD_RE, m => m[0] + '*'.repeat(Math.max(2, m.length - 1)));
}

export const RATING_FACES = [
  { v: 1, e: '😰', l: 'Very nervous' },
  { v: 2, e: '😟', l: 'Nervous' },
  { v: 3, e: '😐', l: 'Okay' },
  { v: 4, e: '🙂', l: 'Confident' },
  { v: 5, e: '😎', l: 'Very confident' }
];

// texts shown on the phone, chosen by the poll id prefix
export const POLL_TEXT = {
  start: {
    label: 'Before the talk',
    ratingQ: 'How confident do you feel about presenting your FYP1 viva?',
    wordsQ: 'What is your biggest fear about your viva?',
    hint: 'Anonymous. Rate once, then send as many fears as you like.',
    placeholder: 'e.g. My mind goes blank when the examiner asks a question'
  },
  end: {
    label: 'After the talk',
    ratingQ: 'After today, how confident do you feel about presenting your viva?',
    wordsQ: 'In a few words, how do you feel now?',
    hint: 'Anonymous. Rate once, then share as many words as you like.',
    placeholder: 'e.g. Ready, but I need to practise my Q&A'
  }
};

export function deviceId(){
  let id = localStorage.getItem('vivaprep-device');
  if (!id || !/^[a-z0-9]{12,40}$/.test(id)) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('') + Date.now().toString(36);
    localStorage.setItem('vivaprep-device', id);
  }
  return id;
}

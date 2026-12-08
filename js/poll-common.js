// Shared helpers for the live poll (student phone page + presenter screen)
const BAD = ['fuck','shit','bitch','bastard','asshole','dick','pussy','cunt','sial','babi','bodoh','pukimak','puki','lancau','celaka','bangang','pantat','kimak','sohai','butoh','bangsat'];
const BAD_RE = new RegExp('\\b(' + BAD.join('|') + ')\\w*', 'gi');

export function cleanText(t){
  return String(t).replace(/\s+/g, ' ').trim().slice(0, 200).replace(BAD_RE, m => m[0] + '*'.repeat(Math.max(2, m.length - 1)));
}

// question shown on the phone, chosen by the poll id prefix
export const POLL_QUESTIONS = {
  fears: {
    title: 'What is your biggest fear about your viva?',
    hint: 'Be honest — it is anonymous. One fear per submission. You can send more than one.',
    placeholder: 'e.g. My mind goes blank when the examiner asks a question'
  },
  takeaway: {
    title: 'One thing you will change in your viva slides',
    hint: 'Anonymous. Short and specific is best.',
    placeholder: 'e.g. Bigger fonts and a proper SoTA table'
  }
};

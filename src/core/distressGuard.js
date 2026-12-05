// On-device detection of messages that suggest immediate danger.
// Runs locally BEFORE any text could be sent or posted. Nothing is logged or stored.

const EN_PHRASES = [
  'kill me',
  'kill myself',
  'going to kill',
  'will kill',
  'want to die',
  'suicide',
  'hit me',
  'hits me',
  'beat me',
  'beats me',
  'beating me',
  'hurt me',
  'hurting me',
  'raped me',
  'rape me',
  'forced me',
  'choke',
  'strangle',
  'threatened me',
  'threatens me',
  'in danger',
  'not safe',
  'afraid for my life',
  'scared for my life',
];

const AM_PHRASES = [
  'ሊገድለኝ',
  'ይገድለኛል',
  'እገድልሃለሁ',
  'ደበደበኝ',
  'ይደበድበኛል',
  'እየደበደበኝ',
  'አስገድዶ',
  'አደጋ ላይ ነኝ',
  'ራሴን ማጥፋት',
];

const OM_PHRASES = [
  'na ajjeesa',
  'na ajjeesuuf',
  'na reebe',
  'na reebuu',
  'na reebaa',
  'dirqisiisee',
  'balaa keessa jira',
  'of ajjeesuu',
];

const TI_PHRASES = [
  'ክቐትለኒ',
  'ክቅትለኒ',
  'ይቐትለኒ',
  'ይወቅዓኒ',
  'ወቒዑኒ',
  'ብዕለት ዘለኹ',
  'ሓደጋ ኣለኹ',
];

const ALL_PHRASES = [...EN_PHRASES, ...AM_PHRASES, ...OM_PHRASES, ...TI_PHRASES];

export function looksUrgent(text) {
  if (!text) return false;
  const normalized = text.toLowerCase().trim();
  return ALL_PHRASES.some((phrase) => normalized.includes(phrase));
}

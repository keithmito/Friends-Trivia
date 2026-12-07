// Picture questions: flags of the world.
// Images come from flagcdn.com (free, public-domain flag images), built from the 2-letter country code.
import { shuffle } from './game.js';

// [code, name, capital, tier (1 well known … 3 tricky), region, optional fact]
const RAW = [
  // Africa
  ['ke', 'Kenya', 'Nairobi', 1, 'af'], ['ug', 'Uganda', 'Kampala', 1, 'af'], ['tz', 'Tanzania', 'Dodoma', 1, 'af'],
  ['rw', 'Rwanda', 'Kigali', 1, 'af'], ['et', 'Ethiopia', 'Addis Ababa', 1, 'af'],
  ['za', 'South Africa', 'Pretoria', 1, 'af', 'South Africa has three capital cities: Pretoria, Cape Town and Bloemfontein.'],
  ['ng', 'Nigeria', 'Abuja', 1, 'af'], ['gh', 'Ghana', 'Accra', 1, 'af'], ['eg', 'Egypt', 'Cairo', 1, 'af'],
  ['ma', 'Morocco', 'Rabat', 1, 'af'], ['so', 'Somalia', 'Mogadishu', 2, 'af'], ['ss', 'South Sudan', 'Juba', 2, 'af'],
  ['sd', 'Sudan', 'Khartoum', 2, 'af'], ['cd', 'DR Congo', 'Kinshasa', 2, 'af'], ['cm', 'Cameroon', 'Yaoundé', 2, 'af'],
  ['sn', 'Senegal', 'Dakar', 2, 'af'], ['ci', "Côte d'Ivoire", 'Yamoussoukro', 2, 'af'], ['zw', 'Zimbabwe', 'Harare', 2, 'af'],
  ['zm', 'Zambia', 'Lusaka', 2, 'af'], ['mw', 'Malawi', 'Lilongwe', 2, 'af'], ['mz', 'Mozambique', 'Maputo', 2, 'af'],
  ['ao', 'Angola', 'Luanda', 2, 'af'], ['bw', 'Botswana', 'Gaborone', 2, 'af'], ['dz', 'Algeria', 'Algiers', 2, 'af'],
  ['tn', 'Tunisia', 'Tunis', 2, 'af'], ['cg', 'Republic of the Congo', 'Brazzaville', 3, 'af'], ['na', 'Namibia', 'Windhoek', 3, 'af'],
  ['mg', 'Madagascar', 'Antananarivo', 3, 'af'], ['ly', 'Libya', 'Tripoli', 3, 'af'], ['ml', 'Mali', 'Bamako', 3, 'af'],
  ['ne', 'Niger', 'Niamey', 3, 'af'], ['td', 'Chad', "N'Djamena", 3, 'af'], ['er', 'Eritrea', 'Asmara', 3, 'af'],
  ['dj', 'Djibouti', 'Djibouti City', 3, 'af'], ['ls', 'Lesotho', 'Maseru', 3, 'af'], ['sz', 'Eswatini', 'Mbabane', 3, 'af'],
  ['lr', 'Liberia', 'Monrovia', 3, 'af'], ['sl', 'Sierra Leone', 'Freetown', 3, 'af'], ['gm', 'The Gambia', 'Banjul', 3, 'af'],
  ['bj', 'Benin', 'Porto-Novo', 3, 'af'], ['tg', 'Togo', 'Lomé', 3, 'af'], ['bf', 'Burkina Faso', 'Ouagadougou', 3, 'af'],
  ['ga', 'Gabon', 'Libreville', 3, 'af'], ['mu', 'Mauritius', 'Port Louis', 3, 'af'], ['sc', 'Seychelles', 'Victoria', 3, 'af'],
  ['cv', 'Cape Verde', 'Praia', 3, 'af'],
  // Europe
  ['gb', 'United Kingdom', 'London', 1, 'eu'], ['fr', 'France', 'Paris', 1, 'eu'], ['de', 'Germany', 'Berlin', 1, 'eu'],
  ['it', 'Italy', 'Rome', 1, 'eu'], ['es', 'Spain', 'Madrid', 1, 'eu'], ['pt', 'Portugal', 'Lisbon', 1, 'eu'],
  ['nl', 'Netherlands', 'Amsterdam', 1, 'eu'], ['ru', 'Russia', 'Moscow', 1, 'eu'], ['tr', 'Turkey', 'Ankara', 1, 'eu'],
  ['be', 'Belgium', 'Brussels', 2, 'eu'], ['ch', 'Switzerland', 'Bern', 2, 'eu', "Switzerland's flag is one of only two square national flags."],
  ['at', 'Austria', 'Vienna', 2, 'eu'], ['se', 'Sweden', 'Stockholm', 2, 'eu'], ['no', 'Norway', 'Oslo', 2, 'eu'],
  ['dk', 'Denmark', 'Copenhagen', 2, 'eu', "Denmark's flag is often called the oldest national flag still in use."],
  ['fi', 'Finland', 'Helsinki', 2, 'eu'], ['ie', 'Ireland', 'Dublin', 2, 'eu'], ['pl', 'Poland', 'Warsaw', 2, 'eu'],
  ['gr', 'Greece', 'Athens', 2, 'eu'], ['ua', 'Ukraine', 'Kyiv', 2, 'eu'], ['hr', 'Croatia', 'Zagreb', 2, 'eu'],
  ['cz', 'Czechia', 'Prague', 3, 'eu'], ['hu', 'Hungary', 'Budapest', 3, 'eu'], ['ro', 'Romania', 'Bucharest', 3, 'eu'],
  ['rs', 'Serbia', 'Belgrade', 3, 'eu'], ['is', 'Iceland', 'Reykjavík', 3, 'eu'], ['ee', 'Estonia', 'Tallinn', 3, 'eu'],
  ['lv', 'Latvia', 'Riga', 3, 'eu'], ['lt', 'Lithuania', 'Vilnius', 3, 'eu'], ['sk', 'Slovakia', 'Bratislava', 3, 'eu'],
  ['si', 'Slovenia', 'Ljubljana', 3, 'eu'], ['bg', 'Bulgaria', 'Sofia', 3, 'eu'], ['al', 'Albania', 'Tirana', 3, 'eu'],
  ['mt', 'Malta', 'Valletta', 3, 'eu'], ['cy', 'Cyprus', 'Nicosia', 3, 'eu'],
  // Asia
  ['cn', 'China', 'Beijing', 1, 'as'], ['jp', 'Japan', 'Tokyo', 1, 'as'], ['in', 'India', 'New Delhi', 1, 'as'],
  ['kr', 'South Korea', 'Seoul', 1, 'as'], ['sa', 'Saudi Arabia', 'Riyadh', 1, 'as'], ['ae', 'United Arab Emirates', 'Abu Dhabi', 1, 'as'],
  ['kp', 'North Korea', 'Pyongyang', 2, 'as'], ['qa', 'Qatar', 'Doha', 2, 'as'], ['ir', 'Iran', 'Tehran', 2, 'as'],
  ['iq', 'Iraq', 'Baghdad', 2, 'as'], ['pk', 'Pakistan', 'Islamabad', 2, 'as'], ['bd', 'Bangladesh', 'Dhaka', 2, 'as'],
  ['np', 'Nepal', 'Kathmandu', 2, 'as', "Nepal's is the only national flag that isn't a rectangle."],
  ['th', 'Thailand', 'Bangkok', 2, 'as'], ['vn', 'Vietnam', 'Hanoi', 2, 'as'],
  ['id', 'Indonesia', 'Jakarta', 2, 'as', 'Indonesia is made up of more than 17,000 islands.'],
  ['ph', 'Philippines', 'Manila', 2, 'as'], ['my', 'Malaysia', 'Kuala Lumpur', 2, 'as'], ['sg', 'Singapore', 'Singapore', 2, 'as'],
  ['lb', 'Lebanon', 'Beirut', 2, 'as', "The tree on Lebanon's flag is a cedar."],
  ['lk', 'Sri Lanka', 'Sri Jayawardenepura Kotte', 3, 'as'], ['af', 'Afghanistan', 'Kabul', 3, 'as'],
  ['kz', 'Kazakhstan', 'Astana', 3, 'as'], ['mn', 'Mongolia', 'Ulaanbaatar', 3, 'as'], ['jo', 'Jordan', 'Amman', 3, 'as'],
  ['sy', 'Syria', 'Damascus', 3, 'as'], ['om', 'Oman', 'Muscat', 3, 'as'], ['kw', 'Kuwait', 'Kuwait City', 3, 'as'],
  ['la', 'Laos', 'Vientiane', 3, 'as'], ['kh', 'Cambodia', 'Phnom Penh', 3, 'as', "Cambodia's flag shows the temple of Angkor Wat."],
  ['bt', 'Bhutan', 'Thimphu', 3, 'as', "The dragon on Bhutan's flag is the Druk, the Thunder Dragon."],
  ['mv', 'Maldives', 'Malé', 3, 'as'],
  // Americas
  ['us', 'United States', 'Washington, D.C.', 1, 'am'], ['ca', 'Canada', 'Ottawa', 1, 'am'], ['mx', 'Mexico', 'Mexico City', 1, 'am'],
  ['br', 'Brazil', 'Brasília', 1, 'am'], ['ar', 'Argentina', 'Buenos Aires', 1, 'am'], ['co', 'Colombia', 'Bogotá', 2, 'am'],
  ['cl', 'Chile', 'Santiago', 2, 'am'], ['pe', 'Peru', 'Lima', 2, 'am'], ['ve', 'Venezuela', 'Caracas', 2, 'am'],
  ['uy', 'Uruguay', 'Montevideo', 2, 'am'], ['jm', 'Jamaica', 'Kingston', 2, 'am', "Jamaica's flag has no red, white or blue in it."],
  ['cu', 'Cuba', 'Havana', 2, 'am'], ['py', 'Paraguay', 'Asunción', 3, 'am', "Paraguay's flag has a different emblem on each side."],
  ['bo', 'Bolivia', 'Sucre', 3, 'am', 'Bolivia has two capitals: Sucre, and La Paz where the government sits.'],
  ['ec', 'Ecuador', 'Quito', 3, 'am'], ['ht', 'Haiti', 'Port-au-Prince', 3, 'am'], ['do', 'Dominican Republic', 'Santo Domingo', 3, 'am'],
  ['pa', 'Panama', 'Panama City', 3, 'am'], ['cr', 'Costa Rica', 'San José', 3, 'am'], ['gt', 'Guatemala', 'Guatemala City', 3, 'am'],
  ['hn', 'Honduras', 'Tegucigalpa', 3, 'am'], ['tt', 'Trinidad and Tobago', 'Port of Spain', 3, 'am'],
  ['bs', 'The Bahamas', 'Nassau', 3, 'am'], ['bb', 'Barbados', 'Bridgetown', 3, 'am'],
  // Oceania
  ['au', 'Australia', 'Canberra', 1, 'oc'], ['nz', 'New Zealand', 'Wellington', 1, 'oc'], ['fj', 'Fiji', 'Suva', 3, 'oc'],
  ['pg', 'Papua New Guinea', 'Port Moresby', 3, 'oc'], ['ws', 'Samoa', 'Apia', 3, 'oc'], ['to', 'Tonga', 'Nukuʻalofa', 3, 'oc'],
];

export const COUNTRIES = RAW.map(([code, name, capital, tier, region, fact]) => ({ code, name, capital, tier, region, fact }));

// Flags that look almost identical: never put them in the same question.
const LOOKALIKES = [['td', 'ro']];
const clash = (a, b) => LOOKALIKES.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

const TIERS = { easy: [1], medium: [1, 2], hard: [2, 3], mixed: [1, 2, 3] };

export const flagUrl = (code, width = 320) => `https://flagcdn.com/w${width}/${code}.png`;

function distractors(answer, pool, rand) {
  const ok = (c) => c.code !== answer.code && !clash(c.code, answer.code);
  const near = shuffle(pool.filter((c) => ok(c) && c.region === answer.region), rand);
  const far = shuffle(pool.filter((c) => ok(c) && c.region !== answer.region), rand);
  const picked = [];
  for (const c of [...near, ...far]) {
    if (picked.length === 3) break;
    if (picked.every((p) => !clash(p.code, c.code))) picked.push(c);
  }
  return picked;
}

// Builds `amount` flag questions. Every third one shows four flags and asks which belongs to a country.
export function flagQuestions(amount, { difficulty = 'mixed', avoid = [], rand = Math.random } = {}) {
  const tiers = TIERS[difficulty] || TIERS.mixed;
  const skip = new Set(avoid);
  let pool = COUNTRIES.filter((c) => tiers.includes(c.tier));
  let answers = shuffle(pool.filter((c) => !skip.has(c.code)), rand);
  if (answers.length < amount) answers = shuffle(pool, rand);
  // Easy games use well-known countries as wrong answers too.
  const options = difficulty === 'easy' ? COUNTRIES.filter((c) => c.tier <= 2) : COUNTRIES;
  return answers.slice(0, amount).map((c, i) => {
    const choices = shuffle([c, ...distractors(c, options, rand)], rand);
    const pick = i % 3 === 2;
    const q = {
      text: pick ? `Which of these is the flag of ${c.name}?` : "Which country's flag is this?",
      options: choices.map((x) => x.name),
      answer: choices.indexOf(c),
      category: 'Flags of the world',
      fact: c.fact || `The capital of ${c.name} is ${c.capital}.`,
      code: c.code,
    };
    if (pick) q.optionFlags = choices.map((x) => x.code);
    else q.flag = c.code;
    return q;
  });
}

// Swaps a few flag questions into a normal game, spread evenly, keeping the total the same.
export function mixInPictures(questions, pictures) {
  const out = questions.slice();
  const n = Math.min(pictures.length, Math.max(1, Math.round(questions.length / 4)));
  for (let i = 0; i < n; i++) {
    const at = Math.min(out.length - 1, Math.round(((i + 1) * questions.length) / (n + 1)));
    out[at] = pictures[i];
  }
  return out;
}

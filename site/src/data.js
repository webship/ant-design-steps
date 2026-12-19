// The data of the demo. Every page starts from it when it loads.
export const COUNTRIES = [
  { value: 'au', label: 'Australia' },
  { value: 'ca', label: 'Canada' },
  { value: 'de', label: 'Germany' },
  { value: 'jo', label: 'Jordan' },
  { value: 'nz', label: 'New Zealand' },
  { value: 'gb', label: 'United Kingdom' },
  { value: 'us', label: 'United States', disabled: false },
  { value: 'xx', label: 'Atlantis', disabled: true },
];

export const PLACES = [
  {
    value: 'europe',
    label: 'Europe',
    children: [
      { value: 'germany', label: 'Germany', children: [{ value: 'berlin', label: 'Berlin' }, { value: 'hamburg', label: 'Hamburg' }] },
      { value: 'uk', label: 'United Kingdom', children: [{ value: 'london', label: 'London' }, { value: 'leeds', label: 'Leeds' }] },
    ],
  },
  {
    value: 'asia',
    label: 'Asia',
    children: [
      { value: 'jordan', label: 'Jordan', children: [{ value: 'amman', label: 'Amman' }, { value: 'aqaba', label: 'Aqaba' }] },
    ],
  },
  { value: 'antarctica', label: 'Antarctica', disabled: true, children: [] },
];

export const FRUITS = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange', 'Pear'].map((name) => ({ value: name.toLowerCase(), label: name }));

export const TAGS = ['Design', 'Development', 'Marketing', 'Research', 'Support'].map((name) => ({ value: name.toLowerCase(), label: name }));

const FIRST = ['Ada', 'Ben', 'Chloe', 'Dan', 'Eve', 'Finn', 'Grace', 'Hugo', 'Iris', 'Jack', 'Kira', 'Leo', 'Mia', 'Noah', 'Olga', 'Paul', 'Quinn', 'Rosa', 'Sam', 'Tara', 'Uma', 'Victor', 'Wendy', 'Xavi', 'Yara'];
const CITIES = ['London', 'New York', 'Sydney', 'Amman', 'Berlin'];
const STATUS = ['Active', 'Invited', 'Suspended'];

export const USERS = FIRST.map((name, i) => ({
  key: String(i + 1),
  name: `${name} ${['Lovelace', 'Stone', 'Park', 'Reed', 'Hart'][i % 5]}`,
  age: 21 + ((i * 7) % 43),
  city: CITIES[i % CITIES.length],
  status: STATUS[i % 3 === 2 ? 2 : i % 4 === 1 ? 1 : 0],
}));

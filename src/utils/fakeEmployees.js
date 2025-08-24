import { randInt, pick, randomDateBetween, toISODate } from "./random.js";


const DEFAULT_FIRST_NAMES = [
  "Ahmet",
  "Ayşe",
  "Mehmet",
  "Elif",
  "Can",
  "Zeynep",
  "Ali",
  "Deniz",
  "Ece",
  "Mert",
  "Hakan",
  "Burcu",
  "Cem",
  "Selin",
  "Onur",
  "İrem",
  "Berk",
  "Pelin",
  "Emre",
  "Derya",
];

const DEFAULT_LAST_NAMES = [
  "Yılmaz",
  "Kaya",
  "Demir",
  "Şahin",
  "Çelik",
  "Yıldız",
  "Yıldırım",
  "Aydın",
  "Öztürk",
  "Arslan",
  "Doğan",
  "Kılıç",
  "Aslan",
  "Çetin",
  "Kara",
  "Koç",
  "Kurt",
  "Özdemir",
  "Aksoy",
  "Polat",
];

const DEPARTMENTS = ["analytics", "tech"];
const POSITIONS = ["junior", "medior", "senior"];
const MAIL_DOMAINS = [
  "example.com",
  "company.com",
  "ing.com",
  "corp.local",
  "mail.dev",
];

function randomTRPhone() {
  const second = randInt(0, 9);
  const tail = Array.from({ length: 8 }, () => randInt(0, 9)).join("");
  const op = `5${second}${randInt(0, 9)}`;
  const a = tail.slice(0, 3);
  const b = tail.slice(3, 5);
  const c = tail.slice(5, 7);
  return `+90 ${op} ${a} ${b} ${c}`;
}

function uid() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `e_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function buildEmail(first, last, bucket) {
  const n = randInt(1, 9999);
  const local = `${first}.${last}`
    .toLowerCase()
    .replaceAll("ç", "c")
    .replaceAll("ğ", "g")
    .replaceAll("ı", "i")
    .replaceAll("ö", "o")
    .replaceAll("ş", "s")
    .replaceAll("ü", "u")
    .replace(/[^a-z.]/g, "");
  return `${local}${bucket ? "." + bucket : ""}${n}@${pick(MAIL_DOMAINS)}`;
}

export function generateEmployees(count = 200, opts = {}) {
  const firstNames = opts.firstNames?.length
    ? opts.firstNames
    : DEFAULT_FIRST_NAMES;
  const lastNames = opts.lastNames?.length
    ? opts.lastNames
    : DEFAULT_LAST_NAMES;

  const today = new Date();
  const employees = [];

  for (let i = 0; i < count; i++) {
    const firstName = pick(firstNames);
    const lastName = pick(lastNames);

    const dob = randomDateBetween(new Date(1970, 0, 1), new Date(2005, 11, 31));

    const earliestEmployment = new Date(dob);
    earliestEmployment.setFullYear(earliestEmployment.getFullYear() + 18);
    const minEmployment =
      earliestEmployment < new Date(1990, 0, 1)
        ? new Date(1990, 0, 1)
        : earliestEmployment;
    const maxEmployment = today;
    const doe = randomDateBetween(minEmployment, maxEmployment);

    const department = pick(DEPARTMENTS);
    const position = pick(POSITIONS);

    employees.push({
      id: uid(),
      firstName,
      lastName,
      dateOfBirth: toISODate(dob),
      dateOfEmployment: toISODate(doe),
      phone: randomTRPhone(),
      email: buildEmail(firstName, lastName, i),
      department,
      position,
    });
  }

  return employees;
}

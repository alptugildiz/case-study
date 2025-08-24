
export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = (arr) => arr[randInt(0, arr.length - 1)];
export const sampleUnique = (arr, n) => {
  const a = [...arr];
  const out = [];
  for (let i = 0; i < n && a.length; i++) {
    out.push(a.splice(randInt(0, a.length - 1), 1)[0]);
  }
  return out;
};

export const randomDateBetween = (start, end) => {
  const ts = randInt(start.getTime(), end.getTime());
  return new Date(ts);
};

export const toISODate = (d) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

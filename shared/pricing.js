// Rental price rules. The website shows these numbers and the server charges them, from this one file.
export const DAY = 864e5;
export const rentalDays = (from, to) => Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / DAY));

// Splits a stay into months (30 days), weeks and days, and never charges more than the next bigger unit.
export function quote(price, days) {
  const daily = price.daily, weekly = price.weekly || daily * 7, monthly = price.monthly || weekly * 4 + daily * 2;
  let months = Math.floor(days / 30), rest = days % 30;
  let weeks = Math.floor(rest / 7), extra = rest % 7;
  if (extra * daily > weekly) { weeks++; extra = 0; }
  if (weeks * weekly + extra * daily > monthly) { months++; weeks = 0; extra = 0; }
  const parts = [[months, 'month', monthly], [weeks, 'week', weekly], [extra, 'day', daily]]
    .filter(([n]) => n).map(([count, unit, rate]) => ({ count, unit, rate, amount: count * rate }));
  return { days, parts, total: parts.reduce((t, p) => t + p.amount, 0) };
}
export const overlaps = (a, b) => a.from <= b.to && b.from <= a.to; // the return day counts as taken

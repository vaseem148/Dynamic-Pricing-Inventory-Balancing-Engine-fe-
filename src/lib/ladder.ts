/** The prices that may stand on a label, as the API knows them (science/ladder.py): 3.50, 4.75, 12.95, 19.99, 25.00, and
 *  below three dirhams every five fils. */
const ENDINGS_SMALL = [0, 25, 50, 75, 95, 99]; // from 3 to 10 dirhams
const ENDINGS = [0, 50, 75, 95, 99];
const HIGHEST_DIRHAMS = 200;

const from = (first: number, end: number, endings: readonly number[]) =>
  Array.from({ length: end - first }, (_, at) => endings.map((ending) => 100 * (first + at) + ending)).flat();

export const LADDER: readonly number[] = [
  ...Array.from({ length: 50 }, (_, at) => 50 + 5 * at),
  ...from(3, 10, ENDINGS_SMALL),
  ...from(10, HIGHEST_DIRHAMS, ENDINGS),
];

/** The prices of the ladder near one: at most so many percent away, and never that price itself. */
export const around = (fils: number, percent: number): number[] =>
  LADDER.filter((price) => price !== fils && Math.abs(price - fils) <= (fils * percent) / 100);

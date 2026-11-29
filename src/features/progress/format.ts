const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const monthName = (m: number) => MONTHS[m];
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Three month labels spanning [from, to], like "Sep · Oct · Nov". */
export function axisLabels(from: number, to: number): string[] {
  const mid = from + (to - from) / 2;
  return [from, mid, to].map((t) => SHORT[new Date(t).getMonth()]);
}

/** "Vie 27 nov" */
export const shortDate = (t: number) => {
  const d = new Date(t);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
};

/** "Vie 27" for list tiles. */
export const dayTile = (t: number) => {
  const d = new Date(t);
  return `${DAYS[d.getDay()]} ${d.getDate()}`;
};

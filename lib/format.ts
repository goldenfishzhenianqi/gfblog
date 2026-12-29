export type DateParts = {
  year: string;
  month: string;
  day: string;
};

export function getDateParts(isoDate: string): DateParts {
  const [year = "", month = "", day = ""] = isoDate.split("-");
  return { year, month, day };
}

type DateStyle = "long" | "dotted" | "compact";

export function formatDate(isoDate: string, style: DateStyle = "long"): string {
  const { year, month, day } = getDateParts(isoDate);
  switch (style) {
    case "dotted":
      return `${year}.${month}.${day}`;
    case "compact":
      return `${year} / ${month} / ${day}`;
    default:
      return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
  }
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} 分钟阅读`;
}

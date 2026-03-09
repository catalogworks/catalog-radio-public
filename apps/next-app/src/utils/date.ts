// Formats a date object into a string that follows date formats in Hasura
export const formatAsTimestamptz = (date: Date): string => {
  const isoString = date.toISOString();
  return `${isoString.substring(0, isoString.length - 5)}+00:00`;
};

export const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const day = date.getUTCDate();
  const month = months[date.getUTCMonth()];
  const year = date.getUTCFullYear();

  return `${month} ${day}, ${year}`;
};

export const formatTimeAgo = (timestamp: string): string => {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  const now = new Date();

  // validate the date
  const timeValue = date.getTime();
  if (Number.isNaN(timeValue)) return "";

  const diffMs = now.getTime() - timeValue;
  if (diffMs < 0) return "0m"; // return "0m" for future dates

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  const year = 365 * day;

  // choose the most appropriate time unit
  if (diffMs < hour) {
    const minutes = Math.floor(diffMs / minute);
    return `${Math.max(1, minutes)}m`;
  }

  if (diffMs < day) {
    const hours = Math.floor(diffMs / hour);
    return `${hours}h`;
  }

  if (diffMs < week) {
    const days = Math.floor(diffMs / day);
    return `${days}d`;
  }

  if (diffMs < year) {
    const weeks = Math.floor(diffMs / week);
    return `${weeks}w`;
  }

  const years = Math.floor(diffMs / year);
  return `${years}y`;
};

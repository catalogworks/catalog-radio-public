export type EmailSubscribersCSVData = Array<{
  username: string;
  displayName: string;
  email: string;
  supporter: string;
  referrer: string;
}>;

// Utiility function to escape CSV fields
const escapeCSVFields = (field: string): string => {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`; // Escape quotes by doubling them
  }
  return field;
};

// Utility function to generate CSV document string
export const generateEmailSubscribersCSV = (
  subscribers: EmailSubscribersCSVData,
): string => {
  const headers = [
    "Username",
    "Display Name",
    "Email",
    "Supporter",
    "Referrer",
  ];
  const csvRows = [
    headers.join(","),
    ...subscribers.map((sub) =>
      [
        escapeCSVFields(sub.username),
        escapeCSVFields(sub.displayName),
        escapeCSVFields(sub.email),
        escapeCSVFields(sub.supporter),
        escapeCSVFields(sub.referrer),
      ].join(","),
    ),
  ];
  return csvRows.join("\n");
};

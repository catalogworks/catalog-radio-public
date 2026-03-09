export type AdminStatusMessageType = {
  message: string;
  kind: "alert" | "info" | "maintenance";
  timestamp: Date;
  setBy: string;
};

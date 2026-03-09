"use server";
import "server-only";

type Values = {
  email: string;
  name: string;
  isArtist: boolean;
  isLabel: boolean;
  musicLink?: string;
  timestamp?: Date;
};

type GetAccessFormValuesProps = { accessRequest: Values } | { dev: Values };

export const getAccess = async (
  getAccessFormValues: GetAccessFormValuesProps,
) => {
  const API_URL = process.env.C2_SHEETY_API_URL as string;
  const AUTH_TOKEN = process.env.C2_SHEETY_TOKEN;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AUTH_TOKEN}`,
      },
      body: JSON.stringify(getAccessFormValues),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to save request: ${response.status} ${errorText}`,
      );
    }

    return response.json();
  } catch (error) {
    console.error(error);
    throw new Error("Failed to save request");
  }
};

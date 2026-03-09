"use server";

// Components
import { CreatorOnboardingEmail } from "@/emails/CreatorOnboardingEmail";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { render } from "@react-email/render";
import sengrid from "@sendgrid/mail";

export const dispatchOnboardingEmail = async (
  recipientName: string,
  recipientHandle: string,
  recipientEmail: string,
  invitedByUserHandle: string,
  isLabel: boolean,
) => {
  try {
    sengrid.setApiKey(
      process.env.SENDGRID_API_KEY ? process.env.SENDGRID_API_KEY : "",
    );

    const emailHTML = await render(
      <CreatorOnboardingEmail
        recipientName={recipientName}
        invitedByUserHandle={invitedByUserHandle}
        isLabel={isLabel}
      />,
    );

    const dispatch = await sengrid.send({
      to: recipientEmail,
      from: "artists@catalog.works",
      subject: "Welcome to Catalog!",
      html: emailHTML,
    });

    if (!dispatch[0].statusCode.toString().startsWith("2")) {
      throw new Error(
        `Error sending email, status code: ${dispatch[0].statusCode}`,
      );
    }
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to send onboarding email";
    console.error("Error sending email:", error);

    setContext("dispatchOnboardingEmail() args", {
      recipientName,
      recipientEmail,
      recipientHandle,
      invitedByUserHandle,
    });
    captureException(error);
    return { success: false, message };
  }
};

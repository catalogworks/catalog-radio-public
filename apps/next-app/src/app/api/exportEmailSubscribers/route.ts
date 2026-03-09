// Utils
import { getRequestSession } from "@/utils/api/session";
import { getUserEmailSubscribers } from "@/utils/api/users";
import { generateEmailSubscribersCSV } from "@/utils/emailcsv";
import { setContext, captureException } from "@sentry/nextjs";

// Types
import { type NextRequest, NextResponse } from "next/server";
import type {
  EmailSubscribersResponse,
  EmailSubscribersSuccessResponse,
  EmailSubscribersErrorResponse,
} from "@/types/emailSubscribers";
import type { Address } from "viem";
import type { BasicUserWithEmailSub } from "@/app/(main)/dashboard/_components/SupportersCredenza";

export const POST = async (
  req: NextRequest,
): Promise<NextResponse<EmailSubscribersResponse>> => {
  try {
    const body: {
      supporterIds: Address[];
      supporters: BasicUserWithEmailSub[];
      fanIds: Address[];
      referrerIds: Address[];
    } = await req.json();

    if (!Array.isArray(body.supporterIds)) {
      return NextResponse.json(
        { success: false, error: "Missing supporterIds" },
        { status: 400 },
      );
    }
    if (!Array.isArray(body.referrerIds)) {
      return NextResponse.json(
        { success: false, error: "Missing referrerIds" },
        { status: 400 },
      );
    }
    if (!Array.isArray(body.supporters)) {
      return NextResponse.json(
        { success: false, error: "Missing supporters" },
        { status: 400 },
      );
    }

    const session = await getRequestSession(req);

    if (
      !session ||
      !session.address ||
      !session.jwt ||
      (!session.isC2Artist && !session.isLabel)
    ) {
      return NextResponse.json<EmailSubscribersErrorResponse>(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 403 },
      );
    }

    const subscribers = await getUserEmailSubscribers(session.address, {
      jwt: session.jwt,
    });

    const subscriberDataFormatted = body.supporters.map((supporter) => ({
      username: supporter.handle,
      displayName: supporter.name,
      email:
        subscribers.find((x) => x.subscriber.id === supporter.id)?.subscriber
          .email ?? "",
      supporter: body.supporterIds.includes(supporter.id as Address)
        ? "Yes"
        : "No",
      referrer: body.referrerIds.includes(supporter.id as Address)
        ? "Yes"
        : "No",
    }));

    // Generate CSV content
    const csvContent = generateEmailSubscribersCSV(subscriberDataFormatted);

    const response = new NextResponse<EmailSubscribersSuccessResponse>(
      csvContent,
      {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="email-subscribers-${session.address}-${new Date().toISOString().split("T")[0]}.csv`,
        },
      },
    );

    return response;
  } catch (error) {
    setContext("exportEmailSubscribers GET error", { error });
    captureException(error);
    console.error("Error exporting email subscribers", error);
    return NextResponse.json<EmailSubscribersErrorResponse>(
      { success: false, error: "Failed to export email subscribers" },
      { status: 500 },
    );
  }
};

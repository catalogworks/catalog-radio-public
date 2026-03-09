// Utils
import { getRequestCookie } from "@/utils/api/session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAddress } from "viem";

const SignupLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await getRequestCookie(await cookies());

  const { name, handle, isOnboarded } = session ?? {};

  // if a user has already onboarded, redirect to the homepage
  if (isOnboarded && name && handle && !isAddress(name) && !isAddress(handle))
    redirect("/home");

  return (
    <main className="flex h-screen w-full items-center justify-center">
      {children}
    </main>
  );
};

export default SignupLayout;

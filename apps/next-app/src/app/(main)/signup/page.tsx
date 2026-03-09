"use client";

// Components
import { SignupFlow } from "./_components/SignupFlow";

// Hooks
import { useSearchParams } from "next/navigation";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Context
import { SignupProvider } from "@/store/SignupContext";

const SignupPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // strip utm params from url
  useEffect(() => {
    if (pathname === "/signup" && searchParams.toString()) {
      router.replace("/signup");
    }
  }, [pathname, router, searchParams]);

  return (
    <SignupProvider>
      <SignupFlow />
    </SignupProvider>
  );
};

export default SignupPage;

SignupPage.displayName = "SignupPage";

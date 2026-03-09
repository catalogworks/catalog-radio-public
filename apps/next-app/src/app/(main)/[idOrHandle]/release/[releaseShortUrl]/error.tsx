"use client";

import { Heading } from "@/components/ui/Typography";

const ReleasePageError = ({
  error,
}: {
  error: Error;
}) => {
  return (
    <div className="mx-auto h-screen place-content-center">
      <Heading as="h1" className="text-white">
        Our apologies, something went wrong
      </Heading>
      <Heading as="h2" className="text-destructive">
        {error.message}
      </Heading>
    </div>
  );
};

export default ReleasePageError;

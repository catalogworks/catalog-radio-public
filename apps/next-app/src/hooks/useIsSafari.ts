import { useEffect, useState } from "react";

export const useIsSafari = (): boolean | undefined => {
  const [isSafari, setIsSafari] = useState<boolean | undefined>();

  useEffect(() => {
    const ua = window?.navigator?.userAgent ?? "";
    setIsSafari(
      /Safari/.test(ua) && !/Chrome/.test(ua) && !/Chromium/.test(ua),
    );
  }, []);

  return isSafari;
};

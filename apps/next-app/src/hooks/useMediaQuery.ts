// Hooks
import { useEffect, useState } from "react";

// Defaults to a desktop width of 650px
export const useMediaQuery = (query = "(min-width: 650px)") => {
  const [value, setValue] = useState(false);

  useEffect(() => {
    const onChange = (event: MediaQueryListEvent) => {
      setValue(event.matches);
    };

    const result = matchMedia(query);
    result.addEventListener("change", onChange);
    setValue(result.matches);

    return () => result.removeEventListener("change", onChange);
  }, [query]);

  return value;
};

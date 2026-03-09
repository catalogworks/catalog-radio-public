// Hooks
import { useState, useRef, useEffect } from "react";

// used to animate elements out on component unmount
export const useExitAnimation = (duration = 300) => {
  const [isExiting, setIsExiting] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const createExitHandler = (callback: () => void) => {
    return () => {
      setIsExiting(true);

      // clear any existing timer before setting a new one
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // store the timer ref & delay the actual state change to allow animation to complete
      timerRef.current = setTimeout(() => {
        callback();
        timerRef.current = null; // clear ref after execution
      }, duration);
    };
  };

  return { isExiting, createExitHandler };
};

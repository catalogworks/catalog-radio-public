/**
 * returns a promise that resolves once the page is active
 * */
export const waitUntilPageIsActive = (): Promise<void> => {
  if (!document.hidden) {
    return Promise.resolve();
  } else {
    return new Promise((resolve) => {
      const handler = () => {
        if (!document.hidden) {
          document.removeEventListener("visibilitychange", handler);
          resolve();
        }
      };
      document.addEventListener("visibilitychange", handler);
    });
  }
};

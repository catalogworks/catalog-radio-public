type StaticContainerProps = { children: React.ReactNode };

export const StaticContainer = ({ children }: StaticContainerProps) => (
  <div className="flex !h-100 !max-h-100 flex-col items-center gap-8">
    {children}
  </div>
);

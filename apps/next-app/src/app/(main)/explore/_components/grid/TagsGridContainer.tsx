export const TagsGridContainer = ({
  children,
}: { children: React.ReactNode }) => (
  <div className="grid-fade-in grid w-full grid-cols-2 gap-x-4 gap-y-8 pb-0 pt-4 sm:grid-cols-3 md:max-w-[1250px] lg:grid-cols-5">
    {children}
  </div>
);

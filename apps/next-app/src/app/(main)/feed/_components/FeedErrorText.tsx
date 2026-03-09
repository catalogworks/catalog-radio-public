// TODO — use <Text> & less divs
export const FeedErrorText = () => (
  <div className="flex flex-col gap-2 rounded-xl px-5 py-12">
    <div className="mx-auto flex max-w-100 flex-col gap-2 text-center text-muted-foreground">
      <div className="text-4xl text-brand">:(♫!</div>
      <div>
        <div>We&apos;re having some trouble loading your feed.</div>
        <div>Try again in a few minutes.</div>
      </div>
    </div>
  </div>
);

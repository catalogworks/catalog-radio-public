type EditReleaseConfirmationLayoutProps = {
  children: React.ReactNode;
};

const EditReleaseConfirmationLayout = async ({
  children,
}: EditReleaseConfirmationLayoutProps) => {
  return (
    <main className="flex flex-col place-items-center mx-auto py-30 px-4 md:px-24 max-w-[1440px]">
      {children}
    </main>
  );
};

export default EditReleaseConfirmationLayout;

type ProfileLayoutProps = {
  children: React.ReactNode;
};

const ProfileLayout = async ({ children }: ProfileLayoutProps) => {
  return <main className="flex min-h-screen">{children}</main>;
};

export default ProfileLayout;

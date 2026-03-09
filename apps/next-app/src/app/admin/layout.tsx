type AdminLayoutProps = { children: React.ReactNode };

const AdminLayout = ({ children }: AdminLayoutProps) => (
  <div className="min-h-screen w-full">
    <div className="pt-20">{children}</div>
  </div>
);

export default AdminLayout;

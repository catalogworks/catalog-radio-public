// Components
import { DesignSystemSidebar } from "./DesignSystemSidebar";
import { ButtonsSection } from "./sections/ButtonsSection";
import { ColorsSection } from "./sections/ColorsSection";
import { InputsSection } from "./sections/InputsSection";
import { AvatarSection } from "./sections/AvatarSection";
import { SeparatorSection } from "./sections/SeparatorSection";

type ComponentsShowcaseProps = { searchParams: Promise<{ section?: string }> };

const ComponentsShowcase = async (props: ComponentsShowcaseProps) => {
  const searchParams = await props.searchParams;
  const currentSection = searchParams.section || "colors";

  const renderActiveSection = () => {
    switch (currentSection) {
      case "colors":
        return <ColorsSection />;
      case "button":
        return <ButtonsSection />;
      case "input":
        return <InputsSection />;
      case "avatar":
        return <AvatarSection />;
      case "separator":
        return <SeparatorSection />;
      default:
        return <div>Select a section from the sidebar</div>;
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      <DesignSystemSidebar currentSection={currentSection} />
      <main className="max-w-[1250px] flex-1 p-8">{renderActiveSection()}</main>
    </div>
  );
};

export default ComponentsShowcase;

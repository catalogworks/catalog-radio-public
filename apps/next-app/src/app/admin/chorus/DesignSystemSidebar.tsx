"use client";

// Components
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/Sidebar";
import { ScrollArea } from "@/components/ui/ScrollArea";
import Link from "next/link";

// Hooks
import { useSidebar } from "@/components/ui/Sidebar";
import { usePathname } from "next/navigation";

// Constants
const DESIGN_SYSTEM_SECTIONS = [
  { path: "colors", label: "Colors" },
  { path: "button", label: "Buttons" },
  { path: "input", label: "Inputs" },
  { path: "avatar", label: "Avatar" },
  { path: "separator", label: "Separator" },
];

type DesignSystemSidebarProps = { currentSection: string };

export const DesignSystemSidebar = ({
  currentSection,
}: DesignSystemSidebarProps) => {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar variant="floating" className="mt-20 max-h-[calc(100vh-160px)]">
      <SidebarContent className="h-full p-0">
        <SidebarGroup>
          <SidebarGroupContent>
            <ScrollArea>
              <SidebarMenu>
                {DESIGN_SYSTEM_SECTIONS.map((section) => (
                  <SidebarMenuItem key={section.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={currentSection === section.path}
                      onClick={handleClick}
                    >
                      <Link href={`${pathname}?section=${section.path}`}>
                        {section.label}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

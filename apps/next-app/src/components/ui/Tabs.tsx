"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/utils/tailwind";
import { cva } from "class-variance-authority";
import { textVariants } from "./Typography";

type TabsRefContextValue =
  | ((el: HTMLButtonElement | null, index: number) => void)
  | null;

type TabsListProps = React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.List
> & {
  activeIndex?: number; // index of the currently active tab (optional)
  variant?: "default" | "badge";
};

type TabsTriggerProps = React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.Trigger
> & {
  index?: number; // index of this tab in the list (required for underline animation)
  variant?: "default" | "badge";
};

const TabsRefContext = React.createContext<TabsRefContextValue>(null);

// manages tab refs & underline position
const useTabUnderline = (activeIndex?: number) => {
  const [underlineStyle, setUnderlineStyle] = React.useState<{
    width: number;
    left: number;
  }>({
    width: 0,
    left: 0,
  });
  const tabsRef = React.useRef<(HTMLButtonElement | null)[]>([]);

  const setTabRef = React.useCallback(
    (el: HTMLButtonElement | null, index: number) => {
      tabsRef.current[index] = el;
    },
    [],
  );

  React.useEffect(() => {
    if (activeIndex === undefined) return;

    const updateUnderline = () => {
      const activeTab = tabsRef.current[activeIndex];
      if (!activeTab) return;

      requestAnimationFrame(() => {
        setUnderlineStyle({
          width: activeTab.offsetWidth,
          left: activeTab.offsetLeft,
        });
      });
    };

    updateUnderline();

    const resizeObserver = new ResizeObserver(updateUnderline);
    const activeTab = tabsRef.current[activeIndex];
    if (activeTab) resizeObserver.observe(activeTab);

    return () => resizeObserver.disconnect();
  }, [activeIndex]);

  return {
    underlineStyle,
    setTabRef,
    isEnabled: activeIndex !== undefined,
  };
};

const Tabs = TabsPrimitive.Root;

const tabsListVariants = cva("relative inline-flex items-center h-min", {
  variants: {
    variant: {
      default:
        "w-min justify-start gap-4 text-[var(--palette-muted-foreground)]",
      badge: "w-full gap-3 text-[var(--palette-card-foreground)]",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const tabsTriggerVariants = cva(
  "relative inline-flex items-center justify-center whitespace-nowrap transition-all outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: cn(
          textVariants({ variant: "text" }),
          "pb-3 text-[var(--palette-muted-foreground)] hover:text-[var(--palette-foreground)] duration-300 ease-in-out ring-0 ring-offset-0 ring-offset-[var(--palette-background)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--palette-ring)] focus-visible:ring-offset-2 focus-visible:rounded data-[state=active]:text-[var(--palette-foreground)]",
        ),
        badge: cn(
          textVariants({ variant: "textSmallCaps" }),
          "p-2 h-[30px] rounded-lg bg-[var(--palette-card)] !text-[var(--palette-card-foreground)] font-medium hover:bg-[var(--palette-secondary-active)] data-[state=active]:bg-[var(--palette-primary)] data-[state=active]:!text-[var(--palette-primary-foreground)] data-[state=active]:shadow-sm",
        ),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  TabsListProps
>(
  (
    { className, activeIndex, variant = "default", children, ...props },
    ref,
  ) => {
    const { underlineStyle, setTabRef, isEnabled } =
      useTabUnderline(activeIndex);

    return (
      <TabsRefContext.Provider value={setTabRef}>
        <TabsPrimitive.List
          ref={ref}
          className={cn(tabsListVariants({ variant }), className)}
          {...props}
        >
          {children}
          {isEnabled &&
            variant === "default" && ( // underline animation
              <div
                className={cn(
                  "absolute -bottom-[1px] h-0.5 transition-all duration-100 ease-in-out text-[var(--palette-foreground)]",
                )}
                style={{
                  width: `${underlineStyle.width}px`,
                  left: `${underlineStyle.left}px`,
                  backgroundColor: "currentColor",
                }}
              />
            )}
        </TabsPrimitive.List>
      </TabsRefContext.Provider>
    );
  },
);
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, index, variant, ...props }, forwardedRef) => {
  const setTabRef = React.useContext(TabsRefContext);

  const ref = React.useCallback(
    (element: HTMLButtonElement | null) => {
      // forward the ref
      if (typeof forwardedRef === "function") {
        forwardedRef(element);
      } else if (forwardedRef) {
        forwardedRef.current = element;
      }

      // set our tab ref
      if (typeof index === "number" && setTabRef) {
        setTabRef(element, index);
      }
    },
    [forwardedRef, index, setTabRef],
  );

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 ring-offset-[var(--palette-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--palette-ring)] focus-visible:ring-offset-2",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };

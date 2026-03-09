"use client";
// Adapted from src: https://shadcn-extension.vercel.app/docs/multi-select

// Components
import { Badge } from "@/components/ui/Badge";
import {
  Command,
  CommandItem,
  CommandEmpty,
  CommandList,
} from "@/components/ui/Command";
import { cn } from "@/utils/tailwind";
import { Command as CommandPrimitive } from "cmdk";
import { X } from "lucide-react";
import { Text } from "./ui/Typography";

// Hooks
import { useEffect } from "react";

// Types
import type { SetStateAction } from "react";
import {
  type KeyboardEvent,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useState,
  useRef,
} from "react";

type MultiSelectorProps = {
  values: string[];
  onValuesChange: (value: string[]) => void;
  loop?: boolean;
  maxValues?: number;
  disableSearch?: boolean;
  onInputChange?: (value: string) => void;
} & React.ComponentPropsWithoutRef<typeof CommandPrimitive>;

interface MultiSelectContextProps {
  value: string[];
  open: boolean;
  inputValue: string;
  activeIndex: number;
  disableSearch?: boolean;
  onValueChange: (value: string) => void;
  setOpen: (value: boolean) => void;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
}

const MultiSelectContext = createContext<MultiSelectContextProps | null>(null);

const useMultiSelect = () => {
  const context = useContext(MultiSelectContext);
  if (!context) {
    throw new Error("useMultiSelect must be used within MultiSelectProvider");
  }
  return context;
};

const MultiSelector = ({
  values: value,
  onValuesChange: onValueChange,
  loop = false,
  className,
  children,
  maxValues,
  disableSearch = false,
  dir,
  onInputChange,
  ...props
}: MultiSelectorProps) => {
  const [inputValue, setInputValue] = useState("");
  const [open, setOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const onValueChangeHandler = useCallback(
    (val: string) => {
      const newValue = value.includes(val)
        ? value.filter((item) => item !== val)
        : [...value, val];
      if (maxValues && newValue.length >= maxValues) {
        setOpen(false);
      }
      onValueChange(newValue.length > 0 ? newValue : []);
    },
    [value, maxValues, onValueChange],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const moveNext = () => {
        const nextIndex = activeIndex + 1;
        setActiveIndex(
          nextIndex > value.length - 1 ? (loop ? 0 : -1) : nextIndex,
        );
      };

      const movePrev = () => {
        const prevIndex = activeIndex - 1;
        setActiveIndex(prevIndex < 0 ? value.length - 1 : prevIndex);
      };

      switch (e.key) {
        case "Backspace":
        case "Delete":
          if (value.length > 0 && inputValue.length === 0) {
            if (activeIndex !== -1 && activeIndex < value.length) {
              onValueChange(
                value.filter((item) => item !== value[activeIndex]),
              );
              const newIndex = activeIndex - 1 < 0 ? 0 : activeIndex - 1;
              setActiveIndex(newIndex);
            } else {
              onValueChange(
                value.filter((item) => item !== value[value.length - 1]),
              );
            }
          }
          break;

        case "Escape":
          if (activeIndex !== -1) {
            setActiveIndex(-1);
          } else {
            setOpen(false);
          }
          break;

        case "ArrowRight":
          if (dir === "rtl") {
            movePrev();
          } else if (activeIndex !== -1 || loop) {
            moveNext();
          }
          break;

        case "ArrowLeft":
          if (dir === "rtl") {
            if (activeIndex !== -1 || loop) {
              moveNext();
            }
          } else {
            movePrev();
          }
          break;

        default:
          if ((!open && value.length > 0) || inputValue.length === 0) {
            setOpen(true);
          }
          break;
      }
    },
    [value, inputValue, activeIndex, loop, dir, onValueChange, open],
  );

  const setInputValueHandler = useCallback(
    (value: SetStateAction<string>) => {
      const newValue = typeof value === "function" ? value(inputValue) : value;
      setInputValue(newValue);
      onInputChange?.(newValue);
    },
    [inputValue, onInputChange],
  );

  return (
    <MultiSelectContext.Provider
      value={{
        value,
        disableSearch,
        onValueChange: onValueChangeHandler,
        open,
        setOpen,
        inputValue,
        setInputValue: setInputValueHandler,
        activeIndex,
        setActiveIndex,
      }}
    >
      <Command
        onKeyDown={handleKeyDown}
        className={cn(
          "overflow-visible bg-transparent flex flex-col",
          className,
        )}
        dir={dir}
        {...props}
      >
        {children}
      </Command>
    </MultiSelectContext.Provider>
  );
};
interface MultiSelectorTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  showBadge?: boolean;
  openOnClick?: boolean;
}
const MultiSelectorTrigger = forwardRef<
  HTMLDivElement,
  MultiSelectorTriggerProps
>(({ className, showBadge = true, openOnClick, children, ...props }, ref) => {
  const { value, activeIndex, onValueChange, setOpen, setInputValue } =
    useMultiSelect();

  const mousePreventDefault = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleBlur = useCallback(() => {
    setOpen(false);
    setInputValue("");
  }, [setOpen, setInputValue]);

  return (
    <div
      onClick={() => openOnClick && setOpen(true)}
      onBlur={handleBlur}
      ref={ref}
      className={cn(
        "flex flex-wrap w-full items-center gap-1 min-h-12 rounded-lg px-3 py-1  bg-background text-base border border-border placeholder:text-muted-foreground focus-within:outline-none focus-within:ring-0 focus-within:border-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {value.map((item, index) =>
        showBadge ? (
          <Badge
            aria-required
            key={item}
            className={cn(
              "py-0.5 px-2 rounded-lg flex gap-1 bg-card cursor-default",
              activeIndex === index && "border-muted-foreground",
            )}
            variant="secondary"
          >
            <span className="select-none text-base">{item}</span>
            <button
              aria-label={`Remove ${item} option`}
              aria-roledescription="Button to remove option"
              type="button"
              onMouseDown={mousePreventDefault}
              onClick={() => onValueChange(item)}
              className="select-none"
            >
              <span className="sr-only">Remove {item} option</span>
              <X className="h-5 w-5 stroke-muted-foreground hover:stroke-primary" />
            </button>
          </Badge>
        ) : (
          <Text key={item}>{item}</Text>
        ),
      )}
      {children}
    </div>
  );
});

MultiSelectorTrigger.displayName = "MultiSelectorTrigger";

interface MultiSelectorInputProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> {
  placeholder: string;
  resetValueOnKeyDown?: boolean;
}

const MultiSelectorInput = forwardRef<
  HTMLInputElement,
  MultiSelectorInputProps
>(
  (
    { className, placeholder, disabled, resetValueOnKeyDown, ...props },
    forwardedRef,
  ) => {
    const {
      value,
      inputValue,
      activeIndex,
      disableSearch,
      setOpen,
      setInputValue,
      setActiveIndex,
      onValueChange,
    } = useMultiSelect();

    const localRef = useRef<HTMLInputElement>(null);
    const ref = forwardedRef || localRef;

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (resetValueOnKeyDown) {
          if (
            ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
              event.key,
            )
          )
            return;
          onValueChange("");
        }

        if (event.key === "Escape") {
          setOpen(false);
          setActiveIndex(-1);
          if (ref && typeof ref !== "function" && ref.current) {
            ref.current.blur();
          }
        }
      },
      [setOpen, setActiveIndex, ref, onValueChange, resetValueOnKeyDown],
    );

    const handleOnFocus = useCallback(() => {
      if (inputValue.length && !disableSearch && !disabled) {
        setOpen(true);
      }
    }, [inputValue, disableSearch, disabled, setOpen]);

    const placeholderText = value.length > 0 ? "" : placeholder;

    return (
      <CommandPrimitive.Input
        {...props}
        ref={ref}
        value={inputValue}
        onKeyDown={handleKeyDown}
        onValueChange={activeIndex === -1 ? setInputValue : undefined}
        onFocus={handleOnFocus}
        onBlur={() => setOpen(false)}
        placeholder={placeholderText}
        className={cn(
          "bg-transparent outline-none focus:outline-none focus:ring-0 border-none focus:border-none pl-0 placeholder:text-muted-foreground flex-1 min-w-[5px] disabled:cursor-not-allowed disabled:opacity-50",
          className,
          activeIndex !== -1 && "caret-transparent",
        )}
        disabled={disableSearch || disabled}
      />
    );
  },
);

MultiSelectorInput.displayName = "MultiSelectorInput";

const MultiSelectorContent = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, className }, ref) => {
  const { open } = useMultiSelect();
  return (
    <div ref={ref} className={cn("relative w-1/2", className)}>
      {open && children}
    </div>
  );
});

MultiSelectorContent.displayName = "MultiSelectorContent";

const MultiSelectorList = forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(({ className, children }, ref) => {
  const { inputValue } = useMultiSelect();
  const listRef = useRef<HTMLDivElement | null>(null);

  const [prevInputValue, setPrevInputValue] = useState(inputValue);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (listRef.current && inputValue !== prevInputValue) {
        listRef.current.scrollTop = 0;
        setPrevInputValue(inputValue);
      }
    }, 50); // 50ms delay to allow array to render

    return () => clearTimeout(timeoutId);
  }, [inputValue, prevInputValue]);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  return (
    <CommandList
      ref={setRefs}
      className={cn(
        "p-2 flex flex-col gap-2 mt-2 scrollbar-thin scrollbar-track-transparent transition-colors scrollbar-thumb-muted-foreground dark:scrollbar-thumb-muted scrollbar-thumb-rounded-lg w-full absolute bg-background shadow-md z-10 border border-muted top-0",
        className,
      )}
    >
      {children}
      <CommandEmpty>
        <span className="text-base text-muted-foreground">
          No results found
        </span>
      </CommandEmpty>
    </CommandList>
  );
});

MultiSelectorList.displayName = "MultiSelectorList";

const MultiSelectorItem = forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  { value: string } & React.ComponentPropsWithoutRef<
    typeof CommandPrimitive.Item
  >
>(({ className, value, children, ...props }, ref) => {
  const { value: Options, onValueChange, setInputValue } = useMultiSelect();

  const mousePreventDefault = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleSelect = useCallback(() => {
    onValueChange(value);
    setInputValue("");
  }, [onValueChange, setInputValue, value]);
  const isIncluded = Options.includes(value);
  return (
    <CommandItem
      ref={ref}
      {...props}
      onSelect={handleSelect}
      className={cn(
        "rounded-lg h-11 text-base flex justify-between cursor-pointer px-3",
        className,
        isIncluded && "opacity-50 cursor-default",
        props.disabled && "opacity-50 cursor-not-allowed",
      )}
      onMouseDown={mousePreventDefault}
    >
      {children}
    </CommandItem>
  );
});

MultiSelectorItem.displayName = "MultiSelectorItem";

export {
  MultiSelector,
  MultiSelectorTrigger,
  MultiSelectorInput,
  MultiSelectorContent,
  MultiSelectorList,
  MultiSelectorItem,
};

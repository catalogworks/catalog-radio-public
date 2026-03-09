"use client";
// Adapted from src: https://shadcn-extension.vercel.app/docs/multi-select

// Components
import { Command, CommandItem, CommandList } from "@/components/ui/Command";
import { Command as CommandPrimitive } from "cmdk";
import { Text } from "@/components/ui/Typography";
import { Badge } from "@/components/ui/Badge";
import { X } from "lucide-react";

// Hooks
import React, {
  type KeyboardEvent,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { ArtistSearchResult } from "@/types/users";

type ArtistsMultiSelectCommandProps = {
  values: ArtistSearchResult[];
  inputValue: string;
  loop?: boolean;
  maxValues?: number;
  disableSearch?: boolean;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  onValuesChange: (value: ArtistSearchResult[]) => void;
} & React.ComponentPropsWithoutRef<typeof CommandPrimitive>;

interface ArtistsMultiSelectCommandContextProps {
  value: ArtistSearchResult[];
  open: boolean;
  inputValue: string;
  activeIndex: number;
  disableSearch?: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onValueChange: (value: ArtistSearchResult) => void;
  setOpen: (value: boolean) => void;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
}

const ArtistsMultiSelectCommandContext =
  createContext<ArtistsMultiSelectCommandContextProps | null>(null);

const useArtistsMultiSelectCommand = () => {
  const context = useContext(ArtistsMultiSelectCommandContext);
  if (!context) {
    throw new Error("useMultiSelect must be used within MultiSelectProvider");
  }
  return context;
};

const ArtistsMultiSelectCommand = ({
  values: value,
  inputValue,
  loop = false,
  className,
  children,
  maxValues,
  disableSearch = false,
  dir,
  setInputValue,
  onValuesChange: onValueChange,
  ...props
}: ArtistsMultiSelectCommandProps) => {
  const [open, setOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const previousValueLength = useRef(value.length);

  // prevent command from staying after an artist is selected or removed
  useEffect(() => {
    if (value.length !== previousValueLength.current) {
      setOpen(false);
      previousValueLength.current = value.length;
    }
  }, [value]);

  // handle opening/closing based on input value
  useEffect(() => setOpen(!!inputValue.length), [inputValue]);

  const onValueChangeHandler = useCallback(
    (val: ArtistSearchResult) => {
      const newValue = value.includes(val)
        ? value.filter((item) => item !== val)
        : [...value, val];
      if (maxValues && newValue.length >= maxValues) {
        setOpen(false);
      }
      onValueChange(newValue.length ? newValue : []);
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
          if (value.length && !inputValue.length) {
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
            if (activeIndex !== -1 || loop) moveNext();
          } else movePrev();
          break;

        default:
          break;
      }
    },
    [value, inputValue, activeIndex, loop, dir, onValueChange],
  );

  const setInputValueHandler = useCallback(
    (value: React.SetStateAction<string>) => {
      const newValue = typeof value === "function" ? value(inputValue) : value;
      setInputValue(newValue);
    },
    [inputValue, setInputValue],
  );

  const reachedMaxTrackArtists = maxValues && value.length === maxValues;

  return (
    <ArtistsMultiSelectCommandContext.Provider
      value={{
        open,
        value,
        disableSearch,
        inputValue,
        activeIndex,
        containerRef: useRef<HTMLDivElement>(null),
        setOpen,
        onValueChange: onValueChangeHandler,
        setInputValue: setInputValueHandler,
        setActiveIndex,
      }}
    >
      <Command
        onKeyDown={handleKeyDown}
        className={cn(
          "overflow-visible h-min bg-background flex flex-col",
          className,
        )}
        dir={dir}
        loop
        {...props}
      >
        {children}
        {reachedMaxTrackArtists && (
          <Text variant="caption" className="mt-3">
            Total artists must be 5 or less
          </Text>
        )}
      </Command>
    </ArtistsMultiSelectCommandContext.Provider>
  );
};
interface ArtistsMultiSelectTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  showBadge?: boolean;
  openOnClick?: boolean;
  disabled?: boolean;
}
const ArtistsMultiSelectTrigger = forwardRef<
  HTMLDivElement,
  ArtistsMultiSelectTriggerProps
>(
  (
    {
      className,
      disabled = false,
      showBadge = true,
      openOnClick,
      children,
      ...props
    },
    forwardedRef,
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(containerRef, forwardedRef);
    const [isFocused, setIsFocused] = useState(false);

    const {
      value,
      activeIndex,
      onValueChange,
      setOpen,
      setInputValue,
      setActiveIndex,
    } = useArtistsMultiSelectCommand();

    // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
    useEffect(() => {
      if (containerRef.current && isFocused) {
        const container = containerRef.current;
        const isOverflowing = container.scrollWidth > container.clientWidth;
        if (isOverflowing) {
          container.scrollLeft = container.scrollWidth;
        }
      }
    }, [value, isFocused]);

    const mousePreventDefault = useCallback((e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    }, []);

    const handleBlur = useCallback(() => {
      setOpen(false);
      setInputValue("");
      setActiveIndex(-1);
      setIsFocused(false);
      if (containerRef.current) {
        containerRef.current.scrollLeft = 0;
      }
    }, [setOpen, setInputValue, setActiveIndex]);

    const handleInputContainerClick = () => {
      setIsFocused(true);
      if (containerRef.current) {
        containerRef.current.scrollLeft = containerRef.current.scrollWidth;
      }
      inputRef.current?.focus();
    };

    return (
      <div
        onClick={handleInputContainerClick}
        onBlur={handleBlur}
        ref={mergedRef}
        className={cn(
          "flex items-center gap-1 h-12! rounded-lg px-3 py-1 bg-background text-base border border-border placeholder:text-muted-foreground focus-within:outline-none focus-within:ring-0 focus-within:border-ring disabled:cursor-not-allowed disabled:opacity-50 overflow-x-auto scrollbar-none",
          className,
        )}
        {...props}
      >
        <div className="flex w-full items-center gap-1">
          {value.map((item, index) =>
            showBadge ? (
              <Badge
                aria-required
                key={item.id}
                className={cn(
                  "py-0.5 px-2 rounded-lg flex gap-1 bg-card cursor-default shrink-0",
                  activeIndex === index && "border-muted-foreground",
                  disabled && "opacity-50 cursor-not-allowed",
                )}
                variant="secondary"
              >
                <span className="select-none whitespace-nowrap text-base">
                  {item.name}
                </span>
                <button
                  aria-label={`Remove ${item.name} option`}
                  aria-roledescription="Button to remove option"
                  type="button"
                  onMouseDown={mousePreventDefault}
                  onClick={() => !disabled && onValueChange(item)}
                  className={cn(
                    "select-none",
                    disabled && "pointer-events-none",
                  )}
                >
                  <span className="sr-only">Remove {item.name} option</span>
                  <X className="h-5 w-5 stroke-muted-foreground hover:stroke-primary" />
                </button>
              </Badge>
            ) : (
              <Text key={item.id}>{item.name}</Text>
            ),
          )}
          <div className="w-full">
            {React.cloneElement(
              children as React.ReactElement<{
                ref: React.RefObject<HTMLInputElement | null>;
              }>,
              { ref: inputRef },
            )}
          </div>
        </div>
      </div>
    );
  },
);

ArtistsMultiSelectTrigger.displayName = "ArtistsMultiSelectTrigger";

interface ArtistsMultiSelectInputProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> {
  placeholder: string;
  resetValueOnKeyDown?: boolean;
}

const ArtistsMultiSelectInput = forwardRef<
  HTMLInputElement,
  ArtistsMultiSelectInputProps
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
      containerRef,
      setOpen,
      setInputValue,
      setActiveIndex,
      onValueChange,
    } = useArtistsMultiSelectCommand();

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (resetValueOnKeyDown) {
          if (
            ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
              event.key,
            )
          )
            return;
          onValueChange({} as ArtistSearchResult);
        }

        if (event.key === "Escape") {
          setOpen(false);
          setActiveIndex(-1);
          event.currentTarget.blur();
          if (containerRef.current) {
            containerRef.current.scrollLeft = 0;
          }
        }
      },
      [
        setOpen,
        setActiveIndex,
        onValueChange,
        resetValueOnKeyDown,
        containerRef,
      ],
    );

    const handleOnFocus = useCallback(() => {
      if (inputValue.length > 0 && !disableSearch && !disabled) {
        setOpen(true);
      }
    }, [inputValue, disableSearch, disabled, setOpen]);

    const handleClick = useCallback(() => {
      if (containerRef.current) {
        containerRef.current.scrollLeft = containerRef.current.scrollWidth;
      }
    }, [containerRef]);

    return (
      <CommandPrimitive.Input
        {...props}
        ref={forwardedRef}
        value={inputValue}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
        onValueChange={activeIndex === -1 ? setInputValue : undefined}
        onFocus={handleOnFocus}
        onBlur={() => setOpen(false)}
        placeholder={value.length > 0 ? "" : placeholder}
        className={cn(
          "bg-transparent outline-none focus:outline-none focus:ring-0 border-none focus:border-none pl-0 placeholder:text-muted-foreground min-w-[40px] w-full disabled:cursor-not-allowed disabled:opacity-50 overflow-x-visible cursor-text",
          className,
          activeIndex !== -1 && "caret-transparent",
        )}
        style={{ minWidth: `${inputValue.length + 2}ch` }}
        disabled={disableSearch || disabled}
      />
    );
  },
);

ArtistsMultiSelectInput.displayName = "ArtistsMultiSelectInput";

const ArtistsMultiSelectContent = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, className }, ref) => {
  const { open } = useArtistsMultiSelectCommand();
  return (
    <div ref={ref} className={cn("relative w-full h-full", className)}>
      {open && children}
    </div>
  );
});

ArtistsMultiSelectContent.displayName = "ArtistsMultiSelectContent";

const ArtistsMultiSelectList = forwardRef<
  React.ComponentRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List> & {
    loading: boolean;
    searchError: Error | null;
  }
>(({ className, children, loading, searchError }, ref) => {
  if (loading || searchError !== null) {
    return (
      <div
        className={cn(
          "p-2 flex flex-col items-center justify-center h-24 mt-2 rounded-md w-full absolute bg-background shadow-md z-10 border border-muted top-0",
          className,
        )}
      >
        {loading ? "Searching..." : "Error loading artists"}
      </div>
    );
  }

  return (
    <CommandList
      ref={ref}
      className={cn(
        "absolute p-2 w-full top-0 mt-2 border pb-30 border-muted max-h-100 bg-background shadow-md z-10 overflow-y-auto",
        className,
      )}
    >
      {children}
    </CommandList>
  );
});

ArtistsMultiSelectList.displayName = "ArtistsMultiSelectList";

const ArtistsMultiSelectItem = forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Item>,
  {
    value: ArtistSearchResult;
    onValueChangeOverride?: (value: ArtistSearchResult) => void;
  } & Omit<
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>,
    "value"
  >
>(({ className, value, onValueChangeOverride, children, ...props }, ref) => {
  const {
    value: Options,
    onValueChange,
    setInputValue,
  } = useArtistsMultiSelectCommand();

  const mousePreventDefault = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleSelect = useCallback(() => {
    if (onValueChangeOverride) {
      onValueChangeOverride(value);
    } else {
      onValueChange(value);
    }
    setInputValue("");
  }, [onValueChange, onValueChangeOverride, value, setInputValue]);

  const isIncluded = Options.some((option) => option.id === value.id);

  // Create a unique value by combining name and handle/id since name is not unique
  const uniqueValue = `${value.name}-${value.handle || value.id}`;

  return (
    <CommandItem
      ref={ref}
      {...props}
      value={uniqueValue}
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

ArtistsMultiSelectItem.displayName = "ArtistsMultiSelectItem";

const useMergedRef = <T,>(
  ...refs: (React.ForwardedRef<T | null> | React.RefObject<T | null>)[]
) => {
  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  return useCallback((element: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(element);
      else if (ref && "current" in ref) {
        (ref as React.MutableRefObject<T | null>).current = element;
      }
    }
  }, refs);
};

export {
  ArtistsMultiSelectCommand,
  ArtistsMultiSelectTrigger,
  ArtistsMultiSelectInput,
  ArtistsMultiSelectContent,
  ArtistsMultiSelectList,
  ArtistsMultiSelectItem,
};

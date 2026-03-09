"use client";
// Adapted from src: https://shadcn-extension.vercel.app/docs/multi-select

// Components
import {
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
} from "@/components/ui/Command";
import { Command as CommandPrimitive } from "cmdk";

// Utils
import { cn } from "@/utils/tailwind";

// Hooks
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useRef,
  useState,
  type KeyboardEvent,
  type Dispatch,
  type SetStateAction,
} from "react";

// Types
import type { Users } from "@/gql/types/__generated__/hasura/graphql";

type SingleSelectorProps = {
  value: string;
  inputValue: string;
  selectedUser: Partial<Users> | null;
  isEmailTaken: boolean;
  onValueChange: (value: string) => void;
  setInputValue: (value: string) => void;
  setSelectedUser: Dispatch<SetStateAction<Partial<Users> | null>>;
} & React.ComponentPropsWithoutRef<typeof CommandPrimitive>;

interface SingleSelectContextProps {
  value: string;
  open: boolean;
  inputValue: string;
  selectedUser: Partial<Users> | null;
  isEmailTaken: boolean;
  setSelectedUser: Dispatch<SetStateAction<Partial<Users> | null>>;
  onValueChange: (value: string) => void;
  setOpen: (value: boolean) => void;
  setInputValue: (value: string) => void;
}

const SingleSelectContext = createContext<SingleSelectContextProps | null>(
  null,
);

const useSingleSelect = (): SingleSelectContextProps => {
  const context = useContext(SingleSelectContext);
  if (!context) {
    throw new Error("useSingleSelect must be used within SingleSelectProvider");
  }
  return context;
};

const SingleSelector = ({
  value = "",
  inputValue,
  selectedUser,
  isEmailTaken,
  className,
  children,
  dir,
  onValueChange,
  setInputValue,
  setSelectedUser,
  ...props
}: SingleSelectorProps) => {
  const [open, setOpen] = useState<boolean>(false);

  const onValueChangeHandler = useCallback(
    (val: string) => {
      onValueChange(val);
      setInputValue(""); // clear input text after selection
      setOpen(false);
    },
    [onValueChange, setInputValue],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      switch (e.key) {
        case "Backspace":
        case "Delete":
          break;
        case "Escape":
          setOpen(false);
          break;
        default:
          if (!open || !inputValue.length) setOpen(true);
          break;
      }
    },
    [open, inputValue],
  );

  return (
    <SingleSelectContext.Provider
      value={{
        open,
        value,
        inputValue,
        selectedUser,
        isEmailTaken,
        setOpen,
        setInputValue,
        setSelectedUser,
        onValueChange: onValueChangeHandler,
      }}
    >
      <Command
        onKeyDown={handleKeyDown}
        className={cn(
          "overflow-visible bg-transparent flex flex-col",
          className,
        )}
        dir={dir}
        shouldFilter={false}
        loop
        {...props}
      >
        {children}
      </Command>
    </SingleSelectContext.Provider>
  );
};

interface SingleSelectorTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  children?: React.ReactNode;
  user?: Users;
}

const SingleSelectorTrigger = forwardRef<
  HTMLDivElement,
  SingleSelectorTriggerProps
>(({ className, children, user, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "flex w-full items-center gap-1 h-12 rounded-lg px-3 py-2 bg-background border border-input placeholder:text-muted-foreground focus:outline-none focus:ring-0 focus:border-ring focus-within:ring-0 focus-within:!border-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});

SingleSelectorTrigger.displayName = "SingleSelectorTrigger";

interface SingleSelectorInputProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> {
  placeholder: string;
}
const SingleSelectorInput = forwardRef<
  HTMLInputElement,
  SingleSelectorInputProps
>(({ className, placeholder, ...props }, forwardedRef) => {
  const { inputValue, setOpen, setInputValue, selectedUser } =
    useSingleSelect();

  const localRef = useRef<HTMLInputElement>(null);
  const ref = forwardedRef || localRef;

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape") {
        setOpen(false);
        if (ref && typeof ref !== "function" && ref.current) {
          ref.current.blur();
        }
      }
    },
    [ref, setOpen],
  );

  const handleOnFocus = useCallback(() => {
    if (!selectedUser && inputValue.length > 0) {
      setOpen(true);
    }
  }, [inputValue, setOpen, selectedUser]);

  // TODO — only allow one dropdown to be open at a time
  const handleOnBlur = useCallback(() => {
    if (!inputValue.length) setOpen(false);
  }, [inputValue, setOpen]);

  if (selectedUser) return <></>;
  return (
    <CommandPrimitive.Input
      {...props}
      ref={ref}
      value={inputValue}
      onKeyDown={handleKeyDown}
      onValueChange={(val) => setInputValue(val)}
      onFocus={handleOnFocus}
      onBlur={handleOnBlur}
      placeholder={placeholder}
      className={cn(
        "px-0 bg-transparent outline-none focus:outline-none border-none focus:ring-0 focus:border-none placeholder:text-muted-foreground flex-1 min-w-[5px]",
        className,
      )}
    />
  );
});

SingleSelectorInput.displayName = "SingleSelectorInput";

const SingleSelectorContent = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children }, ref) => {
  const { open } = useSingleSelect();
  return (
    <div ref={ref} className="relative">
      {open && children}
    </div>
  );
});

SingleSelectorContent.displayName = "SingleSelectorContent";

type SingleSelectorListProps = {
  loading: boolean;
  error: Error | null;
} & React.ComponentPropsWithoutRef<typeof CommandList>;

const SingleSelectorList = forwardRef<
  React.ComponentRef<typeof CommandPrimitive.List>,
  SingleSelectorListProps
>(({ className, children, loading, error }, ref) => {
  const { isEmailTaken } = useSingleSelect();
  return (
    <CommandList
      ref={ref}
      className={cn(
        "p-2 mt-2 flex flex-col gap-2 scrollbar-thin scrollbar-track-transparent transition-colors scrollbar-thumb-muted-foreground dark:scrollbar-thumb-muted scrollbar-thumb-rounded-lg w-full absolute bg-background !z-[51] shadow-md border border-input top-0",
        className,
      )}
    >
      {loading ? (
        <CommandEmpty>
          <span className="text-muted-foreground">Searching...</span>
        </CommandEmpty>
      ) : error ? (
        <CommandEmpty>
          <span className="text-destructive">{error.message}</span>
        </CommandEmpty>
      ) : isEmailTaken ? (
        <CommandEmpty>
          <span className="text-muted-foreground">Email already in use</span>
        </CommandEmpty>
      ) : (
        <>
          {children}
          <CommandEmpty>
            <span className="text-muted-foreground">No results found</span>
          </CommandEmpty>
        </>
      )}
    </CommandList>
  );
});

SingleSelectorList.displayName = "SingleSelectorList";

interface SingleSelectorItemProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item> {
  value: string;
  user: Partial<Users>;
}

const SingleSelectorItem = forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Item>,
  SingleSelectorItemProps
>(({ className, value, user, children, ...props }, ref) => {
  const {
    value: selectedValue,
    onValueChange,
    setSelectedUser,
  } = useSingleSelect();

  const mousePreventDefault = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleSelect = useCallback(() => {
    onValueChange(value);
    setSelectedUser(user);
  }, [value, onValueChange, setSelectedUser, user]);

  const isIncluded = selectedValue === value;
  return (
    <CommandItem
      ref={ref}
      {...props}
      onSelect={handleSelect}
      className={cn(
        "rounded-lg h-11 cursor-pointer px-3 transition-colors flex justify-between",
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

SingleSelectorItem.displayName = "SingleSelectorItem";

export {
  SingleSelector,
  SingleSelectorTrigger,
  SingleSelectorInput,
  SingleSelectorContent,
  SingleSelectorList,
  SingleSelectorItem,
};

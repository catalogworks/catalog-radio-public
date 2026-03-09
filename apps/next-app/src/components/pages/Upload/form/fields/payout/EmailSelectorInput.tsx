"use client";
// Adapted from src: https://shadcn-extension.vercel.app/docs/multi-select

// Components
import { Command, CommandItem, CommandList } from "@/components/ui/Command";
import { Avatar } from "@/components/Avatar/Avatar";
import { Text } from "@/components/ui/Typography";
import { Command as CommandPrimitive } from "cmdk";

// Utils
import { isEmail } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Hooks
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useRef,
  useState,
  useEffect,
} from "react";

// Hooks
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";

// Types
import type { Users } from "@/gql/types/__generated__/hasura/graphql";
import type { Address } from "viem";

type EmailSelectProps = {
  value: string;
  userId: Address;
  inputValue: string;
  loading: boolean;
  error: boolean;
  matchingUser: boolean;
  canSelect: boolean;
  onValueChange: (value: string) => void;
  setInputValue: (value: string) => void;
  setShowEmailInput: (value: boolean) => void;
  setSelectedEmail: (value: boolean) => void;
} & React.ComponentPropsWithoutRef<typeof CommandPrimitive>;

interface EmailSelectContextProps {
  value: string;
  userId: Address;
  open: boolean;
  inputValue: string;
  loading: boolean;
  error: boolean;
  matchingUser: boolean;
  canSelect: boolean;
  onValueChange: (value: string) => void;
  setOpen: (value: boolean) => void;
  setInputValue: (value: string) => void;
  setShowEmailInput: (value: boolean) => void;
  setSelectedEmail: (value: boolean) => void;
}

const EmailSelectContext = createContext<EmailSelectContextProps | null>(null);

const useEmailSelect = (): EmailSelectContextProps => {
  const context = useContext(EmailSelectContext);
  if (!context) {
    throw new Error("useEmailSelect must be used within EmailSelectProvider");
  }
  return context;
};

const EmailSelector = ({
  value = "",
  userId,
  inputValue,
  className,
  children,
  dir,
  loading,
  error,
  matchingUser,
  canSelect,
  onValueChange,
  setInputValue,
  setShowEmailInput,
  setSelectedEmail,
  ...props
}: EmailSelectProps) => {
  const [open, setOpen] = useState<boolean>(false);
  const { updateArtistEmail } = useArtistsAndSplits();

  const onValueChangeHandler = useCallback(
    (val: string) => {
      if (!canSelect) return;
      onValueChange(val);
      if (isEmail(val)) {
        updateArtistEmail(userId, val);
        setSelectedEmail(true);
      } else {
        setSelectedEmail(false);
      }
      setOpen(false);
      setShowEmailInput(false);
    },
    [
      userId,
      canSelect,
      onValueChange,
      setShowEmailInput,
      setSelectedEmail,
      updateArtistEmail,
    ],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      switch (e.key) {
        case "Backspace":
        case "Delete":
          if (inputValue.length === 0) {
            onValueChange("");
          }
          break;
        case "Escape":
          setOpen(false);
          if (isEmail(inputValue) && canSelect) {
            setShowEmailInput(false);
          }
          break;
        case "Enter":
          if (isEmail(inputValue) && canSelect) {
            onValueChangeHandler(inputValue);
          }
          break;
        default:
          if (!open) {
            setOpen(true);
          }
          break;
      }
    },
    [
      open,
      inputValue,
      onValueChange,
      onValueChangeHandler,
      setShowEmailInput,
      canSelect,
    ],
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".email-selector")) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <EmailSelectContext.Provider
      value={{
        value,
        userId,
        open,
        inputValue,
        loading,
        error,
        matchingUser,
        canSelect,
        onValueChange: onValueChangeHandler,
        setOpen,
        setInputValue,
        setShowEmailInput,
        setSelectedEmail,
      }}
    >
      <Command
        onKeyDown={handleKeyDown}
        className={cn(
          "overflow-visible bg-transparent flex flex-col email-selector",
          className,
        )}
        dir={dir}
        shouldFilter={false}
        loop
        {...props}
      >
        {children}
      </Command>
    </EmailSelectContext.Provider>
  );
};

interface EmailSelectorTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  children?: React.ReactNode;
  user?: Users;
}

const EmailSelectorTrigger = forwardRef<
  HTMLDivElement,
  EmailSelectorTriggerProps
>(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "flex w-full items-center gap-1 h-10 rounded-md px-3 py-1.5 bg-background border border-input focus:outline-none focus:ring-0 focus:border-ring focus-within:ring-0 focus-within:!border-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});

EmailSelectorTrigger.displayName = "EmailSelectorTrigger";

interface EmailSelectorInputProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input> {
  placeholder: string;
}
const EmailSelectorInput = forwardRef<
  HTMLInputElement,
  EmailSelectorInputProps
>(({ className, placeholder, ...props }, forwardedRef) => {
  const {
    value,
    inputValue,
    userId,
    canSelect,
    setOpen,
    setInputValue,
    setSelectedEmail,
  } = useEmailSelect();
  const { updateArtistEmail } = useArtistsAndSplits();

  const localRef = useRef<HTMLInputElement>(null);
  const ref = forwardedRef || localRef;

  const handleOnBlur = useCallback(() => {
    if (!inputValue.length) {
      setOpen(false);
    }
    if (canSelect && isEmail(inputValue)) {
      updateArtistEmail(userId, inputValue);
    }
  }, [inputValue, userId, canSelect, updateArtistEmail, setOpen]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape" && canSelect) {
        setOpen(false);
        if (ref && typeof ref !== "function" && ref.current) {
          ref.current.blur();
        }
      }
      if (event.key === "Enter" && canSelect && isEmail(inputValue)) {
        updateArtistEmail(userId, inputValue);
        setOpen(false);
        if (ref && typeof ref !== "function" && ref.current) {
          ref.current.blur();
        }
      }
    },
    [ref, canSelect, userId, inputValue, updateArtistEmail, setOpen],
  );

  const handleOnFocus = useCallback(() => {
    if (inputValue.length) setOpen(true);
  }, [inputValue, setOpen]);

  const placeholderText = value ? "" : placeholder;

  const handleOnChange = useCallback(
    (val: string) => {
      setInputValue(val);
      if (!isEmail(val)) {
        setSelectedEmail(false);
      } else {
        setSelectedEmail(true);
      }
    },
    [setInputValue, setSelectedEmail],
  );

  return (
    <CommandPrimitive.Input
      {...props}
      ref={ref}
      value={inputValue}
      onKeyDown={handleKeyDown}
      onValueChange={handleOnChange}
      onFocus={handleOnFocus}
      onBlur={handleOnBlur}
      placeholder={placeholderText}
      className={cn(
        "px-0 bg-transparent outline-none focus:outline-none border-none focus:ring-0 focus:border-none placeholder:text-muted-foreground flex-1 min-w-[5px]",
        className,
      )}
    />
  );
});

EmailSelectorInput.displayName = "EmailSelectorInput";

const EmailSelectorContent = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children }, ref) => {
  const { open } = useEmailSelect();
  return (
    <div ref={ref} className="relative">
      {open && children}
    </div>
  );
});

EmailSelectorContent.displayName = "EmailSelectorContent";

type EmailSelectorListProps = React.ComponentPropsWithoutRef<
  typeof CommandList
>;

const EmailSelectorList = forwardRef<
  React.ComponentRef<typeof CommandPrimitive.List>,
  EmailSelectorListProps
>(({ className }, ref) => {
  const { inputValue, loading, matchingUser, error } = useEmailSelect();

  const isEmailValid = isEmail(inputValue);
  if (!isEmailValid) return <></>;

  const showResults = !loading && !matchingUser && !error && isEmailValid;
  return (
    <CommandList
      ref={ref}
      className={cn(
        "p-2 mt-1 flex flex-col gap-2 scrollbar-thin scrollbar-track-transparent transition-colors scrollbar-thumb-muted-foreground dark:scrollbar-thumb-muted scrollbar-thumb-rounded-lg w-full absolute bg-background shadow-md z-10 border border-input top-0",
        className,
      )}
    >
      {loading && <CommandItem disabled>Searching...</CommandItem>}
      {error && (
        <CommandItem disabled className="text-destructive">
          Error validating email
        </CommandItem>
      )}
      {matchingUser && <CommandItem disabled>Email already in use</CommandItem>}
      {showResults && (
        <EmailSelectorItem value={inputValue} disabled={loading} />
      )}
    </CommandList>
  );
});

EmailSelectorList.displayName = "EmailSelectorList";

interface EmailSelectorItemProps
  extends React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item> {
  value: string;
}

const EmailSelectorItem = forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Item>,
  EmailSelectorItemProps
>(({ className, value, ...props }, ref) => {
  const { inputValue, userId, canSelect, onValueChange } = useEmailSelect();

  const mousePreventDefault = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return (
    <CommandItem
      ref={ref}
      {...props}
      onSelect={() => canSelect && onValueChange(value)}
      onClick={() => canSelect && onValueChange(value)}
      className={cn(
        "rounded-lg h-11 px-3 transition-colors flex items-center",
        className,
        props.disabled && "opacity-50 cursor-not-allowed",
      )}
      onMouseDown={mousePreventDefault}
    >
      <div className="flex items-center gap-x-3">
        <Avatar userId={userId} username={inputValue} className="h-6 w-6" />
        <Text className="max-w-[120px] select-none overflow-x-auto">
          {inputValue}
        </Text>
      </div>
    </CommandItem>
  );
});

EmailSelectorItem.displayName = "EmailSelectorItem";

export {
  EmailSelector,
  EmailSelectorTrigger,
  EmailSelectorInput,
  EmailSelectorContent,
  EmailSelectorList,
  EmailSelectorItem,
};

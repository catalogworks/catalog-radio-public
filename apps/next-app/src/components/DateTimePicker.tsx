/**
 * Code adapted from https://github.com/huybuidac/shadcn-datetime-picker
 * Shadcn Datetime Picker with support for timezone, date and time selection, minimum and maximum date limits, and 12-hour format...
 */

"use client";

// Components
import {
  format,
  getMonth,
  getYear,
  setMonth as setMonthFns,
  setYear,
  startOfYear,
  startOfMonth,
  endOfMonth,
  endOfYear,
  addMonths,
  subMonths,
} from "date-fns";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/Popover";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { Text } from "@/components/ui/Typography";
import Image from "next/image";

// Hooks
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Utils
import { DayPicker, type Matcher } from "react-day-picker";
import { cn } from "@/utils/tailwind";

export type CalendarProps = Omit<
  React.ComponentProps<typeof DayPicker>,
  "mode"
>;

export type DateTimePickerProps = {
  value: Date;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  hideTime?: boolean;
  classNames?: {
    trigger?: string;
  };
  timePicker?: {
    hour?: boolean;
    minute?: boolean;
  };
  reset?: boolean;
  showEmptyDate?: boolean;
  onChange: (date: Date | undefined) => void;
  onDateManualSelect?: () => void;
  renderTrigger?: (props: DateTimeRenderTriggerProps) => React.ReactNode;
};

export type DateTimeRenderTriggerProps = {
  value: Date | null;
  open: boolean;
  disabled?: boolean;
  setOpen: (open: boolean) => void;
};

export const DateTimePicker = ({
  value,
  min,
  max,
  hideTime,
  disabled,
  classNames,
  timePicker,
  reset,
  showEmptyDate,
  onChange,
  onDateManualSelect,
  renderTrigger,
  ...props
}: DateTimePickerProps & CalendarProps) => {
  const [open, setOpen] = useState(false);
  const [monthYearPicker, setMonthYearPicker] = useState<
    "month" | "year" | false
  >(false);
  const [isTimeManuallySet, setIsTimeManuallySet] = useState(false);

  const initDate = useMemo(() => value || new Date(), [value]);
  const [month, setMonth] = useState<Date>(initDate);
  const [date, setDate] = useState<Date>(value);

  const endMonth = useMemo(() => {
    return setYear(month, getYear(month) + 1);
  }, [month]);
  const minDate = useMemo(() => (min ? new Date(min) : undefined), [min]);
  const maxDate = useMemo(() => (max ? new Date(max) : undefined), [max]);

  // Update internal state when value changes
  useEffect(() => {
    if (value) {
      setDate(value);
      setMonth(value);
    }
  }, [value]);

  useEffect(() => {
    if (!open) {
      setMonthYearPicker(false);
    }
  }, [open]);

  const onDayChanged = useCallback(
    (d: Date) => {
      const newDate = new Date(d);

      if (!isTimeManuallySet) {
        const currentTime = new Date();
        newDate.setHours(currentTime.getHours());
        newDate.setMinutes(currentTime.getMinutes());
        newDate.setSeconds(currentTime.getSeconds());
      } else {
        newDate.setHours(date.getHours());
        newDate.setMinutes(date.getMinutes());
        newDate.setSeconds(date.getSeconds());
      }

      setDate(newDate);
      onChange(newDate);
      onDateManualSelect?.();
    },
    [onChange, onDateManualSelect, isTimeManuallySet, date],
  );

  const onMonthYearChanged = useCallback(
    (d: Date, mode: "month" | "year") => {
      setMonth(d);

      if (mode === "year") {
        setMonthYearPicker("month");
      } else {
        setMonthYearPicker(false);
        onChange(new Date(d));
        onDateManualSelect?.();
      }
    },
    [onChange, onDateManualSelect],
  );

  const onNextMonth = useCallback(() => {
    setMonth(addMonths(month, 1));
  }, [month]);

  const onPrevMonth = useCallback(() => {
    setMonth(subMonths(month, 1));
  }, [month]);

  const displayInitialValues = useMemo(() => {
    if (!value || showEmptyDate) return "None";

    if (!hideTime) {
      return format(value, "MMM d, yyyy h:mm").concat(
        format(value, "a").toLowerCase(),
      );
    }
    return format(value, "MMM d, yyyy");
  }, [hideTime, value, showEmptyDate]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {renderTrigger ? (
          renderTrigger({
            value,
            open,
            disabled,
            setOpen,
          })
        ) : (
          <div
            className={cn(
              "flex w-full cursor-pointer items-center h-12 ps-3 pe-3 font-normal border border-input rounded-lg shadow-sm",
              disabled && "opacity-50 cursor-not-allowed",
              open && "border-ring",
              classNames?.trigger,
            )}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: <explanation>
            tabIndex={0}
          >
            {/* INPUT TEXT */}
            <div className="flex flex-grow items-center justify-between">
              <Text className={cn(showEmptyDate && "opacity-50")}>
                {displayInitialValues}
              </Text>
              {/* TODO: USE CUSTOM CALENDAR ICON */}
              <Image
                src="/assets/icons/misc/calendar.svg"
                alt="calendar"
                width={20}
                height={20}
                className={cn(showEmptyDate && "opacity-50")}
              />
            </div>
          </div>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-auto bg-background p-2">
        <div className="flex items-center justify-between">
          <div className="text-md ms-2 flex cursor-pointer items-center">
            <div className="flex items-center">
              {/* MONTH */}
              <Text
                variant="textSmallEmphasis"
                onClick={() =>
                  setMonthYearPicker(
                    monthYearPicker === "month" ? false : "month",
                  )
                }
              >
                {format(month, "MMMM")}
              </Text>
              {/* YEAR */}
              <Text
                variant="textSmallEmphasis"
                className="ms-1"
                onClick={() =>
                  setMonthYearPicker(
                    monthYearPicker === "year" ? false : "year",
                  )
                }
              >
                {format(month, "yyyy")}
              </Text>
            </div>
            <Button
              variant="ghost"
              size="iconSmall"
              onClick={() =>
                setMonthYearPicker(monthYearPicker ? false : "year")
              }
            >
              {monthYearPicker ? (
                <ChevronUpIcon className="size-5" />
              ) : (
                <ChevronDownIcon className="size-5" />
              )}
            </Button>
          </div>
          {/* LEFT RIGHT ARROW MONTH PICKER */}
          <div
            className={cn("flex space-x-2", monthYearPicker ? "hidden" : "")}
          >
            <Button variant="ghost" size="iconSmall" onClick={onPrevMonth}>
              <ChevronLeftIcon className="size-5" />
            </Button>
            <Button variant="ghost" size="iconSmall" onClick={onNextMonth}>
              <ChevronRightIcon className="size-5" />
            </Button>
          </div>
        </div>
        <div className="relative overflow-hidden">
          <DayPicker
            mode="single"
            selected={date}
            onSelect={(d) => d && onDayChanged(d)}
            onDayClick={(d) => {
              onDayChanged(d);
              onDateManualSelect?.();
            }}
            month={month}
            endMonth={endMonth}
            disabled={
              [
                max ? { after: max } : null,
                min ? { before: min } : null,
              ].filter(Boolean) as Matcher[]
            }
            onMonthChange={setMonth}
            classNames={{
              dropdowns: "flex w-full gap-2",
              months: "flex w-full h-fit",
              month: "flex flex-col w-full",
              month_caption: "hidden",
              button_previous: "hidden",
              button_next: "hidden",
              month_grid: "w-full border-collapse",
              weekdays: "flex justify-between mt-2",
              weekday:
                "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
              week: "flex w-full justify-between mt-2",
              day: "h-9 w-9 text-center text-sm p-0 relative flex items-center justify-center [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-brand first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20 rounded-1",
              day_button: cn(
                buttonVariants({ variant: "ghost" }),
                "size-9 rounded-md p-0 font-normal hover:bg-card",
              ),
              range_end: "day-range-end",
              selected:
                "bg-brand text-primary-foreground !hover:bg-brand hover:text-primary-foreground focus:bg-brand focus:text-primary-foreground rounded-l-md rounded-r-md",
              today: cn(
                date ? "rounded-md text-accent-foreground bg-cover" : "",
              ),
              outside:
                "text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-primary-foreground aria-selected:opacity-100 aria-selected:bg-brand",
              disabled: "text-muted-foreground opacity-50",
              range_middle:
                "aria-selected:bg-accent aria-selected:text-accent-foreground",
              hidden: "invisible",
            }}
            showOutsideDays={true}
            {...props}
          />
          <div
            className={cn(
              "absolute inset-0",
              monthYearPicker ? "bg-background" : "hidden",
            )}
          />
          <MonthYearPicker
            value={month}
            mode={monthYearPicker as "month" | "year"}
            onChange={onMonthYearChanged}
            minDate={minDate}
            maxDate={maxDate}
            className={cn("absolute inset-0", monthYearPicker ? "" : "hidden")}
          />
        </div>
        <div className="mt-3 flex flex-col gap-4">
          {!hideTime && (
            <TimePicker
              timePicker={timePicker}
              value={date || new Date()}
              onChange={(newDate) => {
                setIsTimeManuallySet(true);
                setDate(newDate);
                onChange(newDate);
                onDateManualSelect?.();
              }}
              min={minDate}
              max={maxDate}
            />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

const MonthYearPicker = ({
  value,
  minDate,
  maxDate,
  mode = "month",
  className,
  onChange,
}: {
  value: Date;
  mode: "month" | "year";
  minDate?: Date;
  maxDate?: Date;
  className?: string;
  onChange: (value: Date, mode: "month" | "year") => void;
}) => {
  const yearRef = useRef<HTMLButtonElement>(null);
  const years = useMemo(() => {
    const years: TimeOption[] = [];
    for (let i = 1970; i < 2100; i++) {
      let disabled = false;
      const startY = startOfYear(setYear(value, i));
      const endY = endOfYear(setYear(value, i));
      if (minDate && endY < minDate) disabled = true;
      if (maxDate && startY > maxDate) disabled = true;
      years.push({ value: i, label: i.toString(), disabled });
    }
    return years;
  }, [value, minDate, maxDate]);

  const months = useMemo(() => {
    const months: TimeOption[] = [];
    for (let i = 0; i < 12; i++) {
      let disabled = false;
      const startM = startOfMonth(setMonthFns(value, i));
      const endM = endOfMonth(setMonthFns(value, i));
      if (minDate && endM < minDate) disabled = true;
      if (maxDate && startM > maxDate) disabled = true;
      months.push({ value: i, label: format(new Date(0, i), "MMM"), disabled });
    }
    return months;
  }, [value, minDate, maxDate]);

  const onYearChange = useCallback(
    (v: TimeOption) => {
      let newDate = setYear(value, v.value);
      if (minDate && newDate < minDate) {
        newDate = setMonthFns(newDate, getMonth(minDate));
      }
      if (maxDate && newDate > maxDate) {
        newDate = setMonthFns(newDate, getMonth(maxDate));
      }
      onChange(newDate, "year");
    },
    [onChange, value, minDate, maxDate],
  );

  useEffect(() => {
    if (mode === "year") {
      yearRef.current?.scrollIntoView({ behavior: "auto", block: "center" });
    }
  }, [mode]);

  return (
    <div className={cn(className)}>
      <ScrollArea className="h-full gap-2 rounded-lg border border-border bg-background px-3 py-2">
        {mode === "year" && (
          <div className="flex flex-col">
            {years.map((year) => (
              <Button
                key={year.value}
                ref={year.value === getYear(value) ? yearRef : undefined}
                size="sm"
                disabled={year.disabled}
                variant={getYear(value) === year.value ? "secondary" : "ghost"}
                className={cn(
                  "rounded-lg justify-start font-normal text-primary hover:text-primary hover:bg-secondary",
                  getYear(value) === year.value && "font-semibold ",
                )}
                onClick={() => onYearChange(year)}
              >
                {year.label}
              </Button>
            ))}
          </div>
        )}
        {mode === "month" && (
          <div className="flex flex-col">
            {months.map((month) => (
              <Button
                key={month.value}
                size="sm"
                disabled={month.disabled}
                variant={
                  getMonth(value) === month.value ? "secondary" : "ghost"
                }
                className={cn(
                  "rounded-lg justify-start font-normal text-primary hover:text-primary hover:bg-secondary",
                  getMonth(value) === month.value && "font-semibold ",
                )}
                onClick={() =>
                  onChange(setMonthFns(value, month.value), "month")
                }
              >
                {month.label}
              </Button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

interface TimeOption {
  value: number;
  label: string;
  disabled: boolean;
}

const TimePicker = ({
  value,
  min,
  max,
  timePicker,
  onChange,
}: {
  value: Date;
  min?: Date;
  max?: Date;
  timePicker?: DateTimePickerProps["timePicker"];
  onChange: (date: Date) => void;
}) => {
  const [open, setOpen] = useState(false);
  const selectedTimeRef = useRef<HTMLDivElement>(null);

  // Generate all time options (12:00am to 11:30pm)
  const timeOptions: TimeOption[] = useMemo(() => {
    const options: TimeOption[] = [];
    // Loop through hours 0-23
    for (let hour = 0; hour < 24; hour++) {
      // Loop through minutes (0, 30)
      for (const minute of [0, 30]) {
        let disabled = false;
        const timeValue = new Date(value);
        timeValue.setHours(hour);
        timeValue.setMinutes(minute);
        timeValue.setSeconds(0);
        timeValue.setMilliseconds(0);

        if (min && timeValue < min) disabled = true;
        if (max && timeValue > max) disabled = true;

        const period = hour < 12 ? "am" : "pm";
        const displayHour = hour % 12;

        // Special formatting for midnight (12:00am and 12:30am)
        let formattedHour: string;
        if (hour === 0) {
          formattedHour = "12";
        } else {
          // For all other hours, use 12 for noon, or the regular hour without leading zero
          formattedHour = displayHour === 0 ? "12" : String(displayHour);
        }

        // Format the label
        const label = `${formattedHour}:${String(minute).padStart(2, "0")}${period}`;

        options.push({
          value: timeValue.getTime(),
          label,
          disabled,
        });
      }
    }
    return options;
  }, [value, min, max]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (open) {
        selectedTimeRef.current?.scrollIntoView({
          behavior: "auto",
          block: "center",
        });
      }
    }, 1);
    return () => clearTimeout(timeoutId);
  }, [open]);

  const display = useMemo(() => {
    const arr = [];
    for (const element of ["hour", "minute"]) {
      if (!timePicker || timePicker[element as keyof typeof timePicker]) {
        if (element === "hour") {
          arr.push("h");
        } else {
          arr.push("mm");
        }
      }
    }
    return format(value, `${arr.join(":")}a`).toLowerCase();
  }, [value, timePicker]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild className="h-12">
        <Button
          variant="none"
          role="combobox"
          aria-expanded={open}
          className="h-12 w-full justify-between border border-border px-3 font-normal focus:border-ring active:border-ring/50"
        >
          {display}
          <ChevronDownIcon className="size-6 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="m-0 w-64 border-none bg-background p-0"
        side="top"
      >
        <div className="h-full flex-col gap-2">
          <ScrollArea className="h-64 rounded-lg border border-border bg-background">
            <div className="flex flex-col overflow-y-auto px-3 py-2">
              {timeOptions.map((option) => (
                <div
                  key={option.value}
                  ref={
                    option.value === value.getTime()
                      ? selectedTimeRef
                      : undefined
                  }
                >
                  <TimeItem
                    option={option}
                    selected={option.value === value.getTime()}
                    onSelect={(opt) => {
                      onChange(new Date(opt.value));
                      setOpen(false);
                    }}
                    disabled={option.disabled}
                  />
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  );
};

const TimeItem = ({
  option,
  selected,
  className,
  disabled,
  onSelect,
}: {
  option: TimeOption;
  selected: boolean;
  className?: string;
  disabled?: boolean;
  onSelect: (option: TimeOption) => void;
}) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "flex w-full justify-start px-3 font-normal hover:bg-secondary hover:text-primary",
        selected && "bg-secondary text-primary font-semibold",
        className,
      )}
      onClick={() => onSelect(option)}
      disabled={disabled}
    >
      {option.label}
    </Button>
  );
};

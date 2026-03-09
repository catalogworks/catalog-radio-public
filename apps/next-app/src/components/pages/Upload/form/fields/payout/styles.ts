// Common styling constants for splits table components

// Grid layout classes
const SPLITS_TABLE_GRID = "grid grid-cols-[1fr_80px_24px] items-center gap-2";

// Padding classes
const SPLITS_TABLE_CELL_PADDING = "py-2.5 pl-5 pr-3";

// Combined grid and padding for rows
export const SPLITS_TABLE_ROW = `${SPLITS_TABLE_GRID} ${SPLITS_TABLE_CELL_PADDING}`;

// Error row styling
export const SPLITS_TABLE_ERROR_ROW = `${SPLITS_TABLE_GRID} pb-2 pl-5 pr-3`;

// Header styling
export const SPLITS_TABLE_HEADER_LEFT =
  "px-5 py-2.5 text-left text-sm font-medium text-muted-foreground";
export const SPLITS_TABLE_HEADER_RIGHT =
  "w-[104px] py-2.5 pl-1 pr-12 text-right text-sm font-medium text-muted-foreground";

// Button styling
export const REMOVE_BUTTON =
  "h-auto w-[22px] min-w-0 p-0 opacity-60 hover:opacity-100";
export const REMOVE_ICON = "h-5 w-[22px] text-muted-foreground";

// Empty spacer width
export const SPACER_WIDTH = "w-6";

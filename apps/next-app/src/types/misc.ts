import { z } from "zod";

export type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[P] extends object
      ? RecursivePartial<T[P]>
      : T[P];
};

export const uuidSchema = z.string().uuid();
export type UUID = z.infer<typeof uuidSchema>;

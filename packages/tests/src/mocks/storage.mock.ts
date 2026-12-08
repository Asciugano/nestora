import { vi } from "vitest";

export function createMockStorage<T extends object>(
  overrides: Partial<T> = {},
): T {
  return overrides as T;
}

export function createMockStorageMethod<
  T extends (...args: never[]) => unknown,
>() {
  return vi.fn<T>();
}

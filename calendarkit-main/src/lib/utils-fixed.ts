
import React from 'react';
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Type-safe button wrapper to handle the MouseEventHandler<HTMLButtonElement> type issue
export function createSafeButtonHandler<T>(
  handler: (param?: T) => void
): React.MouseEventHandler<HTMLButtonElement> {
  return (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    handler();
  };
}

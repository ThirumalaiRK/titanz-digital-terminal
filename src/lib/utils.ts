import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatOrderNumber(orderNumber: string) {
  if (!orderNumber) return '';
  // If it's already a formatted sequence (e.g., TNZ-001) or short, keep it
  if (orderNumber.includes('-') || (orderNumber.length <= 8 && !orderNumber.includes(' '))) {
    return orderNumber.startsWith('#') ? orderNumber : `#${orderNumber}`;
  }
  // For UUIDs, return last 4 digits
  return `#${orderNumber.slice(-4)}`;
}

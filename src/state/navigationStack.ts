import type { ScreenId } from "../types";

/** Screens that are open on top of the home screen, oldest first. Empty means "at home". */
export type ScreenStack = ScreenId[];

export function openScreen(stack: ScreenStack, screen: ScreenId): ScreenStack {
  if (screen === "home") return [];
  if (stack[stack.length - 1] === screen) return stack;
  return [...stack, screen];
}

export function goBack(stack: ScreenStack): ScreenStack {
  return stack.slice(0, -1);
}

export function getCurrentScreen(stack: ScreenStack): ScreenId {
  return stack[stack.length - 1] ?? "home";
}

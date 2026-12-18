import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// The app's idea: the course read as the printed menu of a bar. Type: Barlow Condensed (display), Manrope (text);
// motion verb: to pour (settles, no bounce).
export const fonts = { display: "BarlowCondensed_700Bold", displayMedium: "BarlowCondensed_600SemiBold", text: "Manrope_500Medium", textBold: "Manrope_700Bold" } as const;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#111214",
    foreground: "#e9e4da",
    card: "#1c1e21",
    cardForeground: "#e9e4da",
    primary: "#d18a42",
    primaryForeground: "#111214",
    secondary: "#242629",
    secondaryForeground: "#e9e4da",
    muted: "#242629",
    mutedForeground: "#a3a59e",
    destructive: "#ff6b5e",
    destructiveForeground: "#111214",
    border: "#2c2d2e",
    input: "#242629",
  },
  dark: {
    background: "#111214",
    foreground: "#e9e4da",
    card: "#1c1e21",
    cardForeground: "#e9e4da",
    primary: "#d18a42",
    primaryForeground: "#111214",
    secondary: "#242629",
    secondaryForeground: "#e9e4da",
    muted: "#242629",
    mutedForeground: "#a3a59e",
    destructive: "#ff6b5e",
    destructiveForeground: "#111214",
    border: "#2c2d2e",
    input: "#242629",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

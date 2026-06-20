import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { theme } from "../theme";

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({ label, tone = "brand" }: { label: string; tone?: "brand" | "green" | "amber" }) {
  const map = {
    brand: { bg: theme.colors.brandLight, fg: theme.colors.brand },
    green: { bg: theme.colors.greenBg, fg: theme.colors.green },
    amber: { bg: theme.colors.amberBg, fg: theme.colors.amberInk },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: map.bg }]}>
      <Text style={[styles.badgeText, { color: map.fg }]}>{label}</Text>
    </View>
  );
}

export function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <Text style={{ color: theme.colors.accent, fontSize: 12 }}>
      {"★".repeat(full)}
      <Text style={{ color: theme.colors.line }}>{"★".repeat(5 - full)}</Text>
      <Text style={{ color: theme.colors.sub }}>  {value.toFixed(1)}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.line,
    shadowColor: "#0f172a",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" },
  badgeText: { fontSize: 11, fontWeight: "600" },
});

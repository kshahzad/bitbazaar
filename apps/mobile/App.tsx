import React, { useState } from "react";
import { SafeAreaView, View, Text, Pressable, StyleSheet, Platform, StatusBar as RNStatusBar } from "react-native";
import { StatusBar } from "expo-status-bar";
import { theme } from "./src/theme";
import HomeScreen from "./src/screens/HomeScreen";
import ShopScreen from "./src/screens/ShopScreen";
import ServicesScreen from "./src/screens/ServicesScreen";
import AccountScreen from "./src/screens/AccountScreen";

const TABS = [
  { key: "home", label: "Home", icon: "🏠" },
  { key: "shop", label: "Shop", icon: "🛍️" },
  { key: "services", label: "Services", icon: "🛠️" },
  { key: "account", label: "Account", icon: "👤" },
];

export default function App() {
  const [tab, setTab] = useState("home");

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <View style={styles.logoMark}>
          <Text style={{ color: "#fff", fontWeight: "900" }}>⚖</Text>
        </View>
        <Text style={styles.brand}>
          Bid<Text style={{ color: theme.colors.brand }}>Bazaar</Text>
        </Text>
      </View>

      <View style={{ flex: 1 }}>
        {tab === "home" && <HomeScreen onNavigate={setTab} />}
        {tab === "shop" && <ShopScreen />}
        {tab === "services" && <ServicesScreen />}
        {tab === "account" && <AccountScreen />}
      </View>

      <View style={styles.tabbar}>
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Pressable key={t.key} style={styles.tab} onPress={() => setTab(t.key)}>
              <Text style={{ fontSize: 20, opacity: active ? 1 : 0.5 }}>{t.icon}</Text>
              <Text style={[styles.tabLabel, active && { color: theme.colors.brand, fontWeight: "700" }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.bg,
    paddingTop: Platform.OS === "android" ? RNStatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.line,
  },
  logoMark: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: theme.colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { fontSize: 18, fontWeight: "900", color: theme.colors.ink },
  tabbar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
    paddingBottom: Platform.OS === "ios" ? 18 : 8,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: "center", gap: 2 },
  tabLabel: { fontSize: 11, color: theme.colors.sub },
});

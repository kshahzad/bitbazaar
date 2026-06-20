import React from "react";
import { ScrollView, View, Text, StyleSheet, Linking, Pressable } from "react-native";
import { theme } from "../theme";
import { Card } from "../components/ui";
import { API_URL } from "../api";

const DEMO = [
  { role: "Buyer", phone: "+92 300 1234567" },
  { role: "Seller", phone: "+92 300 9990001" },
  { role: "Requester", phone: "+92 300 7654321" },
  { role: "Professional", phone: "+92 300 8880001" },
];

export default function AccountScreen() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 28 }}>
      <Card>
        <Text style={styles.h}>Account</Text>
        <Text style={styles.p}>
          Sign in with a one-time passcode to place orders, post jobs and bid. OTP sign-in is
          wired on the web app and exposed via the shared backend.
        </Text>
        <Pressable style={styles.btn} onPress={() => Linking.openURL(API_URL)}>
          <Text style={styles.btnText}>Open web sign-in</Text>
        </Pressable>
      </Card>

      <Card>
        <Text style={styles.h}>Demo accounts</Text>
        <Text style={styles.p}>Use these phone numbers (dev OTP shows on screen).</Text>
        <View style={{ marginTop: 8, gap: 6 }}>
          {DEMO.map((d) => (
            <View key={d.role} style={styles.row}>
              <Text style={styles.role}>{d.role}</Text>
              <Text style={styles.phone}>{d.phone}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.h}>Connection</Text>
        <Text style={styles.p}>Backend:</Text>
        <Text style={styles.code}>{API_URL}</Text>
        <Text style={[styles.p, { marginTop: 8, fontSize: 12 }]}>
          Change this in apps/mobile/.env (EXPO_PUBLIC_API_URL). Android emulators use
          http://10.0.2.2:3000; physical devices use your computer&apos;s LAN IP.
        </Text>
      </Card>

      <Text style={styles.footer}>BidBazaar · open-source marketplace</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 17, fontWeight: "800", color: theme.colors.ink },
  p: { color: theme.colors.sub, marginTop: 6, lineHeight: 20 },
  btn: { backgroundColor: theme.colors.brand, borderRadius: 12, paddingVertical: 12, alignItems: "center", marginTop: 12 },
  btnText: { color: "#fff", fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  role: { fontWeight: "600", color: theme.colors.ink },
  phone: { color: theme.colors.sub },
  code: { fontFamily: "monospace", color: theme.colors.brand, marginTop: 4 },
  footer: { textAlign: "center", color: theme.colors.sub, marginTop: 12, fontSize: 12 },
});

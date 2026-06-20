import React from "react";
import { ScrollView, View, Text, Pressable, StyleSheet } from "react-native";
import { theme } from "../theme";
import { Card } from "../components/ui";

const FEATURES = [
  { icon: "📷", title: "Scan your list", text: "OCR reads English & Urdu shopping lists." },
  { icon: "✨", title: "AI matching", text: "Items are categorized and ranked by best value." },
  { icon: "🛡️", title: "Escrow payments", text: "Funds released only when you confirm." },
  { icon: "💬", title: "WhatsApp orders", text: "One tap to message sellers & pros." },
];

export default function HomeScreen({ onNavigate }: { onNavigate: (tab: string) => void }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>PRODUCTS &amp; SERVICES · ONE MARKETPLACE</Text>
        <Text style={styles.title}>Buy anything.{"\n"}Hire anyone.</Text>
        <Text style={styles.subtitle}>
          Connect with sellers and professionals, powered by AI matching and secure escrow.
        </Text>
      </View>

      <View style={{ gap: 12, marginTop: 16 }}>
        <Pressable onPress={() => onNavigate("shop")}>
          <Card style={{ backgroundColor: theme.colors.brand }}>
            <Text style={styles.ctaTitle}>🛍️  Shop products</Text>
            <Text style={styles.ctaText}>Browse the catalog and compare seller offers.</Text>
          </Card>
        </Pressable>
        <Pressable onPress={() => onNavigate("services")}>
          <Card style={{ backgroundColor: theme.colors.accent }}>
            <Text style={styles.ctaTitle}>🛠️  Find services</Text>
            <Text style={styles.ctaText}>Post a job and compare professional bids.</Text>
          </Card>
        </Pressable>
      </View>

      <Text style={styles.section}>Why BidBazaar</Text>
      <View style={{ gap: 10 }}>
        {FEATURES.map((f) => (
          <Card key={f.title}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <Text style={{ fontSize: 26 }}>{f.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.featTitle}>{f.title}</Text>
                <Text style={styles.featText}>{f.text}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: 8 },
  kicker: { color: theme.colors.brand, fontWeight: "700", fontSize: 11, letterSpacing: 1 },
  title: { fontSize: 34, fontWeight: "800", color: theme.colors.ink, marginTop: 8, lineHeight: 38 },
  subtitle: { color: theme.colors.sub, marginTop: 10, fontSize: 15, lineHeight: 21 },
  ctaTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  ctaText: { color: "rgba(255,255,255,0.9)", marginTop: 4 },
  section: { fontSize: 18, fontWeight: "800", color: theme.colors.ink, marginTop: 24, marginBottom: 10 },
  featTitle: { fontWeight: "700", color: theme.colors.ink },
  featText: { color: theme.colors.sub, marginTop: 2, fontSize: 13 },
});

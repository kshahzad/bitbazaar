import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from "react-native";
import { theme, money } from "../theme";
import { Card, Badge, Stars } from "../components/ui";
import { api, type Product, type Category } from "../api";

export default function ShopScreen() {
  const [items, setItems] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [cat, setCat] = useState<string | undefined>();
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [p, c] = await Promise.all([api.products(q || undefined, cat), api.categories("PRODUCT")]);
      setItems(p);
      setCats(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [q, cat]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder="Search products…"
          placeholderTextColor={theme.colors.sub}
          value={q}
          onChangeText={setQ}
          onSubmitEditing={load}
          returnKeyType="search"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
          <Chip label="All" active={!cat} onPress={() => setCat(undefined)} />
          {cats.map((c) => (
            <Chip key={c.id} label={`${c.icon ?? ""} ${c.name}`} active={cat === c.slug} onPress={() => setCat(c.slug)} />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.brand} />
      ) : error ? (
        <ErrorView message={error} onRetry={load} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
          ListEmptyComponent={<Text style={styles.empty}>No products found.</Text>}
          renderItem={({ item }) => (
            <Card>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                {item.categoryName ? <Badge label={item.categoryName} /> : null}
              </View>
              {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
              <View style={styles.metaRow}>
                <Text style={styles.seller}>{item.sellerName}</Text>
                <Stars value={item.sellerRating} />
              </View>
              <View style={styles.footer}>
                <Text style={styles.price}>{money(item.price, item.currency)}</Text>
                <Text style={styles.delivery}>🚚 {item.deliveryDays}d{item.region ? ` · ${item.region}` : ""}</Text>
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: "#fff" }]}>{label.trim()}</Text>
    </Pressable>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={{ padding: 24, alignItems: "center", gap: 8 }}>
      <Text style={{ fontSize: 28 }}>📡</Text>
      <Text style={{ color: theme.colors.ink, fontWeight: "700" }}>Can&apos;t reach the backend</Text>
      <Text style={{ color: theme.colors.sub, textAlign: "center" }}>{message}</Text>
      <Text style={{ color: theme.colors.sub, textAlign: "center", fontSize: 12 }}>
        Make sure the web app is running and EXPO_PUBLIC_API_URL points to it.
      </Text>
      <Pressable onPress={onRetry} style={styles.retry}>
        <Text style={{ color: "#fff", fontWeight: "700" }}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  search: {
    backgroundColor: "#fff", borderWidth: 1, borderColor: theme.colors.line, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10, color: theme.colors.ink,
  },
  chip: { backgroundColor: "#fff", borderWidth: 1, borderColor: theme.colors.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  chipActive: { backgroundColor: theme.colors.brand, borderColor: theme.colors.brand },
  chipText: { color: theme.colors.sub, fontSize: 13, fontWeight: "600" },
  itemTitle: { fontWeight: "700", fontSize: 15, color: theme.colors.ink, flex: 1 },
  desc: { color: theme.colors.sub, marginTop: 4, fontSize: 13 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
  seller: { fontWeight: "600", color: theme.colors.ink },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.line, paddingTop: 10 },
  price: { fontSize: 18, fontWeight: "800", color: theme.colors.ink },
  delivery: { color: theme.colors.sub, fontSize: 12 },
  empty: { textAlign: "center", color: theme.colors.sub, marginTop: 40 },
  retry: { backgroundColor: theme.colors.brand, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10, marginTop: 6 },
});

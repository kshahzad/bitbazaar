import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from "react-native";
import { theme, money } from "../theme";
import { Card, Badge } from "../components/ui";
import { api, type ServiceRequest, type Category } from "../api";
import { ErrorView } from "./ShopScreen";

export default function ServicesScreen() {
  const [items, setItems] = useState<ServiceRequest[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [cat, setCat] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, c] = await Promise.all([api.services(cat), api.categories("SERVICE")]);
      setItems(s);
      setCats(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [cat]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
          ListEmptyComponent={<Text style={styles.empty}>No open requests.</Text>}
          renderItem={({ item }) => (
            <Card>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Badge label={item.status.replace(/_/g, " ")} tone="green" />
              </View>
              <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
              <View style={styles.metaRow}>
                {item.categoryName ? <Badge label={item.categoryName} /> : <View />}
                <View style={{ flexDirection: "row", gap: 12 }}>
                  {item.budget != null ? <Text style={styles.meta}>💰 {money(item.budget, item.currency)}</Text> : null}
                  <Text style={styles.meta}>👥 {item.bidCount} bid(s)</Text>
                </View>
              </View>
              {item.city ? <Text style={styles.city}>📍 {item.city}</Text> : null}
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

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  chip: { backgroundColor: "#fff", borderWidth: 1, borderColor: theme.colors.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  chipActive: { backgroundColor: theme.colors.brand, borderColor: theme.colors.brand },
  chipText: { color: theme.colors.sub, fontSize: 13, fontWeight: "600" },
  title: { fontWeight: "700", fontSize: 15, color: theme.colors.ink, flex: 1 },
  desc: { color: theme.colors.sub, marginTop: 6, fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  meta: { color: theme.colors.sub, fontSize: 12 },
  city: { color: theme.colors.sub, fontSize: 12, marginTop: 8 },
  empty: { textAlign: "center", color: theme.colors.sub, marginTop: 40 },
});

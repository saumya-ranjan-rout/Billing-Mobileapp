import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function RecentCustomers({ customers = [] }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Recent Customers</Text>
      {customers.length === 0 ? (
        <Text style={styles.empty}>No recent customers</Text>
      ) : (
        customers.map((c: any) => (
          <View key={c.id} style={styles.row}>
            {/* <View style={styles.avatar}>{String(c.name || "?").charAt(0).toUpperCase()}</View> */}
            <View style={styles.avatar}>
  <Text style={styles.avatarText}>
    {String(c.name || "?").charAt(0).toUpperCase()}
  </Text>
</View>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.rowTitle}>{c.name}</Text>
              <Text style={styles.rowSub}>{c.email}</Text>
            </View>
            <View style={{ marginLeft: "auto" }}>
              <Text style={styles.joined}>Joined {new Date(c.joinedDate).toLocaleDateString()}</Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", padding: 12, borderRadius: 10, marginBottom: 12 },
  heading: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  empty: { color: "#888" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#f1f1f1" },
  // avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#3b82f6", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "700" },
  avatar: {
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: "#3b82f6",
  alignItems: "center",
  justifyContent: "center",
},

avatarText: {
  color: "#fff",
  fontWeight: "700",
},
 rowTitle: { fontWeight: "600" },
  rowSub: { color: "#666", marginTop: 2 },
  joined: { color: "#666", fontSize: 12 },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function RecentInvoices({ invoices = [] }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Recent Invoices</Text>
      {invoices.length === 0 ? (
        <Text style={styles.empty}>No recent invoices</Text>
      ) : (
        invoices.map((inv: any) => (
          <View key={inv.id} style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>{inv.invoiceNumber}</Text>
              <Text style={styles.rowSub}>{inv.customerName}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.amount}>₹{inv.amount}</Text>
              <View style={[styles.badge, inv.status === "paid" ? styles.paid : inv.status === "pending" ? styles.pending : styles.overdue]}>
                <Text style={styles.badgeText}>{inv.status}</Text>
              </View>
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
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#f1f1f1" },
  rowTitle: { fontWeight: "600" },
  rowSub: { color: "#666", marginTop: 2 },
  amount: { fontWeight: "700" },
  badge: { marginTop: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  paid: { backgroundColor: "#dcfce7" },
  pending: { backgroundColor: "#fff7cc" },
  overdue: { backgroundColor: "#fee2e2" },
});

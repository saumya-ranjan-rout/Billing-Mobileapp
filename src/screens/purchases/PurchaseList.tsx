import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";
import { PurchaseOrder } from "../../types";

const PurchaseList = ({ onEditPurchase, refreshTrigger }: any) => {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    poNumber: "",
    vendor: "",
    status: "all",
  });

  const { get, del, patch } = useApi<any>();

  const fetchPurchaseOrders = async () => {
    setLoading(true);
    try {
      const response = await get("/purchases");
      setPurchaseOrders(response.data);
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to load purchase orders" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchaseOrders();
  }, [refreshTrigger]);

  const handleDelete = (id: string) => {
    Alert.alert("Confirm", "Delete this purchase order?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await del(`/purchases/${id}`);
            Toast.show({
              type: "success",
              text1: "Purchase order deleted 🗑️",
            });
            fetchPurchaseOrders();
          } catch {
            Toast.show({
              type: "error",
              text1: "Failed to delete purchase order ❌",
            });
          }
        },
      },
    ]);
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await patch(`/purchases/${id}/status`, { status });
      Toast.show({ type: "success", text1: "Status updated" });
      fetchPurchaseOrders();
    } catch {
      Toast.show({ type: "error", text1: "Failed to update status" });
    }
  };

  const filteredOrders = purchaseOrders.filter((po) => {
    const matchPo = po.poNumber
      .toLowerCase()
      .includes(filters.poNumber.toLowerCase());
    const matchVendor = (po.vendor?.name || "")
      .toLowerCase()
      .includes(filters.vendor.toLowerCase());
    const matchStatus =
      filters.status === "all" || po.status === filters.status;

    return matchPo && matchVendor && matchStatus;
  });

  const renderHeader = () => (
    <View style={styles.tableHeader}>
      <Text style={[styles.headerCell, styles.poColumn]}>PO</Text>
      <Text style={[styles.headerCell, styles.dateColumn]}>Date</Text>
      <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
      <Text style={[styles.headerCell, styles.amountColumn]}>Total</Text>
      <Text style={[styles.headerCell, styles.amountColumn]}>Balance</Text>
      <Text style={[styles.headerCell, styles.actionsColumnHeader]}>
        Actions
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: PurchaseOrder }) => (
    <View style={styles.tableRow}>
      <View style={styles.poColumn}>
        <Text style={styles.poNumber}>{item.poNumber}</Text>
        <Text style={styles.vendor}>{item.vendor?.name}</Text>
      </View>

      <Text style={[styles.cell, styles.dateColumn]}>
        {new Date(item.orderDate).toLocaleDateString()}
      </Text>

      <View style={styles.statusColumn}>
        <TouchableOpacity
          style={[
            styles.statusBadge,
            item.status === "paid"
              ? styles.paidBadge
              : item.status === "pending"
              ? styles.partialBadge
              : styles.unpaidBadge,
          ]}
          onPress={() =>
            handleStatusChange(
              item.id,
              item.status === "paid" ? "pending" : "paid"
            )
          }
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.cell, styles.amountColumn]}>
        ₹{item.totalAmount}
      </Text>

      <Text
        style={[
          styles.cell,
          styles.amountColumn,
          item.balanceDue > 0 ? styles.dueText : styles.paidText,
        ]}
      >
        ₹{item.balanceDue}
      </Text>

      <View style={styles.actionsColumn}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => onEditPurchase(item)}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filters */}
      {/* <View style={styles.filterContainer}>
        <TextInput
          style={styles.filterInput}
          placeholder="PO Number"
          value={filters.poNumber}
          onChangeText={(text) =>
            setFilters({ ...filters, poNumber: text })
          }
        />
        <TextInput
          style={styles.filterInput}
          placeholder="Vendor"
          value={filters.vendor}
          onChangeText={(text) =>
            setFilters({ ...filters, vendor: text })
          }
        />
      </View> */}

      <ScrollView horizontal>
        <View style={styles.tableContainer}>
          {renderHeader()}
          <FlatList
            data={filteredOrders}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  No purchase orders found
                </Text>
              </View>
            }
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default PurchaseList;

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

  filterContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    backgroundColor: "#fff",
  },
  filterInput: {
    flex: 1,
    minWidth: 160,
    height: 40,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    paddingHorizontal: 12,
  },

  tableContainer: { minWidth: 1000, backgroundColor: "#fff" },

  tableHeader: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: "#f3f4f6",
    borderBottomWidth: 2,
    borderBottomColor: "#e5e7eb",
  },
  headerCell: { fontWeight: "700", fontSize: 13 },

  tableRow: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    alignItems: "center",
  },
  cell: { fontSize: 14 },

  poColumn: { width: 220 },
  dateColumn: { width: 120 },
  statusColumn: { width: 120, alignItems: "center" },
  amountColumn: { width: 120, textAlign: "right" },

  poNumber: { fontWeight: "600" },
  vendor: { fontSize: 12, color: "#6b7280" },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 12, fontWeight: "600", color: "#fff" },
  paidBadge: { backgroundColor: "#10b981" },
  partialBadge: { backgroundColor: "#f59e0b" },
  unpaidBadge: { backgroundColor: "#ef4444" },

  dueText: { color: "#ef4444" },
  paidText: { color: "#10b981" },

  actionsColumn: { width: 180, flexDirection: "row", gap: 6 },
  actionsColumnHeader: { width: 180 },

  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  editButton: { backgroundColor: "#2563EB" },
  deleteButton: { backgroundColor: "#ef4444" },
  buttonText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  emptyContainer: { padding: 40, alignItems: "center" },
  emptyText: { color: "#9ca3af" },
});

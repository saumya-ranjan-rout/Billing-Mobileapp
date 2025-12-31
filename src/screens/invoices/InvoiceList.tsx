import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";
import { Invoice, Customer } from "../../types";

interface InvoiceListProps {
  onEditInvoice: (invoice: Invoice) => void;
  onViewInvoice: (invoice: Invoice) => void;
  refreshKey: number;
}

const InvoiceList: React.FC<InvoiceListProps> = ({
  onEditInvoice,
  onViewInvoice,
  refreshKey,
}) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    customerId: "",
    status: "all",
    type: "all",
    startDate: "",
    endDate: "",
  });

  const { get, del, patch } = useApi<Invoice>();

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const query: any = {
        ...(filters.customerId && { customerId: filters.customerId }),
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.type !== "all" && { type: filters.type }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      };
      const response = await get("/invoices", query);
      setInvoices(response.data);
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err?.message || "Failed to fetch invoices",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await get("/customers", { limit: 100 });
      setCustomers(res.data);
    } catch (err) {
      console.log("Failed to fetch customers");
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [refreshKey, filters]);

  const handleDelete = async (id: string) => {
    try {
      await del(`/invoices/${id}`);
      Toast.show({ type: "success", text1: "Invoice deleted ✅" });
      fetchInvoices();
    } catch (err: any) {
      Toast.show({ type: "error", text1: err?.message || "Failed ❌" });
    }
  };

  const handleStatusChange = async (invoiceId: string, newStatus: string) => {
    try {
      await patch(`/invoices/${invoiceId}/status`, { status: newStatus });
      Toast.show({ type: "success", text1: "Status updated!" });
      fetchInvoices();
    } catch (err: any) {
      Toast.show({ type: "error", text1: err?.message || "Failed to update" });
    }
  };

  const renderFilters = () => (
    <View style={styles.filterContainer}>
      <TextInput
        style={styles.filterInput}
        placeholder="Customer ID"
        value={filters.customerId}
        onChangeText={(val) => setFilters({ ...filters, customerId: val })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="Status"
        value={filters.status}
        onChangeText={(val) => setFilters({ ...filters, status: val })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="Type"
        value={filters.type}
        onChangeText={(val) => setFilters({ ...filters, type: val })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="Start Date"
        value={filters.startDate}
        onChangeText={(val) => setFilters({ ...filters, startDate: val })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="End Date"
        value={filters.endDate}
        onChangeText={(val) => setFilters({ ...filters, endDate: val })}
      />
    </View>
  );

  const renderItem = ({ item }: { item: Invoice }) => (
    <View style={styles.row}>
      <View style={{ flex: 2 }}>
        <Text style={styles.bold}>{item.invoiceNumber}</Text>
        <Text>{item.customer?.name}</Text>
      </View>
      <Text style={{ flex: 1 }}>{new Date(item.issueDate).toLocaleDateString()}</Text>
      <Text style={{ flex: 1 }}>{new Date(item.dueDate).toLocaleDateString()}</Text>
      <Text style={{ flex: 1 }}>₹{item.totalAmount}</Text>
      <Text style={{ flex: 1 }}>₹{item.balanceDue}</Text>
      <TouchableOpacity
        style={[styles.statusButton, { backgroundColor: "#3b82f6" }]}
        onPress={() => handleStatusChange(item.id, item.status === "paid" ? "draft" : "paid")}
      >
        <Text style={styles.buttonText}>{item.status}</Text>
      </TouchableOpacity>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity style={styles.editBtn} onPress={() => onEditInvoice(item)}>
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Text style={styles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading)
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );

  return (
    <ScrollView>
      {renderFilters()}
      <FlatList
        data={invoices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{ padding: 20, alignItems: "center" }}>
            <Text>No invoices found</Text>
          </View>
        }
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  filterContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12 },
  filterInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    padding: 8,
    minWidth: 100,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
  },
  bold: { fontWeight: "bold" },
  statusButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  buttonText: { color: "#fff" },
  editBtn: { backgroundColor: "#3b82f6", padding: 6, borderRadius: 6 },
  deleteBtn: { backgroundColor: "#ef4444", padding: 6, borderRadius: 6 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 40 },
});

export default InvoiceList;

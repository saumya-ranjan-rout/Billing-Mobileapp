import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Modal,
} from "react-native";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";
import { Invoice, Customer } from "../../types";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";

interface InvoiceListProps {
  onEditInvoice: (invoice: Invoice) => void;
  onViewInvoice: (invoice: Invoice) => void;
  refreshKey: number;
}

const COLUMN_WIDTHS = {
  invoice: 160,
  issueDate: 120,
  dueDate: 120,
  status: 80,
  type: 120,
  total: 140,
  balance: 140,
  actions: 180,
};

const STATUS_OPTIONS = [
  { key: "draft", label: "Draft", color: "#6b7280" },
  { key: "sent", label: "Sent", color: "#3b82f6" },
  { key: "viewed", label: "Viewed", color: "#f59e0b" },
  { key: "partial", label: "Partial", color: "#f59e0b" },
  { key: "paid", label: "Paid", color: "#16a34a" },
  { key: "overdue", label: "Overdue", color: "#dc2626" },
  { key: "cancelled", label: "Cancelled", color: "#9ca3af" },
];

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
    status: "",
    type: "",
    startDate: "",
    endDate: "",
  });

  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const { get, del, patch } = useApi<Invoice>();

  /* ---------------- API ---------------- */

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        ...(filters.customerId && { customerId: filters.customerId }),
        ...(filters.status && { status: filters.status }),
        ...(filters.type && { type: filters.type }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      }).toString();

      const response = await get(`/invoices?${queryParams}`);
      setInvoices(response.data);
    } catch (err: any) {
      Toast.show({ type: "error", text1: err?.message || "Failed" });
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await get("/customers?limit=100");
      setCustomers(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [filters, refreshKey]);

  const handleDelete = async (id: string) => {
    try {
      await del(`/invoices/${id}`);
      Toast.show({ type: "success", text1: "Deleted" });
      fetchInvoices();
    } catch {}
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await patch(`/invoices/${id}/status`, { status });
      fetchInvoices();
    } catch {}
  };

  /* ---------------- FILTERS ---------------- */

  const Filters = () => (
    <View style={styles.filters}>
      <View style={styles.dropdownWrapper}>
        <Picker
          selectedValue={filters.customerId}
          onValueChange={(val) =>
            setFilters({ ...filters, customerId: val === "all" ? "" : val })
          }
        >
          <Picker.Item label="All Customers" value="all" />
          {customers.map((c) => (
            <Picker.Item key={c.id} label={c.name} value={c.id} />
          ))}
        </Picker>
      </View>

      <View style={styles.dropdownWrapper}>
        <Picker
          selectedValue={filters.status}
          onValueChange={(val) =>
            setFilters({ ...filters, status: val === "all" ? "" : val })
          }
        >
          <Picker.Item label="All Status" value="all" />
          {STATUS_OPTIONS.map((s) => (
            <Picker.Item key={s.key} label={s.label} value={s.key} />
          ))}
        </Picker>
      </View>

      <View style={styles.dropdownWrapper}>
        <Picker
          selectedValue={filters.type}
          onValueChange={(val) =>
            setFilters({ ...filters, type: val === "all" ? "" : val })
          }
        >
          <Picker.Item label="All Types" value="all" />
          <Picker.Item label="Standard" value="standard" />
          <Picker.Item label="Proforma" value="proforma" />
          <Picker.Item label="Credit" value="credit" />
          <Picker.Item label="Debit" value="debit" />
        </Picker>
      </View>

      <TouchableOpacity
        style={styles.dateInput}
        onPress={() => setShowFromPicker(true)}
      >
        <Text>{filters.startDate || "From Date (YYYY-MM-DD)"}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.dateInput}
        onPress={() => setShowToPicker(true)}
      >
        <Text>{filters.endDate || "To Date (YYYY-MM-DD)"}</Text>
      </TouchableOpacity>

      {showFromPicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, d) => {
            setShowFromPicker(false);
            if (d)
              setFilters({
                ...filters,
                startDate: d.toISOString().split("T")[0],
              });
          }}
        />
      )}

      {showToPicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, d) => {
            setShowToPicker(false);
            if (d)
              setFilters({
                ...filters,
                endDate: d.toISOString().split("T")[0],
              });
          }}
        />
      )}
    </View>
  );

  /* ---------------- ROW ---------------- */

  const Row = ({ item }: { item: Invoice }) => (
    <View style={styles.row}>
      <View style={{ width: COLUMN_WIDTHS.invoice }}>
        <Text style={styles.bold}>{item.invoiceNumber}</Text>
        <Text style={styles.subText}>{item.customer?.name}</Text>
      </View>

      <Text style={[styles.cell, { width: COLUMN_WIDTHS.issueDate }]}>
        {new Date(item.issueDate).toLocaleDateString()}
      </Text>

      <Text style={[styles.cell, { width: COLUMN_WIDTHS.dueDate }]}>
        {new Date(item.dueDate).toLocaleDateString()}
      </Text>

      <TouchableOpacity
        style={[
          styles.badge,
          {
            backgroundColor:
              STATUS_OPTIONS.find((s) => s.key === item.status)?.color ||
              "#6b7280",
          },
        ]}
        onPress={() => {
          setSelectedInvoice(item);
          setStatusModalVisible(true);
        }}
      >
        <Text style={styles.badgeText}>
          {STATUS_OPTIONS.find((s) => s.key === item.status)?.label}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.cell, { width: COLUMN_WIDTHS.type }]}>
        {item.type}
      </Text>

      <Text style={[styles.cell, { width: COLUMN_WIDTHS.total }]}>
        ₹{item.totalAmount}
      </Text>

      <Text
        style={[
          styles.cell,
          { width: COLUMN_WIDTHS.balance },
          item.balanceDue > 0 ? styles.due : styles.paid,
        ]}
      >
        ₹{item.balanceDue}
      </Text>

      <View style={[styles.actions, { width: COLUMN_WIDTHS.actions }]}>
        <TouchableOpacity onPress={() => onEditInvoice(item)}>
          <Text style={styles.actionEdit}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <Text style={styles.actionDelete}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Filters />

      <ScrollView horizontal>
        <FlatList
          data={invoices}
          keyExtractor={(i) => i.id}
          renderItem={Row}
          ListEmptyComponent={
            <Text style={{ padding: 20 }}>No invoices found</Text>
          }
        />
      </ScrollView>

      {/* STATUS MODAL */}
      {statusModalVisible && selectedInvoice && (
        <Modal transparent animationType="fade">
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setStatusModalVisible(false)}
          >
            <View style={styles.modalContent}>
              {STATUS_OPTIONS.map((status) => (
                <TouchableOpacity
                  key={status.key}
                  style={styles.statusOption}
                  onPress={() => {
                    handleStatusChange(selectedInvoice.id, status.key);
                    setStatusModalVisible(false);
                  }}
                >
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: status.color },
                    ]}
                  >
                    <Text style={styles.statusBadgeText}>
                      {status.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
};

export default InvoiceList;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  filters: { padding: 10, backgroundColor: "#f9fafb" },

  headerRow: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },

  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    paddingVertical: 8,
  },

  cell: { padding: 10 },
  bold: { fontWeight: "600" },
  subText: { fontSize: 12, color: "#6b7280" },

  badge: {
    width: COLUMN_WIDTHS.status,
    padding: 6,
    margin: 6,
    borderRadius: 6,
    alignItems: "center",
  },

  badgeText: { color: "#fff", fontSize: 12 },
  due: { color: "#dc2626", fontWeight: "600" },
  paid: { color: "#16a34a", fontWeight: "600" },

  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },

  // actionEdit: { color: "#2563eb" },
 // actionDelete: { color: "#dc2626" },
   actionEdit: {
    backgroundColor: "#25eb60ff",
    color: "#ffffffff",
    paddingVertical: 5,
    paddingHorizontal: 7,
    borderRadius: 3,
  },
   actionDelete: {
    backgroundColor: "#f10909ff",
    color: "#ffffffff",
    paddingVertical: 5,
    paddingHorizontal: 7,
    borderRadius: 3,
  },

  dropdownWrapper: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    marginBottom: 8,
    backgroundColor: "#fff",
  },

  dateInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 10,
    marginBottom: 8,
    backgroundColor: "#fff",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContent: {
    width: 220,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
  },

  statusOption: { paddingVertical: 6 },

  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  statusBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});




// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   FlatList,
//   TouchableOpacity,
//   ScrollView,
//   TextInput,
//   ActivityIndicator,
//   StyleSheet,
// } from "react-native";
// import { useApi } from "../../hooks/useApi";
// import Toast from "react-native-toast-message";
// import { Invoice, Customer } from "../../types";

// interface InvoiceListProps {
//   onEditInvoice: (invoice: Invoice) => void;
//   onViewInvoice: (invoice: Invoice) => void;
//   refreshKey: number;
// }

// const InvoiceList: React.FC<InvoiceListProps> = ({
//   onEditInvoice,
//   onViewInvoice,
//   refreshKey,
// }) => {
//   const [invoices, setInvoices] = useState<Invoice[]>([]);
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [filters, setFilters] = useState({
//     customerId: "",
//     status: "all",
//     type: "all",
//     startDate: "",
//     endDate: "",
//   });

//   const { get, del, patch } = useApi<Invoice>();

//   const fetchInvoices = async () => {
//     setLoading(true);
//     try {
//       const query: any = {
//         ...(filters.customerId && { customerId: filters.customerId }),
//         ...(filters.status !== "all" && { status: filters.status }),
//         ...(filters.type !== "all" && { type: filters.type }),
//         ...(filters.startDate && { startDate: filters.startDate }),
//         ...(filters.endDate && { endDate: filters.endDate }),
//       };
//       const response = await get("/invoices", query);
//       setInvoices(response.data);
//     } catch (err: any) {
//       Toast.show({
//         type: "error",
//         text1: err?.message || "Failed to fetch invoices",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchCustomers = async () => {
//     try {
//       const res = await get("/customers", { limit: 100 });
//       setCustomers(res.data);
//     } catch (err) {
//       console.log("Failed to fetch customers");
//     }
//   };

//   useEffect(() => {
//     fetchCustomers();
//   }, []);

//   useEffect(() => {
//     fetchInvoices();
//   }, [refreshKey, filters]);

//   const handleDelete = async (id: string) => {
//     try {
//       await del(`/invoices/${id}`);
//       Toast.show({ type: "success", text1: "Invoice deleted ✅" });
//       fetchInvoices();
//     } catch (err: any) {
//       Toast.show({ type: "error", text1: err?.message || "Failed ❌" });
//     }
//   };

//   const handleStatusChange = async (invoiceId: string, newStatus: string) => {
//     try {
//       await patch(`/invoices/${invoiceId}/status`, { status: newStatus });
//       Toast.show({ type: "success", text1: "Status updated!" });
//       fetchInvoices();
//     } catch (err: any) {
//       Toast.show({ type: "error", text1: err?.message || "Failed to update" });
//     }
//   };

//   const renderFilters = () => (
//     <View style={styles.filterContainer}>
//       <TextInput
//         style={styles.filterInput}
//         placeholder="Customer ID"
//         value={filters.customerId}
//         onChangeText={(val) => setFilters({ ...filters, customerId: val })}
//       />
//       <TextInput
//         style={styles.filterInput}
//         placeholder="Status"
//         value={filters.status}
//         onChangeText={(val) => setFilters({ ...filters, status: val })}
//       />
//       <TextInput
//         style={styles.filterInput}
//         placeholder="Type"
//         value={filters.type}
//         onChangeText={(val) => setFilters({ ...filters, type: val })}
//       />
//       <TextInput
//         style={styles.filterInput}
//         placeholder="Start Date"
//         value={filters.startDate}
//         onChangeText={(val) => setFilters({ ...filters, startDate: val })}
//       />
//       <TextInput
//         style={styles.filterInput}
//         placeholder="End Date"
//         value={filters.endDate}
//         onChangeText={(val) => setFilters({ ...filters, endDate: val })}
//       />
//     </View>
//   );

//   const renderItem = ({ item }: { item: Invoice }) => (
//     <View style={styles.row}>
//       <View style={{ flex: 2 }}>
//         <Text style={styles.bold}>{item.invoiceNumber}</Text>
//         <Text>{item.customer?.name}</Text>
//       </View>
//       <Text style={{ flex: 1 }}>{new Date(item.issueDate).toLocaleDateString()}</Text>
//       <Text style={{ flex: 1 }}>{new Date(item.dueDate).toLocaleDateString()}</Text>
//       <Text style={{ flex: 1 }}>₹{item.totalAmount}</Text>
//       <Text style={{ flex: 1 }}>₹{item.balanceDue}</Text>
//       <TouchableOpacity
//         style={[styles.statusButton, { backgroundColor: "#3b82f6" }]}
//         onPress={() => handleStatusChange(item.id, item.status === "paid" ? "draft" : "paid")}
//       >
//         <Text style={styles.buttonText}>{item.status}</Text>
//       </TouchableOpacity>
//       <View style={{ flexDirection: "row", gap: 8 }}>
//         <TouchableOpacity style={styles.editBtn} onPress={() => onEditInvoice(item)}>
//           <Text style={styles.buttonText}>Edit</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
//           <Text style={styles.buttonText}>Delete</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   if (loading)
//     return (
//       <View style={styles.loading}>
//         <ActivityIndicator size="large" color="#3b82f6" />
//       </View>
//     );

//   return (
//     <ScrollView>
//       {renderFilters()}
//       <FlatList
//         data={invoices}
//         keyExtractor={(item) => item.id}
//         renderItem={renderItem}
//         ListEmptyComponent={
//           <View style={{ padding: 20, alignItems: "center" }}>
//             <Text>No invoices found</Text>
//           </View>
//         }
//       />
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   filterContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 12 },
//   filterInput: {
//     borderWidth: 1,
//     borderColor: "#d1d5db",
//     borderRadius: 6,
//     padding: 8,
//     minWidth: 100,
//     marginBottom: 8,
//   },
//   row: {
//     flexDirection: "row",
//     padding: 12,
//     borderBottomWidth: 1,
//     borderColor: "#e5e7eb",
//     alignItems: "center",
//   },
//   bold: { fontWeight: "bold" },
//   statusButton: {
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 6,
//   },
//   buttonText: { color: "#fff" },
//   editBtn: { backgroundColor: "#3b82f6", padding: 6, borderRadius: 6 },
//   deleteBtn: { backgroundColor: "#ef4444", padding: 6, borderRadius: 6 },
//   loading: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 40 },
// });

// export default InvoiceList;

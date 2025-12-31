import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import InvoiceList from "./InvoiceList";
import InvoiceForm from "./InvoiceForm";
import { Invoice } from "../../types";
import Toast from "react-native-toast-message";

const InvoicesScreen: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [refreshList, setRefreshList] = useState(0);

  const triggerRefresh = () => {
    setRefreshList((prev) => prev + 1);
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingInvoice(null);
  };

  const handleSuccess = () => {
    Toast.show({
      type: "success",
      text1: "Invoice saved successfully ✅",
    });
    handleCloseForm();
    triggerRefresh();
  };

  return (
    <DashboardLayout>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Invoices</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setIsFormOpen(true)}
          >
            <Text style={styles.addButtonText}>Create Invoice</Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        <InvoiceList
          onEditInvoice={handleEditInvoice}
          refreshTrigger={refreshList}
        />

        {/* Modal Form */}
        <Modal
          visible={isFormOpen}
          animationType="slide"
          transparent
          onRequestClose={handleCloseForm}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {editingInvoice ? "Edit Invoice" : "Create Invoice"}
              </Text>

              <InvoiceForm
                invoice={editingInvoice || undefined}
                onSuccess={handleSuccess}
                onCancel={handleCloseForm}
              />
            </View>
          </View>
        </Modal>
      </View>
    </DashboardLayout>
  );
};

export default InvoicesScreen;

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  addButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
});

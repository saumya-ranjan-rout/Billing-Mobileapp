import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import ProductList from "./ProductList";
import ProductForm from "./ProductForm";
import { Product } from "../../types";

const ProductsScreen: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [refreshList, setRefreshList] = useState(0);

  const triggerRefresh = () => {
    setRefreshList((prev) => prev + 1);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const handleSuccess = () => {
    handleCloseForm();
    triggerRefresh();
  };

  return (
    <DashboardLayout>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Products</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setIsFormOpen(true)}
          >
            <Text style={styles.addButtonText}>Add Product</Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        <ProductList
          onEditProduct={handleEditProduct}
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
                {editingProduct ? "Edit Product" : "Add Product"}
              </Text>

              <ProductForm
                product={editingProduct || undefined}
                onSuccess={handleSuccess}
                onCancel={handleCloseForm}
                onRefresh={triggerRefresh}
              />
            </View>
          </View>
        </Modal>
      </View>
    </DashboardLayout>
  );
};

export default ProductsScreen;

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

import React, { useState } from "react";
import { View, Text, StyleSheet, Modal } from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import ProfessionalRequestList from "./ProfessionalRequestList";
import ProfessionalRequestForm from "./ProfessionalRequestForm";

const ProfessionalRequestsScreen = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleCloseForm = () => {
    setIsFormOpen(false);
  };

  return (
    <DashboardLayout>
      <View style={styles.container}>
        {/* Page Title */}
        <Text style={styles.pageTitle}>Professional Requests</Text>

        {/* Form Card */}
        <View style={styles.card}>
          <ProfessionalRequestForm />
        </View>

        {/* List Card */}
        {/* <View style={styles.card}>
          <ProfessionalRequestList />
        </View> */}

        {/* LIST (scrollable area) */}
        <View style={styles.listWrapper}>
          <ProfessionalRequestList />
        </View>

        {/* Modal Form (if needed in future) */}
        <Modal
          visible={isFormOpen}
          animationType="slide"
          transparent
          onRequestClose={handleCloseForm}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Form</Text>
              {/* You can put a form component here if needed */}
            </View>
          </View>
        </Modal>
      </View>
    </DashboardLayout>
  );
};

export default ProfessionalRequestsScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
  listWrapper: {
    flex: 1,
    minHeight: 0,   // ⭐ REQUIRED FOR ANDROID SCROLL
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});

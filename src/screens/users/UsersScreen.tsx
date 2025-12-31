import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import UserList from "./UserList";
import UserForm from "./UserForm";
import { TouchableOpacity } from "react-native";

export default function UsersScreen() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [refreshList, setRefreshList] = useState(0);

  const triggerRefresh = () => setRefreshList((p) => p + 1);

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  const handleSuccess = () => {
    handleCloseForm();
    triggerRefresh();
  };

  return (
    <DashboardLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Users</Text>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setIsFormOpen(true)}
          >
            <Text style={styles.addButtonText}>Add User</Text>
          </TouchableOpacity>
        </View>

        <UserList
          onEditUser={handleEditUser}
          refreshTrigger={refreshList}
        />

        {/* Modal */}
        {isFormOpen && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {editingUser ? "Edit User" : "Add User"}
              </Text>

              <UserForm
                user={editingUser}
                onSuccess={handleSuccess}
                onCancel={handleCloseForm}
                onRefresh={triggerRefresh}
              />
            </View>
          </View>
        )}
      </View>
    </DashboardLayout>
  );
}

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
    fontWeight: "600",
  },
  addButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
});

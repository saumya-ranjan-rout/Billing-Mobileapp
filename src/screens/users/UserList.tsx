import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView
} from "react-native";
import { useApi } from "../../hooks/useApi";
import { User } from "../../types";

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface UserListProps {
  onEditUser: (user: User) => void;
  refreshTrigger?: number;
}

const UserList: React.FC<UserListProps> = ({
  onEditUser,
  refreshTrigger,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const { get, del } = useApi<PaginatedResponse<User>>();

  const fetchUsers = async () => {
    try {
      const res = await get(
        `/users?page=${pagination.page}&limit=${pagination.limit}`
      );
      setUsers(res.data);
      setPagination(res.pagination);
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, refreshTrigger]);

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete User",
      "Are you sure you want to delete this user?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await del(`/users/${id}`);
              Alert.alert("Success", "User deleted successfully");
              fetchUsers();
            } catch (e: any) {
              Alert.alert(
                "Error",
                e?.message || "Failed to delete user"
              );
            }
          },
        },
      ]
    );
  };

  const changePage = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

const renderItem = ({ item }: { item: User }) => (
  <View style={styles.row}>
    {/* NAME */}
    <View style={[styles.cell, styles.nameCol]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.firstName?.charAt(0)}
        </Text>
      </View>
      <View>
        <Text style={styles.name}>
          {item.firstName} {item.lastName}
        </Text>
        <Text style={styles.email}>{item.email}</Text>
      </View>
    </View>

    {/* ROLE */}
    <Text style={[styles.cell, styles.roleCol]}>
      {item.role.replace("_", " ").toUpperCase()}
    </Text>

    {/* STATUS */}
    <Text
      style={[
        styles.cell,
        styles.statusCol,
        item.status === "active"
          ? styles.active
          : item.status === "invited"
          ? styles.invited
          : styles.suspended,
      ]}
    >
      {item.status.toUpperCase()}
    </Text>

    {/* ACTIONS */}
    <View style={[styles.cell, styles.actionCol]}>
      <TouchableOpacity onPress={() => onEditUser(item)}>
        <Text style={styles.edit}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => handleDelete(item.id)}>
        <Text style={styles.delete}>Delete</Text>
      </TouchableOpacity>
    </View>
  </View>
);


  if (loading) {
    return <Text style={styles.loading}>Loading users...</Text>;
  }

 return (
  <View style={styles.container}>
    <ScrollView horizontal showsHorizontalScrollIndicator>
      <View style={styles.tableContainer}>
        {/* TABLE HEADER */}
        <View style={styles.headerRow}>
          <Text style={[styles.headerCell, styles.nameCol]}>Name</Text>
          <Text style={[styles.headerCell, styles.roleCol]}>Role</Text>
          <Text style={[styles.headerCell, styles.statusCol]}>Status</Text>
          <Text style={[styles.headerCell, styles.actionCol]}>Actions</Text>
        </View>

        {/* TABLE BODY */}
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.empty}>No users found</Text>
          }
        />
      </View>
    </ScrollView>

    {/* PAGINATION (outside scroll) */}
    {pagination.pages > 1 && (
      <View style={styles.pagination}>
        <TouchableOpacity
          disabled={pagination.page === 1}
          onPress={() => changePage(pagination.page - 1)}
        >
          <Text
            style={[
              styles.pageBtn,
              pagination.page === 1 && styles.disabled,
            ]}
          >
            Prev
          </Text>
        </TouchableOpacity>

        <Text style={styles.pageInfo}>
          {pagination.page} / {pagination.pages}
        </Text>

        <TouchableOpacity
          disabled={pagination.page === pagination.pages}
          onPress={() => changePage(pagination.page + 1)}
        >
          <Text
            style={[
              styles.pageBtn,
              pagination.page === pagination.pages &&
                styles.disabled,
            ]}
          >
            Next
          </Text>
        </TouchableOpacity>
      </View>
    )}
  </View>
);
};

export default UserList;




const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
  },
  loading: {
    textAlign: "center",
    marginTop: 20,
  },
  empty: {
    textAlign: "center",
    margin: 20,
    color: "#6B7280",
  },

  /* Header */


  avatar: {
    height: 32,
    width: 32,
    borderRadius: 16,
    backgroundColor: "#6366F1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
  },

  name: {
    fontWeight: "600",
  },
  email: {
    fontSize: 12,
    color: "#6B7280",
  },

  role: {
    fontSize: 12,
  },

  status: {
    fontSize: 12,
    fontWeight: "600",
  },
  active: { color: "#16A34A" },
  invited: { color: "#CA8A04" },
  suspended: { color: "#DC2626" },

  actions: {
    flexDirection: "row",
    gap: 10,
  },
  edit: {
    color: "#2563EB",
    fontWeight: "600",
  },
  delete: {
    color: "#DC2626",
    fontWeight: "600",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
  },
  pageBtn: {
    fontWeight: "600",
    color: "#2563EB",
  },
  disabled: {
    color: "#9CA3AF",
  },
  pageInfo: {
    fontWeight: "600",
  },
  tableContainer: {
  minWidth: 900,
  backgroundColor: "#fff",
},

nameCol: {
  width: 280,
  flexDirection: "row",
  alignItems: "center",
},
roleCol: {
  width: 180,
},
statusCol: {
  width: 140,
},
actionCol: {
  width: 200,
  flexDirection: "row",
  gap: 12,
},

headerRow: {
  flexDirection: "row",
  backgroundColor: "#F3F4F6",
  borderBottomWidth: 2,
  borderColor: "#E5E7EB",
  paddingVertical: 10,
},
headerCell: {
  fontWeight: "700",
  paddingHorizontal: 12,
},

row: {
  flexDirection: "row",
  paddingVertical: 12,
  borderBottomWidth: 1,
  borderColor: "#E5E7EB",
},
cell: {
  paddingHorizontal: 12,
},

});

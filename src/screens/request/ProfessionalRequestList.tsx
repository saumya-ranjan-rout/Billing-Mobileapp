import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Alert, FlatList } from "react-native";
import { useApi } from "../../hooks/useApi";

interface ProfessionalRequest {
  id: string;
  name: string;
  email: string;
  status: string;
  requestedBy: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  requestedTo: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

interface User {
  id: string;
  name: string;
}

const ProfessionalRequestList: React.FC = () => {
  const [requests, setRequests] = useState<ProfessionalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });

  const { get, patch, del } = useApi<any>();

  // Fetch requests
  const fetchRequests = useCallback(async () => {
    try {
      const queryParams = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      const res = await get(`/professional-requests?${queryParams}`);
      setRequests(res || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error: any) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  }, [get, pagination.page, pagination.limit]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await get("/auth/me");
        setUser(res.user);
      } catch (err) {
        console.error("Failed to fetch user", err);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await patch(`/professional-requests/${id}/status`, { status });
      fetchRequests();
    } catch (error: any) {
      console.error("Update failed:", error);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert("Delete Access", "Are you sure you want to delete this access?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await del(`/customers/${id}`);
            fetchRequests();
          } catch (error: any) {
            console.error("Delete failed:", error);
          }
        },
      },
    ]);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Pending":
        return "🟡 Pending";
      case "Approved":
        return "✅ Approved";
      case "Rejected":
        return "❌ Rejected";
      default:
        return status;
    }
  };

  // loader is used in the return thatswhy its commented
  // if (loading) {
  //   return <ActivityIndicator size="large" color="#2563EB" />;
  // }

  const renderItem = ({ item: req }: { item: ProfessionalRequest }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{req.name}</Text>
      <Text style={styles.email}>{req.email}</Text>

      <Text style={styles.label}>
        Requested By: {req.requestedBy.firstName} {req.requestedBy.lastName} ({req.requestedBy.role})
      </Text>

      <Text style={styles.label}>
        Requested To: {req.requestedTo.firstName} {req.requestedTo.lastName} ({req.requestedTo.role})
      </Text>

      <Text style={styles.status}>{getStatusLabel(req.status)}</Text>

      {req.status !== "Rejected" && (
        <View style={styles.actions}>
          {req.status !== "Approved" && user?.id !== req.requestedBy?.id && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: "green" }]}
              onPress={() => updateStatus(req.id, "Approved")}
            >
              <Text style={styles.buttonText}>Approve</Text>
            </TouchableOpacity>
          )}

          {req.status !== "Approved" && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: "red" }]}
              onPress={() => updateStatus(req.id, "Rejected")}
            >
              <Text style={styles.buttonText}>Reject</Text>
            </TouchableOpacity>
          )}

          {req.status === "Approved" && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: "orange" }]}
              onPress={() => handleDelete(req.id)}
            >
              <Text style={styles.buttonText}>Delete Access</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#2563EB" />
          ) : (
            <Text>No requests found</Text>
          )
        }
      />
    </View>
  );
};

// older one
// return (
//   <View>
//     {requests.length === 0 && <Text>No requests found</Text>}

//     {requests.map((req) => (
//       <View key={req.id} style={styles.card}>
//         <Text style={styles.name}>{req.name}</Text>
//         <Text style={styles.email}>{req.email}</Text>

//         <Text style={styles.label}>
//           Requested By: {req.requestedBy.firstName} {req.requestedBy.lastName} ({req.requestedBy.role})
//         </Text>
//         <Text style={styles.label}>
//           Requested To: {req.requestedTo.firstName} {req.requestedTo.lastName} ({req.requestedTo.role})
//         </Text>

//         <Text style={styles.status}>{getStatusLabel(req.status)}</Text>

//         {req.status !== "Rejected" && (
//           <View style={styles.actions}>
//             {req.status !== "Approved" && user?.id !== req.requestedBy?.id && (
//               <TouchableOpacity
//                 style={[styles.button, { backgroundColor: "green" }]}
//                 onPress={() => updateStatus(req.id, "Approved")}
//               >
//                 <Text style={styles.buttonText}>Approve</Text>
//               </TouchableOpacity>
//             )}
//             {req.status !== "Approved" && (
//               <TouchableOpacity
//                 style={[styles.button, { backgroundColor: "red" }]}
//                 onPress={() => updateStatus(req.id, "Rejected")}
//               >
//                 <Text style={styles.buttonText}>Reject</Text>
//               </TouchableOpacity>
//             )}
//             {req.status === "Approved" && (
//               <TouchableOpacity
//                 style={[styles.button, { backgroundColor: "orange" }]}
//                 onPress={() => handleDelete(req.id)}
//               >
//                 <Text style={styles.buttonText}>Delete Access</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         )}
//       </View>
//     ))}
//   </View>
// );

export default ProfessionalRequestList;
const styles = StyleSheet.create({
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
  name: { fontSize: 16, fontWeight: "700" },
  email: { fontSize: 14, color: "#555" },
  label: { fontSize: 14, color: "#333", marginTop: 4 },
  status: { fontSize: 14, fontWeight: "600", marginTop: 8 },
  actions: { flexDirection: "row", marginTop: 12, gap: 8 },
  button: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  buttonText: { color: "#fff", fontWeight: "600" },
});

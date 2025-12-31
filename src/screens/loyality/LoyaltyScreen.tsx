import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DashboardLayout from "../../layout/DashboardLayout";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";

// 🔹 RN versions of these components
import CustomerLoyaltyDashboard from "./CustomerLoyaltyDashboard";
import LoyaltySettings from "./LoyaltySettings";

interface ApiResponse {
  success?: boolean;
  data?: any[];
  summary?: any;
  recentTransactions?: any[];
  program?: any;
  error?: string;
}

const LoyaltyScreen: React.FC = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [loyaltyData, setLoyaltyData] = useState<any>(null);
  const [program, setProgram] = useState<any>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");

  const { get, post } = useApi<ApiResponse>();

  /* ---------------- Fetch Customers ---------------- */
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await get("/customers?limit=100");
        setCustomers(res.data || []);
      } catch (err: any) {
        Toast.show({
          type: "error",
          text1: err.message || "Failed to load customers",
        });
      }
    };
    fetchCustomers();
  }, []);

  /* ---------------- Fetch Loyalty Data ---------------- */
  const fetchLoyaltyData = async (customerId: string) => {
    if (!customerId) return;

    try {
      const res = await get(`/loyalty/customer/${customerId}/summary`);
      if (res.success) {
        setLoyaltyData({
          summary: res.summary,
          recentTransactions: res.recentTransactions,
          program: res.program,
        });
      } else {
        Toast.show({ type: "error", text1: res.error });
      }
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err.message || "Error fetching loyalty data",
      });
    }
  };

  useEffect(() => {
    if (selectedCustomerId) {
      fetchLoyaltyData(selectedCustomerId);
    }
  }, [selectedCustomerId]);

  /* ---------------- Program ---------------- */
  const fetchProgram = async () => {
    try {
      const res = await get("/loyalty/program");
      if (res.success) {
        setProgram(res.program);
      }
    } catch {
      Toast.show({ type: "error", text1: "Failed to load program" });
    }
  };

  const handleRedeem = async (amount: number) => {
    try {
      const res = await post("/loyalty/redeem-cashback", {
        customerId: selectedCustomerId,
        amount,
      });

      if (res.success) {
        Toast.show({
          type: "success",
          text1: `Redeemed ₹${amount}`,
        });
        fetchLoyaltyData(selectedCustomerId);
      } else {
        Toast.show({ type: "error", text1: res.error });
      }
    } catch {
      Toast.show({ type: "error", text1: "Redeem failed" });
    }
  };

  const openSettings = async () => {
    await fetchProgram();
    setIsSettingsOpen(true);
  };

  return (
    <DashboardLayout>
      <ScrollView contentContainerStyle={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Loyalty Program</Text>
          <TouchableOpacity style={styles.button} onPress={openSettings}>
            <Text style={styles.buttonText}>Program Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Customer Selector */}
        <Text style={styles.label}>Select Customer</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedCustomerId}
            onValueChange={(value) => setSelectedCustomerId(value)}
          >
            <Picker.Item label="-- Choose Customer --" value="" />
            {customers.map((c) => (
              <Picker.Item key={c.id} label={c.name} value={c.id} />
            ))}
          </Picker>
        </View>

        {/* Loyalty Dashboard */}
        {selectedCustomerId ? (
          loyaltyData ? (
            <CustomerLoyaltyDashboard
              loyaltyData={loyaltyData}
              onRedeem={handleRedeem}
            />
          ) : (
            <ActivityIndicator size="large" />
          )
        ) : (
          <Text style={styles.muted}>
            Please select a customer to view loyalty details
          </Text>
        )}

        {/* Settings Modal */}
        <Modal visible={isSettingsOpen} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Loyalty Program Settings</Text>

              {program ? (
                <LoyaltySettings
                  program={program}
                  onUpdate={() => {
                    fetchProgram();
                    setIsSettingsOpen(false);
                  }}
                  onCancel={() => setIsSettingsOpen(false)}
                />
              ) : (
                <ActivityIndicator size="large" />
              )}
            </View>
          </View>
        </Modal>

      </ScrollView>
    </DashboardLayout>
  );
};

export default LoyaltyScreen;



const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },

  /* Header */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },

  /* Picker */
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 20,
    overflow: "hidden",
  },

  /* States */
  muted: {
    color: "#6b7280",
    marginTop: 12,
  },

  /* Modal */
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

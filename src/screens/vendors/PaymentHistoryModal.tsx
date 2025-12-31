import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";

interface PaymentHistoryModalProps {
  vendor: any;
  visible: boolean;
  onClose: () => void;
}

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
  vendor,
  visible,
  onClose,
}) => {
  const { get } = useApi<any>();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!visible || !vendor) return;

    const fetchHistory = async () => {
      try {
        const res = await get(`/vendors/${vendor.id}/paymentHistory`);
        setHistory(res.PaymentHistory || []);
      } catch {
        Toast.show({
          type: "error",
          text1: "Failed to load payment history",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [vendor, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Title */}
          <Text style={styles.title}>Payment History</Text>

          {/* Scrollable payment list */}
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {loading && <ActivityIndicator size="large" color="#0000ff" />}

            {!loading && history.length === 0 && (
              <Text style={styles.noHistoryText}>
                No payment history found
              </Text>
            )}

            {!loading && history.length > 0 && (
              <View style={styles.paymentList}>
                {history.map((payment: any) => (
                  <View key={payment.id} style={styles.paymentCard}>
                    <View style={styles.paymentRow}>
                      <View>
                        <Text style={styles.amount}>
                          ₹{parseFloat(payment.amount).toFixed(2)}
                        </Text>
                        <Text style={styles.date}>
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text style={styles.method}>
                        {payment.method.toUpperCase()}
                      </Text>
                    </View>

                    {payment.notes && (
                      <Text style={styles.notes}>
                        Notes: {payment.notes}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Close button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#e0f2fe", // SAME as customer
    padding: 20,
    borderRadius: 16,
    width: "90%",
    maxHeight: "80%",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },
  scrollContainer: {
    paddingBottom: 10,
  },
  noHistoryText: {
    textAlign: "center",
    color: "#6b7280",
    paddingVertical: 20,
  },
  paymentList: {
    gap: 8,
  },
  paymentCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  amount: {
    fontWeight: "600",
  },
  date: {
    fontSize: 12,
    color: "#6b7280",
  },
  method: {
    fontSize: 12,
    fontWeight: "500",
  },
  notes: {
    marginTop: 6,
    fontSize: 12,
    color: "#374151",
  },
  buttonContainer: {
    marginTop: 12,
    alignItems: "flex-end",
  },
  closeButton: {
    backgroundColor: "#fca5a5",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  closeButtonText: {
    color: "#fff",
    fontWeight: "500",
  },
});

export default PaymentHistoryModal;

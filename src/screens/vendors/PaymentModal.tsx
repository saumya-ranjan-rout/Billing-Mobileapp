import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";

interface PaymentModalProps {
  vendor: any;
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PAYMENT_METHODS = [
  "cash",
  "bank_transfer",
  "cheque",
  "credit_card",
  "debit_card",
  "upi",
  "wallet",
  "other",
];

const PaymentModal: React.FC<PaymentModalProps> = ({
  vendor,
  visible,
  onClose,
  onSuccess,
}) => {
  const { post, get } = useApi<any>();

  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetchingBalance, setFetchingBalance] = useState(false);

  useEffect(() => {
    if (!visible || !vendor) return;

    const fetchBalance = async () => {
      setFetchingBalance(true);
      try {
        const res = await get(`/vendors/${vendor.id}/balance`);
        const bal = parseFloat(Number(res.balance || 0).toFixed(2));
        setBalance(bal);
        setAmount(bal.toString());
      } catch {
        Toast.show({ type: "error", text1: "Failed to fetch balance" });
      } finally {
        setFetchingBalance(false);
      }
    };

    fetchBalance();
  }, [vendor, visible]);

  const handleAmountChange = (text: string) => {
    const numeric = text.replace(/[^0-9.]/g, "");
    const value = parseFloat(numeric);

    if (numeric && value > balance) {
      Toast.show({
        type: "error",
        text1: "Amount cannot exceed outstanding balance",
      });
      setAmount("");
      return;
    }
    setAmount(numeric);
  };

  const handleSubmit = async () => {
    const numericAmount = parseFloat(amount);

    if (!amount || numericAmount <= 0 || isNaN(numericAmount)) {
      Toast.show({ type: "error", text1: "Please enter a valid amount" });
      return;
    }

    const status = numericAmount === balance ? "completed" : "partial";

    try {
      setLoading(true);

      const payload = {
        amount: numericAmount,
        method: paymentMethod,
        vendorId: vendor.id,
        tenantId: vendor.tenantId,
        paymentDate: new Date(),
        notes,
        status,
        paymentType: "expense",
      };

      await post("/vendors/payments", payload);

      Toast.show({
        type: "success",
        text1: "Payment recorded successfully 💰",
      });

      onSuccess();
    } catch {
      Toast.show({ type: "error", text1: "Payment failed ❌" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Record Payment</Text>

          {fetchingBalance ? (
            <ActivityIndicator size="large" color="#16a34a" />
          ) : (
            <>
              <Text style={styles.outstandingText}>
                Outstanding Amount: ₹{balance.toFixed(2)}
              </Text>

              {/* Payment Method */}
              <Text style={styles.label}>Payment Method</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={paymentMethod}
                  onValueChange={(val) => setPaymentMethod(val)}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <Picker.Item
                      key={m}
                      label={m.replace(/_/g, " ").toUpperCase()}
                      value={m}
                    />
                  ))}
                </Picker>
              </View>

              {/* Amount */}
              <Text style={styles.label}>Amount</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={handleAmountChange}
              />

              {/* Notes */}
              <Text style={styles.label}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={3}
                value={notes}
                onChangeText={setNotes}
              />
            </>
          )}

          {/* Footer Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.payButton}
              onPress={handleSubmit}
              disabled={loading || fetchingBalance}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.buttonText, { color: "#fff" }]}>Pay</Text>
              )}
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
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },
  outstandingText: {
    color: "#dc2626",
    fontWeight: "600",
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 10,
    marginBottom: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    gap: 8,
  },
  cancelButton: {
    backgroundColor: "#d1d5db",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  payButton: {
    backgroundColor: "#16a34a",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    fontWeight: "500",
  },
});

export default PaymentModal;

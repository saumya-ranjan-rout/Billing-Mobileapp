import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  Modal, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  ScrollView 
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useApi } from '../../hooks/useApi';
import Toast from "react-native-toast-message";
import { Customer } from '../../types';

// interface PaymentModalProps {
//   customer: any;
//   visible: boolean;
//   onClose: () => void;
//   onSuccess: () => void;
// }
interface PaymentModalProps {
  customer: Customer | null;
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
  customer,
  visible,
  onClose,
  onSuccess,
}) => {
  const { post, get } = useApi<any>();
  const [redeemStatus, setRedeemStatus] = useState<"redeem" | "redeemed">("redeem");
  const [paymentMethod, setPaymentMethod] = useState<string>("cash");
  const [amount, setAmount] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [loyaltyData, setLoyaltyData] = useState<any>(null);
  const [balance, setBalance] = useState(0);
  const [cashBack, setCashbackAmount] = useState(0);

  useEffect(() => {
  if (!visible || !customer) return;

  const fetchBalance = async () => {
    try {
      const res = await get(`/customers/${customer.id}/balance`);
      const bal = parseFloat(Number(res.balance || 0).toFixed(2));
      setBalance(bal);
      setAmount(bal);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLoyaltyData = async () => {
    try {
      const res = await get(`/loyalty/customer/${customer.id}/summary`);
      if (res.success) {
        setLoyaltyData(res);
      }
    } catch {
      Toast.show({ type: "error", text1: "Error fetching loyalty data" });
    }
  };

  fetchBalance();
  fetchLoyaltyData();
}, [customer, visible]);

const handleSubmit = async () => {
  if (!customer) return;
    if (!amount || amount <= 0) {
    //   toast.error("Please enter a valid amount.");
      Toast.show({ type: "error", text1: "Please enter a valid amount." });
      return;
    }

    if (amount > balance) {
    //   toast.error("Payment cannot be more than outstanding balance.");
    Toast.show({ type: "error", text1: "Payment cannot be more than outstanding balance." });
      setAmount(0);
      return;
    }

    const status = amount === balance ? "completed" : "partial";

    try {
      const payload = {
  amount,
  method: paymentMethod,
  customerId: customer.id,
  tenantId: customer.tenantId,
  paymentDate: new Date(),
  notes,
  status,
  paymentType: "income",
  cashBack,
};

      await post("/customers/payments", payload);

     // toast.success("Payment recorded successfully 💰");
      Toast.show({ type: "success", text1: "Payment recorded successfully 💰" });
      onSuccess();
    } catch (err: any) {
    //   toast.error(err.message || "Payment failed ❌");
    Toast.show({ type: "error", text1: "Payment failed ❌" });
    }
  };

  const toggleRedeem = () => {
    const newState = redeemStatus === "redeemed" ? "redeem" : "redeemed";
    setRedeemStatus(newState);

    const cashback = loyaltyData?.summary?.availableCashback || 0;
    setCashbackAmount(newState === "redeemed" ? cashback : 0);
    setAmount(newState === "redeemed" ? amount - cashback : balance);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Record Payment</Text>

          <ScrollView contentContainerStyle={styles.contentContainer}>
            <Text style={styles.outstandingText}>
              Outstanding Amount: ₹{balance}
            </Text>

            {/* Payment Method Picker */}
            <Text style={styles.label}>Payment Method</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={paymentMethod}
                onValueChange={(itemValue) => setPaymentMethod(itemValue)}
              >
                {PAYMENT_METHODS.map((method) => (
                  <Picker.Item
                    key={method}
                    label={method.replace("_", " ").toUpperCase()}
                    value={method}
                  />
                ))}
              </Picker>
            </View>

            {/* Redeem Cashback */}
            {loyaltyData?.summary?.availableCashback > 0 &&
             balance >= loyaltyData?.summary?.availableCashback && (
              <View style={styles.redeemContainer}>
                <TouchableOpacity
                  style={[
                    styles.redeemButton,
                    redeemStatus === "redeemed" ? styles.redeemed : styles.redeem,
                  ]}
                  onPress={toggleRedeem}
                >
                  <Text style={styles.redeemButtonText}>
                    {redeemStatus === "redeemed" ? "Redeemed" : "Redeem"}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.cashbackText}>
                  (₹{loyaltyData?.summary?.availableCashback})
                </Text>
              </View>
            )}

            {/* Amount Input */}
            <Text style={styles.label}>Amount</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={amount.toString()}
              onChangeText={(text) => {
                const value = Number(text);
                if (value > balance) {
                //   toast.error("Amount cannot exceed outstanding balance.");
                  Toast.show({ type: "error", text1: "Amount cannot exceed outstanding balance." });
                  setAmount(0);
                  return;
                }
                setAmount(value);
              }}
            />

            {/* Notes Input */}
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </ScrollView>

          {/* Footer Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.payButton} onPress={handleSubmit}>
              <Text style={[styles.buttonText, { color: "#fff" }]}>Pay</Text>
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
    maxHeight: "80%",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },
  contentContainer: {
    paddingBottom: 10,
  },
  outstandingText: {
    color: "#dc2626",
    fontWeight: "600",
    marginBottom: 10,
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
  redeemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  redeemButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  redeem: {
    backgroundColor: "#2563eb",
  },
  redeemed: {
    backgroundColor: "#16a34a",
  },
  redeemButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  cashbackText: {
    marginLeft: 8,
    fontSize: 12,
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

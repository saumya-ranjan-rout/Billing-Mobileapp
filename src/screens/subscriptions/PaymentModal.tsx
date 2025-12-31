import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import RazorpayCheckout from "react-native-razorpay";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";
import { RAZORPAY_KEY_ID } from '@env'

interface PaymentModalProps {
  order: {
    id: string;
    amount: number;
    currency: string;
  };
  paymentId: string;
  onSuccess: () => void;
  onClose: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  order,
  paymentId,
  onSuccess,
  onClose,
}) => {
  const { post } = useApi<any>();

  useEffect(() => {
    openRazorpay();
  }, []);

  const openRazorpay = () => {
    const options = {
      key: RAZORPAY_KEY_ID, // 🔴 move to env later
      amount: order.amount,
      currency: order.currency,
      name: "BillingSoftware SaaS",
      description: "Subscription Payment",
      order_id: order.id,
      theme: { color: "#4f46e5" },
    };

    RazorpayCheckout.open(options)
      .then(async (response: any) => {
        try {
          const result = await post(
            "/subscriptions/payment/success",
            {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              payment_id: paymentId,
            }
          );

          if (result?.success) {
            Toast.show({
              type: "success",
              text1: "Payment successful 🎉",
            });
            onSuccess();
          } else {
            Toast.show({
              type: "error",
              text1: result?.message || "Payment verification failed",
            });
            onClose();
          }
        } catch (err) {
          Toast.show({
            type: "error",
            text1: "Error processing payment",
          });
          onClose();
        }
      })
      .catch(() => {
        Toast.show({
          type: "error",
          text1: "Payment cancelled",
        });
        onClose();
      });
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4f46e5" />
      <Text style={styles.title}>Redirecting to Razorpay...</Text>
      <Text style={styles.amount}>
        Preparing secure payment of ₹{(order.amount / 100).toFixed(2)}
      </Text>

      <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
};

export default PaymentModal;

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 24,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 12,
  },
  amount: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 6,
  },
  cancelBtn: {
    marginTop: 20,
  },
  cancelText: {
    color: "#ef4444",
    fontWeight: "600",
  },
});

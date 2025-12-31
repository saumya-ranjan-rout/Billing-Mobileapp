import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";

import SubscriptionPlans from "./SubscriptionPlans";
import PaymentModal from "./PaymentModal";

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: string;
  maxTenants: number;
  maxBusinesses: number;
  maxUsers: number;
  features: string[];
  isActive: boolean;
}

const SubscriptionScreen: React.FC = () => {
  const { get, post } = useApi<any>();

  const [plans, setPlans] = useState<Plan[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [currentPlan, setCurrentPlan] = useState<any | null>(null);

  const [loading, setLoading] = useState(false);

  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [order, setOrder] = useState<{
    id: string;
    amount: number;
    currency: string;
  } | null>(null);
  const [paymentId, setPaymentId] = useState("");

  /* ---------------- Fetch Plans ---------------- */
  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await get("/subscriptions/plans");

      if (response?.success) {
        const result = response.data || {};
        setPlans(result.plans || []);
        setHistory(result.history || []);
        setCurrentPlan(result.currentPlan || null);
      } else {
        Toast.show({
          type: "error",
          text1: response?.message || "Failed to load plans",
        });
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: error?.message || "Failed to load plans",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  /* ---------------- Subscribe ---------------- */
  const handleSubscribe = async (planId: string) => {
    try {
      setLoading(true);

      const data = await post("/subscriptions/create-order", { planId });

      if (!data?.orderId) throw new Error("Invalid order response");

      setOrder({
        id: data.orderId,
        amount: data.amount,
        currency: data.currency,
      });

      setPaymentId(data.paymentId || "");
      setIsPaymentOpen(true);
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1:
          error?.response?.data?.error ||
          error?.message ||
          "Payment failed",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Payment Success ---------------- */
  const handlePaymentSuccess = async () => {
    setIsPaymentOpen(false);
    Toast.show({ type: "success", text1: "Payment successful 🎉" });
    fetchPlans();
  };

  return (
    <DashboardLayout>
      <View style={styles.container}>
        {/* Header (same pattern as CustomersScreen) */}
        <View style={styles.header}>
          <Text style={styles.title}>Subscription Plans</Text>
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <SubscriptionPlans
            plans={plans}
            currentPlan={currentPlan}
            history={history}
            onSubscribe={handleSubscribe}
            isLoading={loading}
          />
        )}

        {/* Payment Modal */}
        <Modal
          visible={isPaymentOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsPaymentOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {order && (
                <PaymentModal
                  order={order}
                  paymentId={paymentId}
                  onClose={() => setIsPaymentOpen(false)}
                  onSuccess={handlePaymentSuccess}
                />
              )}
            </View>
          </View>
        </Modal>
      </View>
    </DashboardLayout>
  );
};

export default SubscriptionScreen;

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
});

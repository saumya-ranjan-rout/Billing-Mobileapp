import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";
import PaymentModal from "./PaymentModal";
import Icon from "react-native-vector-icons/Feather";

interface Props {
  plans: any[];
  currentPlan: any;
  history?: any[];
  isLoading?: boolean;
}

const SubscriptionPlans: React.FC<Props> = ({
  plans,
  currentPlan,
  history = [],
  isLoading = false,
}) => {
  const { post } = useApi<any>();
  const [isPaymentOpen, setPaymentOpen] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);

  const handleSubscribe = async (planId: string) => {
    try {
      Toast.show({ type: "info", text1: "Creating order..." });

      const res = await post("/subscriptions/create-order", { planId });

      if (!res?.success) {
        Toast.show({
          type: "error",
          text1: res?.message || "Failed to create order",
        });
        return;
      }

      if (res.data.freeTrial) {
        Toast.show({
          type: "success",
          text1: res.data.message || "Free trial activated",
        });
        return;
      }

      setOrder({
        id: res.data.orderId,
        amount: res.data.amount,
        currency: res.data.currency,
      });
      setPaymentId(res.data.paymentId);
      setPaymentOpen(true);
    } catch {
      Toast.show({ type: "error", text1: "Error creating order" });
    }
  };

  const handlePaymentSuccess = () => {
    setPaymentOpen(false);
    Toast.show({ type: "success", text1: "Subscription activated 🎉" });
  };

  const renderPlan = ({ item: plan }: any) => {
    const disabled =
      isLoading ||
      currentPlan?.planId === plan.id ||
      (Number(plan.price) === 0 && history.length > 0);

    return (
      <View style={styles.card}>
        <Text style={styles.planName}>{plan.name}</Text>
        <Text style={styles.description}>{plan.description}</Text>

        <Text style={styles.price}>
          ₹{plan.price}
          <Text style={styles.cycle}>
            {" "}
            /
            {plan.billingCycle === "yearly"
              ? "year"
              : plan.billingCycle === "monthly"
              ? "month"
              : plan.billingCycle === "weekly"
              ? "week"
              : "5 days"}
          </Text>
        </Text>

        {plan.features.map((f: string, i: number) => (
          <View key={i} style={styles.featureRow}>
            <Icon name="check" size={16} color="#16a34a" />
            <Text style={styles.featureText}>{f}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.button, disabled && styles.buttonDisabled]}
          disabled={disabled}
          onPress={() => handleSubscribe(plan.id)}
        >
          <Text style={styles.buttonText}>
            {currentPlan?.planId === plan.id
              ? "Current Plan"
              : Number(plan.price) === 0 && history.length > 0
              ? "Free Trial Unavailable"
              : "Subscribe Now"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* Current Plan */}
      <Text style={styles.sectionTitle}>Your Subscription</Text>

      {currentPlan ? (
        <View style={styles.currentPlanCard}>
          <Text style={styles.planName}>{currentPlan.planName}</Text>
          <Text style={styles.muted}>
            Expires:{" "}
            {currentPlan.endDate
              ? new Date(currentPlan.endDate).toLocaleDateString()
              : "—"}
          </Text>
        </View>
      ) : (
        <Text style={styles.muted}>No active subscription.</Text>
      )}

      {/* Plans */}
      <Text style={styles.sectionTitle}>Available Plans</Text>

      {isLoading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={plans}
          keyExtractor={(item) => item.id}
          renderItem={renderPlan}
          scrollEnabled={false}   // 🔥 IMPORTANT
        />
      )}

      {/* History */}
      <Text style={styles.sectionTitle}>Subscription History</Text>

      {history.length === 0 ? (
        <Text style={styles.muted}>No subscription history found.</Text>
      ) : (
        history.map((entry: any) => (
          <View key={entry.id} style={styles.historyCard}>
            <View>
              <Text style={styles.planName}>{entry.planName}</Text>
              <Text style={styles.muted}>
                {entry.startDate
                  ? new Date(entry.startDate).toLocaleDateString()
                  : "—"}{" "}
                —{" "}
                {entry.endDate
                  ? new Date(entry.endDate).toLocaleDateString()
                  : "—"}
              </Text>
            </View>

            <Text
              style={[
                styles.badge,
                entry.status === "active"
                  ? styles.badgeSuccess
                  : entry.status === "expired"
                  ? styles.badgeDanger
                  : styles.badgeWarning,
              ]}
            >
              {entry.status?.toUpperCase()}
            </Text>
          </View>
        ))
      )}

      {/* Payment Modal */}
      <Modal visible={isPaymentOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {order && paymentId && (
              <PaymentModal
                order={order}
                paymentId={paymentId}
                onClose={() => setPaymentOpen(false)}
                onSuccess={handlePaymentSuccess}
              />
            )}
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
};

export default SubscriptionPlans;

const styles = StyleSheet.create({
  container: { padding: 16 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginVertical: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  currentPlanCard: {
    backgroundColor: "#eef2ff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
  },
  planName: { fontSize: 18, fontWeight: "700" },
  description: { color: "#6b7280", marginVertical: 6 },
  price: { fontSize: 28, fontWeight: "800", marginVertical: 8 },
  cycle: { fontSize: 14, color: "#6b7280" },
  featureRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  featureText: { marginLeft: 8 },
  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 14,
  },
  buttonDisabled: { backgroundColor: "#9ca3af" },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700",
  },
  muted: { color: "#6b7280", marginBottom: 10 },
  historyCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontWeight: "700",
    color: "#fff",
  },
  badgeSuccess: { backgroundColor: "#16a34a" },
  badgeDanger: { backgroundColor: "#dc2626" },
  badgeWarning: { backgroundColor: "#f59e0b" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
});

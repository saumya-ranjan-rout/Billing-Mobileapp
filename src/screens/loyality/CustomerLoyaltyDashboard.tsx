import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

interface CustomerLoyaltyDashboardProps {
  loyaltyData: any;
  onRedeem: (amount: number) => void;
}

const CustomerLoyaltyDashboard: React.FC<CustomerLoyaltyDashboardProps> = ({
  loyaltyData,
  onRedeem,
}) => {
  const { summary, recentTransactions, program } = loyaltyData;

  const getTierStyle = (tier: string) => {
    switch (tier) {
      case "bronze":
        return styles.tierBronze;
      case "silver":
        return styles.tierSilver;
      case "gold":
        return styles.tierGold;
      case "platinum":
        return styles.tierPlatinum;
      default:
        return styles.tierDefault;
    }
  };

  return (
    <View style={styles.container}>

      {/* Summary Card */}
      <View style={styles.card}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.amount, styles.blue]}>
              ₹{summary?.availableCashback || 0}
            </Text>
            <Text style={styles.label}>Available Cashback</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={[styles.amount, styles.green]}>
              ₹{summary?.totalCashbackEarned || 0}
            </Text>
            <Text style={styles.label}>Total Earned</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={[styles.amount, styles.purple]}>
              ₹{summary?.totalAmountSpent || 0}
            </Text>
            <Text style={styles.label}>Total Spent</Text>
          </View>

          <View style={styles.summaryItem}>
            <View style={[styles.tierBadge, getTierStyle(summary?.currentTier)]}>
              <Text style={styles.tierText}>
                {summary?.currentTier?.toUpperCase() || "-"}
              </Text>
            </View>
            <Text style={styles.label}>Current Tier</Text>
          </View>
        </View>

        {summary?.availableCashback > 0 && (
          <TouchableOpacity
            style={styles.redeemButton}
            onPress={() => onRedeem(summary.availableCashback)}
          >
            <Text style={styles.redeemText}>Redeem Cashback</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Program Info */}
      {program && (
        <View style={styles.programCard}>
          <Text style={styles.programTitle}>Current Program</Text>
          <Text style={styles.programText}>
            {program.cashbackPercentage}% cashback on purchases above ₹
            {program.minimumPurchaseAmount}
          </Text>

          {program.maximumCashbackAmount && (
            <Text style={styles.programSubText}>
              Maximum cashback: ₹{program.maximumCashbackAmount} per transaction
            </Text>
          )}
        </View>
      )}

      {/* Recent Transactions */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>

        {recentTransactions?.length > 0 ? (
          recentTransactions.map((tx: any) => (
            // <View key={tx.id} style={styles.transactionRow}>
            //   <View>
            //     <Text style={styles.transactionText}>
            //       {tx.description}
            //     </Text>
            //     <Text style={styles.transactionDate}>
            //       {new Date(tx.createdAt).toLocaleDateString()}
            //     </Text>
            //   </View>

            //   <Text
            //     style={[
            //       styles.transactionAmount,
            //       tx.cashbackAmount > 0
            //         ? styles.green
            //         : styles.red,
            //     ]}
            //   >
            //     {tx.cashbackAmount > 0 ? "+" : ""}
            //     {tx.cashbackAmount}
            //   </Text>
            // </View>
            <View key={tx.id} style={styles.transactionRow}>
  <View style={styles.transactionLeft}>
    <Text
      style={styles.transactionText}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {tx.description}
    </Text>
    <Text style={styles.transactionDate}>
      {new Date(tx.createdAt).toLocaleDateString()}
    </Text>
  </View>

  <Text
    style={[
      styles.transactionAmount,
      tx.cashbackAmount > 0 ? styles.green : styles.red,
    ]}
  >
    {tx.cashbackAmount > 0 ? "+" : ""}
    {tx.cashbackAmount}
  </Text>
</View>

          ))
        ) : (
          <Text style={styles.emptyText}>No transactions yet</Text>
        )}
      </View>

    </View>
  );
};

export default CustomerLoyaltyDashboard;
const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },

  // card: {
  //   backgroundColor: "#fff",
  //   padding: 16,
  //   borderRadius: 10,
  //   marginBottom: 16,
  //   elevation: 2,
  // },
card: {
  backgroundColor: "#fff",
  padding: 16,
  borderRadius: 10,
  marginBottom: 16,
  elevation: 2,
  overflow: "hidden", // 👈 VERY IMPORTANT
},

  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  summaryItem: {
    width: "48%",
    alignItems: "center",
    marginBottom: 12,
  },

  amount: {
    fontSize: 22,
    fontWeight: "700",
  },

  label: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4,
  },

  redeemButton: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#2563EB",
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: "center",
    paddingHorizontal: 16,
  },

  redeemText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  /* Tier Badges */
  tierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tierText: {
    fontSize: 12,
    fontWeight: "700",
  },
  tierBronze: {
    backgroundColor: "#FEF3C7",
  },
  tierSilver: {
    backgroundColor: "#F3F4F6",
  },
  tierGold: {
    backgroundColor: "#FEF9C3",
  },
  tierPlatinum: {
    backgroundColor: "#DBEAFE",
  },
  tierDefault: {
    backgroundColor: "#E5E7EB",
  },

  /* Program */
  programCard: {
    backgroundColor: "#EFF6FF",
    padding: 14,
    borderRadius: 8,
    marginBottom: 16,
  },
  programTitle: {
    fontWeight: "700",
    color: "#1E3A8A",
    marginBottom: 4,
  },
  programText: {
    fontSize: 13,
    color: "#1D4ED8",
  },
  programSubText: {
    fontSize: 11,
    color: "#2563EB",
    marginTop: 4,
  },

  /* Transactions */
  sectionTitle: {
    fontWeight: "700",
    marginBottom: 12,
  },
  // transactionRow: {
  //   flexDirection: "row",
  //   justifyContent: "space-between",
  //   alignItems: "center",
  //   borderBottomWidth: 1,
  //   borderBottomColor: "#E5E7EB",
  //   paddingVertical: 8,
  // },
transactionRow: {
  flexDirection: "row",
  alignItems: "center",
  borderBottomWidth: 1,
  borderBottomColor: "#E5E7EB",
  paddingVertical: 8,
  width: "100%", // 👈 force row to stay inside card
},

transactionLeft: {
  flex: 1,
  paddingRight: 12,
},


transactionAmount: {
  fontWeight: "700",
  minWidth: 50,     // fixed space
  textAlign: "right",
  flexShrink: 0,   // 👈 prevents shrinking & overflow
},

  transactionText: {
    fontSize: 13,
  },
  transactionDate: {
    fontSize: 11,
    color: "#6b7280",
  },
  // transactionAmount: {
  //   fontWeight: "700",
  // },
  emptyText: {
    textAlign: "center",
    color: "#6b7280",
    marginVertical: 12,
  },

  /* Colors */
  blue: { color: "#2563EB" },
  green: { color: "#16A34A" },
  purple: { color: "#7C3AED" },
  red: { color: "#DC2626" },
});

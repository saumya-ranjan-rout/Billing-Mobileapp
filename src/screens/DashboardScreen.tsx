import React, { useEffect, useState } from "react";
import { View, ScrollView, RefreshControl, ActivityIndicator, StyleSheet, Text } from "react-native";
import DashboardLayout from "../layout/DashboardLayout";
import MetricCard from "../cards/MetricCard";
import RecentInvoices from "./invoices/RecentInvoices";
import RecentCustomers from "./customers/RecentCustomers";
import { LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import { useApi } from "../hooks/useApi";

const screenWidth = Dimensions.get("window").width;

export default function DashboardScreen({ navigation }: any) {
  const { get } = useApi<any>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await get("/dashboard");
      setData(res);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetch();
    setRefreshing(false);
  };

  const chartData = () => {
    if (!data?.recentInvoices?.length) return null;
    const grouped: any = {};
    data.recentInvoices.forEach((inv: any) => {
      const d = new Date(inv.date);
      const key = `${d.getDate()} ${d.toLocaleString(undefined, { month: "short" })}`;
      grouped[key] = (grouped[key] || 0) + (inv.amount || 0);
    });
    const labels = Object.keys(grouped);
    const values = labels.map((l) => grouped[l]);
    return { labels, values };
  };

  const c = chartData();

  return (
<DashboardLayout navigation={navigation}>
      <ScrollView contentContainerStyle={{ padding: 16 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {loading && !data ? (
          <ActivityIndicator size="large" />
        ) : (
          <>
            <View style={styles.metricsRow}>
              <MetricCard title="Total Revenue" value={`₹${(data?.totalRevenue || 0).toLocaleString()}`} />
              <MetricCard title="New Customers" value={data?.newCustomers || 0} />
            </View>

            <View style={styles.metricsRow}>
              <MetricCard title="Pending Invoices" value={data?.pendingInvoices || 0} />
              <MetricCard title="Paid Invoices" value={data?.paidInvoices || 0} />
            </View>

            <RecentInvoices invoices={data?.recentInvoices || []} />
            <RecentCustomers customers={data?.recentCustomers || []} />

            <View style={{ backgroundColor: "#fff", padding: 12, borderRadius: 10 }}>
              <Text style={{ fontWeight: "700", marginBottom: 8 }}>Revenue Overview</Text>
              {c ? (
                <LineChart
                  data={{ labels: c.labels.map((l: string) => (l.length > 6 ? l.slice(0, 6) : l)), datasets: [{ data: c.values }] }}
                  width={screenWidth - 32}
                  height={220}
                  yAxisLabel="₹"
                  chartConfig={{
                    backgroundGradientFrom: "#fff",
                    backgroundGradientTo: "#fff",
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(59,130,246, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(99,99,99, ${opacity})`,
                  }}
                  bezier
                  style={{ borderRadius: 8 }}
                />
              ) : (
                <Text style={{ color: "#888" }}>No revenue data available</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({ metricsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 } });





// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   ActivityIndicator,
//   TouchableOpacity,
// } from "react-native";
// import { useApi } from "../hooks/useApi";
// import MetricCard from "../cards/MetricCard";
// import { useNavigation } from "@react-navigation/native";

// // Use react-native-vector-icons instead of lucide-react
// import Icon from "react-native-vector-icons/Feather";

// interface Invoice {
//   id: string;
//   invoiceNumber: string;
//   customerName: string;
//   amount: number;
//   status: "paid" | "pending" | "overdue";
//   date: string;
// }

// interface Customer {
//   id: string;
//   name: string;
//   email: string;
//   joinedDate: string;
// }

// interface DashboardData {
//   totalRevenue: number;
//   newCustomers: number;
//   pendingInvoices: number;
//   paidInvoices: number;
//   recentInvoices: Invoice[];
//   recentCustomers: Customer[];
// }

// const DashboardScreen = () => {
//   const navigation = useNavigation();
//   const { data, loading, error, get } = useApi<DashboardData>();
//   const [lastUpdated, setLastUpdated] = useState("");

//   const fetchDashboardData = async () => {
//     try {
//       await get("/api/dashboard");
//       setLastUpdated(new Date().toLocaleTimeString());
//     } catch (e) {
//       console.log(e);
//     }
//   };

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#2563eb" />
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={styles.center}>
//         <Text style={styles.errorTitle}>Error Loading Dashboard</Text>
//         <Text style={styles.errorText}>{error}</Text>

//         <TouchableOpacity style={styles.retryBtn} onPress={fetchDashboardData}>
//           <Icon name="refresh-cw" size={16} color="#fff" />
//           <Text style={styles.retryText}>Try Again</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   const dashboard = data || {
//     totalRevenue: 0,
//     newCustomers: 0,
//     pendingInvoices: 0,
//     paidInvoices: 0,
//     recentInvoices: [],
//     recentCustomers: [],
//   };

//   return (
//     <ScrollView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.title}>Dashboard</Text>
//           {lastUpdated ? (
//             <Text style={styles.subtitle}>Last updated: {lastUpdated}</Text>
//           ) : null}
//         </View>

//         <TouchableOpacity style={styles.refreshBtn} onPress={fetchDashboardData}>
//           <Icon name="refresh-cw" size={16} color="#374151" />
//           <Text style={styles.refreshText}>Refresh</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Metric Cards */}
//       <View style={styles.grid}>
//         <MetricCard
//           title="Total Revenue"
//           value={`₹${dashboard.totalRevenue.toLocaleString()}`}
//           icon="dollar-sign"
//           color="#2563eb"
//         />
//         <MetricCard
//           title="New Customers"
//           value={dashboard.newCustomers}
//           icon="users"
//           color="#16a34a"
//         />
//         <MetricCard
//           title="Pending Invoices"
//           value={dashboard.pendingInvoices}
//           icon="file-text"
//           color="#ca8a04"
//         />
//         <MetricCard
//           title="Paid Invoices"
//           value={dashboard.paidInvoices}
//           icon="trending-up"
//           color="#2563eb"
//         />
//       </View>

//       {/* Recent Invoices */}
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <Text style={styles.cardTitle}>Recent Invoices</Text>
//           <TouchableOpacity onPress={() => navigation.navigate("Invoices" as never)}>
//             <Text style={styles.link}>View all</Text>
//           </TouchableOpacity>
//         </View>

//         {dashboard.recentInvoices.map((inv) => (
//           <View key={inv.id} style={styles.row}>
//             <View>
//               <Text style={styles.bold}>{inv.invoiceNumber}</Text>
//               <Text style={styles.muted}>{inv.customerName}</Text>
//             </View>

//             <View style={{ alignItems: "flex-end" }}>
//               <Text style={styles.bold}>₹{inv.amount}</Text>
//               <Text
//                 style={[
//                   styles.status,
//                   inv.status === "paid"
//                     ? styles.paid
//                     : inv.status === "pending"
//                     ? styles.pending
//                     : styles.overdue,
//                 ]}
//               >
//                 {inv.status}
//               </Text>
//             </View>
//           </View>
//         ))}
//       </View>

//       {/* Recent Customers */}
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <Text style={styles.cardTitle}>Recent Customers</Text>
//           <TouchableOpacity onPress={() => navigation.navigate("Customers" as never)}>
//             <Text style={styles.link}>View all</Text>
//           </TouchableOpacity>
//         </View>

//         {dashboard.recentCustomers.map((cust) => (
//           <View key={cust.id} style={styles.row}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>
//                 {cust.name.charAt(0)}
//               </Text>
//             </View>

//             <View style={{ marginLeft: 12 }}>
//               <Text style={styles.bold}>{cust.name}</Text>
//               <Text style={styles.muted}>{cust.email}</Text>
//             </View>

//             <Text style={styles.mutedRight}>
//               Joined {new Date(cust.joinedDate).toLocaleDateString()}
//             </Text>
//           </View>
//         ))}
//       </View>

//       {/* Chart note */}
//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Revenue Overview</Text>
//         <Text style={styles.muted}>
//           📊 Charts in React Native require libraries like
//           react-native-chart-kit or victory-native.
//         </Text>
//       </View>
//     </ScrollView>
//   );
// };

// export default DashboardScreen;


// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 16 },
//   header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
//   title: { fontSize: 24, fontWeight: "700" },
//   subtitle: { color: "#6b7280", fontSize: 14 },
//   grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 16 },
//   card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 16 },
//   cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8, alignItems: "center" },
//   cardTitle: { fontSize: 18, fontWeight: "600" },
//   link: { color: "#2563eb", fontWeight: "500" },
//   row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
//   bold: { fontWeight: "600" },
//   muted: { color: "#6b7280" },
//   mutedRight: { color: "#6b7280", textAlign: "right" },
//   status: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 12, fontSize: 12, fontWeight: "500" },
//   paid: { backgroundColor: "#d1fae5", color: "#065f46" },
//   pending: { backgroundColor: "#fef3c7", color: "#92400e" },
//   overdue: { backgroundColor: "#fee2e2", color: "#991b1b" },
//   avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#e5e7eb", justifyContent: "center", alignItems: "center" },
//   avatarText: { fontWeight: "600", color: "#374151" },
//   refreshBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#f3f4f6", padding: 8, borderRadius: 8 },
//   refreshText: { marginLeft: 6, color: "#374151", fontWeight: "500" },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
//   errorTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
//   errorText: { fontSize: 14, color: "#ef4444", marginBottom: 12 },
//   retryBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#2563eb", padding: 10, borderRadius: 8 },
//   retryText: { color: "#fff", marginLeft: 8, fontWeight: "500" },
//   rowRight: { alignItems: "flex-end" },
//   marginLeft12: { marginLeft: 12 },
// });

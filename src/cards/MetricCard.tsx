import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function MetricCard({ title, value }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", padding: 12, borderRadius: 10, width: "48%", marginBottom: 12 },
  title: { color: "#666" },
  value: { fontSize: 18, fontWeight: "700", marginTop: 6 },
});




// import React from "react";
// import { View, Text, StyleSheet } from "react-native";
// import Icon from "react-native-vector-icons/Feather";

// interface Props {
//   title: string;
//   value: string | number;
//   icon: string;
//   color: string;
// }

// const MetricCard = ({ title, value, icon, color }: Props) => {
//   return (
//     <View style={styles.card}>
//       <Icon name={icon} size={22} color={color} />
//       <Text style={styles.value}>{value}</Text>
//       <Text style={styles.title}>{title}</Text>
//     </View>
//   );
// };

// export default MetricCard;

// const styles = StyleSheet.create({
//   card: {
//     flex: 1,
//     backgroundColor: "#fff",
//     padding: 16,
//     borderRadius: 12,
//     marginBottom: 12,
//     elevation: 2,
//   },
//   value: {
//     fontSize: 20,
//     fontWeight: "700",
//     marginTop: 8,
//   },
//   title: {
//     color: "#6b7280",
//     marginTop: 4,
//   },
// });


import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import { useApi } from "../hooks/useApi";
import { useAppDispatch } from "../store/hooks";
import { logout } from "../features/auth/authSlice";

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const navigation: any = useNavigation();
  const dispatch = useAppDispatch();
  const [userName, setUserName] = useState("");
  const { get } = useApi<any>();

  useEffect(() => {
    (async () => {
      try {
        const res = await get("/auth/me");
        if (res?.user) {
          setUserName(res.user.firstName || "");
        }
      } catch {}
    })();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            dispatch(logout());

            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <TouchableOpacity onPress={onMenuClick} style={styles.menuBtn}>
          <Icon name="menu" size={22} />
        </TouchableOpacity>
        <Text style={styles.title}>Dashboard</Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.user}>{userName}</Text>

        <TouchableOpacity onPress={handleLogout} style={styles.iconBtn}>
          <Icon name="log-out" size={20} color="#d00" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  left: { flexDirection: "row", alignItems: "center" },
  menuBtn: { padding: 8 },
  title: { fontSize: 18, fontWeight: "700", marginLeft: 6 },
  right: { flexDirection: "row", alignItems: "center" },
  iconBtn: { padding: 8, marginLeft: 8 },
  user: { fontSize: 14, color: "#333" },
});




// import React, { useEffect, useState } from "react";
// import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// import Icon from "react-native-vector-icons/Feather";
// import { useNavigation } from "@react-navigation/native";
// import { useApi } from "../hooks/useApi";

// export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
//   const navigation: any = useNavigation();
//   const [userName, setUserName] = useState("");
//   const { get } = useApi<any>();

//   useEffect(() => {
//     let mounted = true;
//     (async () => {
//       try {
//         const res = await get("/api/auth/me");
//         if (mounted && res?.user) {
//           setUserName(res.user.firstName || res.user.name || "");
//         }
//       } catch (err) {
//         // ignore
//       }
//     })();
//     return () => { mounted = false; };
//   }, []);

//   return (
//     <View style={styles.header}>
//       <View style={styles.left}>
//         <TouchableOpacity onPress={() => onMenuClick && onMenuClick()} style={styles.menuBtn}>
//           <Icon name="menu" size={22} />
//         </TouchableOpacity>
//         <Text style={styles.title}>Dashboard</Text>
//       </View>

//       <View style={styles.right}>
//         <Text style={styles.user}>{userName}</Text>
//         <TouchableOpacity onPress={() => navigation.navigate("Profile" as any)} style={styles.iconBtn}>
//           <Icon name="user" size={20} />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }


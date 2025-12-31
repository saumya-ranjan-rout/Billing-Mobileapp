import React, { useRef, useState } from "react";
import {
  View,
  Animated,
  Dimensions,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
} from "react-native";
import Header from "./Header";
import Sidebar from "./Sidebar";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;
const DRAWER_WIDTH = SCREEN_WIDTH * 0.75;
const HEADER_HEIGHT = 56;
const STATUS_BAR_HEIGHT =
  Platform.OS === "ios" ? 44 : StatusBar.currentHeight || 24;

export default function DashboardLayout({ children }: any) {
  const slideX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const [isOpen, setIsOpen] = useState(false);

  const openDrawer = () => {
    setIsOpen(true);
    Animated.timing(slideX, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(slideX, {
      toValue: -DRAWER_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setIsOpen(false));
  };

  return (
    <View style={styles.container}>
      {/* Overlay */}
      {isOpen && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={closeDrawer}
        />
      )}

      {/* ✅ Drawer STARTS BELOW STATUS BAR */}
      <Animated.View
        style={[
          styles.drawer,
          {
            width: DRAWER_WIDTH,
            height: SCREEN_HEIGHT - STATUS_BAR_HEIGHT,
            top: STATUS_BAR_HEIGHT,
            transform: [{ translateX: slideX }],
          },
        ]}
      >
        <Sidebar onClose={closeDrawer} />
      </Animated.View>

      {/* Main Content */}
      <View style={{ flex: 1, marginTop: STATUS_BAR_HEIGHT }}>
        <Header onMenuClick={openDrawer} />
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  drawer: {
    position: "absolute",
    left: 0,
    backgroundColor: "#111827",
    zIndex: 30,
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
    zIndex: 20,
  },
});

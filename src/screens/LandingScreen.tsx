// G:\Billing_saas\packages\MobileApp\src\screens\LandingScreen.tsx

import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";

export default function LandingScreen({ navigation }: any) {
  return (
    <ScrollView style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>3S</Text>
        <Text style={styles.headerTitle}>Billing Software</Text>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Simplify billing. Accelerate growth.</Text>
        <Text style={styles.heroSub}>
          Automate invoices, manage subscriptions, and get paid faster.
        </Text>

        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Start Monthly — ₹299</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>Save with Annual — ₹1499</Text>
        </TouchableOpacity>
      </View>

      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Why teams choose Billing Software</Text>

        {[
          "Automated Invoicing",
          "Payment Tracking",
          "Bank-grade Security",
          "Mobile-friendly",
          "Powerful Analytics",
          "Priority Support",
        ].map((item, i) => (
          <View key={i} style={styles.featureCard}>
            <Text style={styles.featureText}>{item}</Text>
          </View>
        ))}
      </View>

      {/* Pricing */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transparent Pricing</Text>

        <View style={styles.priceCard}>
          <Text style={styles.priceTitle}>Starter</Text>
          <Text style={styles.priceValue}>₹299/mo</Text>
        </View>

        <View style={[styles.priceCard, styles.pricePopular]}>
          <Text style={styles.priceTitle}>Business</Text>
          <Text style={styles.priceValue}>₹1499/yr</Text>
        </View>

        <View style={styles.priceCard}>
          <Text style={styles.priceTitle}>Enterprise</Text>
          <Text style={styles.priceValue}>Custom</Text>
        </View>
      </View>

      {/* CTA */}
      <View style={styles.ctaBox}>
  <Text style={styles.ctaTitle}>Ready to transform your billing?</Text>

  <TouchableOpacity
    style={styles.ctaBtn}
    onPress={() => navigation.navigate("Login")}
  >
    <Text style={styles.ctaBtnText}>Get Started</Text>
  </TouchableOpacity>
</View>


      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2025 3SD — All rights reserved</Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa" },

  header: {
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    backgroundColor: "#3b82f6",
    color: "white",
    padding: 10,
    fontWeight: "bold",
    borderRadius: 8,
    fontSize: 18,
  },
  headerTitle: { fontSize: 18, fontWeight: "700" },

  hero: { padding: 20 },
  heroTitle: { fontSize: 26, fontWeight: "800" },
  heroSub: { fontSize: 14, color: "#555", marginTop: 8 },
  primaryBtn: {
    marginTop: 20,
    backgroundColor: "#4f46e5",
    padding: 14,
    borderRadius: 10,
  },
  primaryBtnText: { color: "white", textAlign: "center", fontWeight: "600" },

  secondaryBtn: {
    marginTop: 10,
    borderWidth: 1,
    padding: 14,
    borderRadius: 10,
  },
  secondaryBtnText: { textAlign: "center" },

  section: { padding: 20 },
  sectionTitle: { fontSize: 22, fontWeight: "700", marginBottom: 10 },

  featureCard: {
    padding: 14,
    backgroundColor: "white",
    borderRadius: 10,
    marginVertical: 5,
    elevation: 2,
  },
  featureText: { fontSize: 15, fontWeight: "500" },

  priceCard: {
    padding: 16,
    backgroundColor: "white",
    borderRadius: 12,
    marginVertical: 8,
    elevation: 3,
  },
  pricePopular: {
    borderColor: "#4f46e5",
    borderWidth: 2,
  },
  priceTitle: { fontWeight: "700", fontSize: 16 },
  priceValue: { fontSize: 20, fontWeight: "800", marginTop: 5 },

  ctaBox: {
    padding: 20,
    backgroundColor: "#4f46e5",
    margin: 20,
    borderRadius: 14,
  },
  ctaTitle: { color: "white", fontSize: 18, fontWeight: "700" },
  ctaBtn: {
    marginTop: 12,
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
  },
  ctaBtnText: { textAlign: "center", fontWeight: "600", color: "#4f46e5" },

  footer: { padding: 20, alignItems: "center" },
  footerText: { color: "#555", fontSize: 12 },
});

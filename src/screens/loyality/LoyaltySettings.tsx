import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import Toast from "react-native-toast-message";
import { useApi } from "../../hooks/useApi";

interface LoyaltySettingsProps {
  program: any;
  onUpdate: () => void;
  onCancel?: () => void;
}

const LoyaltySettings: React.FC<LoyaltySettingsProps> = ({
  program,
  onUpdate,
  onCancel,
}) => {
  const { put } = useApi();
  const [loading, setLoading] = useState(false);

  /* ---------------- Form State ---------------- */
  const [form, setForm] = useState<any>({
    name: "",
    rewardType: "cashback",
    cashbackPercentage: "",
    minimumPurchaseAmount: "",
    maximumCashbackAmount: "",
    pointsPerUnit: "",
    pointValue: "",
  });

  /* ---------------- Load Program ---------------- */
  useEffect(() => {
    if (program) {
      setForm({
        ...form,
        ...program,
      });
    }
  }, [program]);

  const updateField = (key: string, value: string) => {
    setForm((prev: any) => ({ ...prev, [key]: value }));
  };

  /* ---------------- Validation ---------------- */
  const validate = () => {
    if (!form.name) {
      Toast.show({ type: "error", text1: "Program name is required" });
      return false;
    }

    if (form.rewardType === "cashback") {
      if (!form.cashbackPercentage) {
        Toast.show({ type: "error", text1: "Cashback percentage required" });
        return false;
      }
      if (!form.minimumPurchaseAmount) {
        Toast.show({
          type: "error",
          text1: "Minimum purchase amount required",
        });
        return false;
      }
    }

    if (form.rewardType === "points") {
      if (!form.pointsPerUnit || !form.pointValue) {
        Toast.show({
          type: "error",
          text1: "Points configuration required",
        });
        return false;
      }
    }

    return true;
  };

  /* ---------------- Submit ---------------- */
  const handleSubmit = async () => {
    if (!validate()) return;

    if (!program?.id) {
      Toast.show({ type: "error", text1: "Program ID missing" });
      return;
    }

    setLoading(true);
    try {
      await put(`/loyalty/program/${program.id}`, form);
      Toast.show({
        type: "success",
        text1: "Loyalty program updated",
      });
      onUpdate();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err.message || "Update failed",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Loyalty Program Settings</Text>

      {/* Program Name */}
      <Text style={styles.label}>Program Name</Text>
      <TextInput
        style={styles.input}
        value={form.name}
        onChangeText={(v) => updateField("name", v)}
        placeholder="Enter program name"
      />

      {/* Reward Type */}
      <Text style={styles.label}>Reward Type</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={form.rewardType}
          onValueChange={(v) => updateField("rewardType", v)}
        >
          <Picker.Item label="Cashback" value="cashback" />
          <Picker.Item label="Points" value="points" />
          <Picker.Item label="Discount" value="discount" />
        </Picker>
      </View>

      {/* Cashback Fields */}
      {form.rewardType === "cashback" && (
        <>
          <Text style={styles.label}>Cashback Percentage</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(form.cashbackPercentage || "")}
            onChangeText={(v) => updateField("cashbackPercentage", v)}
          />

          <Text style={styles.label}>Minimum Purchase Amount (₹)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(form.minimumPurchaseAmount || "")}
            onChangeText={(v) => updateField("minimumPurchaseAmount", v)}
          />

          <Text style={styles.label}>Maximum Cashback Amount (₹)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(form.maximumCashbackAmount || "")}
            onChangeText={(v) => updateField("maximumCashbackAmount", v)}
          />
        </>
      )}

      {/* Points Fields */}
      {form.rewardType === "points" && (
        <>
          <Text style={styles.label}>Points per ₹100 spent</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(form.pointsPerUnit || "")}
            onChangeText={(v) => updateField("pointsPerUnit", v)}
          />

          <Text style={styles.label}>Point Value (₹)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(form.pointValue || "")}
            onChangeText={(v) => updateField("pointValue", v)}
          />
        </>
      )}

      {/* Actions */}
      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>Update Program</Text>
        )}
      </TouchableOpacity>

      {onCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

export default LoyaltySettings;


const styles = StyleSheet.create({
  container: {
    padding: 16,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
    marginTop: 10,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 10,
  },

  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  submitButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },

  submitText: {
    color: "#fff",
    fontWeight: "700",
  },

  cancelButton: {
    marginTop: 12,
    alignItems: "center",
  },

  cancelText: {
    color: "#6b7280",
    fontWeight: "600",
  },
});

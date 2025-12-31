import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";

// ---------------- Schema ----------------
const settingSchema = z.object({
  companyName: z.string().min(1, "Company Name is required"),
  subdomain: z.string().min(1, "Subdomain is required"),
  contactEmail: z.string().email("Invalid email").optional(),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  gstNumber: z.string().optional(),
});

type SettingFormData = z.infer<typeof settingSchema>;

// ---------------- Component ----------------
const SettingsScreen: React.FC = () => {
  const { get, put } = useApi<any>();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingFormData>({
    resolver: zodResolver(settingSchema),
    defaultValues: {
      companyName: "",
      subdomain: "",
      contactEmail: "",
      contactPhone: "",
      address: "",
      gstNumber: "",
    },
  });

  // Fetch existing settings
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await get("/api/settings");
        if (data) reset(data);
      } catch (err: any) {
        console.error("Failed to load settings:", err);
        Toast.show({ type: "error", text1: err.message || "Failed to load settings" });
      }
    };
    fetchData();
  }, [get, reset]);

  // Submit form
  const onSubmit = async (data: SettingFormData) => {
    try {
      await put("/api/settings", data);
      Toast.show({ type: "success", text1: "Settings updated successfully" });
    } catch (err: any) {
      console.error("Failed to save settings:", err);
      Toast.show({ type: "error", text1: err.message || "Failed to save settings" });
    }
  };

  return (
    <DashboardLayout>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your company information</Text>

        {/* Form */}
        <View style={styles.form}>
          {/** Company Name */}
          <Controller
            control={control}
            name="companyName"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Company Name</Text>
                <TextInput
                  style={[styles.input, errors.companyName && styles.inputError]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!isSubmitting}
                />
                {errors.companyName && <Text style={styles.error}>{errors.companyName.message}</Text>}
              </View>
            )}
          />

          {/** Subdomain */}
          <Controller
            control={control}
            name="subdomain"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Subdomain</Text>
                <TextInput
                  style={[styles.input, errors.subdomain && styles.inputError]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!isSubmitting}
                />
                {errors.subdomain && <Text style={styles.error}>{errors.subdomain.message}</Text>}
              </View>
            )}
          />

          {/** Contact Email */}
          <Controller
            control={control}
            name="contactEmail"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Contact Email</Text>
                <TextInput
                  style={[styles.input, errors.contactEmail && styles.inputError]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  keyboardType="email-address"
                  editable={!isSubmitting}
                />
                {errors.contactEmail && <Text style={styles.error}>{errors.contactEmail.message}</Text>}
              </View>
            )}
          />

          {/** Contact Phone */}
          <Controller
            control={control}
            name="contactPhone"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Contact Phone</Text>
                <TextInput
                  style={[styles.input, errors.contactPhone && styles.inputError]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  keyboardType="phone-pad"
                  editable={!isSubmitting}
                />
              </View>
            )}
          />

          {/** Address */}
          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Address</Text>
                <TextInput
                  style={[styles.input, errors.address && styles.inputError, { height: 80 }]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  multiline
                  editable={!isSubmitting}
                />
              </View>
            )}
          />

          {/** GST Number */}
          <Controller
            control={control}
            name="gstNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>GST Number</Text>
                <TextInput
                  style={[styles.input, errors.gstNumber && styles.inputError]}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  editable={!isSubmitting}
                />
              </View>
            )}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && { opacity: 0.6 }]}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Save Changes</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </DashboardLayout>
  );
};

export default SettingsScreen;



const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#555", marginBottom: 16 },
  form: { backgroundColor: "#fff", padding: 16, borderRadius: 10, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 3 },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "500", marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10 },
  inputError: { borderColor: "red" },
  error: { color: "red", fontSize: 11, marginTop: 2 },
  submitButton: { backgroundColor: "#2563EB", paddingVertical: 12, borderRadius: 6, marginTop: 8, alignItems: "center" },
  submitText: { color: "#fff", fontWeight: "600" },
});

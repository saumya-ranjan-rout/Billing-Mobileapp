import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useSuperUserLoginMutation } from "../services/endpoints/authApi";
import { setCredentials, setError, selectAuthError } from "../features/auth/authSlice";

/* ---------------- Schema ---------------- */
const superUserLoginSchema = z.object({
  tenant: z.string(),
  email: z.string().email("Invalid email address"),
  password: z.string(),
});

type SuperUserLoginFormData = z.infer<typeof superUserLoginSchema>;

interface Tenant {
  id: string;
  name: string;
  businessName: string;
}

const SuperUserLoginScreen: React.FC = () => {
  const [superUserLogin, { isLoading }] = useSuperUserLoginMutation();
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const authError = useAppSelector(selectAuthError);

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantId, setTenantId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingTenants, setLoadingTenants] = useState(true);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError: setFormError,
    setValue,
  } = useForm<SuperUserLoginFormData>({
    resolver: zodResolver(superUserLoginSchema),
  });

  useEffect(() => {
    const clearStorage = async () => {
      try {
        await AsyncStorage.multiRemove(["token", "user"]);
      } catch {}
      dispatch(setError(null));
    };
    clearStorage();
  }, [dispatch]);

  useEffect(() => {
    if (authError) {
      Alert.alert("Login Error", authError);
    }
  }, [authError]);

  const fetchTenants = async () => {
    setLoadingTenants(true);
    try {
      const response = await fetch("https://your-api-domain.com/api/auth/all-tenants"); // Replace with useApi if you want
      const data = await response.json();
      setTenants(data || []);
    } catch (err: any) {
      console.log("Failed to fetch tenants:", err);
      Alert.alert("Error", "Failed to fetch tenants");
    } finally {
      setLoadingTenants(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const onSubmit = async (data: SuperUserLoginFormData) => {
    try {
      const response = await superUserLogin(data).unwrap();

      dispatch(setCredentials({ user: response.user, token: response.accessToken }));
      await AsyncStorage.setItem("token", response.accessToken);
      await AsyncStorage.setItem("user", JSON.stringify(response.user));

      if (response.user?.tenantId) {
        if (response.user.role === "super_admin") {
          navigation.reset({ index: 0, routes: [{ name: "SuperAdmin" as never }] });
        } else {
          navigation.reset({ index: 0, routes: [{ name: "Dashboard" as never }] });
        }
      } else {
        Alert.alert("Error", "Invalid user data");
      }
    } catch (err: any) {
      if (err?.data?.errors) {
        Object.entries(err.data.errors).forEach(([field, messages]) => {
          setFormError(field as keyof SuperUserLoginFormData, {
            type: "server",
            message: (messages as string[]).join(", "),
          });
        });
      } else {
        dispatch(setError(err?.data?.message || "An error occurred during login"));
      }
      try {
        await AsyncStorage.multiRemove(["token", "user"]);
      } catch {}
    }
  };

  const filteredTenants = tenants.filter((t) =>
    t.businessName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image source={require("../../assets/logo.png")} style={styles.logo} resizeMode="contain" />
        </View>

        {/* Title */}
        <Text style={styles.title}>Super User Login</Text>
        <Text style={styles.subtitle}>Choose a tenant.</Text>

        {loadingTenants ? (
          <ActivityIndicator size="large" color="#2563eb" style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.form}>
            {/* Tenant Select */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Tenant</Text>
              <TextInput
                placeholder="Search tenant..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                style={styles.input}
              />
              <ScrollView style={{ maxHeight: 150, marginTop: 5 }}>
                {filteredTenants.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    style={[
                      styles.tenantItem,
                      tenantId === t.id && styles.selectedTenantItem,
                    ]}
                    onPress={() => {
                      setTenantId(t.id);
                      setValue("tenant", t.id);
                    }}
                  >
                    <Text>{t.businessName}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {errors.tenant && <Text style={styles.errorText}>{errors.tenant.message}</Text>}
            </View>

            {/* Email */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email address</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.email && styles.inputError]}
                    placeholder="Enter your email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
            </View>

            {/* Password */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.password && styles.inputError]}
                    placeholder="Enter your password"
                    secureTextEntry
                    autoCapitalize="none"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
            >
              {isLoading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Sign in</Text>}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f4ff" },
  scrollContent: { flexGrow: 1, padding: 24, paddingTop: 60 },
  logoContainer: { alignItems: "center", marginBottom: 32 },
  logo: { width: 100, height: 100 },
  title: { fontSize: 28, fontWeight: "700", color: "#0f172a", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#64748b", textAlign: "center", marginBottom: 24 },
  form: { width: "100%" },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "600", color: "#334155", marginBottom: 8 },
  input: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: "#0f172a" },
  inputError: { borderColor: "#ef4444" },
  errorText: { color: "#ef4444", fontSize: 12, marginTop: 4 },
  tenantItem: { padding: 10, borderBottomWidth: 1, borderColor: "#cbd5e1" },
  selectedTenantItem: { backgroundColor: "#e0e7ff" },
  button: { backgroundColor: "#2563eb", paddingVertical: 14, borderRadius: 8, alignItems: "center" },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});

export default SuperUserLoginScreen;

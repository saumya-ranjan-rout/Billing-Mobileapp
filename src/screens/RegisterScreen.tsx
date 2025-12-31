import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAppDispatch } from "../store/hooks";
import { useRegisterMutation } from "../services/endpoints/authApi";

/* ---------------- Schema ---------------- */
const registerSchema = z
  .object({
    accountType: z.enum(["admin", "professional"]),
    businessName: z.string().min(2, "Business name is required"),
    subdomain: z.string().optional(),
    firstName: z.string().min(2, "First name is required"),
    lastName: z.string().min(2, "Last name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    professionType: z
      .enum(["CA", "CS", "Advocate", "TaxConsultant"])
      .optional(),
    licenseNo: z.string().optional(),
    pan: z
      .string()
      .min(10, "PAN number is required")
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number format"),
    gst: z
      .string()
      .min(15, "GST number is required")
      .regex(
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        "Invalid GST number format"
      ),
  })
  .refine(
    (data) => {
      if (data.professionType && data.licenseNo) {
        const patterns: Record<string, RegExp> = {
          CA: /^[A-Z]{2}\d{4,6}$/,
          CS: /^(ACS|FCS)\d{4,6}$/,
          Advocate: /^[A-Z]{2,3}\/\d{3,6}\/\d{4}$/,
          TaxConsultant: /^[A-Z]{2,4}\d{3,6}$/,
        };
        const regex = patterns[data.professionType];
        return regex ? regex.test(data.licenseNo) : true;
      }
      return true;
    },
    {
      message: "Enter a valid License No based on profession type",
      path: ["licenseNo"],
    }
  );

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [accountType, setAccountType] = useState<"admin" | "professional">(
    "admin"
  );

  const {
    control,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const watchAccountType = watch("accountType", "admin");

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const response = await registerUser(data).unwrap();

      if (response?.user) {
        Alert.alert(
          "Success",
          "Registration successful! You can now sign in.",
          [
            {
              text: "OK",
              onPress: () => navigation.navigate("Login" as never),
            },
          ]
        );
      } else {
        throw new Error("Registration failed. Please try again.");
      }
    } catch (error: any) {
      Alert.alert("Error", error?.data?.error || "Something went wrong");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Register Your Account</Text>

        <View style={styles.subtitleContainer}>
          <Text style={styles.subtitle}>Already have an account? </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("Login" as never)}
          >
            <Text style={styles.link}>Sign in</Text>
          </TouchableOpacity>
        </View>

        {/* FORM */}
        <View style={styles.form}>
          {/* First Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>First Name</Text>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.firstName && styles.inputError]}
                  placeholder="Enter first name"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.firstName && (
              <Text style={styles.errorText}>{errors.firstName.message}</Text>
            )}
          </View>

          {/* Last Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Last Name</Text>
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.lastName && styles.inputError]}
                  placeholder="Enter last name"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.lastName && (
              <Text style={styles.errorText}>{errors.lastName.message}</Text>
            )}
          </View>

          {/* Business Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Business Name</Text>
            <Controller
              control={control}
              name="businessName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.businessName && styles.inputError]}
                  placeholder="Enter business name"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.businessName && (
              <Text style={styles.errorText}>{errors.businessName.message}</Text>
            )}
          </View>

          {/* Account Type */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Account Type</Text>
            <Controller
              control={control}
              name="accountType"
              render={({ field: { onChange, value } }) => (
                <View style={styles.selectContainer}>
                  {["admin", "professional"].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.selectOption,
                        value === type && styles.selectOptionSelected,
                      ]}
                      onPress={() => {
                        onChange(type as "admin" | "professional");
                        setAccountType(type as "admin" | "professional");
                      }}
                    >
                      <Text
                        style={
                          value === type
                            ? styles.selectOptionTextSelected
                            : styles.selectOptionText
                        }
                      >
                        {type === "admin"
                          ? "Business User"
                          : "Professional (CA, CS, Lawyer, Tax Consultant)"}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            />
            {errors.accountType && (
              <Text style={styles.errorText}>{errors.accountType.message}</Text>
            )}
          </View>

          {/* Conditional Professional Fields */}
          {watchAccountType === "professional" && (
            <>
              {/* Profession Type */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Profession Type</Text>
                <Controller
                  control={control}
                  name="professionType"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.selectContainer}>
                      {["CA", "CS", "Advocate", "TaxConsultant"].map((type) => (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.selectOption,
                            value === type && styles.selectOptionSelected,
                          ]}
                          onPress={() => onChange(type as any)}
                        >
                          <Text
                            style={
                              value === type
                                ? styles.selectOptionTextSelected
                                : styles.selectOptionText
                            }
                          >
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                />
                {errors.professionType && (
                  <Text style={styles.errorText}>
                    {errors.professionType.message}
                  </Text>
                )}
              </View>

              {/* License No */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>License No</Text>
                <Controller
                  control={control}
                  name="licenseNo"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={[styles.input, errors.licenseNo && styles.inputError]}
                      placeholder="Enter license number"
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />
                {errors.licenseNo && (
                  <Text style={styles.errorText}>{errors.licenseNo.message}</Text>
                )}
              </View>
            </>
          )}

          {/* Email */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  placeholder="Enter email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.email && (
              <Text style={styles.errorText}>{errors.email.message}</Text>
            )}
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.password && styles.inputError]}
                  placeholder="Enter password"
                  secureTextEntry
                  autoCapitalize="none"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.password && (
              <Text style={styles.errorText}>{errors.password.message}</Text>
            )}
          </View>

          {/* PAN */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>PAN No.</Text>
            <Controller
              control={control}
              name="pan"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.pan && styles.inputError]}
                  placeholder="ABCDE1234F"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.pan && (
              <Text style={styles.errorText}>{errors.pan.message}</Text>
            )}
          </View>

          {/* GST */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>GST No.</Text>
            <Controller
              control={control}
              name="gst"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, errors.gst && styles.inputError]}
                  placeholder="22AAAAA0000A1Z5"
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.gst && (
              <Text style={styles.errorText}>{errors.gst.message}</Text>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.6 }]}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#eef2ff" },
  scrollContent: { padding: 24 },
  logoContainer: { alignItems: "center", marginBottom: 24 },
  logo: { width: 100, height: 100 },
  title: { fontSize: 28, fontWeight: "700", textAlign: "center", marginBottom: 8 },
  subtitleContainer: { flexDirection: "row", justifyContent: "center", marginBottom: 24 },
  subtitle: { fontSize: 14, color: "#64748b" },
  link: { fontSize: 14, color: "#2563eb", fontWeight: "500" },
  form: { width: "100%" },
  inputContainer: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputError: { borderColor: "#ef4444" },
  errorText: { color: "#ef4444", fontSize: 12, marginTop: 4 },
  selectContainer: { flexDirection: "row", flexWrap: "wrap", marginBottom: 6 },
  selectOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  selectOptionSelected: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  selectOptionText: { color: "#0f172a" },
  selectOptionTextSelected: { color: "#fff", fontWeight: "600" },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

import React, { useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";

/* -------------------- Schema -------------------- */
const userSchema = z
  .object({
    id: z.string().optional(),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters").optional(),
    role: z.enum([
      "super_admin",
      "admin",
      "finance",
      "sales",
      "support",
      "member",
      "user",
      "professional",
    ]),
    status: z.enum(["active", "invited", "suspended"]).default("active"),
    biometricEnabled: z.boolean().optional(),
  })
  .refine((data) => data.id || data.password, {
    message: "Password is required for new users",
    path: ["password"],
  });

type UserFormData = z.infer<typeof userSchema>;

interface UserFormProps {
  user?: any;
  onSuccess: () => void;
  onCancel: () => void;
  onRefresh: () => void;
}

/* -------------------- Component -------------------- */
const UserForm: React.FC<UserFormProps> = ({
  user,
  onSuccess,
  onCancel,
  onRefresh,
}) => {
  const { post, put } = useApi<UserFormData>();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: "user",
      status: "active",
      biometricEnabled: false,
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
        biometricEnabled: user.biometricEnabled ?? false,
      });
    }
  }, [user]);

  const onSubmit = async (data: UserFormData) => {
    try {
const { id, ...payload } = data; // 👈 strip id

      if (user?.id) {
        await put(`/users/${user.id}`, payload);
      //  Alert.alert("Success", "User updated successfully");
         Toast.show({ type: 'success', text1: 'User updated successfully' });
      } else {
        await post("/users", payload);
       // Alert.alert("Success", "User created successfully");
         Toast.show({ type: 'success', text1: 'User created successfull' });
      }

      onRefresh();
      onSuccess();
    } catch (err: any) {
    //  Alert.alert("Error", err?.message || "Failed to save user");
     Toast.show({ type: 'error', text1: err?.message || "Failed to save user" });
    }
  };

  /* -------------------- UI -------------------- */
  return (
    <View style={styles.container}>
      {/* First Name */}
       <Text style={styles.label}>First Name</Text>
      <Controller
        control={control}
        name="firstName"
        render={({ field: { onChange, value } }) => (
          <>
            <TextInput
              placeholder="First Name"
              style={styles.input}
              value={value}
              onChangeText={onChange}
            />
            {errors.firstName && (
              <Text style={styles.error}>{errors.firstName.message}</Text>
            )}
          </>
        )}
      />

      {/* Last Name */}
       <Text style={styles.label}>Last Name</Text>
      <Controller
        control={control}
        name="lastName"
        render={({ field: { onChange, value } }) => (
          <>
            <TextInput
              placeholder="Last Name"
              style={styles.input}
              value={value}
              onChangeText={onChange}
            />
            {errors.lastName && (
              <Text style={styles.error}>{errors.lastName.message}</Text>
            )}
          </>
        )}
      />

      {/* Email */}
       <Text style={styles.label}>Email</Text>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <>
            <TextInput
              placeholder="Email"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
            />
            {errors.email && (
              <Text style={styles.error}>{errors.email.message}</Text>
            )}
          </>
        )}
      />

      {/* Password (only create) */}
      {!user && (
        <>
         <Text style={styles.label}>Password</Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                placeholder="Password"
                style={styles.input}
                secureTextEntry
                value={value}
                onChangeText={onChange}
              />
              {errors.password && (
                <Text style={styles.error}>{errors.password.message}</Text>
              )}
            </>
          )}
        />
        </>
      )}

      {/* Role */}
      <Text style={styles.label}>Role</Text>
      <Controller
        control={control}
        name="role"
        render={({ field: { onChange, value } }) => (
          <Picker selectedValue={value} onValueChange={onChange}>
            <Picker.Item label="User" value="user" />
            <Picker.Item label="Admin" value="admin" />
            <Picker.Item label="Finance" value="finance" />
            <Picker.Item label="Sales" value="sales" />
            <Picker.Item label="Support" value="support" />
            <Picker.Item label="Member" value="member" />
            <Picker.Item label="Super Admin" value="super_admin" />
          </Picker>
        )}
      />

      {/* Status */}
      <Text style={styles.label}>Status</Text>
      <Controller
        control={control}
        name="status"
        render={({ field: { onChange, value } }) => (
          <Picker selectedValue={value} onValueChange={onChange}>
            <Picker.Item label="Active" value="active" />
            <Picker.Item label="Invited" value="invited" />
            <Picker.Item label="Suspended" value="suspended" />
          </Picker>
        )}
      />

      {/* Biometric */}
      <View style={styles.switchRow}>
        <Text>Enable Biometric</Text>
        <Controller
          control={control}
          name="biometricEnabled"
          render={({ field: { onChange, value } }) => (
            <Switch value={!!value} onValueChange={onChange} />
          )}
        />
      </View>

      {/* Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
          <Text>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSubmit(onSubmit)}
          style={styles.submitBtn}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff" }}>
              {user ? "Update User" : "Create User"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UserForm;

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 6,
  },
  label: {
    marginTop: 12,
    marginBottom: 4,
    fontWeight: "600",
  },
  error: {
    color: "red",
    fontSize: 12,
    marginBottom: 6,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 20,
  },
  cancelBtn: {
    padding: 12,
  },
  submitBtn: {
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 6,
  },
});

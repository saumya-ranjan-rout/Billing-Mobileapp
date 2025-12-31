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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useLoginMutation } from "../services/endpoints/authApi";
import { setCredentials, setError, selectAuthError } from "../features/auth/authSlice";

/* ---------------- Schema ---------------- */
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
type LoginFormData = z.infer<typeof loginSchema>;

const LoginScreen: React.FC = () => {
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const authError = useAppSelector(selectAuthError);
  const [rememberMe, setRememberMe] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError: setFormError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const clearStorage = async () => {
      try {
        await AsyncStorage.multiRemove(["token", "user"]);
      } catch (error) {
        console.log("Error clearing storage:", error);
      }
    };
    clearStorage();
    dispatch(setError(null));
  }, [dispatch]);

  useEffect(() => {
    if (authError) {
      Alert.alert("Login Error", authError);
    }
  }, [authError]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login({
        email: data.email,
        password: data.password,
      }).unwrap();

      dispatch(
        setCredentials({ user: response.user, token: response.accessToken })
      );
      
      await AsyncStorage.setItem("token", response.accessToken);
      await AsyncStorage.setItem("user", JSON.stringify(response.user));

      if (response.user?.tenantId) {
        if (response.user.role === "super_admin") {
          navigation.reset({
            index: 0,
            routes: [{ name: "SuperAdmin" as never }],
          });
        } else {
          if (response.check_subscription) {
            navigation.reset({
              index: 0,
              routes: [{ name: "Dashboard" as never }],
            });
          } else {
            navigation.reset({
              index: 0,
              routes: [{ name: "Subscription" as never }],
            });
          }
        }
      } else {
        Alert.alert("Error", "Invalid user data");
      }
    } catch (err: any) {
      if (err?.data?.errors) {
        Object.entries(err.data.errors).forEach(([field, messages]) => {
          setFormError(field as keyof LoginFormData, {
            type: "server",
            message: (messages as string[]).join(", "),
          });
        });
      } else {
        dispatch(
          setError(err?.data?.message || "An error occurred during login")
        );
      }
      
      try {
        await AsyncStorage.multiRemove(["token", "user"]);
      } catch (error) {
        console.log("Error clearing storage:", error);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header with Super User Button */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.superUserButton}
            onPress={() => navigation.navigate("SuperUserLogin" as never)}
          >
            <Text style={styles.superUserButtonText}>Super User Login</Text>
          </TouchableOpacity>
        </View>

        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>Sign in to your account</Text>
        <View style={styles.subtitleContainer}>
          <Text style={styles.subtitle}>Or </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Register" as never)}>
            <Text style={styles.link}>create a new account</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email address</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  placeholder="Enter your email"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.email && (
              <Text style={styles.errorText}>{errors.email.message}</Text>
            )}
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.password && styles.inputError]}
                  placeholder="Enter your password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.password && (
              <Text style={styles.errorText}>{errors.password.message}</Text>
            )}
          </View>

          {/* Remember Me & Forgot Password */}
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={styles.rememberMeContainer}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.rememberMeText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPassword" as never)}
            >
              <Text style={styles.link}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>By signing in you agree to our </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Terms" as never)}>
            <Text style={styles.link}>Terms</Text>
          </TouchableOpacity>
          <Text style={styles.footerText}> and </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Privacy" as never)}>
            <Text style={styles.link}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text style={styles.footerText}>.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f4ff",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  superUserButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  superUserButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
  },
  link: {
    fontSize: 14,
    color: "#2563eb",
    fontWeight: "500",
  },
  form: {
    width: "100%",
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#0f172a",
  },
  inputError: {
    borderColor: "#ef4444",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    marginTop: 4,
  },
  optionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  rememberMeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    borderRadius: 4,
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  checkmark: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  rememberMeText: {
    fontSize: 14,
    color: "#334155",
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 24,
  },
  footerText: {
    fontSize: 12,
    color: "#64748b",
  },
});

export default LoginScreen;
































// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
//   Image,
//   ScrollView,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient"; // install if needed

// export default function LoginScreen({ navigation }: any) {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [checked, setChecked] = useState(false);

//   const onSubmit = async () => {
//     if (!email || !password) {
//       Alert.alert("Error", "Please fill all fields");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await fetch("http://192.168.29.179:3001/api/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await response.json();
//       setLoading(false);

//       if (!response.ok) {
//         Alert.alert("Login Failed", data?.message || "Invalid credentials");
//         return;
//       }

//       Alert.alert("Success", "Login successful!");

//       if (data.user?.role === "super_admin") {
//         navigation.replace("SuperAdminPage");
//       } else if (data.check_subscription) {
//         navigation.replace("Dashboard");
//       } else {
//         navigation.replace("Subscription");
//       }
//     } catch (error) {
//       setLoading(false);
//       Alert.alert("Error", "Something went wrong");
//     }
//   };

//   return (
//     <View style={styles.mainContainer}>
//       <ScrollView contentContainerStyle={styles.scrollFlex}>
//         <View style={styles.cardContainer}>

//           {/* LEFT SIDE - GRADIENT PANEL */}
//           <LinearGradient
//             colors={["#6a11cb", "#2575fc"]}
//             style={styles.leftSide}
//           >
//             <Text style={styles.welcomeTitle}>Welcome back</Text>
//             <Text style={styles.welcomeSubtitle}>
//               Sign in to manage billing, invoices, customers and subscriptions.
//             </Text>

//             <Text style={styles.bullet}>• Secure & encrypted</Text>
//             <Text style={styles.bullet}>• Role-based access control</Text>
//             <Text style={styles.bullet}>• Audit logs & analytics</Text>

//             <Image
//               source={require("../../assets/login-man.png")} // use your image
//               style={styles.leftImage}
//               resizeMode="contain"
//             />
//           </LinearGradient>

//           {/* RIGHT SIDE LOGIN FORM */}
//           <View style={styles.rightSide}>
//             <TouchableOpacity style={styles.superUserBtn}>
//               <Text style={styles.superUserText}>Super User Login</Text>
//             </TouchableOpacity>

//             <Image
//               source={require("../../assets/logo.png")} // your main logo
//               style={styles.logo}
//               resizeMode="contain"
//             />

//             <Text style={styles.title}>Sign in to your account</Text>

//             <TouchableOpacity onPress={() => navigation.navigate("Register")}>
//               <Text style={styles.create}>Or create a new account</Text>
//             </TouchableOpacity>

//             {/* Inputs */}
//             <TextInput
//               placeholder="Email Address"
//               style={styles.input}
//               value={email}
//               onChangeText={setEmail}
//               keyboardType="email-address"
//               autoCapitalize="none"
//             />

//             <TextInput
//               placeholder="Password"
//               style={styles.input}
//               value={password}
//               secureTextEntry
//               onChangeText={setPassword}
//             />

//             {/* Remember Me + Forgot Password */}
// <View style={styles.rememberBlock}>

//   {/* Checkbox + Remember Me Row */}
//   <View style={styles.rememberRow}>
//     <TouchableOpacity
//       onPress={() => setChecked(!checked)}
//       style={styles.checkbox}
//     >
//       {checked && <View style={styles.checkboxTick} />}
//     </TouchableOpacity>

//     <Text style={styles.remember}>Remember me</Text>
//   </View>

//   {/* Forgot Password on New Line */}
//   <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
//     <Text style={styles.forgot}>Forgot password?</Text>
//   </TouchableOpacity>
// </View>


//             {/* LOGIN BUTTON */}
//             <TouchableOpacity
//               onPress={onSubmit}
//               disabled={loading}
//               style={styles.signInButton}
//             >
//               <Text style={styles.signInText}>
//                 {loading ? "Signing in..." : "Sign in"}
//               </Text>
//             </TouchableOpacity>

//             <Text style={styles.terms}>
//               By signing in you agree to our Terms and Privacy Policy.
//             </Text>
//           </View>
//         </View>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   mainContainer: {
//     flex: 1,
//     backgroundColor: "#eef1ff",
//   },
//   scrollFlex: { flexGrow: 1, justifyContent: "center" },
//   cardContainer: {
//     margin: 20,
//     borderRadius: 20,
//     backgroundColor: "#fff",
//     flexDirection: "row",
//     overflow: "hidden",
//     elevation: 10,
//   },

//   leftSide: {
//     width: "45%",
//     padding: 25,
//     justifyContent: "center",
//   },
//   welcomeTitle: {
//     fontSize: 26,
//     fontWeight: "700",
//     color: "#fff",
//   },
//   welcomeSubtitle: {
//     marginTop: 10,
//     color: "#eef",
//     lineHeight: 20,
//   },
//   bullet: {
//     color: "white",
//     marginTop: 10,
//   },
//   leftImage: {
//     width: "80%",
//     height: 180,
//     marginTop: 20,
//     alignSelf: "center",
//   },

//   rightSide: {
//     width: "55%",
//     padding: 25,
//     justifyContent: "center",
//   },
//   superUserBtn: {
//     backgroundColor: "#3366ff",
//     alignSelf: "flex-end",
//     paddingVertical: 6,
//     paddingHorizontal: 15,
//     borderRadius: 8,
//   },
//   superUserText: {
//     color: "white",
//     fontSize: 12,
//   },
//   logo: {
//     width: 80,
//     height: 80,
//     alignSelf: "center",
//     marginVertical: 10,
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: "700",
//     textAlign: "center",
//     marginBottom: 6,
//   },
//   create: {
//     color: "#4f46e5",
//     textAlign: "center",
//     marginBottom: 20,
//   },

//   input: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     marginBottom: 14,
//   },

//   rowBetween: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 15,
//   },
//   remember: { color: "#555" },
//   forgot: { color: "#3366ff", fontWeight: "500" },

//   signInButton: {
//     backgroundColor: "#3366ff",
//     paddingVertical: 12,
//     borderRadius: 10,
//     marginTop: 5,
//   },
//   signInText: {
//     color: "white",
//     textAlign: "center",
//     fontWeight: "600",
//     fontSize: 16,
//   },
//   terms: {
//     marginTop: 15,
//     textAlign: "center",
//     color: "#777",
//     fontSize: 12,
//   },
//   rememberBlock: {
//   marginBottom: 15,
// },

// rememberRow: {
//   flexDirection: "row",
//   alignItems: "center",
//   marginBottom: 6,
// },

// checkbox: {
//   width: 20,
//   height: 20,
//   borderWidth: 1.5,
//   borderColor: "#444",
//   borderRadius: 4,
//   marginRight: 8,
//   justifyContent: "center",
//   alignItems: "center",
// },

// checkboxTick: {
//   width: 12,
//   height: 12,
//   backgroundColor: "#444",
//   borderRadius: 2,
// },

// });



// import React, { useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
//   Image,
//   ScrollView,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";

// export default function LoginScreen({ navigation }: any) {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [checked, setChecked] = useState(false);

//   const onSubmit = async () => {
//     if (!email || !password) {
//       Alert.alert("Error", "Please fill all fields");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await fetch("http://192.168.29.179:3001/api/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await response.json();
//       setLoading(false);

//       if (!response.ok) {
//         Alert.alert("Login Failed", data?.message || "Invalid credentials");
//         return;
//       }

//       Alert.alert("Success", "Login successful!");

//       if (data.user?.role === "super_admin") {
//         navigation.replace("SuperAdminPage");
//       } else if (data.check_subscription) {
//         navigation.replace("Dashboard");
//       } else {
//         navigation.replace("Subscription");
//       }
//     } catch (error) {
//       setLoading(false);
//       Alert.alert("Error", "Something went wrong");
//     }
//   };

//   return (
//     <View style={styles.mainContainer}>
//       <ScrollView contentContainerStyle={styles.scrollFlex}>
//         <View style={styles.cardContainer}>

//           {/* LEFT SIDE - GRADIENT PANEL */}
//           <LinearGradient
//             colors={["#6a11cb", "#2575fc"]}
//             style={styles.leftSide}
//           >
//             <Text style={styles.welcomeTitle}>Welcome back</Text>
//             <Text style={styles.welcomeSubtitle}>
//               Sign in to manage billing, invoices, customers and subscriptions.
//             </Text>

//             <Text style={styles.bullet}>• Secure & encrypted</Text>
//             <Text style={styles.bullet}>• Role-based access control</Text>
//             <Text style={styles.bullet}>• Audit logs & analytics</Text>

//             <Image
//               source={require("../../assets/login-man.png")}
//               style={styles.leftImage}
//               resizeMode="contain"
//             />
//           </LinearGradient>

//           {/* RIGHT SIDE LOGIN FORM */}
//           <View style={styles.rightSide}>
//             <TouchableOpacity style={styles.superUserBtn}>
//               <Text style={styles.superUserText}>Super User Login</Text>
//             </TouchableOpacity>

//             <Image
//               source={require("../../assets/logo.png")}
//               style={styles.logo}
//               resizeMode="contain"
//             />

//             <Text style={styles.title}>Sign in to your account</Text>

//             <TouchableOpacity onPress={() => navigation.navigate("Register")}>
//               <Text style={styles.create}>Or create a new account</Text>
//             </TouchableOpacity>

//             {/* Inputs */}
//             <TextInput
//               placeholder="Email Address"
//               style={styles.input}
//               value={email}
//               onChangeText={setEmail}
//               keyboardType="email-address"
//               autoCapitalize="none"
//             />

//             <TextInput
//               placeholder="Password"
//               style={styles.input}
//               value={password}
//               secureTextEntry
//               onChangeText={setPassword}
//             />

//             {/* Remember Me + Forgot Password */}
//             <View style={styles.rememberBlock}>
//               {/* Checkbox + Remember Me Row */}
//               <View style={styles.rememberRow}>
//                 <TouchableOpacity
//                   onPress={() => setChecked(!checked)}
//                   style={styles.checkbox}
//                 >
//                   {checked && <View style={styles.checkboxTick} />}
//                 </TouchableOpacity>

//                 <Text style={styles.remember}>Remember me</Text>
//               </View>

//               {/* Forgot Password on New Line */}
//               <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
//                 <Text style={styles.forgot}>Forgot password?</Text>
//               </TouchableOpacity>
//             </View>

//             {/* LOGIN BUTTON */}
//             <TouchableOpacity
//               onPress={onSubmit}
//               disabled={loading}
//               style={styles.signInButton}
//             >
//               <Text style={styles.signInText}>
//                 {loading ? "Signing in..." : "Sign in"}
//               </Text>
//             </TouchableOpacity>

//             <Text style={styles.terms}>
//               By signing in you agree to our Terms and Privacy Policy.
//             </Text>
//           </View>
//         </View>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   mainContainer: {
//     flex: 1,
//     backgroundColor: "#eef1ff",
//   },
//   scrollFlex: { 
//     flexGrow: 1, 
//     justifyContent: "center" 
//   },
//   cardContainer: {
//     margin: 20,
//     borderRadius: 20,
//     backgroundColor: "#fff",
//     flexDirection: "row",
//     overflow: "hidden",
//     elevation: 10,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 10,
//   },

//   leftSide: {
//     width: "45%",
//     padding: 25,
//     justifyContent: "center",
//   },
//   welcomeTitle: {
//     fontSize: 26,
//     fontWeight: "700",
//     color: "#fff",
//   },
//   welcomeSubtitle: {
//     marginTop: 10,
//     color: "#eef",
//     lineHeight: 20,
//   },
//   bullet: {
//     color: "white",
//     marginTop: 10,
//   },
//   leftImage: {
//     width: "80%",
//     height: 180,
//     marginTop: 20,
//     alignSelf: "center",
//   },

//   rightSide: {
//     width: "55%",
//     padding: 25,
//     justifyContent: "center",
//   },
//   superUserBtn: {
//     backgroundColor: "#3366ff",
//     alignSelf: "flex-end",
//     paddingVertical: 6,
//     paddingHorizontal: 15,
//     borderRadius: 8,
//   },
//   superUserText: {
//     color: "white",
//     fontSize: 12,
//   },
//   logo: {
//     width: 80,
//     height: 80,
//     alignSelf: "center",
//     marginVertical: 10,
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: "700",
//     textAlign: "center",
//     marginBottom: 6,
//   },
//   create: {
//     color: "#4f46e5",
//     textAlign: "center",
//     marginBottom: 20,
//   },

//   input: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     marginBottom: 14,
//   },

//   rememberBlock: {
//     marginBottom: 15,
//   },

//   rememberRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 6,
//   },

//   checkbox: {
//     width: 20,
//     height: 20,
//     borderWidth: 1.5,
//     borderColor: "#444",
//     borderRadius: 4,
//     marginRight: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   checkboxTick: {
//     width: 12,
//     height: 12,
//     backgroundColor: "#444",
//     borderRadius: 2,
//   },

//   remember: { 
//     color: "#555" 
//   },
  
//   forgot: { 
//     color: "#3366ff", 
//     fontWeight: "500" 
//   },

//   signInButton: {
//     backgroundColor: "#3366ff",
//     paddingVertical: 12,
//     borderRadius: 10,
//     marginTop: 5,
//   },
//   signInText: {
//     color: "white",
//     textAlign: "center",
//     fontWeight: "600",
//     fontSize: 16,
//   },
//   terms: {
//     marginTop: 15,
//     textAlign: "center",
//     color: "#777",
//     fontSize: 12,
//   },
// });
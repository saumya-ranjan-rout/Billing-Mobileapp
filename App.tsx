// /**
//  * Sample React Native App
//  * https://github.com/facebook/react-native
//  *
//  * @format
//  */

// import { NewAppScreen } from '@react-native/new-app-screen';
// import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
// import {
//   SafeAreaProvider,
//   useSafeAreaInsets,
// } from 'react-native-safe-area-context';
// import LandingScreen from "./src/screens/LandingScreen";
// function App() {
//   const isDarkMode = useColorScheme() === 'dark';

//   return (
//     <SafeAreaProvider>
//       <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
//       <AppContent />
//     </SafeAreaProvider>
//   );
// }

// function AppContent() {
//   const safeAreaInsets = useSafeAreaInsets();

//   return (
//     <View style={styles.container}>
//       {/* <NewAppScreen
//         templateFileName="App.tsx"
//         safeAreaInsets={safeAreaInsets}
//       /> */}

//         <LandingScreen />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
// });

// export default App;



// import React from "react";
// import { StatusBar, StyleSheet, View } from "react-native";
// import { SafeAreaProvider } from "react-native-safe-area-context";
// import { NavigationContainer } from "@react-navigation/native";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";

// import LandingScreen from "./src/screens/LandingScreen";
// import LoginScreen from "./src/screens/LoginScreen";
// import DashboardScreen from "./src/screens/DashboardScreen";

// const Stack = createNativeStackNavigator();

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       <StatusBar barStyle="dark-content" />
//       <NavigationContainer>
//         <Stack.Navigator screenOptions={{ headerShown: false }}>
//           <Stack.Screen name="Landing" component={LandingScreen} />
//           <Stack.Screen name="Login" component={LoginScreen} />
//           <Stack.Screen name="Dashboard" component={DashboardScreen} />
//         </Stack.Navigator>
//       </NavigationContainer>
//     </SafeAreaProvider>
//   );
// }


import React from "react";
import { StatusBar } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider } from "react-redux"; // ✅ import Provider
import { store } from "./src/store/store"; // ✅ import your store
import Toast from 'react-native-toast-message';

import LandingScreen from "./src/screens/LandingScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import SuperUserLoginScreen from "./src/screens/SuperUserLoginScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import UsersScreen from "./src/screens/users/UsersScreen";
import CustomersScreen from "./src/screens/customers/CustomersScreen";
import VendorsScreen from "./src/screens/vendors/VendorsScreen";
import ProductsScreen from "./src/screens/products/ProductsScreen";
import PurchasesScreen from "./src/screens/purchases/PurchasesScreen";
import InvoicesScreen from "./src/screens/invoices/InvoicesScreen";
import SubscriptionScreen from "./src/screens/subscriptions/SubscriptionScreen";
import LoyaltyScreen from "./src/screens/loyality/LoyaltyScreen";
import ReportsScreen from "./src/screens/reports/ReportsScreen";
import SettingsScreen from "./src/screens/settings/SettingsScreen";
import ProfessionalRequestsScreen from "./src/screens/request/ProfessionalRequestsScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <Provider store={store}> {/* ✅ Wrap the whole app with Redux store */}
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="SuperUserLogin" component={SuperUserLoginScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Users" component={UsersScreen} />
            <Stack.Screen name="Customers" component={CustomersScreen} />
            <Stack.Screen name="Vendors" component={VendorsScreen} />
            <Stack.Screen name="Products" component={ProductsScreen} />
            <Stack.Screen name="Purchases" component={PurchasesScreen} />
            <Stack.Screen name="Invoices" component={InvoicesScreen} />
            <Stack.Screen name="Subscription" component={SubscriptionScreen} />
            <Stack.Screen name="Loyalty" component={LoyaltyScreen} />
            <Stack.Screen name="Reports" component={ReportsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Requests" component={ProfessionalRequestsScreen} />

          </Stack.Navigator>
        </NavigationContainer>
            <Toast />
      </SafeAreaProvider>
    </Provider>
  );
}


import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StripeProvider } from '@stripe/stripe-react-native';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './screens/HomeScreen';
import ScanEverything from './screens/ScanEverything';
import PricingScreen from './screens/PricingScreen';
import Colors from './constants/Colors';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <StripeProvider publishableKey={process.env.STRIPE_PUBLISHABLE_KEY}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: { backgroundColor: Colors.deepSpace, borderTopColor: Colors.cardBg },
            tabBarActiveTintColor: Colors.electricGreen,
            tabBarInactiveTintColor: Colors.textDim,
          }}>
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Scan" component={ScanEverything} />
          <Tab.Screen name="Wizard" component={PricingScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </StripeProvider>
  );
}
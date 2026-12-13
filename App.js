import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

import HomeScreen from './screens/HomeScreen';
import CollectionScreen from './screens/CollectionScreen';
import ScanEverything from './screens/ScanEverything';
import WizardScreen from './screens/WizardScreen';
import PricingScreen from './screens/PricingScreen';
import VideoInventoryScreen from './screens/VideoInventoryScreen';
import ResultsScreen from './screens/ResultsScreen';
import SellScreen from './screens/SellScreen';
import SellReviewScreen from './screens/SellReviewScreen';
import EbayLinkScreen from './screens/EbayLinkScreen';
import FacebookLinkScreen from './screens/FacebookLinkScreen';
import ProductsScreen from './screens/ProductsScreen';
import { HomeIcon, ScanIcon, WizardIcon } from './components/TabIcons';

const Tab = createBottomTabNavigator();

const CollectionIcon = ({ focused }) => {
  const color = focused ? '#00FFFF' : '#666666';
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Path d="M4 6h16M4 12h16M4 18h16" stroke={color} strokeWidth={2} strokeLinecap="round"/>
    </Svg>
  );
};

const PricingIcon = ({ focused }) => {
  const color = focused ? '#00FFFF' : '#666666';
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} fill={focused ? 'rgba(0,255,255,0.2)' : 'none'}/>
      <Path d="M12 7v10M9 10h6" stroke={color} strokeWidth={2} strokeLinecap="round"/>
    </Svg>
  );
};

const getIcon = (name, focused) => {
  switch(name) {
    case 'Home': return <HomeIcon focused={focused} />;
    case 'Collection': return <CollectionIcon focused={focused} />;
    case 'Scan': return <ScanIcon focused={focused} />;
    case 'Wizard': return <WizardIcon focused={focused} />;
    case 'Pricing': return <PricingIcon focused={focused} />;
    default: return <HomeIcon focused={focused} />;
  }
};

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: {
            backgroundColor: '#000',
            borderTopWidth: 0,
            height: Platform.OS === 'android' ? 95 : 85,
            paddingBottom: Platform.OS === 'android' ? 25 : 15,
            paddingTop: 12,
          },
          tabBarIcon: ({ focused }) => getIcon(route.name, focused),
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Collection" component={CollectionScreen} />
        <Tab.Screen name="Scan" component={ScanEverything} />
        <Tab.Screen name="Wizard" component={WizardScreen} />
        <Tab.Screen name="Pricing" component={PricingScreen} />
        {/* Video Inventory is reached from Home's mode buttons, not the tab
            bar — registered here with a null tab button so the 5-tab look
            stays exactly as designed. */}
        <Tab.Screen
          name="VideoInventory"
          component={VideoInventoryScreen}
          options={{ tabBarButton: () => null }}
        />
        {/* Phase 2 flow screens — reached from Home's SELL IT mode, the
            Wizard's results, and the Sell review's account-link cards.
            Same hidden-tab registration: the 5-tab bar is unchanged. */}
        <Tab.Screen
          name="Sell"
          component={SellScreen}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="SellReview"
          component={SellReviewScreen}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="EbayLink"
          component={EbayLinkScreen}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="FacebookLink"
          component={FacebookLinkScreen}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="Results"
          component={ResultsScreen}
          options={{ tabBarButton: () => null }}
        />
        {/* Jupital Technologies products list — reached from the shiny
            products button on Home (the standing cross-promo pattern). */}
        <Tab.Screen
          name="Products"
          component={ProductsScreen}
          options={{ tabBarButton: () => null }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
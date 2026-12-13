import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useWizardCheckout } from '../utils/StripeCheckout';
import LogoHeader from '../components/LogoHeader';
import Colors from '../constants/Colors';

export default function PricingScreen() {
  const { subscribe } = useWizardCheckout();

  return (
    <View style={styles.container}>
      <LogoHeader />
      <View style={styles.card}>
        <Text style={styles.plan}>Wizard</Text>
        <Text style={styles.price}>FREE</Text>
        <Text style={styles.feature}>Free for now — pricing starts at Play Store launch.</Text>
        <Text style={styles.feature}>• Unlimited scans all categories</Text>
        <Text style={styles.feature}>• Variant detection + wiki links</Text>
        <Text style={styles.feature}>• Excel/CSV + animated GIF export</Text>
        <Text style={styles.feature}>• Dual pricing: Last Sold + 90-day avg</Text>
        
        <TouchableOpacity style={styles.btn} onPress={subscribe}>
          <Text style={styles.btnText}>Subscribe with Stripe</Text>
        </TouchableOpacity>
        
        <Text style={styles.disclaimer}>
          Payments processed by Stripe. You manage your subscription in the app store.
          Payouts to your bank handled by Stripe T+2. Cancel anytime.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  card: { backgroundColor: Colors.cardBg, margin: 16, padding: 24, borderRadius: 20, borderColor: Colors.neonPink, borderWidth: 2 },
  plan: { color: Colors.electricGreen, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  price: { color: Colors.text, fontSize: 48, fontWeight: '900', textAlign: 'center', marginVertical: 12 },
  mo: { fontSize: 20, color: Colors.textDim },
  feature: { color: Colors.text, fontSize: 16, marginTop: 12 },
  btn: { backgroundColor: Colors.electricGreen, padding: 18, borderRadius: 14, marginTop: 24, alignItems: 'center' },
  btnText: { color: Colors.deepSpace, fontSize: 18, fontWeight: '900' },
  disclaimer: { color: Colors.textDim, fontSize: 11, textAlign: 'center', marginTop: 16, lineHeight: 16 }
});
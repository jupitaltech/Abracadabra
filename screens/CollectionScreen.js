import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import LogoHeader from '../components/LogoHeader';
import Colors from '../constants/Colors';

export default function CollectionScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      <LogoHeader />
      <View style={styles.hero}>
        <Text style={styles.title}>ABRACADABRA</Text>
        <Text style={styles.subtitle}>The Magical Inventory App</Text>
        <Text style={styles.body}>
          Scan collectibles, video games, arcade cabs, vehicles, electronics & more. 
          Auto-detect variants. Export with wiki links. Dual pricing: Last Sold + 90-day avg.
        </Text>
      </View>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Free: 100 scans</Text>
        <Text style={styles.cardText}>Try all 12 categories</Text>
      </View>
      
      <View style={[styles.card, styles.wizardCard]}>
        <Text style={styles.cardTitle}>Wizard: $9.99/mo</Text>
        <Text style={styles.cardText}>Unlimited scans + GIF exports + priority comps</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  hero: { padding: 24, alignItems: 'center' },
  title: { color: Colors.electricGreen, fontSize: 36, fontWeight: '900', letterSpacing: 2 },
  subtitle: { color: Colors.cyberCyan, fontSize: 16, marginTop: 4 },
  body: { color: Colors.textDim, textAlign: 'center', marginTop: 16, lineHeight: 22 },
  card: { backgroundColor: Colors.cardBg, margin: 16, padding: 20, borderRadius: 16 },
  wizardCard: { borderColor: Colors.neonPink, borderWidth: 2 },
  cardTitle: { color: Colors.text, fontSize: 20, fontWeight: 'bold' },
  cardText: { color: Colors.textDim, marginTop: 8 }
});
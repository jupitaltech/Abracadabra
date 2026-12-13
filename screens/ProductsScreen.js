import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Colors from '../constants/Colors';
import { JUPITAL_PRODUCTS, CURRENT_APP_ID } from '../constants/JupitalProducts';

// OTHER JUPITAL TECHNOLOGIES PRODUCTS (Phase 2).
//
// Data-driven from constants/JupitalProducts.js — the same config that
// drops into every Jupital Technologies app. This screen renders
// whatever the config says, honestly:
// - the app the user is standing in is badged YOU'RE HERE;
// - a product with a live link gets a working OPEN button;
// - coming-soon / in-development products show their status note and a
//   badge — never a fake download button.
// Every product is FREE until Play Store launch (Jon's pricing rule,
// 2026-12-13 ~4:02pm ET); $1 is the future Play Store price only.
// Privacy rule: products are Jupital Technologies products; nothing
// personal about anyone appears here or anywhere in this app.

const STATUS_BADGES = {
  current: "YOU'RE HERE",
  'coming-soon': 'COMING SOON',
  'in-development': 'IN DEVELOPMENT',
};

export default function ProductsScreen() {
  const navigation = useNavigation();

  const openLink = async (product) => {
    try {
      await Linking.openURL(product.link);
    } catch (e) {
      Alert.alert('Could Not Open', `The browser wouldn't open the page: ${e.message}`);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.body}>
        <Text style={styles.title}>JUPITAL TECHNOLOGIES</Text>
        <Text style={styles.subtitle}>More apps from the makers of Abracadabra</Text>

        {JUPITAL_PRODUCTS.map((product) => {
          const isCurrent = product.id === CURRENT_APP_ID;
          const badge = STATUS_BADGES[product.status];
          return (
            <View key={product.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.cardName}>{product.name}</Text>
                <Text style={styles.cardPrice}>{product.price}</Text>
              </View>

              <Text style={styles.cardText}>{product.blurb || 'Details coming soon.'}</Text>
              {!!product.note && <Text style={styles.cardNote}>{product.note}</Text>}
              {!!product.link && <Text style={styles.cardUrl}>{product.link}</Text>}

              {!!product.link && !isCurrent && (
                <TouchableOpacity style={styles.openButton} onPress={() => openLink(product)}>
                  <Text style={styles.openButtonText}>{product.actionLabel || `OPEN ${product.name} →`}</Text>
                </TouchableOpacity>
              )}
              {!!badge && (
                <View style={[styles.badge, isCurrent && styles.badgeCurrent]}>
                  <Text style={[styles.badgeText, isCurrent && styles.badgeTextCurrent]}>{badge}</Text>
                </View>
              )}
            </View>
          );
        })}

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← BACK TO ABRACADABRA</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  body: { padding: 22, paddingTop: 60 },
  title: { color: '#FFC400', fontSize: 22, fontWeight: '900', letterSpacing: 2.5, textAlign: 'center' },
  subtitle: { color: Colors.textDim, fontSize: 13, fontWeight: '700', letterSpacing: 1, textAlign: 'center', marginTop: 7 },
  card: {
    marginTop: 24,
    backgroundColor: Colors.cardBg,
    borderWidth: 2,
    borderColor: '#3A3F66',
    borderRadius: 16,
    padding: 18,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { color: Colors.cyberCyan, fontSize: 17, fontWeight: '900', letterSpacing: 2, flexShrink: 1 },
  cardPrice: { color: '#FFC400', fontSize: 17, fontWeight: '900', marginLeft: 10 },
  cardText: { color: Colors.text, fontSize: 14.5, lineHeight: 21, marginTop: 9 },
  cardNote: { color: Colors.textDim, fontSize: 12.5, lineHeight: 18, marginTop: 7 },
  cardUrl: { color: Colors.textDim, fontSize: 12.5, marginTop: 9 },
  openButton: {
    marginTop: 15,
    backgroundColor: '#0B0D2A',
    borderWidth: 2.5,
    borderColor: '#FFC400',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  openButtonText: { color: '#FFC400', fontSize: 14, fontWeight: '900', letterSpacing: 1.5 },
  badge: {
    marginTop: 15,
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderColor: Colors.textDim,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  badgeText: { color: Colors.textDim, fontSize: 11.5, fontWeight: '900', letterSpacing: 1.5 },
  badgeCurrent: { borderColor: '#FFC400' },
  badgeTextCurrent: { color: '#FFC400' },
  backButton: { marginTop: 30, paddingVertical: 10, alignItems: 'center' },
  backText: { color: Colors.textDim, fontSize: 13, fontWeight: '800', letterSpacing: 1.5 },
});

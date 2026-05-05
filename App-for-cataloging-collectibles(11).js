import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

export default function ItemCard({ item }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title || item.name}</Text>
      <Text style={styles.meta}>{item.year} • {item.system || item.condition}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Last Sold:</Text>
        <Text style={styles.price}>${item.lastSold}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.cardBg, padding: 14, borderRadius: 12, marginBottom: 10 },
  title: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: Colors.textDim, fontSize: 12, marginTop: 4 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  priceLabel: { color: Colors.cyberCyan, fontSize: 12 },
  price: { color: Colors.electricGreen, fontSize: 16, fontWeight: 'bold' }
});
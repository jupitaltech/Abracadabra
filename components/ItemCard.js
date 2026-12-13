import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import Colors from '../constants/Colors';

export default function ItemCard({ item }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title || item.name}</Text>
      <Text style={styles.meta}>{item.year} • {item.system || item.condition}</Text>
      {/* Price row only when a real comp exists — Jennifer's identified
          items often have no price yet, and "$undefined" is not a price. */}
      {item.lastSold != null && item.lastSold !== '' ? (
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Last Sold:</Text>
          <Text style={styles.price}>${item.lastSold}</Text>
        </View>
      ) : null}
      {item.notes ? (
        <Text style={styles.notes} numberOfLines={3}>{item.notes}</Text>
      ) : null}
      {(item.amazonLink || item.ebayLink) ? (
        <View style={styles.linkRow}>
          {item.amazonLink ? (
            <TouchableOpacity onPress={() => Linking.openURL(item.amazonLink)}>
              <Text style={styles.link}>Amazon</Text>
            </TouchableOpacity>
          ) : null}
          {item.ebayLink ? (
            <TouchableOpacity onPress={() => Linking.openURL(item.ebayLink)}>
              <Text style={styles.link}>eBay</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.cardBg, padding: 14, borderRadius: 12, marginBottom: 10 },
  title: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: Colors.textDim, fontSize: 12, marginTop: 4 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  priceLabel: { color: Colors.cyberCyan, fontSize: 12 },
  price: { color: Colors.electricGreen, fontSize: 16, fontWeight: 'bold' },
  linkRow: { flexDirection: 'row', gap: 16, marginTop: 10 },
  link: { color: Colors.neonPink, fontSize: 13, fontWeight: '700' },
  notes: { color: Colors.textDim, fontSize: 12, lineHeight: 17, marginTop: 8 }
});
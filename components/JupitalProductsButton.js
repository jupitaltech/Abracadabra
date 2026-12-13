import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Text, View, StyleSheet, Animated } from 'react-native';

// ─────────────────────────────────────────────────────────────────────────
// THE JUPITAL PRODUCTS BUTTON — reusable, drop into any Jupital
// Technologies app unchanged (Jon, 2026-12-13).
//
// Standing pattern: every Jupital Technologies app carries this button
// on its first page — "VIEW OTHER JUPITAL TECHNOLOGIES PRODUCTS" —
// opening the products screen (screens/ProductsScreen.js) built from
// constants/JupitalProducts.js, so anyone who lands in one app can
// discover the rest.
//
// SHINY, per Jon's direction: glossy gold — a bright gold face, a soft
// white gloss band across the top half, a darker gold edge, a warm
// outer glow, and a slow light-sheen sweep across the face so it reads
// as polished metal, not a flat rectangle. Dark text on the gold keeps
// it readable in the black/cyan/gold theme.
//
// Usage: <JupitalProductsButton onPress={() => navigation.navigate('Products')} />
// ─────────────────────────────────────────────────────────────────────────

export default function JupitalProductsButton({ onPress, style }) {
  const sheen = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sheen, { toValue: 1, duration: 1600, useNativeDriver: true }),
        Animated.delay(2400),
        Animated.timing(sheen, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [sheen]);

  const sheenX = sheen.interpolate({ inputRange: [0, 1], outputRange: [-90, 420] });

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.outer, style]}>
      <View style={styles.face}>
        {/* gloss band across the top half */}
        <View style={styles.gloss} />
        {/* travelling light sheen */}
        <Animated.View
          style={[styles.sheen, { transform: [{ translateX: sheenX }, { rotate: '18deg' }] }]}
        />
        <Text style={styles.label}>✦ VIEW OTHER JUPITAL TECHNOLOGIES PRODUCTS ✦</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 14,
    shadowColor: '#FFC400',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 16,
    elevation: 16,
  },
  face: {
    backgroundColor: '#FFC400',
    borderWidth: 2,
    borderColor: '#8a6d00',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '52%',
    backgroundColor: 'rgba(255,255,255,0.38)',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  sheen: {
    position: 'absolute',
    top: -14,
    width: 46,
    height: '180%',
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  label: {
    color: '#2a1e00',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
});

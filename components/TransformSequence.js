import React, { useEffect, useRef, useState } from 'react';
import { View, Image, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Colors from '../constants/Colors';

// TransformSequence — Jennifer Daydream's Guardian Legend-style
// transformation, played on the start screen when the user picks a mode:
//
//   1. CHARGE — Jennifer (canon album-cover look) glows and shakes with
//      building energy.
//   2. TRANSFORM — she folds away in a flash as her starfighter form
//      (black hull, blue panels, gold stars, feathered energy wings)
//      snaps in.
//   3. PORTAL — a gold portal ring bursts open, the starfighter zooms
//      through it in a white-gold flash… and the app lands in the
//      mode's camera screen, looking through Jennifer's eyes.
//
// Art is the canon pair from Jon's Command Center build
// (assets/jennifer.jpg + assets/jennifer-starfighter.jpg, based on the
// "Jennifer Daydreams" album cover). Pure React Native Animated API —
// no new dependencies. ~2 seconds end to end; onComplete fires once,
// after the flash, and the parent navigates.

const { width: SCREEN_W } = Dimensions.get('window');

const run = (anim) =>
  new Promise((resolve) => {
    anim.start(({ finished }) => resolve(finished));
  });

export default function TransformSequence({ visible, onComplete }) {
  const [phase, setPhase] = useState('charge');
  const animRef = useRef(null);

  const glow = useRef(new Animated.Value(0)).current;
  const jOpacity = useRef(new Animated.Value(1)).current;
  const jScale = useRef(new Animated.Value(1)).current;
  const jShake = useRef(new Animated.Value(0)).current;
  const shipOpacity = useRef(new Animated.Value(0)).current;
  const shipScale = useRef(new Animated.Value(0.5)).current;
  const shipY = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.3)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return undefined;

    // reset
    setPhase('charge');
    glow.setValue(0);
    jOpacity.setValue(1);
    jScale.setValue(1);
    jShake.setValue(0);
    shipOpacity.setValue(0);
    shipScale.setValue(0.5);
    shipY.setValue(0);
    ringScale.setValue(0.3);
    ringOpacity.setValue(0);
    flash.setValue(0);

    let cancelled = false;

    const sequence = async () => {
      // 1) CHARGE — glow builds, Jennifer trembles with energy
      const charge = Animated.parallel([
        Animated.timing(glow, { toValue: 0.95, duration: 650, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(jScale, { toValue: 1.07, duration: 220, useNativeDriver: true }),
          Animated.timing(jScale, { toValue: 1.03, duration: 200, useNativeDriver: true }),
          Animated.timing(jScale, { toValue: 1.1, duration: 230, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(jShake, { toValue: -4, duration: 70, useNativeDriver: true }),
          Animated.timing(jShake, { toValue: 4, duration: 70, useNativeDriver: true }),
          Animated.timing(jShake, { toValue: -3, duration: 70, useNativeDriver: true }),
          Animated.timing(jShake, { toValue: 3, duration: 70, useNativeDriver: true }),
          Animated.timing(jShake, { toValue: 0, duration: 70, useNativeDriver: true }),
        ]),
      ]);
      animRef.current = charge;
      await run(charge);
      if (cancelled) return;

      // 2) TRANSFORM — Jennifer folds away, the starfighter snaps in
      setPhase('transform');
      const morph = Animated.parallel([
        Animated.timing(jOpacity, { toValue: 0, duration: 320, useNativeDriver: true }),
        Animated.timing(jScale, { toValue: 0.55, duration: 320, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 320, useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(120),
          Animated.parallel([
            Animated.timing(shipOpacity, { toValue: 1, duration: 280, useNativeDriver: true }),
            Animated.spring(shipScale, { toValue: 1.05, friction: 5, tension: 90, useNativeDriver: true }),
          ]),
        ]),
      ]);
      animRef.current = morph;
      await run(morph);
      if (cancelled) return;

      // 3) PORTAL — ring bursts open, starfighter dives through the flash
      setPhase('portal');
      const portal = Animated.parallel([
        Animated.timing(ringOpacity, { toValue: 0.95, duration: 120, useNativeDriver: true }),
        Animated.timing(ringScale, { toValue: 2.8, duration: 620, useNativeDriver: true }),
        Animated.timing(shipScale, { toValue: 1.8, duration: 620, useNativeDriver: true }),
        Animated.timing(shipY, { toValue: -46, duration: 620, useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(300),
          Animated.timing(flash, { toValue: 0.92, duration: 320, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.delay(430),
          Animated.timing(shipOpacity, { toValue: 0, duration: 190, useNativeDriver: true }),
        ]),
      ]);
      animRef.current = portal;
      await run(portal);
      if (cancelled) return;

      onComplete && onComplete();
    };

    sequence();

    return () => {
      cancelled = true;
      if (animRef.current) animRef.current.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  const caption =
    phase === 'charge' ? 'CHARGING…' : phase === 'transform' ? '✦ TRANSFORM! ✦' : 'GO!';

  return (
    <View style={styles.overlay} pointerEvents="none">
      {/* energy glow behind Jennifer */}
      <Animated.View style={[styles.glow, { opacity: glow }]} />

      {/* portal ring */}
      <Animated.View
        style={[
          styles.ring,
          { opacity: ringOpacity, transform: [{ scale: ringScale }] },
        ]}
      />

      {/* Jennifer — canon portrait */}
      <Animated.Image
        source={require('../assets/jennifer.jpg')}
        style={[
          styles.jennifer,
          { opacity: jOpacity, transform: [{ scale: jScale }, { translateX: jShake }] },
        ]}
      />

      {/* Starfighter form */}
      <Animated.Image
        source={require('../assets/jennifer-starfighter.jpg')}
        style={[
          styles.ship,
          { opacity: shipOpacity, transform: [{ scale: shipScale }, { translateY: shipY }] },
        ]}
      />

      <Text style={styles.caption}>{caption}</Text>

      {/* portal flash */}
      <Animated.View style={[styles.flash, { opacity: flash }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,6,20,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.cyberCyan,
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 60,
    elevation: 30,
  },
  ring: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 6,
    borderColor: '#FFC400',
    shadowColor: '#FFC400',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 24,
  },
  jennifer: {
    width: 216,
    height: 324,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#FFC400',
  },
  ship: {
    position: 'absolute',
    width: Math.min(SCREEN_W - 40, 340),
    height: Math.min(SCREEN_W - 40, 340) * 0.66,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: Colors.cyberCyan,
  },
  caption: {
    position: 'absolute',
    bottom: '16%',
    color: '#FFC400',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 4,
    textShadowColor: Colors.cyberCyan,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFF6D8',
  },
});

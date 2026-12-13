import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Text,
  Image,
  StyleSheet,
  Animated,
  ScrollView,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Colors from '../constants/Colors';
import TransformSequence from '../components/TransformSequence';
import JupitalProductsButton from '../components/JupitalProductsButton';
import { speakIntroLine, stopSpeaking } from '../utils/VoiceReadout';

// ─────────────────────────────────────────────────────────────────────────
// START SCREEN (Phase 2)
//
// How the app comes on (Jon, 2026-12-13):
//   1. INTRO — the Abracadabra logo pulses (gentle scale + glow) while
//      Jennifer sings "Abracadabra" in a sing-song voice. The voice is
//      the device TTS via utils/VoiceReadout.js — a PLACEHOLDER for
//      Jennifer's recorded voice, swapped behind that module later.
//      Tapping anywhere skips the intro; it plays once when the app
//      opens and never blocks getting back in.
//   2. MODE CHOICE — the three mode buttons POP OUT one after the
//      other (spring scale-in):
//        PHOTO SCAN      → the Scan camera: single AND multiple item
//                          photos, one at a time.
//        VIDEO INVENTORY → the flip-through mode: pick categories, and
//                          the app auto-identifies everything matching.
//        SELL ON EBAY    → the Sell camera: Jennifer identifies the
//                          item, drafts a listing (eBay or Facebook
//                          Marketplace), priced to move.
//   3. TRANSFORM — picking a mode plays Jennifer's Guardian Legend-style
//      transformation (components/TransformSequence.js): she becomes
//      her starfighter and dives through a portal, and the app lands in
//      that mode's camera — looking through Jennifer's eyes.
//
// Jennifer's art is the canon look (the "Jennifer Daydreams" album
// cover): assets/jennifer.jpg + assets/jennifer-starfighter.jpg.
// Bottom line: © 2026 Jupital Technologies, matching Jon's Command
// Center title screen.
// ─────────────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const navigation = useNavigation();
  const [introDone, setIntroDone] = useState(false);
  const [transformTarget, setTransformTarget] = useState(null);
  const introFinishedRef = useRef(false);

  const logoPulse = useRef(new Animated.Value(1)).current;
  const logoGlow = useRef(new Animated.Value(0.35)).current;
  const btnPop1 = useRef(new Animated.Value(0)).current;
  const btnPop2 = useRef(new Animated.Value(0)).current;
  const btnPop3 = useRef(new Animated.Value(0)).current;
  const btnPop4 = useRef(new Animated.Value(0)).current;

  const finishIntro = () => {
    if (introFinishedRef.current) return;
    introFinishedRef.current = true;
    stopSpeaking();
    setIntroDone(true);
    Animated.stagger(150, [
      Animated.spring(btnPop1, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
      Animated.spring(btnPop2, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
      Animated.spring(btnPop3, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
      Animated.spring(btnPop4, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
    ]).start();
  };

  useEffect(() => {
    // Logo pulse for the length of the intro.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoPulse, { toValue: 1.06, duration: 620, useNativeDriver: true }),
          Animated.timing(logoGlow, { toValue: 0.95, duration: 620, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(logoPulse, { toValue: 1, duration: 620, useNativeDriver: true }),
          Animated.timing(logoGlow, { toValue: 0.35, duration: 620, useNativeDriver: true }),
        ]),
      ])
    );
    loop.start();

    // Jennifer sings the app on. (Device-TTS placeholder voice — see
    // utils/VoiceReadout.js.)
    const speakTimer = setTimeout(speakIntroLine, 350);
    // The intro hands over to the mode buttons on its own, tap or not.
    const doneTimer = setTimeout(finishIntro, 2400);

    return () => {
      loop.stop();
      clearTimeout(speakTimer);
      clearTimeout(doneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Leaving the start screen silences a still-playing intro line.
  useFocusEffect(
    React.useCallback(() => {
      return () => {
        if (!introFinishedRef.current) stopSpeaking();
      };
    }, [])
  );

  const pickMode = (route) => {
    stopSpeaking();
    setTransformTarget(route);
  };

  const onTransformComplete = () => {
    const route = transformTarget;
    setTransformTarget(null);
    if (route) navigation.navigate(route);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* pulsing logo */}
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.logoGlow, { opacity: logoGlow }]} />
          <Animated.Image
            source={require('../assets/logo-3cards.png')}
            style={[styles.logo, { transform: [{ scale: logoPulse }] }]}
          />
        </View>

        {/* Jennifer — canon portrait */}
        <View style={styles.jenniferWrap}>
          <Image source={require('../assets/jennifer.jpg')} style={styles.jennifer} />
          <Text style={styles.jenniferName}>✦ JENNIFER DAYDREAM ✦</Text>
          <Text style={styles.jenniferSub}>Your magical inventory helper</Text>
        </View>

        {/* mode buttons — pop out after the intro */}
        <View style={styles.buttonContainer}>
          <Animated.View style={{ opacity: btnPop1, transform: [{ scale: btnPop1 }] }}>
            <TouchableOpacity style={styles.arcadeButton} onPress={() => pickMode('Scan')}>
              <Text style={styles.buttonText}>PHOTO SCAN</Text>
              <Text style={styles.buttonSub}>Single or multiple items — snap a photo</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={{ opacity: btnPop2, transform: [{ scale: btnPop2 }] }}>
            <TouchableOpacity
              style={[styles.arcadeButton, styles.arcadeButtonAlt]}
              onPress={() => pickMode('VideoInventory')}
            >
              <Text style={[styles.buttonText, styles.buttonTextAlt]}>VIDEO INVENTORY</Text>
              <Text style={styles.buttonSub}>Flip through — it IDs everything</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={{ opacity: btnPop3, transform: [{ scale: btnPop3 }] }}>
            <TouchableOpacity style={styles.arcadeButton} onPress={() => pickMode('Sell')}>
              <Text style={styles.buttonText}>SELL IT</Text>
              <Text style={styles.buttonSub}>eBay or Facebook — Jennifer drafts the listing</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Standing pattern for EVERY Jupital Technologies app: the
              shiny products button under the mode buttons, opening the
              cross-promo products list (constants/JupitalProducts.js). */}
          <Animated.View style={{ opacity: btnPop4, transform: [{ scale: btnPop4 }] }}>
            <JupitalProductsButton
              onPress={() => {
                stopSpeaking();
                navigation.navigate('Products');
              }}
            />
          </Animated.View>
        </View>

        {/* © line — matches the Command Center title screen */}
        <View style={styles.copyrightPill}>
          <Text style={styles.copyright}>© 2026 Jupital Technologies</Text>
        </View>
      </ScrollView>

      {/* tap anywhere to skip the intro */}
      {!introDone && (
        <TouchableWithoutFeedback onPress={finishIntro}>
          <View style={styles.skipLayer} />
        </TouchableWithoutFeedback>
      )}

      {/* Guardian Legend-style transformation into the chosen mode */}
      <TransformSequence visible={!!transformTarget} onComplete={onTransformComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  logoWrap: {
    marginTop: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlow: {
    position: 'absolute',
    width: 230,
    height: 138,
    borderRadius: 69,
    backgroundColor: Colors.cyberCyan,
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 42,
    elevation: 24,
  },
  logo: {
    width: 252,
    height: 178,
    resizeMode: 'contain',
  },
  jenniferWrap: {
    marginTop: 14,
    alignItems: 'center',
  },
  jennifer: {
    width: 138,
    height: 207,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#FFC400',
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
    elevation: 16,
  },
  jenniferName: {
    color: '#FFC400',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 3,
    marginTop: 10,
  },
  jenniferSub: {
    color: Colors.textDim,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 4,
  },
  buttonContainer: {
    alignSelf: 'stretch',
    marginTop: 'auto',
    paddingTop: 18,
    gap: 14,
  },
  arcadeButton: {
    backgroundColor: '#141832',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#FFC400', // arcade gold
    alignItems: 'center',
    shadowColor: '#00E5FF', // cyan glow (Abracadabra theme)
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 20,
    elevation: 20,
  },
  arcadeButtonAlt: {
    borderColor: '#00E5FF',
    shadowColor: '#FFC400',
  },
  buttonText: {
    color: '#FFC400',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 3,
  },
  buttonTextAlt: {
    color: '#00E5FF',
  },
  buttonSub: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 6,
    opacity: 0.85,
    textAlign: 'center',
  },
  copyrightPill: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: 'rgba(20,24,50,0.92)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,196,0,0.75)',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 6,
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 10,
    elevation: 10,
  },
  copyright: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  skipLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 40,
  },
});

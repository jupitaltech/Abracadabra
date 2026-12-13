import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Animated, Image, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/Colors';
import TargetingReticle from '../components/TargetingReticle';
import { createDetectionPreview } from '../utils/FlipThroughPipeline';
import { identifyImage, deriveTitle } from '../utils/IdentifyItem';
import { guessCategory } from '../utils/ListingDraft';
import { getComps } from '../utils/CompsAPI';

// SELL MODE — capture (Phase 2).
//
// Same Jennifer's-eye camera as Photo Scan (same reticle, same marked
// detection-preview seam — see ScanEverything.js). The user photographs
// the item (multiple photos ride along with the listing), then BUILD MY
// LISTING runs the app's REAL identification (Gemini, via
// utils/IdentifyItem.js — the Wizard path) on the first photo and pulls
// comps (utils/CompsAPI.js), and hands everything to the Sell review
// screen, where the user picks the destination — eBay or Facebook
// Marketplace — and reviews/edits the generated draft.
//
// Video capture for listings arrives with the flip-through pipeline
// (Phase 2 stub); photos are the working capture today, and the screen
// says so. Nothing here posts anything — posting lives behind the
// account-link seams on the review screen.

export default function SellScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [detector, setDetector] = useState('searching');
  const cameraRef = useRef(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission]);

  useFocusEffect(
    React.useCallback(() => {
      const preview = createDetectionPreview({ onChange: setDetector });
      preview.start();
      return () => preview.stop();
    }, [])
  );

  const handleCapture = async () => {
    if (!cameraRef.current || capturing || processing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      setPhotos((prev) => [...prev, photo.uri]);
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 0.55, duration: 60, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    } catch (e) {
      Alert.alert('Capture Failed', e.message);
    }
    setCapturing(false);
  };

  const handleBuildListing = async () => {
    if (photos.length === 0 || processing) return;
    setProcessing(true);
    try {
      // Real identification of the first photo (the Wizard's Gemini call),
      // then comps for the price suggestion.
      const identificationText = await identifyImage(photos[0]);
      const seedItem = { title: deriveTitle(identificationText, 100) };
      const comps = await getComps(seedItem, guessCategory(identificationText));
      navigation.navigate('SellReview', {
        identificationText,
        comps,
        photoUris: photos,
      });
      setPhotos([]);
    } catch (e) {
      Alert.alert(
        'Identification Failed',
        `Jennifer couldn't identify that photo: ${e.message}\n\nCheck your connection and try again.`
      );
    }
    setProcessing(false);
  };

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <LinearGradient colors={['#000000', '#0a0a0a']} style={styles.container}>
        <Text style={styles.permissionText}>Camera access needed</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>GRANT PERMISSION</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  const locked = detector === 'locked';

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      <Animated.View style={[styles.flash, { opacity: flashAnim }]} pointerEvents="none" />

      <View style={styles.header} pointerEvents="none">
        <Text style={styles.headerTitle}>💰 SELL MODE — JENNIFER'S-EYE VIEW</Text>
        <Text style={styles.headerSub}>
          Photograph what you're selling — video listings arrive with the flip-through update
        </Text>
      </View>

      <View style={styles.reticleWrap} pointerEvents="none">
        <TargetingReticle locked={locked} />
        <Text style={[styles.detectorText, locked && styles.detectorTextLocked]}>
          {locked ? '◉ TARGET LOCKED' : '◎ SEARCHING…'}
        </Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.countWrap}>
          {photos.length > 0 ? (
            <>
              <Image source={{ uri: photos[photos.length - 1] }} style={styles.thumb} />
              <Text style={styles.countText}>
                {photos.length} photo{photos.length === 1 ? '' : 's'}
              </Text>
            </>
          ) : (
            <Text style={styles.countTextDim}>No photos yet</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.captureButton, locked && styles.captureButtonLocked]}
          onPress={handleCapture}
          disabled={capturing || processing}
        >
          <View style={[styles.captureInner, locked && styles.captureInnerLocked]} />
        </TouchableOpacity>

        <View style={styles.countWrap} />
      </View>

      {photos.length > 0 && (
        <TouchableOpacity
          style={[styles.buildButton, processing && styles.buildButtonBusy]}
          onPress={handleBuildListing}
          disabled={processing}
        >
          {processing ? (
            <View style={styles.processingRow}>
              <ActivityIndicator color="#FFC400" />
              <Text style={styles.buildText}>  JENNIFER IS IDENTIFYING…</Text>
            </View>
          ) : (
            <Text style={styles.buildText}>✦ BUILD MY LISTING ✦</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  flash: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FFFFFF' },
  header: { position: 'absolute', top: 54, left: 16, right: 16, alignItems: 'center' },
  headerTitle: {
    color: '#FFC400',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 5,
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  reticleWrap: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  detectorText: { color: Colors.cyberCyan, fontSize: 15, fontWeight: '900', letterSpacing: 3, marginTop: 14 },
  detectorTextLocked: { color: '#FFC400' },
  controls: {
    position: 'absolute',
    bottom: 108,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
  },
  countWrap: { width: 92, alignItems: 'center' },
  thumb: { width: 46, height: 46, borderRadius: 8, borderWidth: 2, borderColor: '#FFC400', marginBottom: 5 },
  countText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  countTextDim: { color: 'rgba(255,255,255,0.55)', fontSize: 12, fontWeight: '600' },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: Colors.cyberCyan,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  captureButtonLocked: {
    borderColor: '#FFC400',
    shadowColor: '#FFC400',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 18,
    elevation: 18,
  },
  captureInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(0,229,255,0.85)' },
  captureInnerLocked: { backgroundColor: '#FFC400' },
  buildButton: {
    position: 'absolute',
    bottom: 34,
    alignSelf: 'center',
    backgroundColor: '#141832',
    borderWidth: 3,
    borderColor: '#FFC400',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 26,
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 14,
    elevation: 14,
  },
  buildButtonBusy: { opacity: 0.75 },
  buildText: { color: '#FFC400', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  processingRow: { flexDirection: 'row', alignItems: 'center' },
  permissionText: { color: '#00FFFF', fontSize: 18, textAlign: 'center', marginBottom: 30, marginTop: 200 },
  permissionButton: { backgroundColor: '#00FFFF', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25, alignSelf: 'center' },
  permissionButtonText: { color: '#000', fontWeight: '900', fontSize: 16 },
});

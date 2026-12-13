import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Animated, Image } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/Colors';
import TargetingReticle from '../components/TargetingReticle';
import { createDetectionPreview } from '../utils/FlipThroughPipeline';

// PHOTO SCAN — Jennifer's-eye view (Phase 2).
//
// After the start screen's transformation, the user lands here: the
// camera IS Jennifer's eyes. A targeting reticle sits in the center and
// lights up gold when an object is recognized; the user fires the
// capture button while it's lit. One item or many — photos accumulate,
// then IDENTIFY hands them all to Jennifer (the Wizard) for the app's
// real Gemini identification, and from there to the Results screen.
//
// HONEST SEAM: the reticle's searching/locked states are driven by
// createDetectionPreview() (utils/FlipThroughPipeline.js) — a marked
// placeholder that cycles the UI on timers and recognizes NOTHING.
// The capture button always works; the actual identification is real
// and happens in the Wizard from the captured photos. The in-app
// caption below says "targeting preview" for the same reason. When the
// real detector lands, it drives the same two states.

export default function ScanEverything() {
  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [detector, setDetector] = useState('searching');
  const cameraRef = useRef(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission]);

  // Run the detection preview only while this screen is focused.
  useFocusEffect(
    React.useCallback(() => {
      const preview = createDetectionPreview({ onChange: setDetector });
      preview.start();
      return () => preview.stop();
    }, [])
  );

  const handleCapture = async () => {
    if (!cameraRef.current || capturing) return;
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

  const handleIdentify = () => {
    if (photos.length === 0) return;
    const uris = photos;
    setPhotos([]);
    navigation.navigate('Wizard', { imageUris: uris });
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

      {/* capture flash */}
      <Animated.View style={[styles.flash, { opacity: flashAnim }]} pointerEvents="none" />

      {/* POV header */}
      <View style={styles.header} pointerEvents="none">
        <Text style={styles.headerTitle}>👁 JENNIFER'S-EYE VIEW</Text>
        <Text style={styles.headerSub}>Targeting preview — full auto-detection arrives in a later update</Text>
      </View>

      {/* targeting reticle */}
      <View style={styles.reticleWrap} pointerEvents="none">
        <TargetingReticle locked={locked} />
        <Text style={[styles.detectorText, locked && styles.detectorTextLocked]}>
          {locked ? '◉ TARGET LOCKED' : '◎ SEARCHING…'}
        </Text>
      </View>

      {/* bottom controls */}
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
          disabled={capturing}
        >
          <View style={[styles.captureInner, locked && styles.captureInnerLocked]} />
        </TouchableOpacity>

        <View style={styles.countWrap} />
      </View>

      {photos.length > 0 && (
        <TouchableOpacity style={styles.identifyButton} onPress={handleIdentify}>
          <Text style={styles.identifyText}>
            ✦ IDENTIFY {photos.length} ITEM{photos.length === 1 ? '' : 'S'} ✦
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  flash: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FFFFFF' },
  header: { position: 'absolute', top: 54, left: 0, right: 0, alignItems: 'center' },
  headerTitle: {
    color: '#FFC400',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 3,
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 5,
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
  identifyButton: {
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
  identifyText: { color: '#FFC400', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  permissionText: { color: '#00FFFF', fontSize: 18, textAlign: 'center', marginBottom: 30, marginTop: 200 },
  permissionButton: { backgroundColor: '#00FFFF', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25, alignSelf: 'center' },
  permissionButtonText: { color: '#000', fontWeight: '900', fontSize: 16 },
});

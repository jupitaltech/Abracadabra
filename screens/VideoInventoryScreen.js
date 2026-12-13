import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import LogoHeader from '../components/LogoHeader';
import Colors from '../constants/Colors';
import { CATEGORIES } from '../constants/Categories';
import { importVideo, createDetectionPreview } from '../utils/FlipThroughPipeline';
import TargetingReticle from '../components/TargetingReticle';

// Video Inventory — the flip-through mode (Jon's original "Shazam for
// collectibles" flow, confirmed 2026-12-13 as the design he wants):
// pick what to look for, hit start, and the app watches the flip-through
// and auto-identifies everything matching the selected categories,
// building the inventory list for Excel export.
//
// PHASE 2 STATUS: category selection is real. START now opens Jennifer's
// first-person TARGETING VIEW over the live camera — the same POV the
// photo modes use (center reticle that lights up on a lock) — so the
// user can see exactly the view the flip-through will use. The reticle
// is driven by the marked detection PREVIEW (createDetectionPreview in
// utils/FlipThroughPipeline.js): it recognizes NOTHING yet. The actual
// flip-through recorder + detector (captureVideo / detectItems) remain
// Phase 2 stubs, and the POV panel says so in plain words. Nothing here
// fakes a scan or invents results.

export default function VideoInventoryScreen() {
  const [selected, setSelected] = useState(['Comics', 'Cards', 'Magazines']);
  const [status, setStatus] = useState('');
  const [povOpen, setPovOpen] = useState(false);
  const [detector, setDetector] = useState('searching');
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission]);

  // Detection preview runs only while the POV panel is open.
  useEffect(() => {
    if (!povOpen) return undefined;
    const preview = createDetectionPreview({ onChange: setDetector });
    preview.start();
    return () => preview.stop();
  }, [povOpen]);

  const toggleCategory = (cat) => {
    setSelected((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const openPov = () => {
    if (selected.length === 0) {
      setStatus('Pick at least one category first — the app needs to know what to look for.');
      return;
    }
    setStatus('');
    setPovOpen(true);
  };

  const runStub = async (fn, label) => {
    if (selected.length === 0) {
      setStatus('Pick at least one category first — the app needs to know what to look for.');
      return;
    }
    try {
      await fn();
    } catch (e) {
      setStatus(
        `${label}: the flip-through detection pipeline is Phase 2 and isn't built yet. ` +
          `Your categories (${selected.join(', ')}) are set for this session.`
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <LogoHeader />
      <View style={styles.body}>
        <Text style={styles.title}>VIDEO INVENTORY</Text>
        <Text style={styles.subtitle}>
          Flip through your collection and the app identifies everything it
          sees that matches what you ask it to look for — no button presses
          per item. Results build your inventory list for Excel export.
        </Text>

        <Text style={styles.sectionLabel}>WHAT SHOULD IT LOOK FOR?</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((cat) => {
            const active = selected.includes(cat);
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.arcadeButton}
          onPress={openPov}
        >
          <Text style={styles.arcadeButtonText}>▶ START VIDEO INVENTORY</Text>
        </TouchableOpacity>

        {/* Jennifer's-eye targeting view — the POV the flip-through
            will use, over the live camera. Preview only: the recorder
            and auto-detector behind it are Phase 2. */}
        {povOpen && (
          <View style={styles.povPanel}>
            {permission && permission.granted ? (
              <>
                <CameraView style={styles.povCamera} facing="back" />
                <View style={styles.povReticle} pointerEvents="none">
                  <TargetingReticle locked={detector === 'locked'} size={190} />
                  <Text style={[styles.povState, detector === 'locked' && styles.povStateLocked]}>
                    {detector === 'locked' ? '◉ TARGET LOCKED' : '◎ SEARCHING…'}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.povNoCam}>
                <Text style={styles.povNote}>Camera access needed for the targeting view.</Text>
                <TouchableOpacity style={styles.povGrant} onPress={requestPermission}>
                  <Text style={styles.povGrantText}>GRANT PERMISSION</Text>
                </TouchableOpacity>
              </View>
            )}
            <Text style={styles.povNote}>
              👁 You're seeing Jennifer's targeting view — the eyes the flip-through will use,
              hunting for: {selected.join(', ')}. This is a PREVIEW: the recorder and
              auto-detector are still being built, so nothing is being recorded or identified yet.
            </Text>
            <TouchableOpacity style={styles.povClose} onPress={() => setPovOpen(false)}>
              <Text style={styles.povCloseText}>CLOSE VIEW</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.arcadeButton, styles.arcadeButtonAlt]}
          onPress={() => runStub(importVideo, 'Import video')}
        >
          <Text style={[styles.arcadeButtonText, styles.arcadeButtonTextAlt]}>IMPORT A VIDEO</Text>
        </TouchableOpacity>

        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  body: { padding: 20 },
  title: { color: Colors.electricGreen, fontSize: 28, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  subtitle: { color: Colors.textDim, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 10 },
  sectionLabel: { color: Colors.cyberCyan, fontSize: 13, fontWeight: '900', letterSpacing: 2, marginTop: 26, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { borderWidth: 2, borderColor: '#3A3F66', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: Colors.cardBg },
  chipActive: { borderColor: '#FFC400', backgroundColor: 'rgba(255,196,0,0.12)' },
  chipText: { color: Colors.textDim, fontSize: 14, fontWeight: '700' },
  chipTextActive: { color: '#FFC400' },
  // Gold arcade styling (Command Center Press Enter look) adapted to the
  // black/cyan Abracadabra theme — same treatment as HomeScreen's buttons.
  arcadeButton: {
    backgroundColor: '#141832',
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#FFC400',
    alignItems: 'center',
    marginTop: 26,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
    elevation: 16,
  },
  arcadeButtonAlt: { borderColor: Colors.cyberCyan, shadowColor: '#FFC400' },
  arcadeButtonText: { color: '#FFC400', fontSize: 19, fontWeight: '900', letterSpacing: 2 },
  arcadeButtonTextAlt: { color: Colors.cyberCyan },
  status: { color: Colors.text, fontSize: 14, lineHeight: 20, marginTop: 20, textAlign: 'center' },
  povPanel: {
    marginTop: 24,
    borderWidth: 2.5,
    borderColor: '#FFC400',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  povCamera: { height: 380 },
  povReticle: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 380,
    alignItems: 'center',
    justifyContent: 'center',
  },
  povState: { color: Colors.cyberCyan, fontSize: 13, fontWeight: '900', letterSpacing: 3, marginTop: 10 },
  povStateLocked: { color: '#FFC400' },
  povNoCam: { height: 380, alignItems: 'center', justifyContent: 'center', padding: 20 },
  povNote: { color: Colors.textDim, fontSize: 12.5, lineHeight: 18, padding: 14, textAlign: 'center' },
  povGrant: { backgroundColor: Colors.cyberCyan, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 22, marginTop: 12 },
  povGrantText: { color: '#000', fontWeight: '900', fontSize: 13 },
  povClose: {
    borderTopWidth: 1.5,
    borderTopColor: '#3A3F66',
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
  },
  povCloseText: { color: '#FFC400', fontSize: 13, fontWeight: '900', letterSpacing: 2 },
});

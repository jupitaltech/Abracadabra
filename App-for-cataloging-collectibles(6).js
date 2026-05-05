import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Camera } from 'expo-camera';
import Colors from '../constants/Colors';
import { CATEGORIES } from '../constants/Categories';
import CategoryTabs from '../components/CategoryTabs';
import LogoHeader from '../components/LogoHeader';

export default function ScanEverything() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState({});
  const [activeTab, setActiveTab] = useState('Video Games');

  const startScan = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
    if (status === 'granted') setScanning(true);
  };

  const handleScanComplete = (mockData) => {
    // Replace with your AI API call later
    setResults(mockData);
    setScanning(false);
  };

  if (scanning) {
    return (
      <Camera style={styles.camera} type={Camera.Constants.Type.back}>
        <View style={styles.scanOverlay}>
          <Text style={styles.scanText}>Scanning Everything...</Text>
          <TouchableOpacity style={styles.stopBtn} onPress={() => handleScanComplete({
            'Video Games': [{ title: 'Super Mario Bros', system: 'NES', year: 1985, condition: 'CIB', lastSold: 320 }],
            'Toys': [{ name: 'He-Man', year: 1982, condition: 'Loose', lastSold: 45 }]
          })}>
            <Text style={styles.btnText}>Stop + Process</Text>
          </TouchableOpacity>
        </View>
      </Camera>
    );
  }

  return (
    <View style={styles.container}>
      <LogoHeader />
      <TouchableOpacity style={styles.scanBtn} onPress={startScan}>
        <Text style={styles.scanBtnText}>⚡ SCAN EVERYTHING! ⚡</Text>
      </TouchableOpacity>
      
      <CategoryTabs 
        tabs={CATEGORIES} 
        active={activeTab} 
        onChange={setActiveTab} 
      />
      
      <ScrollView style={styles.results}>
        {(results[activeTab] || []).map((item, i) => (
          <View key={i} style={styles.itemCard}>
            <Text style={styles.itemTitle}>{item.title || item.name}</Text>
            <Text style={styles.itemMeta}>
              {item.year} | {item.system || item.condition} | Last Sold: ${item.lastSold}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  camera: { flex: 1 },
  scanOverlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', padding: 40 },
  scanText: { color: Colors.electricGreen, fontSize: 24, marginBottom: 20 },
  stopBtn: { backgroundColor: Colors.neonPink, padding: 16, borderRadius: 12 },
  btnText: { color: Colors.deepSpace, fontWeight: 'bold' },
  scanBtn: { backgroundColor: Colors.electricGreen, margin: 16, padding: 20, borderRadius: 16, alignItems: 'center' },
  scanBtnText: { color: Colors.deepSpace, fontSize: 18, fontWeight: '900' },
  results: { flex: 1, padding: 16 },
  itemCard: { backgroundColor: Colors.cardBg, padding: 12, borderRadius: 8, marginBottom: 8 },
  itemTitle: { color: Colors.text, fontSize: 16, fontWeight: 'bold' },
  itemMeta: { color: Colors.textDim, fontSize: 12, marginTop: 4 }
});
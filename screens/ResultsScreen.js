import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as MailComposer from 'expo-mail-composer';
import * as Sharing from 'expo-sharing';
import Colors from '../constants/Colors';
import ItemCard from '../components/ItemCard';
import { buildExcelFile } from '../utils/ExportUtils';
import { readItemList, stopSpeaking } from '../utils/VoiceReadout';

// RESULTS — Jennifer delivers the inventory (Phase 2, Jon's design).
//
// When a scan finishes, Jennifer asks how the user wants their results:
//
//   📧 EMAIL ME THE EXCEL FILE — the inventory workbook (built by
//      utils/ExportUtils.js, the app's real xlsx export) is attached to
//      an email via expo-mail-composer, addressed by the user in their
//      own mail app. If no mail account is available on the device, the
//      app falls back to the system share sheet and SAYS SO on screen.
//
//   📋 JUST SHOW ME — the results appear as a list (ItemCard) AND
//      Jennifer reads the list aloud, item by item. The reading voice
//      is the device TTS standing in for Jennifer's recorded voice —
//      see utils/VoiceReadout.js; the screen does not claim otherwise.
//
// Items arrive via route params from the Wizard (Jennifer's real Gemini
// identifications). Grouping by category feeds the workbook's sheets,
// matching ExportUtils' { category: [items] } shape.

export default function ResultsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const items = route.params?.items || [];

  const [choice, setChoice] = useState(null); // 'email' | 'show'
  const [emailStatus, setEmailStatus] = useState('');
  const [emailing, setEmailing] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Stop any readout when leaving the screen.
  useEffect(() => stopSpeaking, []);

  const groupedForExport = () =>
    items.reduce((acc, item) => {
      const category = item.category || 'Scans';
      (acc[category] = acc[category] || []).push({
        title: item.title || item.name || 'Untitled item',
        year: item.year || '',
        condition: item.condition || item.system || '',
        lastSold: item.lastSold != null ? item.lastSold : '',
        notes: item.notes || '',
      });
      return acc;
    }, {});

  const handleEmail = async () => {
    setChoice('email');
    setEmailing(true);
    setEmailStatus('');
    try {
      const uri = await buildExcelFile(groupedForExport());
      const mailAvailable = await MailComposer.isAvailableAsync();
      if (mailAvailable) {
        const result = await MailComposer.composeAsync({
          subject: 'Your Abracadabra Inventory',
          body:
            `Hi!\n\nAttached is your inventory from Abracadabra — ${items.length} item` +
            `${items.length === 1 ? '' : 's'} identified by Jennifer Daydream.\n\nAbracadabra! ✨`,
          attachments: [uri],
        });
        setEmailStatus(
          result.status === 'sent'
            ? '✓ Sent! Your Excel inventory is on its way.'
            : result.status === 'saved'
              ? '✓ Saved as a draft in your mail app.'
              : 'Email closed — the file is ready whenever you are.'
        );
      } else {
        // Honest fallback: no mail on this device → share sheet instead,
        // and the screen says exactly that.
        await Sharing.shareAsync(uri);
        setEmailStatus(
          "Email isn't set up on this device, so I opened the share sheet instead — " +
            'you can send the Excel file from there (Messages, Drive, email apps, …).'
        );
      }
    } catch (e) {
      setEmailStatus(`Couldn't prepare the email: ${e.message}`);
    }
    setEmailing(false);
  };

  const handleShowMe = () => {
    setChoice('show');
    setSpeaking(true);
    readItemList(items, { onDone: () => setSpeaking(false) });
  };

  const handleStopReading = () => {
    stopSpeaking();
    setSpeaking(false);
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Image source={require('../assets/jennifer.jpg')} style={styles.jenniferThumb} />
          <View style={styles.headerText}>
            <Text style={styles.title}>YOUR RESULTS</Text>
            <Text style={styles.subtitle}>Nothing here yet — scan something and I'll identify it for you.</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.arcadeButton} onPress={() => navigation.navigate('Scan')}>
          <Text style={styles.arcadeButtonText}>GO SCAN SOMETHING</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../assets/jennifer.jpg')} style={styles.jenniferThumb} />
        <View style={styles.headerText}>
          <Text style={styles.title}>YOUR RESULTS</Text>
          <Text style={styles.subtitle}>
            {items.length} item{items.length === 1 ? '' : 's'} identified. How would you like them?
          </Text>
        </View>
      </View>

      {/* Jennifer's delivery question */}
      <View style={styles.choiceCard}>
        <Text style={styles.choiceQuestion}>
          💬 Want me to email this to you as an Excel file?
        </Text>
        <TouchableOpacity
          style={[styles.arcadeButton, emailing && styles.buttonBusy]}
          onPress={handleEmail}
          disabled={emailing}
        >
          {emailing ? (
            <View style={styles.row}>
              <ActivityIndicator color="#FFC400" />
              <Text style={styles.arcadeButtonText}>  PREPARING YOUR FILE…</Text>
            </View>
          ) : (
            <Text style={styles.arcadeButtonText}>📧 EMAIL ME THE EXCEL FILE</Text>
          )}
        </TouchableOpacity>
        {emailStatus ? <Text style={styles.status}>{emailStatus}</Text> : null}

        <TouchableOpacity
          style={[styles.arcadeButton, styles.arcadeButtonAlt]}
          onPress={handleShowMe}
        >
          <Text style={[styles.arcadeButtonText, styles.arcadeButtonTextAlt]}>📋 JUST SHOW ME</Text>
        </TouchableOpacity>
        <Text style={styles.caption}>
          "Just show me" lists everything here — and I'll read the list aloud to you.
        </Text>
        {speaking && (
          <TouchableOpacity style={styles.stopButton} onPress={handleStopReading}>
            <Text style={styles.stopButtonText}>⏹ STOP READING</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* the list — appears once a delivery is chosen */}
      {choice && (
        <View style={styles.list}>
          <Text style={styles.listTitle}>YOUR INVENTORY</Text>
          {items.map((item, i) => (
            <ItemCard key={`${item.title || 'item'}-${i}`} item={item} />
          ))}
          {!speaking && choice === 'show' && (
            <TouchableOpacity style={styles.stopButton} onPress={handleShowMe}>
              <Text style={styles.stopButtonText}>🔊 READ IT AGAIN</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={{ height: 36 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  header: { flexDirection: 'row', padding: 20, paddingTop: 58, alignItems: 'center' },
  jenniferThumb: { width: 56, height: 84, borderRadius: 10, borderWidth: 2, borderColor: '#FFC400' },
  headerText: { flex: 1, marginLeft: 14 },
  title: { color: '#FFC400', fontSize: 21, fontWeight: '900', letterSpacing: 2 },
  subtitle: { color: Colors.textDim, fontSize: 13, lineHeight: 19, marginTop: 5 },
  choiceCard: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(0,229,255,0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(0,229,255,0.35)',
    borderRadius: 16,
    padding: 18,
  },
  choiceQuestion: { color: Colors.text, fontSize: 16, fontWeight: '700', lineHeight: 23, marginBottom: 16 },
  arcadeButton: {
    backgroundColor: '#141832',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#FFC400',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 14,
    elevation: 14,
  },
  arcadeButtonAlt: { borderColor: Colors.cyberCyan, shadowColor: '#FFC400' },
  arcadeButtonText: { color: '#FFC400', fontSize: 15, fontWeight: '900', letterSpacing: 1.5 },
  arcadeButtonTextAlt: { color: Colors.cyberCyan },
  buttonBusy: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center' },
  caption: { color: Colors.textDim, fontSize: 12, lineHeight: 17, marginTop: 10, textAlign: 'center' },
  status: { color: Colors.electricGreen, fontSize: 13, lineHeight: 19, marginTop: 12, textAlign: 'center' },
  stopButton: {
    marginTop: 14,
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: Colors.neonPink,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: Colors.cardBg,
  },
  stopButtonText: { color: Colors.neonPink, fontSize: 12.5, fontWeight: '900', letterSpacing: 1.5 },
  list: { padding: 20 },
  listTitle: { color: Colors.cyberCyan, fontSize: 14, fontWeight: '900', letterSpacing: 2.5, marginBottom: 14 },
});

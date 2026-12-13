import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Image, ActivityIndicator, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { identifyImage, deriveTitle } from '../utils/IdentifyItem';
import { PROMO_CARD_TITLE, PROMO_CARD_TEXT, PROMO_SPOKEN_LINE, ON_TASK_REPLY, isOnTaskQuestion } from '../utils/CommandCenterPromo';
import { speakCommandCenterPromo } from '../utils/VoiceReadout';

// JENNIFER DAYDREAM — the app's agent (Phase 2).
//
// This screen was the "Wizard"; the helper is now Jennifer Daydream
// herself, in name, face, and voice-of-the-copy — the same Jennifer as
// Jon's Command Center, canon album-cover look (assets/jennifer.jpg).
// The identification is unchanged in substance: the app's Gemini call,
// now shared via utils/IdentifyItem.js (same model, same prompt).
//
// Flow: Photo Scan hands over one or many photo URIs → Jennifer
// identifies each for real → every identified item is collected →
// VIEW RESULTS takes the user to the Results screen, where Jennifer
// offers the Excel-by-email or the on-screen list read aloud
// (screens/ResultsScreen.js).
//
// (The tab route is still named 'Wizard' — that's an internal route
// name; everything the user sees says Jennifer.)

export default function WizardScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: "Hi! I'm Jennifer Daydream — the magic behind Abracadabra. ✨ Show me a collectible and I'll tell you what it is.",
      sender: 'jennifer',
    },
  ]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState('');
  const processedKeyRef = useRef('');

  // The question box. On-task questions (identifying / selling /
  // inventory) get Jennifer's app guidance. Anything else is a general
  // question beyond this app's job — Jennifer answers with the Command
  // Center promo, on screen AND spoken (Jon's cross-promo design; copy
  // and the simple intent check live in utils/CommandCenterPromo.js).
  const handleAsk = () => {
    const text = question.trim();
    if (!text) return;
    setQuestion('');
    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, text, sender: 'user' }]);
    if (isOnTaskQuestion(text)) {
      setMessages((prev) => [...prev, { id: `reply-${Date.now()}`, text: ON_TASK_REPLY, sender: 'jennifer' }]);
    } else {
      setMessages((prev) => [...prev, { id: `promo-${Date.now()}`, text: PROMO_SPOKEN_LINE, sender: 'jennifer' }]);
      speakCommandCenterPromo();
    }
  };

  useEffect(() => {
    const uris = route.params?.imageUris?.length
      ? route.params.imageUris
      : route.params?.imageUri
        ? [route.params.imageUri]
        : [];
    if (uris.length === 0) return;
    const key = uris.join('|');
    if (processedKeyRef.current === key) return;
    processedKeyRef.current = key;
    (async () => {
      for (const uri of uris) {
        await runIdentification(uri);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.params]);

  const runIdentification = async (imageUri) => {
    setLoading(true);
    const msgId = `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [
      ...prev,
      { id: msgId, text: 'Let me take a look at that…', sender: 'jennifer', image: imageUri },
    ]);

    try {
      const text = await identifyImage(imageUri);
      setMessages((prev) => [
        ...prev,
        { id: `result-${Date.now()}`, text, sender: 'jennifer' },
      ]);
      setItems((prev) => [
        ...prev,
        {
          title: deriveTitle(text),
          category: 'Scans',
          year: '',
          condition: '',
          notes: text,
          image: imageUri,
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { id: `error-${Date.now()}`, text: `Hmm, that one stumped me: ${e.message}`, sender: 'jennifer' },
      ]);
      console.log('Full error:', e);
    }
    setLoading(false);
  };

  return (
    <LinearGradient colors={['#000000', '#0a0a0a']} style={{ flex: 1 }}>
      <View style={styles.header}>
        <Image source={require('../assets/jennifer.jpg')} style={styles.jenniferThumb} />
        <View>
          <Text style={styles.headerName}>JENNIFER DAYDREAM</Text>
          <Text style={styles.headerSub}>Your magical inventory helper</Text>
        </View>
      </View>

      {/* Command Center cross-promo card (copy in utils/CommandCenterPromo.js —
          phrased as "coming to the Play Store": the listing isn't live yet) */}
      <View style={styles.promoCard}>
        <Text style={styles.promoTitle}>{PROMO_CARD_TITLE}</Text>
        <Text style={styles.promoText}>{PROMO_CARD_TEXT}</Text>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }} contentContainerStyle={{ paddingVertical: 20 }}>
        {messages.map((msg) => (
          <View key={msg.id} style={{ marginBottom: 12 }}>
            {msg.image && (
              <Image
                source={{ uri: msg.image }}
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: '#FFC400',
                  alignSelf: 'center',
                  marginBottom: 10,
                }}
              />
            )}
            <Text style={[styles.senderLabel, msg.sender === 'user' && styles.senderLabelUser]}>
              {msg.sender === 'user' ? 'YOU' : 'JENNIFER'}
            </Text>
            <View
              style={{
                maxWidth: '85%',
                padding: 14,
                borderRadius: 16,
                marginBottom: 12,
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                backgroundColor: msg.sender === 'user' ? 'rgba(255, 196, 0, 0.12)' : 'rgba(0, 255, 255, 0.1)',
                borderWidth: 1,
                borderColor: msg.sender === 'user' ? 'rgba(255, 196, 0, 0.45)' : 'rgba(0, 255, 255, 0.3)',
              }}
            >
              <Text style={{ color: '#E8FFFF', fontSize: 15, lineHeight: 22 }}>{msg.text}</Text>
            </View>
          </View>
        ))}
        {loading && <ActivityIndicator size="large" color="#FFC400" style={{ margin: 20 }} />}
      </ScrollView>

      {/* question box — off-task questions get the Command Center promo */}
      <View style={styles.askRow}>
        <TextInput
          style={styles.askInput}
          value={question}
          onChangeText={setQuestion}
          placeholder="Ask Jennifer anything…"
          placeholderTextColor="#8A8FB3"
          returnKeyType="send"
          onSubmitEditing={handleAsk}
        />
        <TouchableOpacity style={styles.askButton} onPress={handleAsk}>
          <Text style={styles.askButtonText}>ASK</Text>
        </TouchableOpacity>
      </View>

      {items.length > 0 && (
        <TouchableOpacity
          style={styles.resultsButton}
          onPress={() => navigation.navigate('Results', { items })}
        >
          <Text style={styles.resultsButtonText}>
            ✦ VIEW RESULTS ({items.length}) ✦
          </Text>
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#FFC400',
  },
  jenniferThumb: {
    width: 46,
    height: 69,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#FFC400',
    marginRight: 13,
  },
  headerName: { fontSize: 19, fontWeight: '900', color: '#FFC400', letterSpacing: 2.5 },
  headerSub: { fontSize: 12, fontWeight: '700', color: '#8A8FB3', letterSpacing: 1, marginTop: 3 },
  senderLabel: { color: '#FFC400', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 5, marginLeft: 4 },
  senderLabelUser: { alignSelf: 'flex-end', marginLeft: 0, marginRight: 4 },
  promoCard: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: 'rgba(255,196,0,0.07)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,196,0,0.5)',
    borderRadius: 14,
    padding: 14,
  },
  promoTitle: { color: '#FFC400', fontSize: 12.5, fontWeight: '900', letterSpacing: 2, marginBottom: 6 },
  promoText: { color: '#E8FFFF', fontSize: 13, lineHeight: 19 },
  askRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
  },
  askInput: {
    flex: 1,
    backgroundColor: '#141832',
    borderWidth: 1.5,
    borderColor: '#3A3F66',
    borderRadius: 999,
    color: '#FFFFFF',
    fontSize: 14.5,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  askButton: {
    backgroundColor: '#141832',
    borderWidth: 2.5,
    borderColor: '#FFC400',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  askButtonText: { color: '#FFC400', fontSize: 13, fontWeight: '900', letterSpacing: 2 },
  resultsButton: {
    margin: 16,
    marginBottom: 24,
    backgroundColor: '#141832',
    borderWidth: 3,
    borderColor: '#FFC400',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 14,
    elevation: 14,
  },
  resultsButtonText: { color: '#FFC400', fontSize: 15, fontWeight: '900', letterSpacing: 2 },
});

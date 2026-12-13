import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Colors from '../constants/Colors';

// LINK FACEBOOK ACCOUNT — the account-link seam for Marketplace
// (Phase 2). Mirrors EbayLinkScreen, with one big difference, stated
// plainly below and in utils/FacebookAccount.js:
//
//   Meta offers NO public API for third-party apps to post personal
//   Facebook Marketplace listings.
//
// So there is no sign-in flow that would let this app publish to
// Marketplace on a user's behalf — not now, and not behind any setting.
// What linking means in Jon's design is tying the listing (especially
// its pickup location) to the user's own Facebook account and area;
// the actual posting is a handoff the user finishes inside Facebook
// (see the Sell review screen). If Meta ever opens commerce
// permissions / API access for this, this screen is where the real
// login would plug in. Until then it explains, and does NOT imitate a
// Facebook login — a fake sign-in page would be a phishing pattern.

export default function FacebookLinkScreen() {
  const navigation = useNavigation();
  const [status, setStatus] = useState('');

  const handleContinue = () => {
    setStatus(
      "Facebook account linking for Marketplace is pending Meta commerce permissions. " +
        "Meta doesn't currently let other apps post Marketplace listings, so for now " +
        'Abracadabra prepares your listing and you finish it in the Facebook app — ' +
        'your draft is waiting on the review screen.'
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.body}>
        <Image source={require('../assets/jennifer.jpg')} style={styles.jennifer} />
        <Text style={styles.title}>LINK YOUR FACEBOOK ACCOUNT</Text>
        <Text style={styles.text}>
          Marketplace listings live on <Text style={styles.bold}>your Facebook account</Text>,
          and buyers see the pickup area tied to it. Linking keeps your listings and your
          location yours.
        </Text>
        <Text style={styles.text}>
          One honest catch: <Text style={styles.bold}>Meta doesn't offer an API for apps to post
          Marketplace listings</Text>, so even linked, posting finishes inside Facebook —
          Abracadabra prepares everything and hands it over. If Meta opens that access,
          this is where the real sign-in will live.
        </Text>

        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>CONTINUE TO FACEBOOK SIGN-IN</Text>
        </TouchableOpacity>

        {status ? <Text style={styles.status}>{status}</Text> : null}

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← BACK TO MY LISTING DRAFT</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.deepSpace },
  body: { padding: 22, paddingTop: 58, alignItems: 'center' },
  jennifer: { width: 92, height: 138, borderRadius: 14, borderWidth: 2.5, borderColor: '#FFC400', marginBottom: 20 },
  title: { color: '#FFC400', fontSize: 20, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  text: { color: Colors.text, fontSize: 15, lineHeight: 22, marginTop: 16, textAlign: 'center' },
  bold: { fontWeight: '800', color: Colors.cyberCyan },
  continueButton: {
    marginTop: 28,
    alignSelf: 'stretch',
    backgroundColor: '#141832',
    borderWidth: 3,
    borderColor: '#FFC400',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: Colors.cyberCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 14,
    elevation: 14,
  },
  continueText: { color: '#FFC400', fontSize: 14.5, fontWeight: '900', letterSpacing: 1.5 },
  status: { color: Colors.electricGreen, fontSize: 13.5, lineHeight: 20, marginTop: 20, textAlign: 'center' },
  backButton: { marginTop: 26, paddingVertical: 10 },
  backText: { color: Colors.textDim, fontSize: 13, fontWeight: '800', letterSpacing: 1.5 },
});

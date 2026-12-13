import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Colors from '../constants/Colors';

// LINK EBAY ACCOUNT — the account-link seam (Phase 2).
//
// Jon's rule: "the user would have to link up their eBay ID" before
// Sell mode can post. The real flow, when it lands, is eBay's official
// OAuth sign-in: the user logs in ON EBAY's page (their password never
// enters this app), grants Sell permissions, and eBay returns tokens
// that live in on-device secure storage. Posting then goes through the
// eBay Sell API. See utils/EbayAccount.js for the full seam notes.
//
// WHAT'S MISSING (why the button below doesn't open a sign-in yet):
// the OAuth flow needs Jon's eBay DEVELOPER APP credentials (client ID
// from developer.ebay.com) and the token exchange must never ship
// secrets in the app bundle. Until that registration exists, this
// screen explains the step honestly instead of faking a sign-in page —
// an imitation eBay login inside the app would be a phishing pattern,
// and this app will never do that.

export default function EbayLinkScreen() {
  const navigation = useNavigation();
  const [status, setStatus] = useState('');

  const handleContinue = () => {
    setStatus(
      "Account linking isn't switched on yet. It needs the eBay developer app setup " +
        '(a one-time registration by the app\'s owner) — once that\'s in place, this button ' +
        "will take you to eBay's own sign-in page. Your listing draft is waiting on the review screen."
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.body}>
        <Image source={require('../assets/jennifer.jpg')} style={styles.jennifer} />
        <Text style={styles.title}>LINK YOUR EBAY ACCOUNT</Text>
        <Text style={styles.text}>
          To post listings for you, Abracadabra connects to <Text style={styles.bold}>your own
          eBay account</Text> — your listings, your sales, your money.
        </Text>
        <Text style={styles.text}>
          Linking uses eBay's official sign-in: you'll log in on <Text style={styles.bold}>eBay's
          own page</Text> (your password never enters this app) and approve Sell permissions.
          You can disconnect any time from your eBay account settings.
        </Text>

        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>CONTINUE TO EBAY SIGN-IN</Text>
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
  title: { color: '#FFC400', fontSize: 21, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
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
  continueText: { color: '#FFC400', fontSize: 15, fontWeight: '900', letterSpacing: 1.5 },
  status: { color: Colors.electricGreen, fontSize: 13.5, lineHeight: 20, marginTop: 20, textAlign: 'center' },
  backButton: { marginTop: 26, paddingVertical: 10 },
  backText: { color: Colors.textDim, fontSize: 13, fontWeight: '800', letterSpacing: 1.5 },
});

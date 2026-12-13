import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Share, Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Colors from '../constants/Colors';
import { CATEGORIES } from '../constants/Categories';
import {
  buildListingDraft, buildMarketplaceDraft,
  EBAY_CONDITIONS, MARKETPLACE_CONDITIONS, EBAY_TITLE_LIMIT, MARKETPLACE_TITLE_LIMIT,
} from '../utils/ListingDraft';
import { isEbayLinked } from '../utils/EbayAccount';
import { isFacebookLinked } from '../utils/FacebookAccount';
import { speakListingExplanation, stopSpeaking } from '../utils/VoiceReadout';

// SELL REVIEW — pick the destination, review & edit the draft (Phase 2).
//
// Jennifer has identified the item (real Gemini ID) and pulled comps;
// this screen builds the draft for whichever destination the user
// chooses and keeps the two formats separate, because they ARE
// different:
//
//   eBay — keyword title (≤140), category, eBay condition set, price.
//          Posting runs through the user's LINKED eBay account
//          (OAuth + Sell API — the remaining integration, see
//          utils/EbayAccount.js). POST stays disabled until an account
//          is linked. No fake "Listed!" states, ever.
//
//   Facebook Marketplace — Marketplace's own condition set, NO shipping
//          fields; LOCATION (local pickup) is a headline field, based
//          on the area the user chooses / tied to their linked
//          Facebook account. Meta offers NO public API for third-party
//          apps to post personal Marketplace listings, so posting here
//          is a HANDOFF: Abracadabra prepares the complete listing and
//          hands it to the user (share sheet, copy-ready fields) to
//          finish inside Facebook. The button says exactly that.
//
// Prices on both drafts follow Jon's rule: recent SOLD price minus
// 10%, so items sell fast — shown with the sold baseline visible,
// explained by Jennifer in the bubble (and aloud), and always editable.
// (CompsAPI is still the app's early comps source; see
// utils/ListingDraft.js.)

function FieldLabel({ children }) {
  return <Text style={styles.label}>{children}</Text>;
}

function ChipRow({ options, value, onPick }) {
  return (
    <View style={styles.chips}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onPick(opt)}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function SellReviewScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { identificationText = '', comps = null, photoUris = [] } = route.params || {};

  const [destination, setDestination] = useState('ebay');
  const [ebay, setEbay] = useState(() => buildListingDraft({ identificationText, comps, photoUris }));
  const [mp, setMp] = useState(() => buildMarketplaceDraft({ identificationText, comps, photoUris }));
  const [handoffStatus, setHandoffStatus] = useState('');

  const ebayLinked = isEbayLinked();
  const fbLinked = isFacebookLinked();

  // Leaving the screen silences Jennifer mid-explanation.
  useEffect(() => stopSpeaking, []);

  const activeDraft = destination === 'ebay' ? ebay : mp;

  // The sold-price baseline stays visible next to Jennifer's suggestion
  // (Jon's rule: sold price minus 10%, so it sells fast).
  const compsCaption = (draft) =>
    draft.compsSummary
      ? `Recent sold price: $${draft.compsSummary.lastSold}` +
        (draft.compsSummary.lastSoldDate ? ` (${draft.compsSummary.lastSoldDate})` : '') +
        (draft.compsSummary.avg90Day ? ` · 90-day avg $${draft.compsSummary.avg90Day}` : '') +
        ` → Jennifer's suggested price: $${draft.compsSummary.suggestedPrice} (10% under, to sell fast). Edit freely.`
      : 'No comps came back — set the price yourself.';

  const handOffToFacebook = async () => {
    const message = [
      mp.title,
      `Price: $${mp.price || '—'}`,
      `Condition: ${mp.condition}`,
      `Location: ${mp.location || '(set your pickup location)'}`,
      `Category: ${mp.category}`,
      '',
      mp.description,
    ].join('\n');
    try {
      await Share.share({ title: mp.title, message });
      setHandoffStatus(
        'Listing shared. Finish it in the Facebook app: Marketplace → Create listing, ' +
          'paste these details, and add the photo(s) from this draft. ' +
          'Abracadabra can\'t post it for you — Meta doesn\'t offer an API for that.'
      );
    } catch (e) {
      Alert.alert('Share Failed', e.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* header */}
      <View style={styles.header}>
        <Image source={require('../assets/jennifer.jpg')} style={styles.jenniferThumb} />
        <View style={styles.headerText}>
          <Text style={styles.title}>REVIEW YOUR LISTING</Text>
          <Text style={styles.subtitle}>
            Jennifer drafted this from your photo. Pick where it's going, then make it yours.
          </Text>
        </View>
      </View>

      {/* destination chooser */}
      <View style={styles.destRow}>
        <TouchableOpacity
          style={[styles.destButton, destination === 'ebay' && styles.destButtonActive]}
          onPress={() => { stopSpeaking(); setDestination('ebay'); }}
        >
          <Text style={[styles.destText, destination === 'ebay' && styles.destTextActive]}>eBay</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.destButton, destination === 'marketplace' && styles.destButtonActive]}
          onPress={() => { stopSpeaking(); setDestination('marketplace'); }}
        >
          <Text style={[styles.destText, destination === 'marketplace' && styles.destTextActive]}>
            Facebook Marketplace
          </Text>
        </TouchableOpacity>
      </View>

      {/* photos */}
      {photoUris.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {photoUris.map((uri) => (
            <Image key={uri} source={{ uri }} style={styles.photo} />
          ))}
        </ScrollView>
      )}

      {/* Jennifer explains the price (Jon's rule, in her own words) */}
      <View style={styles.jenniferBubble}>
        <Text style={styles.jenniferBubbleName}>💬 JENNIFER</Text>
        <Text style={styles.jenniferBubbleText}>
          {activeDraft.compsSummary
            ? `Recent ones like this sold for about $${activeDraft.compsSummary.lastSold}. ` +
              `I priced yours at $${activeDraft.compsSummary.suggestedPrice} — that's 10% below the sold price, ` +
              `on purpose, so your item sells faster. The buyer gets a deal, and you move your item ` +
              `quickly. It's a win for everybody. And you can change the price to anything you like.`
            : `I couldn't find recent sold prices for this one, so set a price that feels right — ` +
              `and check a few live listings if you'd like a second opinion.`}
        </Text>
        <TouchableOpacity
          style={styles.hearButton}
          onPress={() =>
            speakListingExplanation({
              title: activeDraft.title,
              price: activeDraft.price,
              lastSold: activeDraft.compsSummary ? activeDraft.compsSummary.lastSold : null,
            })
          }
        >
          <Text style={styles.hearButtonText}>🔊 HEAR JENNIFER EXPLAIN</Text>
        </TouchableOpacity>
      </View>

      {destination === 'ebay' ? (
        <View style={styles.form}>
          <FieldLabel>LISTING TITLE ({ebay.title.length}/{EBAY_TITLE_LIMIT})</FieldLabel>
          <TextInput
            style={styles.input}
            value={ebay.title}
            onChangeText={(t) => setEbay({ ...ebay, title: t.slice(0, EBAY_TITLE_LIMIT) })}
            multiline
          />

          <FieldLabel>CATEGORY</FieldLabel>
          <ChipRow options={CATEGORIES} value={ebay.category} onPick={(c) => setEbay({ ...ebay, category: c })} />

          <FieldLabel>CONDITION</FieldLabel>
          <ChipRow options={EBAY_CONDITIONS} value={ebay.condition} onPick={(c) => setEbay({ ...ebay, condition: c })} />

          <FieldLabel>PRICE (USD) — SUGGESTED, EDIT FREELY</FieldLabel>
          <TextInput
            style={styles.input}
            value={ebay.price}
            onChangeText={(t) => setEbay({ ...ebay, price: t.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={Colors.textDim}
          />
          <Text style={styles.caption}>{compsCaption(ebay)}</Text>

          <FieldLabel>DESCRIPTION</FieldLabel>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={ebay.description}
            onChangeText={(t) => setEbay({ ...ebay, description: t })}
            multiline
          />

          {/* account link + post */}
          <View style={styles.linkCard}>
            {ebayLinked ? (
              <Text style={styles.linkCardText}>✓ eBay account linked — you're ready to post.</Text>
            ) : (
              <>
                <Text style={styles.linkCardText}>
                  Posting to eBay needs your eBay account linked — your listings, your account, your money.
                </Text>
                <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('EbayLink')}>
                  <Text style={styles.linkButtonText}>LINK MY EBAY ACCOUNT</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <TouchableOpacity style={[styles.postButton, !ebayLinked && styles.postButtonDisabled]} disabled={!ebayLinked}>
            <Text style={styles.postButtonText}>POST TO EBAY</Text>
          </TouchableOpacity>
          {!ebayLinked && (
            <Text style={styles.caption}>Link your eBay account above to enable posting.</Text>
          )}
        </View>
      ) : (
        <View style={styles.form}>
          <FieldLabel>LISTING TITLE ({mp.title.length}/{MARKETPLACE_TITLE_LIMIT})</FieldLabel>
          <TextInput
            style={styles.input}
            value={mp.title}
            onChangeText={(t) => setMp({ ...mp, title: t.slice(0, MARKETPLACE_TITLE_LIMIT) })}
            multiline
          />

          <FieldLabel>PRICE (USD) — SUGGESTED, EDIT FREELY</FieldLabel>
          <TextInput
            style={styles.input}
            value={mp.price}
            onChangeText={(t) => setMp({ ...mp, price: t.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={Colors.textDim}
          />
          <Text style={styles.caption}>{compsCaption(mp)}</Text>

          <FieldLabel>CONDITION</FieldLabel>
          <ChipRow options={MARKETPLACE_CONDITIONS} value={mp.condition} onPick={(c) => setMp({ ...mp, condition: c })} />

          <FieldLabel>CATEGORY</FieldLabel>
          <ChipRow options={CATEGORIES} value={mp.category} onPick={(c) => setMp({ ...mp, category: c })} />

          <FieldLabel>PICKUP LOCATION</FieldLabel>
          <TextInput
            style={[styles.input, styles.locationInput]}
            value={mp.location}
            onChangeText={(t) => setMp({ ...mp, location: t })}
            placeholder="City, State — where buyers pick up"
            placeholderTextColor={Colors.textDim}
          />
          <Text style={styles.caption}>
            Marketplace is local pickup — this is the area buyers will see. It's based on the
            location you choose, tied to your linked Facebook account.
          </Text>

          <FieldLabel>DESCRIPTION</FieldLabel>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={mp.description}
            onChangeText={(t) => setMp({ ...mp, description: t })}
            multiline
          />

          {/* account link + handoff */}
          <View style={styles.linkCard}>
            {fbLinked ? (
              <Text style={styles.linkCardText}>✓ Facebook account linked.</Text>
            ) : (
              <>
                <Text style={styles.linkCardText}>
                  Marketplace listings live on your Facebook account — link it so your location
                  and listings stay tied to you.
                </Text>
                <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('FacebookLink')}>
                  <Text style={styles.linkButtonText}>LINK MY FACEBOOK ACCOUNT</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <TouchableOpacity style={styles.postButton} onPress={handOffToFacebook}>
            <Text style={styles.postButtonText}>FINISH IN FACEBOOK →</Text>
          </TouchableOpacity>
          <Text style={styles.caption}>
            Marketplace posting is a handoff: Meta doesn't offer an API for apps to post personal
            Marketplace listings, so Abracadabra prepares everything and you finish in Facebook.
            In-app posting stays pending Meta commerce permissions / API access.
          </Text>
          {handoffStatus ? <Text style={styles.status}>{handoffStatus}</Text> : null}
        </View>
      )}

      <View style={{ height: 40 }} />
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
  destRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20 },
  destButton: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderWidth: 2.5,
    borderColor: '#3A3F66',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  destButtonActive: { borderColor: '#FFC400', shadowColor: Colors.cyberCyan, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 12, elevation: 12 },
  destText: { color: Colors.textDim, fontSize: 15, fontWeight: '900', letterSpacing: 1 },
  destTextActive: { color: '#FFC400' },
  photoRow: { marginTop: 18, paddingLeft: 20 },
  photo: { width: 92, height: 92, borderRadius: 10, marginRight: 10, borderWidth: 2, borderColor: Colors.cyberCyan },
  jenniferBubble: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: 'rgba(0,229,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,196,0,0.55)',
    borderRadius: 14,
    padding: 15,
  },
  jenniferBubbleName: { color: '#FFC400', fontSize: 12, fontWeight: '900', letterSpacing: 2, marginBottom: 7 },
  jenniferBubbleText: { color: Colors.text, fontSize: 14, lineHeight: 21 },
  hearButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderColor: Colors.cyberCyan,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: Colors.cardBg,
  },
  hearButtonText: { color: Colors.cyberCyan, fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  form: { padding: 20 },
  label: { color: Colors.cyberCyan, fontSize: 12, fontWeight: '900', letterSpacing: 2, marginTop: 20, marginBottom: 9 },
  input: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1.5,
    borderColor: '#3A3F66',
    borderRadius: 10,
    color: Colors.text,
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  locationInput: { borderColor: '#FFC400', borderWidth: 2 },
  textArea: { minHeight: 150, textAlignVertical: 'top', lineHeight: 21 },
  caption: { color: Colors.textDim, fontSize: 12, lineHeight: 17, marginTop: 8 },
  status: { color: Colors.electricGreen, fontSize: 13, lineHeight: 19, marginTop: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  chip: { borderWidth: 2, borderColor: '#3A3F66', borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7, backgroundColor: Colors.cardBg },
  chipActive: { borderColor: '#FFC400', backgroundColor: 'rgba(255,196,0,0.12)' },
  chipText: { color: Colors.textDim, fontSize: 13, fontWeight: '700' },
  chipTextActive: { color: '#FFC400' },
  linkCard: {
    marginTop: 26,
    backgroundColor: 'rgba(0,229,255,0.07)',
    borderWidth: 1.5,
    borderColor: 'rgba(0,229,255,0.4)',
    borderRadius: 14,
    padding: 16,
  },
  linkCardText: { color: Colors.text, fontSize: 14, lineHeight: 20 },
  linkButton: {
    marginTop: 13,
    backgroundColor: '#141832',
    borderWidth: 2.5,
    borderColor: Colors.cyberCyan,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  linkButtonText: { color: Colors.cyberCyan, fontSize: 14, fontWeight: '900', letterSpacing: 1.5 },
  postButton: {
    marginTop: 20,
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
  postButtonDisabled: { opacity: 0.4, shadowOpacity: 0, elevation: 0 },
  postButtonText: { color: '#FFC400', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
});

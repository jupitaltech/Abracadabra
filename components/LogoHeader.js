import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

export default function LogoHeader() {
  return (
    <View style={styles.container}>
      <Image source={require('../assets/logo-3cards.png')} style={styles.logo} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 60, paddingBottom: 20, backgroundColor: Colors.deepSpace },
  logo: { width: 200, height: 60, resizeMode: 'contain' }
});
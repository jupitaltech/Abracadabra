import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';

// Restored 2026-12-13 from Jon's original May 2026 build conversation
// (Abracadabra.txt): this is the conversation's own "fixed" TabIcons.js —
// the version written to repair the malformed WizardIcon SVG path that was
// crashing the app on startup. It exports the named HomeIcon / ScanIcon /
// WizardIcon components that App.js imports. (An earlier hand recreation
// stood in for it during the Phase 1 rebuild until the transcript was mined.)

export const HomeIcon = ({ focused }) => {
  const color = focused ? '#00FFFF' : '#666666';
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={focused ? 'rgba(0,255,255,0.2)' : 'none'}
      />
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

export const ScanIcon = ({ focused }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim, { toValue: 1.3, duration: 800, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
          ]),
          Animated.timing(rotateAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
    }
  }, [focused]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const color = focused ? '#00FFFF' : '#666666';

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }, { rotate }] }}>
      <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
        <Defs>
          <LinearGradient id="scanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#00FFFF" stopOpacity="1" />
            <Stop offset="100%" stopColor="#0088FF" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Circle cx={11} cy={11} r={7} stroke={color} strokeWidth={2.5} fill="none" />
        <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
        {focused && (
          <Circle cx={11} cy={11} r={3} fill="url(#scanGrad)" opacity={0.6} />
        )}
      </Svg>
    </Animated.View>
  );
};

export const WizardIcon = ({ focused }) => {
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (focused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      glowAnim.setValue(0.3);
    }
  }, [focused]);

  const color = focused ? '#00FFFF' : '#666666';

  return (
    <View>
      <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
        <Path d="M12 2L4 9h16L12 2z" fill={color} opacity={focused ? 0.4 : 0.2} />
        <Path d="M12 2L4 9h16L12 2z" stroke={color} strokeWidth={2} fill="none" />
        <Circle cx={12} cy={14} r={5} stroke={color} strokeWidth={2} fill="none" />
        <Path d="M8 16 Q12 20 16 16" stroke={color} strokeWidth={2} fill="none" />
      </Svg>

      <Animated.View style={[styles.sunglasses, { opacity: glowAnim }]}>
        <Svg width={20} height={8} viewBox="0 0 20 8" fill="none">
          <Rect x={0} y={2} width={8} height={4} rx={2} fill="#00D9FF" />
          <Rect x={12} y={2} width={8} height={4} rx={2} fill="#00D9FF" />
          <Path d="M8 4h4" stroke="#00D9FF" strokeWidth={1.5} />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  sunglasses: {
    position: 'absolute',
    top: 11,
    left: 5,
    shadowColor: '#00D9FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
});

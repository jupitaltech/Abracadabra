import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Colors from '../constants/Colors';

// TargetingReticle — the center reticle of Jennifer's first-person view
// ("looking through the eyes of Jennifer Daydream"). Two states:
//
//   searching — dim cyan, gently pulsing: she's still looking.
//   locked    — arcade gold, steady and slightly larger: an object is
//               recognized and the capture button is lit.
//
// WHAT DRIVES IT (honest seam): the state comes from the pipeline's
// detect interface. Until the real detector exists, the camera screens
// feed it from createDetectionPreview() in utils/FlipThroughPipeline.js
// — a clearly-marked placeholder that cycles the UI state on timers and
// recognizes NOTHING. When detectItems() is real, it publishes the same
// 'searching' / 'locked' states and the preview goes away.

export default function TargetingReticle({ locked = false, size = 230 }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    pulse.stopAnimation();
    if (locked) {
      Animated.spring(pulse, { toValue: 1.07, useNativeDriver: true, friction: 5 }).start();
    } else {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.04, duration: 750, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.97, duration: 750, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
  }, [locked, pulse]);

  const color = locked ? '#FFC400' : 'rgba(0,229,255,0.55)';
  const c = size / 2;
  const rOuter = size * 0.46;
  const rInner = size * 0.3;
  const b = size * 0.16; // corner bracket length
  const inset = size * 0.04;

  // Corner bracket path (top-left), mirrored for the other corners.
  const bracket = (x, y, dx, dy) =>
    `M ${x + dx * b} ${y} L ${x} ${y} L ${x} ${y + dy * b}`;

  return (
    <Animated.View style={[styles.wrap, { width: size, height: size, transform: [{ scale: pulse }] }]}>
      <Svg width={size} height={size}>
        {/* dashed scanning ring */}
        <Circle
          cx={c}
          cy={c}
          r={rOuter}
          stroke={color}
          strokeWidth={locked ? 2.5 : 1.5}
          strokeDasharray="6 10"
          fill="none"
          opacity={locked ? 1 : 0.7}
        />
        {/* inner focus circle */}
        <Circle cx={c} cy={c} r={rInner} stroke={color} strokeWidth={1.5} fill="none" opacity={0.9} />
        {/* corner brackets */}
        <Path d={bracket(inset, inset, 1, 1)} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d={bracket(size - inset, inset, -1, 1)} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d={bracket(inset, size - inset, 1, -1)} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d={bracket(size - inset, size - inset, -1, -1)} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* cardinal ticks */}
        <Path
          d={`M ${c} ${c - rOuter - 6} L ${c} ${c - rOuter + 8} M ${c} ${c + rOuter - 8} L ${c} ${c + rOuter + 6} M ${c - rOuter - 6} ${c} L ${c - rOuter + 8} ${c} M ${c + rOuter - 8} ${c} L ${c + rOuter + 6} ${c}`}
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* center dot */}
        <Circle cx={c} cy={c} r={locked ? 5 : 3} fill={locked ? '#FFC400' : Colors.cyberCyan} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
});

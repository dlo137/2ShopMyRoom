import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_PADDING = 16;
const GAP = 12;
const CELL_WIDTH = (SCREEN_WIDTH - GRID_PADDING * 2 - GAP) / 2;
const CELL_HEIGHT = 130;

const STYLE_IMAGES: Record<string, string> = {
  Modern:        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop',
  Minimalist:    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop',
  Scandinavian:  'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=400&auto=format&fit=crop',
  Bohemian:      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=400&auto=format&fit=crop',
  Industrial:    'https://images.unsplash.com/photo-1504615755583-2916b52192a3?w=400&auto=format&fit=crop',
  Coastal:       'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=400&auto=format&fit=crop',
  Maximalist:    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=400&auto=format&fit=crop',
  'Mid-Century': 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&auto=format&fit=crop',
};

type Props = {
  styles: string[];
  selectedStyle: string;
  onStyleSelect: (style: string) => void;
};

export default function StyleSelector({ styles, selectedStyle, onStyleSelect }: Props) {
  const rows: string[][] = [];
  for (let i = 0; i < styles.length; i += 2) {
    rows.push(styles.slice(i, i + 2));
  }

  return (
    <View style={s.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={s.row}>
          {row.map((item) => {
            const isSelected = selectedStyle === item;
            const imageUri = STYLE_IMAGES[item];

            return (
              <TouchableOpacity
                key={item}
                style={[s.cell, isSelected && s.cellSelected]}
                onPress={() => onStyleSelect(item)}
                activeOpacity={0.85}
              >
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={s.image} resizeMode="cover" />
                ) : (
                  <View style={s.imageFallback} />
                )}
                <View style={s.overlay} />
                <View style={s.labelRow}>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={14} color="#fff" style={{ marginRight: 4 }} />
                  )}
                  <Text style={s.cellLabel}>{item}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          {row.length === 1 && <View style={s.cellPlaceholder} />}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grid: {
    paddingHorizontal: GRID_PADDING,
    gap: GAP,
  },
  row: {
    flexDirection: 'row',
    gap: GAP,
  },
  cell: {
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  cellSelected: {
    borderWidth: 2.5,
    borderColor: '#C9A87C',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#dee3e6',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '38%',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  labelRow: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cellLabel: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  cellPlaceholder: {
    width: CELL_WIDTH,
  },
});

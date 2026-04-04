import React from 'react';
import { ScrollView, TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const ROOMS = [
  'Living Room',
  'Bedroom',
  'Kitchen',
  'Bathroom',
  'Dining Room',
  'Home Office',
  'Kids Room',
  'Outdoor',
];

type RoomMeta = { icon: keyof typeof Ionicons.glyphMap; iconFilled: keyof typeof Ionicons.glyphMap };

const ROOM_META: Record<string, RoomMeta> = {
  'Living Room': { icon: 'home-outline',      iconFilled: 'home' },
  'Bedroom':     { icon: 'bed-outline',        iconFilled: 'bed' },
  'Kitchen':     { icon: 'flame-outline',      iconFilled: 'flame' },
  'Bathroom':    { icon: 'water-outline',      iconFilled: 'water' },
  'Dining Room': { icon: 'restaurant-outline', iconFilled: 'restaurant' },
  'Home Office': { icon: 'desktop-outline',    iconFilled: 'desktop' },
  'Kids Room':   { icon: 'happy-outline',      iconFilled: 'happy' },
  'Outdoor':     { icon: 'leaf-outline',       iconFilled: 'leaf' },
};

type Props = {
  selectedRoom: string;
  onRoomSelect: (room: string) => void;
};

export default function RoomSelector({ selectedRoom, onRoomSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.container}
    >
      {ROOMS.map((room) => {
        const meta = ROOM_META[room] ?? { icon: 'home-outline', iconFilled: 'home' };
        const isSelected = selectedRoom === room;
        return (
          <TouchableOpacity
            key={room}
            onPress={() => onRoomSelect(room)}
            activeOpacity={0.8}
            style={[s.chip, isSelected ? s.chipSelected : s.chipUnselected]}
          >
            <Ionicons
              name={isSelected ? meta.iconFilled : meta.icon}
              size={28}
              color={isSelected ? '#2d3335' : '#5a6062'}
            />
            <Text style={[s.label, isSelected ? s.labelSelected : s.labelUnselected]}>
              {room}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  chip: {
    width: 100,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 24,
    gap: 10,
  },
  chipSelected: {
    backgroundColor: '#C9A87C',
  },
  chipUnselected: {
    backgroundColor: '#f1f4f5',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 15,
  },
  labelSelected: {
    color: '#2d3335',
  },
  labelUnselected: {
    color: '#5a6062',
  },
});

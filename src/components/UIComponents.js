// ============================================================
// FILE: src/components/UIComponents.js
// Reusable UI building blocks used across all screens
// ============================================================

import React from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  ActivityIndicator, Image, Platform
} from 'react-native';
import { Colors, Shadow } from './Theme';

// -------------------------------------------------------
// AquaButton — dynamic, animated button component
// Props: title, onPress, variant ('primary'|'secondary'|'danger'|'outline'), loading, icon, disabled
// -------------------------------------------------------
export function AquaButton({ title, onPress, variant = 'primary', loading = false, icon, disabled = false, style }) {
  const variantStyles = {
    primary: { bg: Colors.primary, text: Colors.white, border: Colors.primary },
    secondary: { bg: Colors.accent, text: Colors.white, border: Colors.accent },
    danger: { bg: Colors.danger, text: Colors.white, border: Colors.danger },
    outline: { bg: 'transparent', text: Colors.primary, border: Colors.primary },
    success: { bg: Colors.success, text: Colors.white, border: Colors.success },
    light: { bg: Colors.cardBg, text: Colors.textDark, border: Colors.primaryLight },
  };
  const v = variantStyles[variant] || variantStyles.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.button,
        { backgroundColor: v.bg, borderColor: v.border },
        (disabled || loading) && styles.buttonDisabled,
        Shadow.button,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <Text style={[styles.buttonText, { color: v.text }]}>
          {icon ? `${icon}  ` : ''}{title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// -------------------------------------------------------
// AquaInput — styled text input with label
// -------------------------------------------------------
export function AquaInput({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline, style }) {
  return (
    <View style={styles.inputContainer}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline, style]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textLight}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        autoCapitalize="none"
      />
    </View>
  );
}

// -------------------------------------------------------
// AquaCard — glass-morphism card container
// -------------------------------------------------------
export function AquaCard({ children, style }) {
  return (
    <View style={[styles.card, Shadow.card, style]}>
      {children}
    </View>
  );
}

// -------------------------------------------------------
// SectionHeader — section title text
// -------------------------------------------------------
export function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );
}

// -------------------------------------------------------
// WaterDropIcon — 3D-style SVG water drop (using View)
// Simulates a 3D glossy water drop icon
// -------------------------------------------------------
export function WaterDropIcon({ size = 60, color = Colors.primary }) {
  return (
    <View style={[styles.dropContainer, { width: size, height: size * 1.2 }]}>
      <View style={[styles.dropOuter, {
        width: size, height: size * 1.2,
        borderRadius: size / 2,
        borderTopLeftRadius: size / 4,
        backgroundColor: color,
      }]}>
        <View style={[styles.dropGloss, {
          width: size * 0.3, height: size * 0.3,
          top: size * 0.1, left: size * 0.15,
        }]} />
      </View>
    </View>
  );
}

// -------------------------------------------------------
// StatusBadge — colored status indicator
// -------------------------------------------------------
export function StatusBadge({ label, color }) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
      <View style={[styles.badgeDot, { backgroundColor: color }]} />
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

// -------------------------------------------------------
// ListingCard — displays a bathroom listing
// -------------------------------------------------------
export function ListingCard({ listing, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <AquaCard style={styles.listingCard}>
        <View style={styles.listingImageBox}>
          {listing.images && listing.images.length > 0 ? (
            <Image source={{ uri: listing.images[0] }} style={styles.listingImage} />
          ) : (
            <View style={styles.listingImagePlaceholder}>
              <Text style={styles.listingImagePlaceholderText}>🚿</Text>
            </View>
          )}
          <StatusBadge
            label={listing.isAvailable ? 'Available' : 'Unavailable'}
            color={listing.isAvailable ? Colors.success : Colors.danger}
          />
        </View>
        <View style={styles.listingInfo}>
          <Text style={styles.listingTitle}>{listing.title}</Text>
          <Text style={styles.listingAddress}>📍 {listing.address}</Text>
          <View style={styles.listingFooter}>
            <Text style={styles.listingPrice}>RM {listing.pricePerHour?.toFixed(2)}/hr</Text>
            <Text style={styles.listingRating}>⭐ {listing.averageRating?.toFixed(1)}</Text>
          </View>
          {listing.amenities && listing.amenities.length > 0 && (
            <View style={styles.amenitiesRow}>
              {listing.amenities.map((a, i) => (
                <View key={i} style={styles.amenityChip}>
                  <Text style={styles.amenityText}>{a}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </AquaCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Button
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginVertical: 6,
  },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },

  // Input
  inputContainer: { marginBottom: 12 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: Colors.textDark, marginBottom: 5 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1.5, borderColor: Colors.primaryLight,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    fontSize: 15, color: Colors.textDark,
  },
  inputMultiline: { height: 100, textAlignVertical: 'top' },

  // Card
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20, padding: 16,
    marginVertical: 8,
    borderWidth: 1, borderColor: 'rgba(91,184,245,0.2)',
  },

  // Section
  sectionHeader: { marginBottom: 12, marginTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: Colors.textDark },
  sectionSubtitle: { fontSize: 13, color: Colors.textLight, marginTop: 2 },

  // Water drop
  dropContainer: { alignItems: 'center', justifyContent: 'center' },
  dropOuter: { alignItems: 'flex-start', justifyContent: 'flex-start', overflow: 'hidden' },
  dropGloss: {
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 99, position: 'absolute',
  },

  // Badge
  badge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, borderWidth: 1,
    alignSelf: 'flex-start', marginTop: 4,
  },
  badgeDot: { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
  badgeText: { fontSize: 11, fontWeight: '700' },

  // Listing card
  listingCard: { padding: 0, overflow: 'hidden' },
  listingImageBox: {
    height: 130, backgroundColor: Colors.primaryLight,
    justifyContent: 'flex-end', padding: 10,
  },
  listingImage: { ...StyleSheet.absoluteFillObject, resizeMode: 'cover' },
  listingImagePlaceholder: {
    ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primaryLight,
  },
  listingImagePlaceholderText: { fontSize: 48 },
  listingInfo: { padding: 14 },
  listingTitle: { fontSize: 16, fontWeight: '700', color: Colors.textDark, marginBottom: 4 },
  listingAddress: { fontSize: 13, color: Colors.textMid, marginBottom: 8 },
  listingFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listingPrice: { fontSize: 16, fontWeight: '800', color: Colors.accent },
  listingRating: { fontSize: 14, color: Colors.textMid },
  amenitiesRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 6 },
  amenityChip: {
    backgroundColor: Colors.primaryLight, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  amenityText: { fontSize: 11, color: Colors.accent, fontWeight: '600' },
});
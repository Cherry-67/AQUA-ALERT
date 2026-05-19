// ============================================================
// FILE: src/screens/RentBathroomScreen.js
// For OWNERS — add a bathroom listing with location, photos, price
// ============================================================

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, SafeAreaView, StatusBar, Image, FlatList
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { AquaButton, AquaInput, AquaCard, SectionHeader } from '../components/UIComponents';
import { Colors, Shadow } from '../components/Theme';
import { useApp } from '../context/AppContext';
import { ListingService } from '../logic/AppService';

const AMENITIES_OPTIONS = [
  'Hot Water', 'Cold Water', 'Bathtub', 'Shower', 'Soap',
  'Towel', 'Baby Friendly', 'Wheelchair Access', 'Private', 'WiFi'
];

export default function RentBathroomScreen({ navigation }) {
  const { currentUser } = useApp();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  const [form, setForm] = useState({
    title: '',
    description: '',
    address: '',
    latitude: '',
    longitude: '',
    pricePerHour: '',
  });

  const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  // Pick images from gallery
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      const newImages = result.assets.map(a => a.uri);
      setImages(prev => [...prev, ...newImages]);
    }
  };

  // Take photo with camera
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow camera access.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) {
      setImages(prev => [...prev, result.assets[0].uri]);
    }
  };

  // Toggle amenity selection
  const toggleAmenity = (item) => {
    setSelectedAmenities(prev =>
      prev.includes(item) ? prev.filter(a => a !== item) : [...prev, item]
    );
  };

  // Remove an image
  const removeImage = (uri) => {
    setImages(prev => prev.filter(i => i !== uri));
  };

  // Submit listing
  const handleSubmit = async () => {
    if (!form.title || !form.address || !form.pricePerHour) {
      Alert.alert('Missing Info', 'Please fill in title, address and price.');
      return;
    }
    if (!form.latitude || !form.longitude) {
      Alert.alert('Missing Location', 'Please enter the GPS coordinates of your bathroom.');
      return;
    }

    setLoading(true);
    const result = await ListingService.addListing({
      ownerId: currentUser?.id || 'guest',
      title: form.title,
      description: form.description,
      address: form.address,
      location: {
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
      },
      pricePerHour: parseFloat(form.pricePerHour),
      images,
      amenities: selectedAmenities,
    });
    setLoading(false);

    if (result.success) {
      Alert.alert('✅ Listed!', 'Your bathroom has been listed successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Error', result.message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🚿 Rent Your Bathroom</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Basic Info */}
        <AquaCard style={styles.section}>
          <SectionHeader title="Basic Information" />
          <AquaInput
            label="Listing Title *"
            value={form.title}
            onChangeText={v => setField('title', v)}
            placeholder="e.g. Clean Bathroom at Sibu Town"
          />
          <AquaInput
            label="Description"
            value={form.description}
            onChangeText={v => setField('description', v)}
            placeholder="Describe your bathroom..."
            multiline
          />
          <AquaInput
            label="Full Address *"
            value={form.address}
            onChangeText={v => setField('address', v)}
            placeholder="e.g. Lot 12, Jalan Channel, Sibu"
          />
        </AquaCard>

        {/* Location Coordinates */}
        <AquaCard style={styles.section}>
          <SectionHeader title="📍 Location (GPS)" subtitle="Open Google Maps, long-press your location to get coordinates" />
          <View style={styles.coordRow}>
            <View style={{ flex: 1 }}>
              <AquaInput
                label="Latitude"
                value={form.latitude}
                onChangeText={v => setField('latitude', v)}
                placeholder="e.g. 2.2878"
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <AquaInput
                label="Longitude"
                value={form.longitude}
                onChangeText={v => setField('longitude', v)}
                placeholder="e.g. 111.8260"
                keyboardType="decimal-pad"
              />
            </View>
          </View>
          <Text style={styles.coordHint}>
            💡 Sibu coordinates are around Lat: 2.28, Lng: 111.82
          </Text>
        </AquaCard>

        {/* Price */}
        <AquaCard style={styles.section}>
          <SectionHeader title="💰 Pricing" />
          <AquaInput
            label="Price per Hour (RM) *"
            value={form.pricePerHour}
            onChangeText={v => setField('pricePerHour', v)}
            placeholder="e.g. 5.00"
            keyboardType="decimal-pad"
          />
          {form.pricePerHour ? (
            <View style={styles.pricePreview}>
              <Text style={styles.pricePreviewText}>
                Guests will pay RM {parseFloat(form.pricePerHour || 0).toFixed(2)} per hour
              </Text>
            </View>
          ) : null}
        </AquaCard>

        {/* Photos */}
        <AquaCard style={styles.section}>
          <SectionHeader title="📸 Photos" subtitle="Add photos of your bathroom" />
          <View style={styles.photoButtonRow}>
            <AquaButton
              title="Gallery"
              icon="🖼️"
              variant="outline"
              onPress={pickImage}
              style={{ flex: 1, marginRight: 6 }}
            />
            <AquaButton
              title="Camera"
              icon="📷"
              variant="outline"
              onPress={takePhoto}
              style={{ flex: 1, marginLeft: 6 }}
            />
          </View>

          {images.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
              {images.map((uri, i) => (
                <View key={i} style={styles.imageWrapper}>
                  <Image source={{ uri }} style={styles.imageThumb} />
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => removeImage(uri)}
                  >
                    <Text style={styles.removeImageText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}

          {images.length === 0 && (
            <View style={styles.noImageBox}>
              <Text style={styles.noImageText}>No photos added yet</Text>
            </View>
          )}
        </AquaCard>

        {/* Amenities */}
        <AquaCard style={styles.section}>
          <SectionHeader title="✨ Amenities" subtitle="Select what you offer" />
          <View style={styles.amenitiesGrid}>
            {AMENITIES_OPTIONS.map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.amenityBtn,
                  selectedAmenities.includes(item) && styles.amenityBtnActive
                ]}
                onPress={() => toggleAmenity(item)}
              >
                <Text style={[
                  styles.amenityBtnText,
                  selectedAmenities.includes(item) && styles.amenityBtnTextActive
                ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </AquaCard>

        {/* Submit */}
        <View style={styles.submitSection}>
          <AquaButton
            title="List My Bathroom"
            icon="🚿"
            variant="primary"
            onPress={handleSubmit}
            loading={loading}
          />
          <AquaButton
            title="Cancel"
            variant="outline"
            onPress={() => navigation.goBack()}
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
    ...Shadow.card,
  },
  backIcon: { fontSize: 20, color: Colors.accent },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textDark },

  scroll: { flex: 1 },
  section: { marginHorizontal: 16, marginTop: 12 },

  coordRow: { flexDirection: 'row' },
  coordHint: { fontSize: 12, color: Colors.textLight, marginTop: 4, fontStyle: 'italic' },

  pricePreview: {
    backgroundColor: Colors.primaryLight, borderRadius: 10,
    padding: 10, marginTop: 4,
  },
  pricePreviewText: { fontSize: 13, color: Colors.accent, fontWeight: '600', textAlign: 'center' },

  photoButtonRow: { flexDirection: 'row', marginBottom: 12 },
  imageScroll: { marginTop: 8 },
  imageWrapper: { marginRight: 10, position: 'relative' },
  imageThumb: { width: 90, height: 90, borderRadius: 12 },
  removeImageBtn: {
    position: 'absolute', top: -6, right: -6,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.danger, alignItems: 'center', justifyContent: 'center',
  },
  removeImageText: { color: Colors.white, fontSize: 10, fontWeight: '900' },
  noImageBox: {
    height: 80, backgroundColor: Colors.offWhite, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.primaryLight, borderStyle: 'dashed',
  },
  noImageText: { color: Colors.textLight, fontSize: 13 },

  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenityBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.primaryLight,
    backgroundColor: Colors.offWhite,
  },
  amenityBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.accent },
  amenityBtnText: { fontSize: 12, color: Colors.textMid, fontWeight: '600' },
  amenityBtnTextActive: { color: Colors.white },

  submitSection: { paddingHorizontal: 16, marginTop: 8 },
});
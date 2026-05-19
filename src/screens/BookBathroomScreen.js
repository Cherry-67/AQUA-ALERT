// ============================================================
// FILE: src/screens/BookBathroomScreen.js
// For USERS — search, view photos, and book a bathroom
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  SafeAreaView, StatusBar, Modal, Image, Alert, FlatList
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AquaButton, AquaCard, SectionHeader, StatusBadge } from '../components/UIComponents';
import { Colors, Shadow } from '../components/Theme';
import { useApp } from '../context/AppContext';
import { ListingService, BookingService } from '../logic/AppService';

const PAYMENT_METHODS = [
  { id: 'fpx', label: 'FPX Online Banking', icon: '🏦' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
  { id: 'ewallet', label: 'Touch n Go / GrabPay', icon: '📱' },
  { id: 'cash', label: 'Cash on Arrival', icon: '💵' },
];

export default function BookBathroomScreen({ navigation, route }) {
  const { currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [listings, setListings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedListing, setSelectedListing] = useState(route?.params?.listing || null);
  const [modalVisible, setModalVisible] = useState(!!route?.params?.listing);
  const [hours, setHours] = useState('1');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [booking, setBooking] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    const data = await ListingService.getAllListings();
    setListings(data);
    setFiltered(data);
  };

  const handleSearch = async () => {
    const results = await ListingService.searchListings(searchQuery);
    setFiltered(results);
  };

  const openListing = (listing) => {
    setSelectedListing(listing);
    setModalVisible(true);
    setHours('1');
    setSelectedPayment(null);
    setImageIndex(0);
  };

  const handleBook = async () => {
    if (!selectedPayment) {
      Alert.alert('Payment Required', 'Please select a payment method.');
      return;
    }
    if (!hours || parseInt(hours) < 1) {
      Alert.alert('Invalid Hours', 'Please enter at least 1 hour.');
      return;
    }
    setBooking(true);
    const result = await BookingService.createBooking({
      userId: currentUser?.id || 'guest',
      listingId: selectedListing.id,
      date: new Date().toISOString(),
      hours: parseInt(hours),
      pricePerHour: selectedListing.pricePerHour,
      paymentMethod: selectedPayment,
    });
    setBooking(false);

    if (result.success) {
      setModalVisible(false);
      Alert.alert(
        '✅ Booking Confirmed!',
        `You booked "${selectedListing.title}" for ${hours} hour(s).\nTotal: RM ${result.booking.totalPrice.toFixed(2)}\nPayment: ${selectedPayment}`,
        [{ text: 'Great!', onPress: () => {} }]
      );
    } else {
      Alert.alert('Booking Failed', result.message);
    }
  };

  const totalPrice = selectedListing
    ? (parseFloat(hours) || 0) * selectedListing.pricePerHour
    : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📅 Book a Bathroom</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by location or name..."
            placeholderTextColor={Colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text>🔍</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.resultCount}>{filtered.length} bathroom(s) found in Sibu</Text>
      </View>

      {/* Listings */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openListing(item)} activeOpacity={0.85}>
            <AquaCard style={styles.listingCard}>
              {/* Image */}
              <View style={styles.listingImageBox}>
                {item.images && item.images.length > 0 ? (
                  <Image source={{ uri: item.images[0] }} style={styles.listingImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.imagePlaceholderIcon}>🚿</Text>
                  </View>
                )}
                <StatusBadge
                  label={item.isAvailable ? 'Available' : 'Unavailable'}
                  color={item.isAvailable ? Colors.success : Colors.danger}
                />
              </View>

              {/* Info */}
              <View style={styles.listingInfo}>
                <Text style={styles.listingTitle}>{item.title}</Text>
                <Text style={styles.listingAddr}>📍 {item.address}</Text>
                <View style={styles.listingMeta}>
                  <Text style={styles.listingPrice}>RM {item.pricePerHour?.toFixed(2)}/hr</Text>
                  <Text style={styles.listingRating}>⭐ {item.averageRating?.toFixed(1)}</Text>
                </View>
                {item.amenities?.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                    {item.amenities.map((a, i) => (
                      <View key={i} style={styles.chip}>
                        <Text style={styles.chipText}>{a}</Text>
                      </View>
                    ))}
                  </ScrollView>
                )}
                <AquaButton
                  title={item.isAvailable ? 'Book Now' : 'Unavailable'}
                  variant={item.isAvailable ? 'primary' : 'outline'}
                  disabled={!item.isAvailable}
                  onPress={() => item.isAvailable && openListing(item)}
                  style={{ marginTop: 10, marginBottom: 0 }}
                />
              </View>
            </AquaCard>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No bathrooms found</Text>
          </View>
        }
      />

      {/* Booking Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
          <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.backBtn}>
              <Text style={styles.backIcon}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Booking Details</Text>
            <View style={{ width: 40 }} />
          </LinearGradient>

          <ScrollView style={styles.modalScroll}>
            {selectedListing && (
              <>
                {/* Images */}
                {selectedListing.images?.length > 0 ? (
                  <View>
                    <Image
                      source={{ uri: selectedListing.images[imageIndex] }}
                      style={styles.modalImage}
                    />
                    {selectedListing.images.length > 1 && (
                      <ScrollView horizontal style={styles.thumbRow}>
                        {selectedListing.images.map((uri, i) => (
                          <TouchableOpacity key={i} onPress={() => setImageIndex(i)}>
                            <Image
                              source={{ uri }}
                              style={[styles.thumb, i === imageIndex && styles.thumbActive]}
                            />
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    )}
                  </View>
                ) : (
                  <View style={styles.modalImagePlaceholder}>
                    <Text style={{ fontSize: 60 }}>🚿</Text>
                  </View>
                )}

                <View style={styles.modalBody}>
                  {/* Title & Address */}
                  <Text style={styles.modalTitle}>{selectedListing.title}</Text>
                  <Text style={styles.modalAddr}>📍 {selectedListing.address}</Text>
                  <StatusBadge
                    label={selectedListing.isAvailable ? 'Available Now' : 'Not Available'}
                    color={selectedListing.isAvailable ? Colors.success : Colors.danger}
                  />

                  {/* Description */}
                  {selectedListing.description ? (
                    <AquaCard style={styles.descCard}>
                      <Text style={styles.descTitle}>About this bathroom</Text>
                      <Text style={styles.descText}>{selectedListing.description}</Text>
                    </AquaCard>
                  ) : null}

                  {/* Amenities */}
                  {selectedListing.amenities?.length > 0 && (
                    <AquaCard style={styles.descCard}>
                      <Text style={styles.descTitle}>Amenities</Text>
                      <View style={styles.amenitiesWrap}>
                        {selectedListing.amenities.map((a, i) => (
                          <View key={i} style={styles.chip}>
                            <Text style={styles.chipText}>✓ {a}</Text>
                          </View>
                        ))}
                      </View>
                    </AquaCard>
                  )}

                  {/* Hours Selector */}
                  <AquaCard style={styles.descCard}>
                    <Text style={styles.descTitle}>⏱ How many hours?</Text>
                    <View style={styles.hoursRow}>
                      <TouchableOpacity
                        style={styles.hourBtn}
                        onPress={() => setHours(h => String(Math.max(1, parseInt(h) - 1)))}
                      >
                        <Text style={styles.hourBtnText}>−</Text>
                      </TouchableOpacity>
                      <TextInput
                        style={styles.hoursInput}
                        value={hours}
                        onChangeText={setHours}
                        keyboardType="number-pad"
                        textAlign="center"
                      />
                      <TouchableOpacity
                        style={styles.hourBtn}
                        onPress={() => setHours(h => String(parseInt(h) + 1))}
                      >
                        <Text style={styles.hourBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.priceSummary}>
                      <Text style={styles.priceSummaryText}>
                        RM {selectedListing.pricePerHour?.toFixed(2)} × {hours} hr(s)
                      </Text>
                      <Text style={styles.priceSummaryTotal}>
                        Total: RM {totalPrice.toFixed(2)}
                      </Text>
                    </View>
                  </AquaCard>

                  {/* Payment Method */}
                  <AquaCard style={styles.descCard}>
                    <Text style={styles.descTitle}>💳 Payment Method</Text>
                    {PAYMENT_METHODS.map(pm => (
                      <TouchableOpacity
                        key={pm.id}
                        style={[styles.paymentBtn, selectedPayment === pm.id && styles.paymentBtnActive]}
                        onPress={() => setSelectedPayment(pm.id)}
                      >
                        <Text style={styles.paymentIcon}>{pm.icon}</Text>
                        <Text style={[styles.paymentLabel, selectedPayment === pm.id && styles.paymentLabelActive]}>
                          {pm.label}
                        </Text>
                        {selectedPayment === pm.id && <Text style={styles.paymentCheck}>✓</Text>}
                      </TouchableOpacity>
                    ))}
                  </AquaCard>

                  {/* Book Button */}
                  <AquaButton
                    title={`Confirm Booking — RM ${totalPrice.toFixed(2)}`}
                    icon="✅"
                    variant="primary"
                    onPress={handleBook}
                    loading={booking}
                    disabled={!selectedListing.isAvailable}
                  />
                  <AquaButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => setModalVisible(false)}
                  />
                </View>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  backIcon: { fontSize: 18, color: Colors.accent, fontWeight: '700' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.textDark },

  searchSection: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.background },
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 6 },
  searchInput: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: Colors.textDark,
    ...Shadow.card,
  },
  searchBtn: {
    width: 46, height: 46, backgroundColor: Colors.accent,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center',
  },
  resultCount: { fontSize: 12, color: Colors.textLight },

  list: { paddingHorizontal: 16, paddingBottom: 30 },
  listingCard: { padding: 0, overflow: 'hidden', marginBottom: 4 },
  listingImageBox: { height: 140, justifyContent: 'flex-end', padding: 10, backgroundColor: Colors.primaryLight },
  listingImage: { ...StyleSheet.absoluteFillObject, resizeMode: 'cover' },
  imagePlaceholder: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  imagePlaceholderIcon: { fontSize: 50 },
  listingInfo: { padding: 14 },
  listingTitle: { fontSize: 15, fontWeight: '700', color: Colors.textDark },
  listingAddr: { fontSize: 12, color: Colors.textMid, marginTop: 3 },
  listingMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  listingPrice: { fontSize: 16, fontWeight: '800', color: Colors.accent },
  listingRating: { fontSize: 13, color: Colors.textMid },
  chip: { backgroundColor: Colors.primaryLight, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6 },
  chipText: { fontSize: 11, color: Colors.accent, fontWeight: '600' },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textLight },

  // Modal
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  modalScroll: { flex: 1 },
  modalImage: { width: '100%', height: 220, resizeMode: 'cover' },
  modalImagePlaceholder: { height: 180, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  thumbRow: { paddingHorizontal: 12, paddingVertical: 8 },
  thumb: { width: 60, height: 60, borderRadius: 10, marginRight: 8, opacity: 0.7 },
  thumbActive: { opacity: 1, borderWidth: 2, borderColor: Colors.accent },
  modalBody: { padding: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.textDark, marginBottom: 4 },
  modalAddr: { fontSize: 13, color: Colors.textMid, marginBottom: 8 },
  descCard: { marginBottom: 4 },
  descTitle: { fontSize: 14, fontWeight: '700', color: Colors.textDark, marginBottom: 8 },
  descText: { fontSize: 13, color: Colors.textMid, lineHeight: 20 },
  amenitiesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },

  hoursRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 12 },
  hourBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  hourBtnText: { fontSize: 22, color: Colors.white, fontWeight: '700' },
  hoursInput: {
    width: 60, height: 48, backgroundColor: Colors.white,
    borderRadius: 12, fontSize: 22, fontWeight: '800', color: Colors.textDark,
    borderWidth: 1.5, borderColor: Colors.primaryLight,
  },
  priceSummary: { backgroundColor: Colors.offWhite, borderRadius: 10, padding: 10, alignItems: 'center' },
  priceSummaryText: { fontSize: 13, color: Colors.textMid },
  priceSummaryTotal: { fontSize: 18, fontWeight: '900', color: Colors.accent, marginTop: 4 },

  paymentBtn: {
    flexDirection: 'row', alignItems: 'center', padding: 12,
    borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primaryLight,
    marginBottom: 8, backgroundColor: Colors.offWhite,
  },
  paymentBtnActive: { borderColor: Colors.accent, backgroundColor: Colors.primaryLight },
  paymentIcon: { fontSize: 20, marginRight: 12 },
  paymentLabel: { flex: 1, fontSize: 14, color: Colors.textMid, fontWeight: '600' },
  paymentLabelActive: { color: Colors.accent },
  paymentCheck: { fontSize: 16, color: Colors.accent, fontWeight: '900' },
});
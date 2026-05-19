// ============================================================
// FILE: src/screens/HomeScreen.js
// Main home screen with search, map, and quick action buttons
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Dimensions, StatusBar, SafeAreaView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker, Circle } from 'react-native-maps';
import { AquaButton, AquaCard, SectionHeader, StatusBadge } from '../components/UIComponents';
import { Colors, Shadow } from '../components/Theme';
import { useApp } from '../context/AppContext';
import { WaterZoneService, ListingService } from '../logic/AppService';

const { width } = Dimensions.get('window');

// Sibu, Sarawak coordinates
const SIBU_REGION = {
  latitude: 2.2878,
  longitude: 111.8260,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

export default function HomeScreen({ navigation }) {
  const { currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [zones, setZones] = useState([]);
  const [listings, setListings] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    // Load water zones and listings on mount
    setZones(WaterZoneService.getZones());
    ListingService.getAllListings().then(setListings);
  }, []);

  // Search handler — searches both zones and listings
  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const zoneResults = WaterZoneService.searchZones(searchQuery);
    setSearchResults(zoneResults);
    setSearching(false);
  };

  // Quick menu items
  const menuItems = [
    { icon: '🚿', label: 'Rent a\nBathroom', screen: 'RentBathroom', color: '#B3E5FC' },
    { icon: '📅', label: 'Book a\nBathroom', screen: 'BookBathroom', color: '#C8E6C9' },
    { icon: '🗺️', label: 'Affected\nArea', screen: 'AffectedArea', color: '#FFCDD2' },
    { icon: 'ℹ️', label: 'About\nUs', screen: 'AboutUs', color: '#FFF9C4' },
  ];

  const affectedCount = zones.filter(z => !z.hasWater).length;
  const safeCount = zones.filter(z => z.hasWater).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello, {currentUser?.name?.split(' ')[0] || 'Guest'} 👋</Text>
            <Text style={styles.subGreeting}>Stay informed about water in Sibu</Text>
          </View>
          <TouchableOpacity
            style={styles.profileBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Search bar */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search area, location..."
            placeholderTextColor={Colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchIcon}>🔍</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Water Status Summary */}
        <View style={styles.statsRow}>
          <AquaCard style={[styles.statCard, { borderLeftColor: Colors.success, borderLeftWidth: 4 }]}>
            <Text style={styles.statNumber}>{safeCount}</Text>
            <Text style={styles.statLabel}>✅ Areas with Water</Text>
          </AquaCard>
          <AquaCard style={[styles.statCard, { borderLeftColor: Colors.danger, borderLeftWidth: 4 }]}>
            <Text style={styles.statNumber}>{affectedCount}</Text>
            <Text style={styles.statLabel}>❌ Affected Areas</Text>
          </AquaCard>
        </View>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Search Results" subtitle={`${searchResults.length} area(s) found`} />
            {searchResults.map(zone => (
              <AquaCard key={zone.id} style={styles.resultCard}>
                <Text style={styles.resultName}>{zone.name}</Text>
                <StatusBadge
                  label={zone.hasWater ? 'Water Available' : 'No Water'}
                  color={zone.hasWater ? Colors.success : Colors.danger}
                />
                <Text style={styles.resultDesc}>{zone.description}</Text>
              </AquaCard>
            ))}
          </View>
        )}

        {/* REAL MAP — Sibu, Sarawak with zone markers */}
        <View style={styles.section}>
          <SectionHeader title="Live Water Map" subtitle="Sibu, Sarawak" />
          <View style={[styles.mapContainer, Shadow.card]}>
            <MapView
              style={styles.map}
              initialRegion={SIBU_REGION}
              showsUserLocation
              showsCompass
            >
              {/* Water zone circles and markers */}
              {zones.map(zone => (
                <React.Fragment key={zone.id}>
                  <Circle
                    center={zone.location}
                    radius={300}
                    fillColor={zone.hasWater
                      ? 'rgba(67,160,71,0.15)'
                      : 'rgba(229,57,53,0.15)'}
                    strokeColor={zone.hasWater ? Colors.success : Colors.danger}
                    strokeWidth={1.5}
                  />
                  <Marker
                    coordinate={zone.location}
                    title={zone.name}
                    description={zone.hasWater ? '✅ Water Available' : '❌ No Water'}
                    pinColor={zone.hasWater ? Colors.success : Colors.danger}
                  />
                </React.Fragment>
              ))}

              {/* Bathroom listing markers */}
              {listings.map(l => (
                <Marker
                  key={l.id}
                  coordinate={l.location}
                  title={`🚿 ${l.title}`}
                  description={`RM${l.pricePerHour}/hr`}
                />
              ))}
            </MapView>

            {/* Map legend */}
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: Colors.success }]} />
                <Text style={styles.legendText}>Water Available</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: Colors.danger }]} />
                <Text style={styles.legendText}>No Water</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
                <Text style={styles.legendText}>Bathrooms</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions Menu */}
        <View style={styles.section}>
          <SectionHeader title="Quick Actions" />
          <View style={styles.menuGrid}>
            {menuItems.map(item => (
              <TouchableOpacity
                key={item.screen}
                style={[styles.menuCard, { backgroundColor: item.color }, Shadow.card]}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.8}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Listings */}
        <View style={styles.section}>
          <SectionHeader title="Available Bathrooms" subtitle="Near you in Sibu" />
          {listings.slice(0, 2).map(l => (
            <AquaCard key={l.id} style={styles.listingCard}>
              <View style={styles.listingRow}>
                <Text style={styles.listingIcon}>🚿</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listingTitle}>{l.title}</Text>
                  <Text style={styles.listingAddr}>📍 {l.address}</Text>
                  <View style={styles.listingFooter}>
                    <Text style={styles.listingPrice}>RM {l.pricePerHour?.toFixed(2)}/hr</Text>
                    <StatusBadge
                      label={l.isAvailable ? 'Available' : 'Unavailable'}
                      color={l.isAvailable ? Colors.success : Colors.danger}
                    />
                  </View>
                </View>
              </View>
              <AquaButton
                title="Book Now"
                variant={l.isAvailable ? 'primary' : 'outline'}
                disabled={!l.isAvailable}
                onPress={() => navigation.navigate('BookBathroom', { listing: l })}
                style={{ marginTop: 10, marginBottom: 0 }}
              />
            </AquaCard>
          ))}
          <AquaButton
            title="See All Bathrooms"
            variant="outline"
            onPress={() => navigation.navigate('BookBathroom')}
          />
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.textDark },
  subGreeting: { fontSize: 13, color: Colors.textMid, marginTop: 2 },
  profileBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
    ...Shadow.card,
  },
  profileIcon: { fontSize: 22 },

  searchRow: { flexDirection: 'row', gap: 10 },
  searchInput: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 12, fontSize: 14,
    color: Colors.textDark, ...Shadow.card,
  },
  searchBtn: {
    width: 48, height: 48, backgroundColor: Colors.accent,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center', ...Shadow.button,
  },
  searchIcon: { fontSize: 20 },

  scroll: { flex: 1 },
  section: { paddingHorizontal: 20, marginTop: 16 },

  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: 16 },
  statCard: { flex: 1, padding: 14 },
  statNumber: { fontSize: 28, fontWeight: '900', color: Colors.textDark },
  statLabel: { fontSize: 12, color: Colors.textMid, marginTop: 2 },

  resultCard: { marginBottom: 2 },
  resultName: { fontSize: 15, fontWeight: '700', color: Colors.textDark, marginBottom: 4 },
  resultDesc: { fontSize: 12, color: Colors.textMid, marginTop: 6 },

  mapContainer: { borderRadius: 18, overflow: 'hidden', height: 260 },
  map: { flex: 1 },
  legend: {
    position: 'absolute', bottom: 10, left: 10, right: 10,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 12,
    flexDirection: 'row', justifyContent: 'space-around', padding: 8,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 10, color: Colors.textMid, fontWeight: '600' },

  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  menuCard: {
    width: (width - 52) / 2, height: 100, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', padding: 12,
  },
  menuIcon: { fontSize: 32, marginBottom: 4 },
  menuLabel: { fontSize: 12, fontWeight: '700', color: Colors.textDark, textAlign: 'center' },

  listingCard: {},
  listingRow: { flexDirection: 'row', gap: 12 },
  listingIcon: { fontSize: 36 },
  listingTitle: { fontSize: 14, fontWeight: '700', color: Colors.textDark },
  listingAddr: { fontSize: 12, color: Colors.textMid, marginTop: 2 },
  listingFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  listingPrice: { fontSize: 14, fontWeight: '800', color: Colors.accent },
});
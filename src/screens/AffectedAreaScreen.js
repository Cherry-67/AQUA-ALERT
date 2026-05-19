// ============================================================
// FILE: src/screens/AffectedAreaScreen.js
// Shows water-affected and safe zones in Sibu on a real map
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, SafeAreaView, StatusBar, FlatList
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker, Circle } from 'react-native-maps';
import { AquaCard, StatusBadge, SectionHeader } from '../components/UIComponents';
import { Colors, Shadow } from '../components/Theme';
import { WaterZoneService } from '../logic/AppService';

const SIBU_REGION = {
  latitude: 2.2878,
  longitude: 111.8260,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

export default function AffectedAreaScreen({ navigation }) {
  const [zones, setZones] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'water' | 'no_water'

  useEffect(() => {
    const data = WaterZoneService.getZones();
    setZones(data);
    setFiltered(data);
  }, []);

  const handleSearch = () => {
    let results = WaterZoneService.searchZones(searchQuery);
    if (filter === 'water') results = results.filter(z => z.hasWater);
    if (filter === 'no_water') results = results.filter(z => !z.hasWater);
    setFiltered(results);
  };

  const applyFilter = (f) => {
    setFilter(f);
    let results = zones;
    if (searchQuery) results = results.filter(z => z.name.toLowerCase().includes(searchQuery.toLowerCase()));
    if (f === 'water') results = results.filter(z => z.hasWater);
    if (f === 'no_water') results = results.filter(z => !z.hasWater);
    setFiltered(results);
  };

  const affectedCount = zones.filter(z => !z.hasWater).length;
  const safeCount = zones.filter(z => z.hasWater).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🗺️ Affected Areas</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Summary Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: Colors.hasWater }]}>
            <Text style={styles.statNum}>{safeCount}</Text>
            <Text style={styles.statLbl}>✅ Has Water</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.noWater }]}>
            <Text style={styles.statNum}>{affectedCount}</Text>
            <Text style={styles.statLbl}>❌ No Water</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search area in Sibu..."
              placeholderTextColor={Colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
            <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
              <Text style={{ fontSize: 18 }}>🔍</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Buttons */}
          <View style={styles.filterRow}>
            {[
              { key: 'all', label: 'All Areas' },
              { key: 'water', label: '✅ Has Water' },
              { key: 'no_water', label: '❌ No Water' },
            ].map(f => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
                onPress={() => applyFilter(f.key)}
              >
                <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* REAL MAP */}
        <View style={styles.mapSection}>
          <SectionHeader
            title="Live Map — Sibu, Sarawak"
            subtitle="Green = Water Available | Red = No Water"
          />
          <View style={[styles.mapContainer, Shadow.card]}>
            <MapView style={styles.map} initialRegion={SIBU_REGION} showsUserLocation showsCompass>
              {zones.map(zone => (
                <React.Fragment key={zone.id}>
                  <Circle
                    center={zone.location}
                    radius={350}
                    fillColor={zone.hasWater ? 'rgba(67,160,71,0.2)' : 'rgba(229,57,53,0.2)'}
                    strokeColor={zone.hasWater ? Colors.success : Colors.danger}
                    strokeWidth={2}
                  />
                  <Marker
                    coordinate={zone.location}
                    title={zone.name}
                    description={zone.hasWater ? '✅ Water Available' : '❌ No Water'}
                    pinColor={zone.hasWater ? Colors.success : Colors.danger}
                  />
                </React.Fragment>
              ))}
            </MapView>
          </View>
        </View>

        {/* Zone List */}
        <View style={styles.listSection}>
          <SectionHeader title={`Areas (${filtered.length})`} />
          {filtered.map(zone => (
            <AquaCard key={zone.id} style={[
              styles.zoneCard,
              { borderLeftColor: zone.hasWater ? Colors.success : Colors.danger, borderLeftWidth: 4 }
            ]}>
              <View style={styles.zoneRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.zoneName}>{zone.name}</Text>
                  <Text style={styles.zoneDesc}>{zone.description}</Text>
                  <Text style={styles.zoneUpdated}>
                    Updated: {new Date(zone.lastUpdated).toLocaleDateString('en-MY', {
                      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </Text>
                </View>
                <StatusBadge
                  label={zone.hasWater ? 'Has Water' : 'No Water'}
                  color={zone.hasWater ? Colors.success : Colors.danger}
                />
              </View>
            </AquaCard>
          ))}

          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No areas found</Text>
            </View>
          )}
        </View>

        {/* Disclaimer */}
        <AquaCard style={styles.disclaimerCard}>
          <Text style={styles.disclaimerTitle}>ℹ️ Data Source</Text>
          <Text style={styles.disclaimerText}>
            Water supply status is based on reports from LAKU Management Sdn Bhd and community updates.
            Data is updated as reports come in and may not reflect real-time conditions.
          </Text>
        </AquaCard>

        <View style={{ height: 30 }} />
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
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.card,
  },
  backIcon: { fontSize: 18, color: Colors.accent, fontWeight: '700' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.textDark },

  statsRow: { flexDirection: 'row', gap: 12, padding: 16 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center', ...Shadow.card },
  statNum: { fontSize: 30, fontWeight: '900', color: Colors.textDark },
  statLbl: { fontSize: 12, color: Colors.textMid, marginTop: 2, fontWeight: '600' },

  searchSection: { paddingHorizontal: 16, marginBottom: 8 },
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  searchInput: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: Colors.textDark, ...Shadow.card,
  },
  searchBtn: {
    width: 46, height: 46, backgroundColor: Colors.accent,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center',
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.primaryLight, backgroundColor: Colors.offWhite,
  },
  filterBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.accent },
  filterText: { fontSize: 12, color: Colors.textMid, fontWeight: '600' },
  filterTextActive: { color: Colors.white },

  mapSection: { paddingHorizontal: 16, marginBottom: 8 },
  mapContainer: { borderRadius: 18, overflow: 'hidden', height: 280 },
  map: { flex: 1 },

  listSection: { paddingHorizontal: 16 },
  zoneCard: { marginBottom: 4 },
  zoneRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  zoneName: { fontSize: 15, fontWeight: '700', color: Colors.textDark, marginBottom: 4 },
  zoneDesc: { fontSize: 12, color: Colors.textMid, lineHeight: 18 },
  zoneUpdated: { fontSize: 11, color: Colors.textLight, marginTop: 4 },

  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { fontSize: 15, color: Colors.textLight },

  disclaimerCard: { marginHorizontal: 16, marginTop: 8, backgroundColor: '#FFF9C4' },
  disclaimerTitle: { fontSize: 13, fontWeight: '700', color: Colors.textDark, marginBottom: 4 },
  disclaimerText: { fontSize: 12, color: Colors.textMid, lineHeight: 18 },
});
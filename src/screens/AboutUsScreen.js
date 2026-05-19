// ============================================================
// FILE: src/screens/AboutUsScreen.js
// ============================================================

import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, StatusBar, Linking
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AquaCard, SectionHeader } from '../components/UIComponents';
import { Colors, Shadow } from '../components/Theme';

export default function AboutUsScreen({ navigation }) {
  const team = [
    { name: 'AquaAlert Team', role: 'Development & Design', icon: '👩‍💻' },
    { name: 'LAKU Management', role: 'Water Supply Data Partner', icon: '🏢' },
    { name: 'Sibu Community', role: 'Ground Reports', icon: '🤝' },
  ];

  const features = [
    { icon: '🗺️', title: 'Live Water Map', desc: 'Real-time water status across Sibu, Sarawak' },
    { icon: '🚿', title: 'Bathroom Rental', desc: 'Find and rent bathrooms during water cuts' },
    { icon: '📅', title: 'Easy Booking', desc: 'Book by the hour with multiple payment options' },
    { icon: '🔔', title: 'Affected Area Alerts', desc: 'Know which areas have no water supply' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar barStyle="dark-content" />

      <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ℹ️ About Us</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.hero}>
          <View style={styles.dropMini}>
            <View style={styles.dropMiniBody}>
              <View style={styles.dropMiniGloss} />
            </View>
          </View>
          <Text style={styles.heroTitle}>
            <Text style={{ color: Colors.accent }}>Aqua</Text>
            <Text style={{ color: Colors.textDark }}>Alert</Text>
          </Text>
          <Text style={styles.heroSub}>Water Assistance for Sibu, Sarawak</Text>
          <Text style={styles.heroVersion}>Version 1.0.0</Text>
        </LinearGradient>

        <View style={styles.content}>

          {/* Mission */}
          <AquaCard>
            <SectionHeader title="Our Mission" />
            <Text style={styles.missionText}>
              AquaAlert was created to help residents of Sibu, Sarawak manage water disruptions effectively.
              We connect affected residents with bathroom facilities and provide real-time information
              about water supply status across the city.
            </Text>
          </AquaCard>

          {/* Features */}
          <SectionHeader title="What We Offer" />
          {features.map((f, i) => (
            <AquaCard key={i} style={styles.featureCard}>
              <View style={styles.featureRow}>
                <Text style={styles.featureIcon}>{f.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              </View>
            </AquaCard>
          ))}

          {/* Team */}
          <SectionHeader title="Our Team" />
          {team.map((t, i) => (
            <AquaCard key={i} style={styles.teamCard}>
              <Text style={styles.teamIcon}>{t.icon}</Text>
              <View>
                <Text style={styles.teamName}>{t.name}</Text>
                <Text style={styles.teamRole}>{t.role}</Text>
              </View>
            </AquaCard>
          ))}

          {/* Contact */}
          <AquaCard style={styles.contactCard}>
            <SectionHeader title="📬 Contact Us" />
            <TouchableOpacity onPress={() => Linking.openURL('mailto:support@aquaalert.com')}>
              <Text style={styles.contactLink}>✉️ support@aquaalert.com</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('tel:+6082000000')}>
              <Text style={styles.contactLink}>📞 +60 82-000 000</Text>
            </TouchableOpacity>
            <Text style={styles.contactAddr}>📍 Sibu, Sarawak, Malaysia</Text>
          </AquaCard>

          {/* OOP Note */}
          <AquaCard style={styles.oopCard}>
            <SectionHeader title="🧩 OOP Concepts Used" subtitle="For academic reference" />
            <View style={styles.oopItem}>
              <Text style={styles.oopTitle}>🔒 Encapsulation</Text>
              <Text style={styles.oopDesc}>All model fields are private (_name, _email). Accessed only through getters/setters in Models.js.</Text>
            </View>
            <View style={styles.oopItem}>
              <Text style={styles.oopTitle}>🧬 Inheritance</Text>
              <Text style={styles.oopDesc}>User, BathroomOwner, BathroomListing, Booking all extend BaseEntity — inheriting id and createdAt.</Text>
            </View>
            <View style={styles.oopItem}>
              <Text style={styles.oopTitle}>🎭 Polymorphism</Text>
              <Text style={styles.oopDesc}>validate() and toJSON() are defined in BaseEntity but overridden differently by each subclass.</Text>
            </View>
            <View style={styles.oopItem}>
              <Text style={styles.oopTitle}>🫙 Abstraction</Text>
              <Text style={styles.oopDesc}>BaseEntity cannot be instantiated directly. It defines an interface all entities must follow.</Text>
            </View>
          </AquaCard>

        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// FILE: src/screens/ProfileScreen.js (combined in same file)
// User profile with User and Bathroom Rental Owner modes
// ============================================================

import { useApp } from '../context/AppContext';
import { ListingService, BookingService } from '../logic/AppService';
import { AquaButton } from '../components/UIComponents';

export function ProfileScreen({ navigation }) {
  const { currentUser, logout } = useApp();
  const [activeTab, setActiveTab] = React.useState('user'); // 'user' | 'owner'
  const [bookings, setBookings] = React.useState([]);
  const [listings, setListings] = React.useState([]);

  React.useEffect(() => {
    if (currentUser) {
      BookingService.getUserBookings(currentUser.id).then(setBookings);
      ListingService.getOwnerListings(currentUser.id).then(setListings);
    }
  }, [currentUser]);

  const handleLogout = () => {
    logout();
    navigation.replace('Auth');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar barStyle="dark-content" />

      <LinearGradient colors={['#B3E5FC', '#D0EAF8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>👤 My Profile</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Profile Card */}
        <AquaCard style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {currentUser?.name?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
          <Text style={styles.profileName}>{currentUser?.name || 'Guest User'}</Text>
          <Text style={styles.profileEmail}>{currentUser?.email}</Text>
          <Text style={styles.profilePhone}>{currentUser?.phone || 'No phone added'}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {currentUser?.role === 'owner' ? '🏠 Bathroom Owner' : '👤 Regular User'}
            </Text>
          </View>
        </AquaCard>

        {/* Tab Toggle — User vs Owner functions */}
        <View style={styles.tabSection}>
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'user' && styles.tabActive]}
              onPress={() => setActiveTab('user')}
            >
              <Text style={styles.tabIcon}>👤</Text>
              <Text style={[styles.tabText, activeTab === 'user' && styles.tabTextActive]}>
                User
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'owner' && styles.tabActive]}
              onPress={() => setActiveTab('owner')}
            >
              <Text style={styles.tabIcon}>🏠</Text>
              <Text style={[styles.tabText, activeTab === 'owner' && styles.tabTextActive]}>
                Bathroom Rental
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* USER TAB — shows bookings */}
        {activeTab === 'user' && (
          <View style={styles.tabContent}>
            <SectionHeader title="My Bookings" subtitle={`${bookings.length} booking(s)`} />
            {bookings.length === 0 ? (
              <AquaCard style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>📅</Text>
                <Text style={styles.emptyText}>No bookings yet</Text>
                <AquaButton
                  title="Book a Bathroom"
                  variant="primary"
                  icon="🚿"
                  onPress={() => navigation.navigate('BookBathroom')}
                />
              </AquaCard>
            ) : (
              bookings.map(b => (
                <AquaCard key={b.id} style={styles.bookingCard}>
                  <View style={styles.bookingRow}>
                    <Text style={styles.bookingIcon}>📅</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bookingId}>Booking #{b.id.slice(-6)}</Text>
                      <Text style={styles.bookingDate}>
                        {new Date(b.date).toLocaleDateString('en-MY')}
                      </Text>
                      <Text style={styles.bookingHours}>{b.hours} hour(s)</Text>
                    </View>
                    <View style={styles.bookingRight}>
                      <Text style={styles.bookingPrice}>RM {b.totalPrice?.toFixed(2)}</Text>
                      <View style={[styles.statusChip, {
                        backgroundColor: b.status === 'confirmed' ? Colors.hasWater : Colors.noWater
                      }]}>
                        <Text style={styles.statusChipText}>{b.status}</Text>
                      </View>
                    </View>
                  </View>
                </AquaCard>
              ))
            )}
          </View>
        )}

        {/* OWNER TAB — shows listings and add button */}
        {activeTab === 'owner' && (
          <View style={styles.tabContent}>
            <SectionHeader title="My Bathroom Listings" subtitle={`${listings.length} listing(s)`} />

            <AquaButton
              title="+ Add New Bathroom Listing"
              variant="primary"
              icon="🚿"
              onPress={() => navigation.navigate('RentBathroom')}
            />

            {listings.length === 0 ? (
              <AquaCard style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>🏠</Text>
                <Text style={styles.emptyText}>No listings yet</Text>
                <Text style={styles.emptyHint}>
                  Tap the button above to list your bathroom and start earning!
                </Text>
              </AquaCard>
            ) : (
              listings.map(l => (
                <AquaCard key={l.id} style={styles.bookingCard}>
                  <View style={styles.bookingRow}>
                    <Text style={styles.bookingIcon}>🚿</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bookingId}>{l.title}</Text>
                      <Text style={styles.bookingDate}>📍 {l.address}</Text>
                      <Text style={styles.bookingHours}>RM {l.pricePerHour}/hr</Text>
                    </View>
                    <View style={[styles.statusChip, {
                      backgroundColor: l.isAvailable ? Colors.hasWater : Colors.noWater
                    }]}>
                      <Text style={styles.statusChipText}>
                        {l.isAvailable ? 'Active' : 'Inactive'}
                      </Text>
                    </View>
                  </View>
                </AquaCard>
              ))
            )}
          </View>
        )}

        {/* Logout */}
        <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
          <AquaButton
            title="Log Out"
            variant="danger"
            icon="🚪"
            onPress={handleLogout}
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
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.card,
  },
  backIcon: { fontSize: 18, color: Colors.accent, fontWeight: '700' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.textDark },

  // About Us
  hero: { alignItems: 'center', paddingVertical: 30, paddingHorizontal: 20 },
  dropMini: { marginBottom: 10 },
  dropMiniBody: {
    width: 50, height: 64, borderRadius: 25, borderTopLeftRadius: 8,
    backgroundColor: Colors.primary,
    shadowColor: '#0288D1', shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 10,
  },
  dropMiniGloss: {
    position: 'absolute', width: 14, height: 20,
    backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 7, top: 8, left: 8,
  },
  heroTitle: { fontSize: 34, fontWeight: '900' },
  heroSub: { fontSize: 13, color: Colors.textMid, marginTop: 4 },
  heroVersion: { fontSize: 11, color: Colors.textLight, marginTop: 6 },
  content: { paddingHorizontal: 16 },
  missionText: { fontSize: 14, color: Colors.textMid, lineHeight: 22 },
  featureCard: { marginBottom: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIcon: { fontSize: 30 },
  featureTitle: { fontSize: 14, fontWeight: '700', color: Colors.textDark },
  featureDesc: { fontSize: 12, color: Colors.textMid, marginTop: 2 },
  teamCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 4 },
  teamIcon: { fontSize: 30 },
  teamName: { fontSize: 14, fontWeight: '700', color: Colors.textDark },
  teamRole: { fontSize: 12, color: Colors.textMid },
  contactCard: {},
  contactLink: { fontSize: 14, color: Colors.accent, fontWeight: '600', marginBottom: 8 },
  contactAddr: { fontSize: 13, color: Colors.textMid },
  oopCard: { backgroundColor: '#EEF6FF' },
  oopItem: { marginBottom: 12 },
  oopTitle: { fontSize: 14, fontWeight: '700', color: Colors.accent, marginBottom: 3 },
  oopDesc: { fontSize: 12, color: Colors.textMid, lineHeight: 18 },

  // Profile
  profileCard: { marginHorizontal: 16, marginTop: 16, alignItems: 'center' },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 10, ...Shadow.card,
  },
  avatarText: { fontSize: 36, color: Colors.white, fontWeight: '900' },
  profileName: { fontSize: 20, fontWeight: '800', color: Colors.textDark },
  profileEmail: { fontSize: 13, color: Colors.textMid, marginTop: 2 },
  profilePhone: { fontSize: 13, color: Colors.textMid, marginTop: 2 },
  roleBadge: {
    marginTop: 8, backgroundColor: Colors.primaryLight,
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20,
  },
  roleText: { fontSize: 12, fontWeight: '700', color: Colors.accent },

  tabSection: { paddingHorizontal: 16, marginTop: 16 },
  tabRow: {
    flexDirection: 'row', backgroundColor: Colors.primaryLight,
    borderRadius: 14, padding: 4,
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  tabActive: { backgroundColor: Colors.white, ...Shadow.card },
  tabIcon: { fontSize: 16 },
  tabText: { fontSize: 13, fontWeight: '700', color: Colors.textLight },
  tabTextActive: { color: Colors.accent },

  tabContent: { paddingHorizontal: 16, marginTop: 8 },

  emptyCard: { alignItems: 'center', paddingVertical: 24 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { fontSize: 15, color: Colors.textMid, fontWeight: '600', marginBottom: 4 },
  emptyHint: { fontSize: 12, color: Colors.textLight, textAlign: 'center', marginBottom: 10 },

  bookingCard: { marginBottom: 4 },
  bookingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bookingIcon: { fontSize: 28 },
  bookingId: { fontSize: 14, fontWeight: '700', color: Colors.textDark },
  bookingDate: { fontSize: 12, color: Colors.textMid },
  bookingHours: { fontSize: 12, color: Colors.textLight },
  bookingRight: { alignItems: 'flex-end', gap: 4 },
  bookingPrice: { fontSize: 15, fontWeight: '800', color: Colors.accent },
  statusChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  statusChipText: { fontSize: 10, fontWeight: '700', color: Colors.textDark },
});
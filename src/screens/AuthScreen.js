// ============================================================
// FILE: src/screens/AuthScreen.js
// Login & Sign Up — shown only for first-time/logged-out users
// ============================================================

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, StatusBar, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AquaButton, AquaInput, AquaCard } from '../components/UIComponents';
import { Colors, Shadow } from '../components/Theme';
import { useApp } from '../context/AppContext';

const { height } = Dimensions.get('window');

export default function AuthScreen({ navigation }) {
  const { login, register } = useApp();

  // Toggle between login and sign-up
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [loading, setLoading] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', role: 'user',
  });

  // Update a single form field
  const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  // Handle login
  const handleLogin = async () => {
    if (!form.email || !form.password) {
      Alert.alert('Missing Fields', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    const result = await login({ email: form.email, password: form.password });
    setLoading(false);
    if (result.success) {
      navigation.replace('Main');
    } else {
      Alert.alert('Login Failed', result.message);
    }
  };

  // Handle sign up
  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Missing Fields', 'Please fill in name, email and password.');
      return;
    }
    setLoading(true);
    const result = await register(form);
    setLoading(false);
    if (result.success) {
      navigation.replace('Main');
    } else {
      Alert.alert('Registration Failed', result.message);
    }
  };

  return (
    <LinearGradient colors={['#B3E5FC', '#D0EAF8', '#EEF6FF']} style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Background decorative elements */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            {/* Mini water drop icon */}
            <View style={styles.miniDrop}>
              <View style={styles.miniDropBody}>
                <View style={styles.miniGloss} />
              </View>
            </View>
            <Text style={styles.appName}>
              <Text style={{ color: Colors.accent }}>Aqua</Text>
              <Text style={{ color: Colors.textDark }}>Alert</Text>
            </Text>
            <Text style={styles.tagline}>Water Assistance for Sibu, Sarawak</Text>
          </View>

          {/* Tab Toggle */}
          <AquaCard style={styles.card}>
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tab, mode === 'login' && styles.tabActive]}
                onPress={() => setMode('login')}
              >
                <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Log In</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, mode === 'signup' && styles.tabActive]}
                onPress={() => setMode('signup')}
              >
                <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <View style={styles.form}>
                <AquaInput
                  label="Email"
                  value={form.email}
                  onChangeText={v => setField('email', v)}
                  placeholder="you@email.com"
                  keyboardType="email-address"
                />
                <AquaInput
                  label="Password"
                  value={form.password}
                  onChangeText={v => setField('password', v)}
                  placeholder="••••••••"
                  secureTextEntry
                />
                <AquaButton
                  title="Log In"
                  onPress={handleLogin}
                  loading={loading}
                  icon="🔐"
                />
              </View>
            )}

            {/* SIGN UP FORM */}
            {mode === 'signup' && (
              <View style={styles.form}>
                <AquaInput
                  label="Full Name"
                  value={form.name}
                  onChangeText={v => setField('name', v)}
                  placeholder="Your name"
                />
                <AquaInput
                  label="Email"
                  value={form.email}
                  onChangeText={v => setField('email', v)}
                  placeholder="you@email.com"
                  keyboardType="email-address"
                />
                <AquaInput
                  label="Phone Number"
                  value={form.phone}
                  onChangeText={v => setField('phone', v)}
                  placeholder="+60"
                  keyboardType="phone-pad"
                />
                <AquaInput
                  label="Password"
                  value={form.password}
                  onChangeText={v => setField('password', v)}
                  placeholder="Min. 6 characters"
                  secureTextEntry
                />

                {/* Role selector */}
                <Text style={styles.roleLabel}>Account Type</Text>
                <View style={styles.roleRow}>
                  <TouchableOpacity
                    style={[styles.roleBtn, form.role === 'user' && styles.roleBtnActive]}
                    onPress={() => setField('role', 'user')}
                  >
                    <Text style={styles.roleIcon}>👤</Text>
                    <Text style={[styles.roleText, form.role === 'user' && styles.roleTextActive]}>User</Text>
                    <Text style={styles.roleDesc}>Rent bathrooms</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.roleBtn, form.role === 'owner' && styles.roleBtnActive]}
                    onPress={() => setField('role', 'owner')}
                  >
                    <Text style={styles.roleIcon}>🏠</Text>
                    <Text style={[styles.roleText, form.role === 'owner' && styles.roleTextActive]}>Owner</Text>
                    <Text style={styles.roleDesc}>List your bathroom</Text>
                  </TouchableOpacity>
                </View>

                <AquaButton
                  title="Create Account"
                  onPress={handleRegister}
                  loading={loading}
                  icon="✨"
                />
              </View>
            )}
          </AquaCard>

          {/* Guest hint */}
          <Text style={styles.hint}>
            By signing up you agree to our Terms of Service
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgCircle1: {
    position: 'absolute', width: 280, height: 280, borderRadius: 140,
    backgroundColor: 'rgba(91,184,245,0.13)', top: -60, right: -80,
  },
  bgCircle2: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(2,136,209,0.08)', bottom: 60, left: -50,
  },
  kav: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 60 },

  header: { alignItems: 'center', marginBottom: 28 },
  miniDrop: { marginBottom: 12 },
  miniDropBody: {
    width: 52, height: 66, borderRadius: 26, borderTopLeftRadius: 10,
    backgroundColor: Colors.primary,
    shadowColor: '#0288D1', shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.4, shadowRadius: 10, elevation: 12,
    alignItems: 'flex-start',
  },
  miniGloss: {
    width: 16, height: 22, backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 8, top: 8, left: 8, position: 'absolute',
  },
  appName: { fontSize: 36, fontWeight: '900', letterSpacing: -0.5 },
  tagline: { fontSize: 13, color: Colors.textMid, marginTop: 4 },

  card: { marginBottom: 16 },

  tabRow: { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: 12, padding: 4, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: Colors.white, ...Shadow.card },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.textLight },
  tabTextActive: { color: Colors.accent },

  form: { gap: 2 },

  roleLabel: { fontSize: 13, fontWeight: '600', color: Colors.textDark, marginBottom: 8 },
  roleRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  roleBtn: {
    flex: 1, padding: 14, borderRadius: 14, borderWidth: 1.5,
    borderColor: Colors.primaryLight, backgroundColor: Colors.offWhite,
    alignItems: 'center',
  },
  roleBtnActive: { borderColor: Colors.accent, backgroundColor: Colors.primaryLight },
  roleIcon: { fontSize: 26, marginBottom: 4 },
  roleText: { fontSize: 14, fontWeight: '700', color: Colors.textMid },
  roleTextActive: { color: Colors.accent },
  roleDesc: { fontSize: 10, color: Colors.textLight, textAlign: 'center', marginTop: 2 },

  hint: { textAlign: 'center', fontSize: 11, color: Colors.textLight, marginTop: 12 },
});
// ============================================================
// FILE: src/logic/AppService.js
// Business logic layer — handles auth, listings, bookings, zones
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, BathroomOwner, BathroomListing, Booking, WaterZone } from './Models';

// -------------------------------------------------------
// AUTH SERVICE — handles login, register, session
// -------------------------------------------------------
class AuthService {
  static STORAGE_KEY = 'aquaalert_user';

  // Register a new user
  static async register({ name, email, password, phone, role = 'user' }) {
    try {
      // Create user object based on role (POLYMORPHISM in use)
      const userData = { name, email, password, phone, role };
      const userObj = role === 'owner'
        ? new BathroomOwner(userData)
        : new User(userData);

      const validation = userObj.validate();
      if (!validation.valid) return { success: false, message: validation.message };

      // Save to AsyncStorage (simulating a DB)
      const existing = await this.getUsersFromStorage();
      const emailExists = existing.find(u => u.email === email);
      if (emailExists) return { success: false, message: 'Email already registered.' };

      existing.push(userObj.toJSON());
      await AsyncStorage.setItem('aquaalert_users', JSON.stringify(existing));
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(userObj.toJSON()));

      return { success: true, user: userObj.toJSON() };
    } catch (e) {
      return { success: false, message: 'Registration failed: ' + e.message };
    }
  }

  // Log in an existing user
  static async login({ email, password }) {
    try {
      const users = await this.getUsersFromStorage();
      const found = users.find(u => u.email === email && u.password === password);
      if (!found) return { success: false, message: 'Invalid email or password.' };

      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(found));
      return { success: true, user: found };
    } catch (e) {
      return { success: false, message: 'Login failed.' };
    }
  }

  // Log out
  static async logout() {
    await AsyncStorage.removeItem(this.STORAGE_KEY);
  }

  // Get current session user
  static async getCurrentUser() {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  // Helper: get all users from storage
  static async getUsersFromStorage() {
    try {
      const data = await AsyncStorage.getItem('aquaalert_users');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}

// -------------------------------------------------------
// LISTING SERVICE — manages bathroom listings
// -------------------------------------------------------
class ListingService {
  static STORAGE_KEY = 'aquaalert_listings';

  // Add a new bathroom listing
  static async addListing({ ownerId, title, description, address, location, pricePerHour, images, amenities }) {
    try {
      const listing = new BathroomListing({
        ownerId, title, description, address, location,
        pricePerHour: parseFloat(pricePerHour), images, amenities,
      });

      const validation = listing.validate();
      if (!validation.valid) return { success: false, message: validation.message };

      const all = await this.getAllListings();
      all.push(listing.toJSON());
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
      return { success: true, listing: listing.toJSON() };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  // Get all listings
  static async getAllListings() {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : MOCK_LISTINGS; // fallback to mock data
    } catch {
      return MOCK_LISTINGS;
    }
  }

  // Search listings by location keyword
  static async searchListings(query) {
    const all = await this.getAllListings();
    if (!query) return all;
    const lower = query.toLowerCase();
    return all.filter(l =>
      l.title.toLowerCase().includes(lower) ||
      l.address.toLowerCase().includes(lower)
    );
  }

  // Get listings by owner
  static async getOwnerListings(ownerId) {
    const all = await this.getAllListings();
    return all.filter(l => l.ownerId === ownerId);
  }

  // Update listing availability
  static async updateAvailability(listingId, isAvailable) {
    const all = await this.getAllListings();
    const idx = all.findIndex(l => l.id === listingId);
    if (idx === -1) return { success: false };
    all[idx].isAvailable = isAvailable;
    await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
    return { success: true };
  }
}

// -------------------------------------------------------
// BOOKING SERVICE — manages bathroom bookings
// -------------------------------------------------------
class BookingService {
  static STORAGE_KEY = 'aquaalert_bookings';

  // Create a new booking
  static async createBooking({ userId, listingId, date, hours, pricePerHour, paymentMethod }) {
    try {
      const totalPrice = hours * pricePerHour;
      const booking = new Booking({
        userId, listingId, date, hours,
        totalPrice, paymentMethod, status: 'confirmed',
      });

      const validation = booking.validate();
      if (!validation.valid) return { success: false, message: validation.message };

      const all = await this.getAllBookings();
      all.push(booking.toJSON());
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
      return { success: true, booking: booking.toJSON() };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  // Get all bookings
  static async getAllBookings() {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  // Get user's bookings
  static async getUserBookings(userId) {
    const all = await this.getAllBookings();
    return all.filter(b => b.userId === userId);
  }
}

// -------------------------------------------------------
// WATER ZONE SERVICE — manages affected/unaffected areas
// -------------------------------------------------------
class WaterZoneService {
  // Returns mock zones for Sibu, Sarawak
  static getZones() {
    return SIBU_WATER_ZONES.map(z => new WaterZone(z).toJSON());
  }

  static searchZones(query) {
    const zones = this.getZones();
    if (!query) return zones;
    const lower = query.toLowerCase();
    return zones.filter(z => z.name.toLowerCase().includes(lower));
  }
}

// -------------------------------------------------------
// MOCK DATA — Sibu, Sarawak water zones and bathrooms
// -------------------------------------------------------
const SIBU_WATER_ZONES = [
  { id: 'z1', name: 'Sibu Town Centre', location: { latitude: 2.2878, longitude: 111.8260 }, hasWater: true, lastUpdated: '2025-05-10T08:00:00Z', description: 'Central business district - water supply normal.' },
  { id: 'z2', name: 'Sungai Merah', location: { latitude: 2.3012, longitude: 111.8350 }, hasWater: false, lastUpdated: '2025-05-10T06:30:00Z', description: 'Affected by pipe burst. No water until further notice.' },
  { id: 'z3', name: 'Km 7 Oya Road', location: { latitude: 2.3200, longitude: 111.8500 }, hasWater: false, lastUpdated: '2025-05-10T07:00:00Z', description: 'Low water pressure. Intermittent supply.' },
  { id: 'z4', name: 'Jalan Salim', location: { latitude: 2.2750, longitude: 111.8200 }, hasWater: true, lastUpdated: '2025-05-10T09:00:00Z', description: 'Water supply fully restored.' },
  { id: 'z5', name: 'Bandaran Sibu', location: { latitude: 2.2900, longitude: 111.8320 }, hasWater: true, lastUpdated: '2025-05-10T08:30:00Z', description: 'Normal supply. No issues reported.' },
  { id: 'z6', name: 'Taman Selera', location: { latitude: 2.3100, longitude: 111.8450 }, hasWater: false, lastUpdated: '2025-05-10T07:45:00Z', description: 'Maintenance ongoing. Water cut expected until 6pm.' },
  { id: 'z7', name: 'Jalan Sanyan', location: { latitude: 2.2800, longitude: 111.8280 }, hasWater: true, lastUpdated: '2025-05-10T09:15:00Z', description: 'Fully operational.' },
  { id: 'z8', name: 'Daro Road', location: { latitude: 2.2600, longitude: 111.8150 }, hasWater: false, lastUpdated: '2025-05-10T06:00:00Z', description: 'Affected area. Water tanker dispatched.' },
];

const MOCK_LISTINGS = [
  {
    id: 'l1', ownerId: 'owner1', title: 'Clean Bathroom at Sibu Town',
    description: 'Spacious, clean bathroom with hot water. Near town centre.',
    address: 'Lot 12, Jalan Channel, Sibu Town, Sarawak',
    location: { latitude: 2.2878, longitude: 111.8260 },
    pricePerHour: 5.00, images: [], amenities: ['Hot Water', 'Towel', 'Soap'],
    isAvailable: true, averageRating: 4.5, createdAt: new Date().toISOString(),
  },
  {
    id: 'l2', ownerId: 'owner2', title: 'Family Bathroom - Jalan Salim',
    description: 'Private family bathroom, very clean. Suitable for families.',
    address: 'No 5, Jalan Salim, Sibu, Sarawak',
    location: { latitude: 2.2750, longitude: 111.8200 },
    pricePerHour: 8.00, images: [], amenities: ['Hot Water', 'Bathtub', 'Baby Friendly'],
    isAvailable: true, averageRating: 4.8, createdAt: new Date().toISOString(),
  },
  {
    id: 'l3', ownerId: 'owner3', title: 'Basic Bathroom Near Bandaran',
    description: 'Simple, clean bathroom near Bandaran Sibu.',
    address: 'Jalan Bandaran, Sibu, Sarawak',
    location: { latitude: 2.2900, longitude: 111.8320 },
    pricePerHour: 3.00, images: [], amenities: ['Cold Water', 'Soap'],
    isAvailable: false, averageRating: 3.9, createdAt: new Date().toISOString(),
  },
];

export { AuthService, ListingService, BookingService, WaterZoneService };
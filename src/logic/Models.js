// ============================================================
// FILE: src/logic/Models.js
// OOP CONCEPTS: Abstraction, Encapsulation, Inheritance, Polymorphism
// ============================================================

// -------------------------------------------------------
// ABSTRACTION:
//   BaseEntity is an abstract-like base class. It defines a
//   common interface (validate, toJSON) that all entities must
//   implement. You never instantiate BaseEntity directly.
// -------------------------------------------------------
class BaseEntity {
  constructor(id) {
    if (new.target === BaseEntity) {
      throw new Error('BaseEntity is abstract and cannot be instantiated directly.');
    }
    this._id = id || Date.now().toString(); // ENCAPSULATION: private-like with underscore
    this._createdAt = new Date().toISOString();
  }

  // Abstract method — subclasses MUST override this
  validate() {
    throw new Error('validate() must be implemented by subclass');
  }

  // Abstract method — subclasses MUST override this
  toJSON() {
    throw new Error('toJSON() must be implemented by subclass');
  }

  // Getter (ENCAPSULATION: controlled access to private field)
  get id() {
    return this._id;
  }

  get createdAt() {
    return this._createdAt;
  }
}

// -------------------------------------------------------
// INHERITANCE:
//   User inherits from BaseEntity. It gets id and createdAt
//   for free and adds user-specific fields.
// -------------------------------------------------------
class User extends BaseEntity {
  constructor({ id, name, email, password, phone, role = 'user', profileImage = null }) {
    super(id); // Call parent constructor (INHERITANCE)
    // ENCAPSULATION: fields stored privately
    this._name = name;
    this._email = email;
    this._password = password; // In real app, this would be hashed
    this._phone = phone;
    this._role = role; // 'user' | 'owner'
    this._profileImage = profileImage;
    this._bookings = [];
  }

  // ENCAPSULATION: Getters expose data safely
  get name() { return this._name; }
  get email() { return this._email; }
  get phone() { return this._phone; }
  get role() { return this._role; }
  get profileImage() { return this._profileImage; }
  get bookings() { return [...this._bookings]; } // return copy to prevent mutation

  // Setter with validation (ENCAPSULATION)
  set profileImage(url) {
    if (typeof url === 'string') this._profileImage = url;
  }

  addBooking(booking) {
    this._bookings.push(booking);
  }

  // POLYMORPHISM: Override validate() from BaseEntity
  validate() {
    if (!this._name || !this._email || !this._password) {
      return { valid: false, message: 'Name, email and password are required.' };
    }
    if (!this._email.includes('@')) {
      return { valid: false, message: 'Invalid email format.' };
    }
    if (this._password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters.' };
    }
    return { valid: true, message: 'User is valid.' };
  }

  // POLYMORPHISM: Override toJSON() from BaseEntity
  toJSON() {
    return {
      id: this._id,
      name: this._name,
      email: this._email,
      phone: this._phone,
      role: this._role,
      profileImage: this._profileImage,
      createdAt: this._createdAt,
    };
  }
}

// -------------------------------------------------------
// INHERITANCE + POLYMORPHISM:
//   BathroomOwner extends User — an owner IS A User but
//   with extra abilities (managing listings).
//   validate() and toJSON() are POLYMORPHICALLY overridden.
// -------------------------------------------------------
class BathroomOwner extends User {
  constructor(data) {
    super({ ...data, role: 'owner' });
    this._listings = []; // owner's bathroom listings
    this._bankAccount = data.bankAccount || null;
  }

  get listings() { return [...this._listings]; }
  get bankAccount() { return this._bankAccount; }

  addListing(listing) {
    this._listings.push(listing);
  }

  removeListing(listingId) {
    this._listings = this._listings.filter(l => l.id !== listingId);
  }

  // POLYMORPHISM: BathroomOwner has its own validate logic
  validate() {
    const base = super.validate(); // Call parent validate (reuse)
    if (!base.valid) return base;
    if (!this._phone) {
      return { valid: false, message: 'Phone number is required for owners.' };
    }
    return { valid: true, message: 'Owner is valid.' };
  }

  // POLYMORPHISM: Different toJSON from User
  toJSON() {
    return {
      ...super.toJSON(), // Inherit parent's JSON
      bankAccount: this._bankAccount,
      listingCount: this._listings.length,
    };
  }
}

// -------------------------------------------------------
// INHERITANCE:
//   BathroomListing extends BaseEntity — a listing IS A base entity
// -------------------------------------------------------
class BathroomListing extends BaseEntity {
  constructor({ id, ownerId, title, description, address, location, pricePerHour,
    images = [], amenities = [], isAvailable = true }) {
    super(id);
    this._ownerId = ownerId;
    this._title = title;
    this._description = description;
    this._address = address;
    this._location = location; // { latitude, longitude }
    this._pricePerHour = pricePerHour;
    this._images = images;
    this._amenities = amenities;
    this._isAvailable = isAvailable;
    this._ratings = [];
  }

  get ownerId() { return this._ownerId; }
  get title() { return this._title; }
  get description() { return this._description; }
  get address() { return this._address; }
  get location() { return { ...this._location }; }
  get pricePerHour() { return this._pricePerHour; }
  get images() { return [...this._images]; }
  get amenities() { return [...this._amenities]; }
  get isAvailable() { return this._isAvailable; }
  get averageRating() {
    if (this._ratings.length === 0) return 0;
    return this._ratings.reduce((a, b) => a + b, 0) / this._ratings.length;
  }

  set isAvailable(val) { this._isAvailable = Boolean(val); }

  addImage(uri) { this._images.push(uri); }
  addRating(score) { this._ratings.push(score); }

  // POLYMORPHISM: BathroomListing's own validate()
  validate() {
    if (!this._title || !this._address) {
      return { valid: false, message: 'Title and address are required.' };
    }
    if (!this._pricePerHour || this._pricePerHour <= 0) {
      return { valid: false, message: 'Price per hour must be greater than 0.' };
    }
    if (!this._location?.latitude || !this._location?.longitude) {
      return { valid: false, message: 'Location coordinates are required.' };
    }
    return { valid: true, message: 'Listing is valid.' };
  }

  // POLYMORPHISM: BathroomListing's own toJSON()
  toJSON() {
    return {
      id: this._id,
      ownerId: this._ownerId,
      title: this._title,
      description: this._description,
      address: this._address,
      location: this._location,
      pricePerHour: this._pricePerHour,
      images: this._images,
      amenities: this._amenities,
      isAvailable: this._isAvailable,
      averageRating: this.averageRating,
      createdAt: this._createdAt,
    };
  }
}

// -------------------------------------------------------
// INHERITANCE:
//   Booking extends BaseEntity
// -------------------------------------------------------
class Booking extends BaseEntity {
  constructor({ id, userId, listingId, date, hours, totalPrice, status = 'pending', paymentMethod = null }) {
    super(id);
    this._userId = userId;
    this._listingId = listingId;
    this._date = date;
    this._hours = hours;
    this._totalPrice = totalPrice;
    this._status = status; // pending | confirmed | cancelled | completed
    this._paymentMethod = paymentMethod;
  }

  get userId() { return this._userId; }
  get listingId() { return this._listingId; }
  get date() { return this._date; }
  get hours() { return this._hours; }
  get totalPrice() { return this._totalPrice; }
  get status() { return this._status; }
  get paymentMethod() { return this._paymentMethod; }

  set status(val) {
    const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (allowed.includes(val)) this._status = val;
  }

  set paymentMethod(val) { this._paymentMethod = val; }

  // POLYMORPHISM
  validate() {
    if (!this._userId || !this._listingId) {
      return { valid: false, message: 'User and listing IDs are required.' };
    }
    if (!this._hours || this._hours < 1) {
      return { valid: false, message: 'Booking must be at least 1 hour.' };
    }
    return { valid: true, message: 'Booking is valid.' };
  }

  toJSON() {
    return {
      id: this._id,
      userId: this._userId,
      listingId: this._listingId,
      date: this._date,
      hours: this._hours,
      totalPrice: this._totalPrice,
      status: this._status,
      paymentMethod: this._paymentMethod,
      createdAt: this._createdAt,
    };
  }
}

// -------------------------------------------------------
// ABSTRACTION:
//   WaterZone represents a geographic area with water status
// -------------------------------------------------------
class WaterZone extends BaseEntity {
  constructor({ id, name, location, hasWater, lastUpdated, description = '' }) {
    super(id);
    this._name = name;
    this._location = location;
    this._hasWater = hasWater;
    this._lastUpdated = lastUpdated;
    this._description = description;
  }

  get name() { return this._name; }
  get location() { return { ...this._location }; }
  get hasWater() { return this._hasWater; }
  get lastUpdated() { return this._lastUpdated; }
  get description() { return this._description; }
  get statusLabel() { return this._hasWater ? 'Water Available' : 'No Water'; }
  get statusColor() { return this._hasWater ? '#4CAF50' : '#F44336'; }

  set hasWater(val) {
    this._hasWater = Boolean(val);
    this._lastUpdated = new Date().toISOString();
  }

  validate() {
    if (!this._name || !this._location) {
      return { valid: false, message: 'Zone name and location are required.' };
    }
    return { valid: true, message: 'Zone is valid.' };
  }

  toJSON() {
    return {
      id: this._id,
      name: this._name,
      location: this._location,
      hasWater: this._hasWater,
      lastUpdated: this._lastUpdated,
      description: this._description,
    };
  }
}

export { BaseEntity, User, BathroomOwner, BathroomListing, Booking, WaterZone };
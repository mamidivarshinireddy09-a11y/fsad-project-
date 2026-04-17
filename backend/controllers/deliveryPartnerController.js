import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, deleteDoc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';
import bcrypt from 'bcryptjs';
import { generateToken } from '../middleware/authMiddleware.js';

const DELIVERY_PARTNERS_COLLECTION = 'deliveryPartners';

export const addDeliveryPartner = async (req, res) => {
  try {
    const { hubId, username, name, phone, email, password, vehicleType, vehicleNumber, status } = req.body;
    
    // Validate required fields
    if (!hubId || !username || !name || !phone || !password) {
      return res.status(400).json({ error: 'Missing required fields: hubId, username, name, phone, password' });
    }
    
    const id = `DP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    // Check if username already exists
    const usernameQuery = query(collection(db, DELIVERY_PARTNERS_COLLECTION), where('username', '==', username));
    const usernameSnap = await getDocs(usernameQuery);
    if (!usernameSnap.empty) {
      return res.status(400).json({ error: 'This username is already taken' });
    }
    
    // Check if phone already exists
    const phoneQuery = query(collection(db, DELIVERY_PARTNERS_COLLECTION), where('phone', '==', phone));
    const phoneSnap = await getDocs(phoneQuery);
    if (!phoneSnap.empty) {
      return res.status(400).json({ error: 'Delivery partner with this phone number already exists' });
    }
    
    // Hash the password
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    const partnerData = {
      id,
      hubId,
      username,
      name,
      phone,
      email,
      password: hashedPassword,
      passwordEncrypted: true,
      vehicleType: vehicleType || 'BIKE',
      vehicleNumber,
      status: status || 'ACTIVE',
      isOnline: false,
      currentLocation: { lat: 0, lng: 0 },
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, DELIVERY_PARTNERS_COLLECTION, id), partnerData);
    res.status(201).json({
      id: partnerData.id,
      hubId: partnerData.hubId,
      username: partnerData.username,
      name: partnerData.name,
      phone: partnerData.phone,
      status: partnerData.status,
      message: '✅ Delivery partner created successfully'
    });
  } catch (error) {
    console.error('Error adding delivery partner:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getDeliveryPartners = async (req, res) => {
  try {
    const { hubId } = req.query;
    let q = collection(db, DELIVERY_PARTNERS_COLLECTION);
    
    if (hubId) {
      q = query(collection(db, DELIVERY_PARTNERS_COLLECTION), where('hubId', '==', hubId));
    }
    
    const querySnapshot = await getDocs(q);
    const partners = querySnapshot.docs.map(doc => {
      const data = doc.data();
      const { password, ...rest } = data;
      return { id: doc.id, ...rest };
    });
    
    res.json(partners);
  } catch (error) {
    console.error('Error fetching delivery partners:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const updateDeliveryPartner = async (req, res) => {
  try {
    const { status, isOnline, currentLocation, lastActiveAt } = req.body;
    const partnerId = req.params.id;
    
    const partnerRef = doc(db, DELIVERY_PARTNERS_COLLECTION, partnerId);
    const partnerSnap = await getDoc(partnerRef);
    
    if (!partnerSnap.exists()) {
      return res.status(404).json({ error: 'Delivery partner not found' });
    }
    
    const update = { updatedAt: new Date().toISOString() };
    if (status) update.status = status;
    if (typeof isOnline === 'boolean') update.isOnline = isOnline;
    if (currentLocation) update.currentLocation = currentLocation;
    if (lastActiveAt) update.lastActiveAt = lastActiveAt;
    
    await updateDoc(partnerRef, update);
    
    const updated = await getDoc(partnerRef);
    const data = updated.data();
    const { password, ...rest } = data;
    res.json({ id: updated.id, ...rest });
  } catch (error) {
    console.error('Error updating delivery partner:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deleteDeliveryPartner = async (req, res) => {
  try {
    const partnerId = req.params.id;
    const partnerRef = doc(db, DELIVERY_PARTNERS_COLLECTION, partnerId);
    const partnerSnap = await getDoc(partnerRef);
    
    if (!partnerSnap.exists()) {
      return res.status(404).json({ error: 'Delivery partner not found' });
    }
    
    await deleteDoc(partnerRef);
    res.json({ message: '✅ Delivery partner deleted successfully', id: partnerId });
  } catch (error) {
    console.error('Error deleting delivery partner:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getDeliveryPartnerById = async (req, res) => {
  try {
    const partnerId = req.params.id;
    const partnerRef = doc(db, DELIVERY_PARTNERS_COLLECTION, partnerId);
    const partnerSnap = await getDoc(partnerRef);
    
    if (!partnerSnap.exists()) {
      return res.status(404).json({ error: 'Delivery partner not found' });
    }
    
    const data = partnerSnap.data();
    const { password, ...rest } = data;
    res.json({ id: partnerSnap.id, ...rest });
  } catch (error) {
    console.error('Error fetching delivery partner:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const loginDeliveryPartner = async (req, res) => {
  try {
    const { phone, password } = req.body;
    
    if (!phone || !password) {
      return res.status(400).json({ error: 'Phone number and password are required' });
    }
    
    const phoneQuery = query(collection(db, DELIVERY_PARTNERS_COLLECTION), where('phone', '==', phone));
    const querySnapshot = await getDocs(phoneQuery);
    
    if (querySnapshot.empty) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const partnerDoc = querySnapshot.docs[0];
    const partner = partnerDoc.data();
    
    // Compare passwords
    const isPasswordValid = bcrypt.compareSync(password, partner.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check if partner is active
    if (partner.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Your account is not active. Contact admin.' });
    }
    
    // Generate JWT token
    const token = generateToken({
      id: partner.id,
      username: partner.username,
      hubId: partner.hubId,
      role: 'DELIVERY_PARTNER'
    });
    
    res.json({
      success: true,
      token,
      partner: {
        id: partner.id,
        username: partner.username,
        name: partner.name,
        phone: partner.phone,
        hubId: partner.hubId,
        vehicleType: partner.vehicleType,
        vehicleNumber: partner.vehicleNumber,
        status: partner.status,
        email: partner.email || '',
        role: 'DELIVERY'
      }
    });
  } catch (error) {
    console.error('Error in delivery partner login:', error.message);
    res.status(500).json({ error: error.message });
  }
};


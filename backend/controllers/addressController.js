import { db } from '../config/firebase.js';
import { collection, getDocs, doc, deleteDoc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';

const ADDRESSES_COLLECTION = 'savedAddresses';

export const addSavedAddress = async (req, res) => {
  try {
    const { userId, address } = req.body;
    const id = `ADDR-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const addressData = {
      id,
      userId,
      address,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, ADDRESSES_COLLECTION, id), addressData);
    res.status(201).json(addressData);
  } catch (error) {
    console.error('Error adding address:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getSavedAddresses = async (req, res) => {
  try {
    const { userId } = req.query;
    const q = query(collection(db, ADDRESSES_COLLECTION), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const addresses = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(addresses);
  } catch (error) {
    console.error('Error fetching addresses:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const removeSavedAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const addressRef = doc(db, ADDRESSES_COLLECTION, addressId);
    const addressSnap = await getDoc(addressRef);
    
    if (!addressSnap.exists()) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    await deleteDoc(addressRef);
    res.json({ message: 'Address deleted', id: addressId });
  } catch (error) {
    console.error('Error deleting address:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const setDefaultAddress = async (req, res) => {
  try {
    const { userId } = req.query;
    const addressId = req.params.id;
    
    // Remove default from other addresses
    const allAddressesQuery = query(collection(db, ADDRESSES_COLLECTION), where('userId', '==', userId));
    const allAddressesSnap = await getDocs(allAddressesQuery);
    
    for (const addressDoc of allAddressesSnap.docs) {
      await updateDoc(addressDoc.ref, { isDefault: false });
    }
    
    // Set this as default
    const addressRef = doc(db, ADDRESSES_COLLECTION, addressId);
    const addressSnap = await getDoc(addressRef);
    
    if (!addressSnap.exists()) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    await updateDoc(addressRef, {
      isDefault: true,
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(addressRef);
    res.json({ id: updated.id, ...updated.data() });
  } catch (error) {
    console.error('Error setting default address:', error.message);
    res.status(500).json({ error: error.message });
  }
};

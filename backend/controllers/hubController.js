import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, deleteDoc, getDoc, query, where, setDoc } from 'firebase/firestore';

const HUBS_COLLECTION = 'hubs';

export const addHub = async (req, res) => {
  try {
    const { name, address, serviceArea, contactNumber, status, lat, lng } = req.body;
    const id = `HUB-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const hubData = {
      id,
      name,
      address,
      serviceArea: serviceArea || '',
      contactNumber: contactNumber || '',
      status: status || 'ACTIVE',
      lat: lat || 0,
      lng: lng || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, HUBS_COLLECTION, id), hubData);
    res.status(201).json(hubData);
  } catch (error) {
    console.error('Error adding hub:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getHubs = async (req, res) => {
  try {
    const querySnapshot = await getDocs(collection(db, HUBS_COLLECTION));
    const hubs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(hubs);
  } catch (error) {
    console.error('Error fetching hubs:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deleteHub = async (req, res) => {
  try {
    const hubId = req.params.id;
    const hubRef = doc(db, HUBS_COLLECTION, hubId);
    const hubSnap = await getDoc(hubRef);
    
    if (!hubSnap.exists()) {
      return res.status(404).json({ error: 'Hub not found' });
    }
    
    await deleteDoc(hubRef);
    res.json({ message: 'Hub deleted', id: hubId });
  } catch (error) {
    console.error('Error deleting hub:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getHubById = async (req, res) => {
  try {
    const hubId = req.params.id;
    const hubRef = doc(db, HUBS_COLLECTION, hubId);
    const hubSnap = await getDoc(hubRef);
    
    if (!hubSnap.exists()) {
      return res.status(404).json({ error: 'Hub not found' });
    }
    
    res.json({ id: hubSnap.id, ...hubSnap.data() });
  } catch (error) {
    console.error('Error fetching hub:', error.message);
    res.status(500).json({ error: error.message });
  }
};

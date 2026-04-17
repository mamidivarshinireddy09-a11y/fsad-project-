import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';

const COMPLAINTS_COLLECTION = 'complaints';

export const addComplaint = async (req, res) => {
  try {
    const { userId, orderId, hubId, category, description } = req.body;
    const id = `CMP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const complaintData = {
      id,
      userId,
      orderId,
      hubId,
      category,
      description,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, COMPLAINTS_COLLECTION, id), complaintData);
    res.status(201).json(complaintData);
  } catch (error) {
    console.error('Error adding complaint:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getComplaints = async (req, res) => {
  try {
    const { userId, hubId } = req.query;
    let q = collection(db, COMPLAINTS_COLLECTION);
    
    if (userId) {
      q = query(collection(db, COMPLAINTS_COLLECTION), where('userId', '==', userId));
    } else if (hubId) {
      q = query(collection(db, COMPLAINTS_COLLECTION), where('hubId', '==', hubId));
    }
    
    const querySnapshot = await getDocs(q);
    const complaints = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(complaints);
  } catch (error) {
    console.error('Error fetching complaints:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const complaintId = req.params.id;
    
    const complaintRef = doc(db, COMPLAINTS_COLLECTION, complaintId);
    const complaintSnap = await getDoc(complaintRef);
    
    if (!complaintSnap.exists()) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    
    const update = {
      status,
      updatedAt: new Date().toISOString()
    };
    
    if (status === 'RESOLVED') {
      update.resolvedAt = new Date().toISOString();
    }
    
    await updateDoc(complaintRef, update);
    
    const updated = await getDoc(complaintRef);
    res.json({ id: updated.id, ...updated.data() });
  } catch (error) {
    console.error('Error updating complaint:', error.message);
    res.status(500).json({ error: error.message });
  }
};

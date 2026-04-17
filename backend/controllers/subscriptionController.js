import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, deleteDoc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';

const SUBSCRIPTIONS_COLLECTION = 'subscriptions';

export const addSubscription = async (req, res) => {
  try {
    const { userId, hubId, productId, quantity, frequency, startDate, endDate, billingDay, fixedDay } = req.body;
    const id = `SUB-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const subscriptionData = {
      id,
      userId,
      hubId,
      productId,
      quantity,
      frequency,
      startDate,
      endDate,
      status: 'ACTIVE',
      billingDay,
      fixedDay,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, SUBSCRIPTIONS_COLLECTION, id), subscriptionData);
    res.status(201).json(subscriptionData);
  } catch (error) {
    console.error('Error adding subscription:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getSubscriptions = async (req, res) => {
  try {
    const { userId, hubId } = req.query;
    let q = collection(db, SUBSCRIPTIONS_COLLECTION);
    
    if (userId) {
      q = query(collection(db, SUBSCRIPTIONS_COLLECTION), where('userId', '==', userId));
    } else if (hubId) {
      q = query(collection(db, SUBSCRIPTIONS_COLLECTION), where('hubId', '==', hubId));
    }
    
    const querySnapshot = await getDocs(q);
    const subscriptions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(subscriptions);
  } catch (error) {
    console.error('Error fetching subscriptions:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const updateSubscriptionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const subscriptionId = req.params.id;
    
    const subRef = doc(db, SUBSCRIPTIONS_COLLECTION, subscriptionId);
    const subSnap = await getDoc(subRef);
    
    if (!subSnap.exists()) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    await updateDoc(subRef, {
      status,
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(subRef);
    res.json({ id: updated.id, ...updated.data() });
  } catch (error) {
    console.error('Error updating subscription:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deleteSubscription = async (req, res) => {
  try {
    const subscriptionId = req.params.id;
    const subRef = doc(db, SUBSCRIPTIONS_COLLECTION, subscriptionId);
    const subSnap = await getDoc(subRef);
    
    if (!subSnap.exists()) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    await deleteDoc(subRef);
    res.json({ message: 'Subscription deleted', id: subscriptionId });
  } catch (error) {
    console.error('Error deleting subscription:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const markSubscriptionDelivered = async (req, res) => {
  try {
    const { subscriptionId, deliveryPartnerId, deliveryDate } = req.body;
    
    const subRef = doc(db, SUBSCRIPTIONS_COLLECTION, subscriptionId);
    const subSnap = await getDoc(subRef);
    
    if (!subSnap.exists()) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    const subscription = subSnap.data();
    
    // Calculate next delivery date based on frequency
    let nextDeliveryDate = new Date(deliveryDate);
    
    if (subscription.frequency === 'DAILY') {
      nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 1);
    } else if (subscription.frequency === 'ALTERNATE') {
      nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 2);
    } else if (subscription.frequency === 'WEEKLY') {
      nextDeliveryDate.setDate(nextDeliveryDate.getDate() + 7);
    }
    
    await updateDoc(subRef, {
      lastDeliveredDate: new Date(deliveryDate).toISOString(),
      nextDeliveryDate: nextDeliveryDate.toISOString(),
      deliveryCount: (subscription.deliveryCount || 0) + 1,
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(subRef);
    res.json({ id: updated.id, ...updated.data() });
  } catch (error) {
    console.error('Error marking subscription as delivered:', error.message);
    res.status(500).json({ error: error.message });
  }
};

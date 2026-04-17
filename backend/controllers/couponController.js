import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, deleteDoc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';

const COUPONS_COLLECTION = 'coupons';

export const addCoupon = async (req, res) => {
  try {
    const { code, discountType, value, minOrder, expiryDate, maxUsage } = req.body;
    const id = `CPN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const couponData = {
      id,
      code: code.toUpperCase(),
      discountType,
      value,
      minOrder,
      expiryDate,
      status: 'ACTIVE',
      maxUsage,
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, COUPONS_COLLECTION, id), couponData);
    res.status(201).json(couponData);
  } catch (error) {
    console.error('Error adding coupon:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getCoupons = async (req, res) => {
  try {
    const querySnapshot = await getDocs(collection(db, COUPONS_COLLECTION));
    const coupons = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(coupons);
  } catch (error) {
    console.error('Error fetching coupons:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const validateCoupon = async (req, res) => {
  try {
    const { code, orderTotal } = req.body;
    
    const q = query(collection(db, COUPONS_COLLECTION), where('code', '==', code.toUpperCase()));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return res.status(404).json({ error: 'Coupon not found' });
    }
    
    const coupon = querySnapshot.docs[0].data();
    
    if (coupon.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Coupon inactive' });
    }
    
    if (new Date() > new Date(coupon.expiryDate)) {
      return res.status(400).json({ error: 'Coupon expired' });
    }
    
    if (orderTotal < coupon.minOrder) {
      return res.status(400).json({ error: `Minimum order ${coupon.minOrder} required` });
    }
    
    if (coupon.maxUsage && coupon.usageCount >= coupon.maxUsage) {
      return res.status(400).json({ error: 'Coupon usage limit reached' });
    }
    
    res.json(coupon);
  } catch (error) {
    console.error('Error validating coupon:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const incrementCouponUsage = async (req, res) => {
  try {
    const couponId = req.params.id;
    const couponRef = doc(db, COUPONS_COLLECTION, couponId);
    const couponSnap = await getDoc(couponRef);
    
    if (!couponSnap.exists()) {
      return res.status(404).json({ error: 'Coupon not found' });
    }
    
    const coupon = couponSnap.data();
    const newUsageCount = (coupon.usageCount || 0) + 1;
    
    await updateDoc(couponRef, {
      usageCount: newUsageCount,
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(couponRef);
    res.json({ id: updated.id, ...updated.data() });
  } catch (error) {
    console.error('Error incrementing coupon usage:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deleteCoupon = async (req, res) => {
  try {
    const couponId = req.params.id;
    const couponRef = doc(db, COUPONS_COLLECTION, couponId);
    const couponSnap = await getDoc(couponRef);
    
    if (!couponSnap.exists()) {
      return res.status(404).json({ error: 'Coupon not found' });
    }
    
    await deleteDoc(couponRef);
    res.json({ message: 'Coupon deleted', id: couponId });
  } catch (error) {
    console.error('Error deleting coupon:', error.message);
    res.status(500).json({ error: error.message });
  }
};

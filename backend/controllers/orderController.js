import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';
import * as UserService from '../models/UserService.js';

const ORDERS_COLLECTION = 'orders';
const INVENTORY_COLLECTION = 'hubInventory';

export const placeOrder = async (req, res) => {
  try {
    const { userId, outletId, items, deliveryAddress, paymentMethod, wantsInvoice, totalAmount, invoiceData } = req.body;
    
    const user = await UserService.getUserById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Check inventory
    for (const item of items) {
      const invQuery = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', outletId), where('productId', '==', item.productId));
      const invSnap = await getDocs(invQuery);
      if (invSnap.empty || invSnap.docs[0].data().stock < item.quantity) {
        return res.status(400).json({ error: `${item.name} is out of stock` });
      }
    }
    
    const id = `ORD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Assign a delivery partner from the hub
    const hubIdString = String(outletId);
    console.log(`🔍 Searching for active delivery partner for hub: ${hubIdString}`);
    
    const dpQuery = query(collection(db, 'deliveryPartners'), where('hubId', '==', hubIdString), where('status', '==', 'ACTIVE'));
    const dpSnap = await getDocs(dpQuery);
    
    const deliveryPartner = dpSnap.empty ? null : dpSnap.docs[0].data();
    
    if (!deliveryPartner) {
      console.warn(`⚠️ WARNING: No active delivery partners found for hub: ${hubIdString}`);
    } else {
      console.log(`✅ Found active delivery partner: ${deliveryPartner.id} (${deliveryPartner.name})`);
    }
    
    const assignedDeliveryPartnerId = deliveryPartner ? deliveryPartner.id : null;
    
    const orderData = {
      id,
      userId,
      customerName: invoiceData?.customerName || user.name,
      customerEmail: invoiceData?.customerEmail || user.email,
      customerPhone: invoiceData?.customerPhone || user.phone,
      outletId,
      hubId: outletId,
      items,
      total: totalAmount || total,
      status: 'ordered',
      deliveryAddress,
      paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
      paymentMethod,
      orderType: 'ADHOC',
      wantsInvoice,
      totalAmount: totalAmount || total,
      invoiceData,
      assignedDeliveryPartner: assignedDeliveryPartnerId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timestamps: { ordered: new Date().toISOString() }
    };
    
    // Deduct inventory
    for (const item of items) {
      const invQuery = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', outletId), where('productId', '==', item.productId));
      const invSnap = await getDocs(invQuery);
      if (!invSnap.empty) {
        const invDoc = invSnap.docs[0];
        const invData = invDoc.data();
        await updateDoc(invDoc.ref, {
          stock: (invData.stock || 0) - item.quantity,
          updatedAt: new Date().toISOString()
        });
      }
    }
    
    // Deduct from wallet if payment method is WALLET
    if (paymentMethod === 'WALLET') {
      await UserService.updateWallet(userId, (totalAmount || total) * -1);
    }
    
    await setDoc(doc(db, ORDERS_COLLECTION, id), orderData);
    
    console.log('✅ Order created successfully:', orderData.id, 'assigned to:', orderData.assignedDeliveryPartner || 'No partner');
    
    res.status(201).json(orderData);
  } catch (error) {
    console.error('❌ Order creation failed:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { userId, outletId } = req.query;
    let q = collection(db, ORDERS_COLLECTION);
    
    if (userId) {
      q = query(collection(db, ORDERS_COLLECTION), where('userId', '==', userId));
    } else if (outletId) {
      q = query(collection(db, ORDERS_COLLECTION), where('outletId', '==', outletId));
    }
    
    const querySnapshot = await getDocs(q);
    const orders = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, assignedDeliveryPartner } = req.body;
    const orderId = req.params.id;
    
    const orderRef = doc(db, ORDERS_COLLECTION, orderId);
    const orderSnap = await getDoc(orderRef);
    
    if (!orderSnap.exists()) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    const update = { status, updatedAt: new Date().toISOString() };
    if (assignedDeliveryPartner) update.assignedDeliveryPartner = assignedDeliveryPartner;
    
    await updateDoc(orderRef, update);
    
    const updated = await getDoc(orderRef);
    res.json({ id: updated.id, ...updated.data() });
  } catch (error) {
    console.error('Error updating order:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getOrderByDeliveryPartner = async (req, res) => {
  try {
    const { deliveryPartnerId } = req.params;
    console.log(`🔍 Fetching orders for delivery partner: ${deliveryPartnerId}`);
    
    const q = query(collection(db, ORDERS_COLLECTION), where('assignedDeliveryPartner', '==', deliveryPartnerId));
    const querySnapshot = await getDocs(q);
    const orders = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    console.log(`📦 Found ${orders.length} orders for delivery partner ${deliveryPartnerId}`);
    
    res.json(orders);
  } catch (error) {
    console.error(`❌ Error fetching orders for delivery partner:`, error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const orderId = req.params.id;
    const orderRef = doc(db, ORDERS_COLLECTION, orderId);
    const orderSnap = await getDoc(orderRef);
    
    if (!orderSnap.exists()) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ id: orderSnap.id, ...orderSnap.data() });
  } catch (error) {
    console.error('Error fetching order:', error.message);
    res.status(500).json({ error: error.message });
  }
};

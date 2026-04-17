import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, deleteDoc, getDoc, setDoc, query, where, updateDoc } from 'firebase/firestore';

const INVENTORY_COLLECTION = 'hubInventory';

export const addStock = async (req, res) => {
  try {
    const { hubId, productId, quantity } = req.body;
    const id = `HINV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    // Check if inventory already exists
    const q = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', hubId), where('productId', '==', productId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      // Update existing inventory
      const existingDoc = querySnapshot.docs[0];
      const existingData = existingDoc.data();
      const newStock = (existingData.stock || 0) + quantity;
      
      await updateDoc(existingDoc.ref, {
        stock: newStock,
        lastRestocked: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      return res.json({ 
        id: existingDoc.id,
        ...existingData,
        stock: newStock,
        message: '✅ Stock added successfully' 
      });
    }
    
    // Create new inventory
    const inventoryData = {
      id,
      hubId,
      productId,
      stock: quantity,
      lastRestocked: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, INVENTORY_COLLECTION, id), inventoryData);
    res.status(201).json({ ...inventoryData, message: '✅ Inventory created and stock added' });
  } catch (error) {
    console.error('Error adding stock:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getHubInventory = async (req, res) => {
  try {
    const { hubId } = req.query;
    let q = collection(db, INVENTORY_COLLECTION);
    
    if (hubId) {
      q = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', hubId));
    }
    
    const querySnapshot = await getDocs(q);
    const inventory = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(inventory);
  } catch (error) {
    console.error('Error fetching inventory:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;
    const inventoryId = req.params.id;
    
    const invRef = doc(db, INVENTORY_COLLECTION, inventoryId);
    const invSnap = await getDoc(invRef);
    
    if (!invSnap.exists()) {
      return res.status(404).json({ error: 'Inventory not found' });
    }
    
    await updateDoc(invRef, { 
      stock, 
      updatedAt: new Date().toISOString() 
    });
    
    const updated = await getDoc(invRef);
    res.json({ ...updated.data(), message: '✅ Stock updated successfully' });
  } catch (error) {
    console.error('Error updating stock:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const increaseStock = async (req, res) => {
  try {
    const { hubId, productId, quantity } = req.body;
    
    if (!hubId || !productId || !quantity) {
      return res.status(400).json({ error: 'hubId, productId, and quantity are required' });
    }
    
    if (quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than 0' });
    }
    
    const q = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', hubId), where('productId', '==', productId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return res.status(404).json({ error: 'Inventory record not found. Please add stock first.' });
    }
    
    const invDoc = querySnapshot.docs[0];
    const invRef = invDoc.ref;
    const invData = invDoc.data();
    const newStock = (invData.stock || 0) + quantity;
    
    await updateDoc(invRef, {
      stock: newStock,
      lastRestocked: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(invRef);
    res.json({ 
      ...updated.data(),
      message: `✅ Stock increased by ${quantity}. New stock: ${newStock}`
    });
  } catch (error) {
    console.error('Error increasing stock:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const decreaseStock = async (req, res) => {
  try {
    const { hubId, productId, quantity } = req.body;
    
    if (!hubId || !productId || !quantity) {
      return res.status(400).json({ error: 'hubId, productId, and quantity are required' });
    }
    
    if (quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than 0' });
    }
    
    const q = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', hubId), where('productId', '==', productId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return res.status(404).json({ error: 'Inventory record not found' });
    }
    
    const invDoc = querySnapshot.docs[0];
    const invRef = invDoc.ref;
    const invData = invDoc.data();
    const currentStock = invData.stock || 0;
    
    if (currentStock < quantity) {
      return res.status(400).json({ 
        error: `Insufficient stock. Current stock: ${currentStock}, Requested: ${quantity}` 
      });
    }
    
    const newStock = currentStock - quantity;
    
    await updateDoc(invRef, {
      stock: newStock,
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(invRef);
    res.json({ 
      ...updated.data(),
      message: `✅ Stock decreased by ${quantity}. New stock: ${newStock}`
    });
  } catch (error) {
    console.error('Error decreasing stock:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deductStock = async (req, res) => {
  try {
    const { hubId, productId, quantity } = req.body;
    
    const q = query(collection(db, INVENTORY_COLLECTION), where('hubId', '==', hubId), where('productId', '==', productId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return res.status(400).json({ error: 'Inventory record not found' });
    }
    
    const invDoc = querySnapshot.docs[0];
    const invData = invDoc.data();
    const currentStock = invData.stock || 0;
    
    if (currentStock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }
    
    await updateDoc(invDoc.ref, {
      stock: currentStock - quantity,
      updatedAt: new Date().toISOString()
    });
    
    const updated = await getDoc(invDoc.ref);
    res.json({ ...updated.data(), message: '✅ Stock deducted successfully' });
  } catch (error) {
    console.error('Error deducting stock:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deleteInventory = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🗑️ Deleting inventory:', id);
    
    const invRef = doc(db, INVENTORY_COLLECTION, id);
    const invSnap = await getDoc(invRef);
    
    if (!invSnap.exists()) {
      console.warn('⚠️ Inventory not found:', id);
      return res.status(404).json({ error: 'Inventory record not found' });
    }
    
    await deleteDoc(invRef);
    
    console.log('✅ Inventory deleted:', id);
    const invData = invSnap.data();
    res.json({
      success: true,
      message: `✅ Inventory deleted: ${invData.productId} from hub ${invData.hubId}`,
      deletedInventory: { id, ...invData }
    });
  } catch (error) {
    console.error('❌ Delete failed:', error.message);
    res.status(500).json({ error: error.message });
  }
};

import { db } from '../config/firebase.js';
import { collection, addDoc, getDocs, doc, deleteDoc, getDoc, setDoc } from 'firebase/firestore';

const PRODUCTS_COLLECTION = 'products';

export const addProduct = async (req, res) => {
  try {
    const { name, category, price, description, quantity, originalPrice, images, isSubscriptionAvailable, status } = req.body;
    const id = `PRD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const productData = {
      id,
      name,
      category,
      price,
      description,
      quantity: quantity || '',
      originalPrice: originalPrice || price,
      images: images || [],
      isSubscriptionAvailable: isSubscriptionAvailable || false,
      status: status || 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await setDoc(doc(db, PRODUCTS_COLLECTION, id), productData);
    res.status(201).json(productData);
  } catch (error) {
    console.error('Error adding product:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getProducts = async (req, res) => {
  try {
    const querySnapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const products = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    const productSnap = await getDoc(productRef);
    
    if (!productSnap.exists()) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    await deleteDoc(productRef);
    res.json({ message: 'Product deleted', id: productId });
  } catch (error) {
    console.error('Error deleting product:', error.message);
    res.status(500).json({ error: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const productId = req.params.id;
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    const productSnap = await getDoc(productRef);
    
    if (!productSnap.exists()) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ id: productSnap.id, ...productSnap.data() });
  } catch (error) {
    console.error('Error fetching product:', error.message);
    res.status(500).json({ error: error.message });
  }
};

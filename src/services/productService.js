import { db } from "../firebase/firebase";

import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

const productsRef = collection(db, "products");

// ==============================
// Add Product
// ==============================

export const addProduct = async (product) => {
  return await addDoc(productsRef, {
    ...product,
    isActive: true,
    createdAt: serverTimestamp(),
  });
};

// ==============================
// Get All Active Products
// ==============================

export const getAllProducts = async () => {
  const q = query(
    productsRef,
    where("isActive", "==", true)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

// ==============================
// Get Single Product
// ==============================

export const getProduct = async (id) => {
  const docRef = doc(db, "products", id);

  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
};

// ==============================
// Update Product
// ==============================

export const updateProduct = async (id, updatedData) => {
  const docRef = doc(db, "products", id);

  await updateDoc(docRef, updatedData);
};

// ==============================
// Soft Delete Product
// ==============================

export const deleteProduct = async (id) => {
  const docRef = doc(db, "products", id);

  await updateDoc(docRef, {
    isActive: false,
  });
};
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { auth, db } from "../firebase/firebase";

import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export default function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // ---------------- FETCH CART ----------------

  const fetchCart = async (user = auth.currentUser) => {
    if (!user) {
      setCartItems([]);
      return;
    }

    try {
      const snapshot = await getDocs(
        collection(
          db,
          "users",
          user.uid,
          "cart"
        )
      );

      const items = snapshot.docs.map((doc) => ({
        firestoreId: doc.id,
        ...doc.data(),
      }));

      setCartItems(items);
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- ADD TO CART ----------------

  const addToCart = async (product) => {
    const user = auth.currentUser;

    if (!user) return false;

    try {
      const productRef = doc(
        db,
        "users",
        user.uid,
        "cart",
        product.id.toString()
      );

      const existing = await getDoc(productRef);

      if (existing.exists()) {
        const currentQty = existing.data().quantity;

        await updateDoc(productRef, {
          quantity: currentQty + 1,
        });
      } else {
        await setDoc(productRef, {
          ...product,
          quantity: 1,
        });
      }

      await fetchCart(user);

      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  // ---------------- INCREASE ----------------

  const increaseQuantity = async (id) => {
  const user = auth.currentUser;

  const item = cartItems.find(
    (product) => product.firestoreId === id
  );

  if (!item) return;

  const newQuantity = item.quantity + 1;

  setCartItems((prev) =>
    prev.map((product) =>
      product.firestoreId === id
        ? {
            ...product,
            quantity: newQuantity,
          }
        : product
    )
  );

  await updateDoc(
    doc(
      db,
      "users",
      user.uid,
      "cart",
      id
    ),
    {
      quantity: newQuantity,
    }
  );
};

  // ---------------- DECREASE ----------------

  const decreaseQuantity = async (id) => {
  const user = auth.currentUser;

  const item = cartItems.find(
    (product) => product.firestoreId === id
  );

  if (!item) return;

  if (item.quantity === 1) {
    removeItem(id);
    return;
  }

  const newQuantity = item.quantity - 1;

  setCartItems((prev) =>
    prev.map((product) =>
      product.firestoreId === id
        ? {
            ...product,
            quantity: newQuantity,
          }
        : product
    )
  );

  await updateDoc(
    doc(
      db,
      "users",
      user.uid,
      "cart",
      id
    ),
    {
      quantity: newQuantity,
    }
  );
};

  // ---------------- REMOVE ----------------

  const removeItem = async (id) => {
  const user = auth.currentUser;

  setCartItems((prev) =>
    prev.filter(
      (item) => item.firestoreId !== id
    )
  );

  await deleteDoc(
    doc(
      db,
      "users",
      user.uid,
      "cart",
      id
    )
  );
};

  // ---------------- AUTH ----------------

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        (user) => {
          fetchCart(user);
        }
      );

    return unsubscribe;
  }, []);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        fetchCart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
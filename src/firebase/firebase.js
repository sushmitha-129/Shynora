import { initializeApp } from "firebase/app";

import { getAuth } from "firebase/auth";

import {
  getFirestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA760j8ZkXud3RxuUQPEBvpcSAmiF0rzC4",
  authDomain: "shynora-e547e.firebaseapp.com",
  projectId: "shynora-e547e",
  storageBucket: "shynora-e547e.firebasestorage.app",
  messagingSenderId: "445068960718",
  appId: "1:445068960718:web:b03199deba29d8b690419f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);
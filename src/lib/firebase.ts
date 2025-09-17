// Import the functions you need from the SDKs you need
import {initializeApp, getApp, getApps} from 'firebase/app';
import {getFirestore} from 'firebase/firestore';
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA92mBcZNPgvqBMVSAkzzM-vbFj1hlGXQ4",
  authDomain: "energy-monitoring-system-bed71.firebaseapp.com",
  databaseURL: "https://energy-monitoring-system-bed71-default-rtdb.firebaseio.com",
  projectId: "energy-monitoring-system-bed71",
  storageBucket: "energy-monitoring-system-bed71.firebasestorage.app",
  messagingSenderId: "328010031078",
  appId: "1:328010031078:web:22ebd6e90ab06af2bb0027",
  measurementId: "G-8473RLM772"
};


// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const rtdb = getDatabase(app);

export {app, db, rtdb};

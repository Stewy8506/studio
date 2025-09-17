// Import the functions you need from the SDKs you need
import {initializeApp, getApp, getApps} from 'firebase/app';
import {getFirestore} from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "studio-3492317952-5c258",
  "appId": "1:152944849402:web:f6494d3dc01b3f0f1db443",
  "storageBucket": "studio-3492317952-5c258.firebasestorage.app",
  "apiKey": "AIzaSyDwFnM4-Uo_BXdpg-4JBDsX6EPmuYDCrxY",
  "authDomain": "studio-3492317952-5c258.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "152944849402"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

export {app, db};

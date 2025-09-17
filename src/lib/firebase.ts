// Import the functions you need from the SDKs you need
import {initializeApp, getApp, getApps} from 'firebase/app';
import {getFirestore} from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'TODO: Replace with your API key',
  authDomain: 'TODO: Replace with your auth domain',
  projectId: 'TODO: Replace with your project ID',
  storageBucket: 'TODO: Replace with your storage bucket',
  messagingSenderId: 'TODO: Replace with your messaging sender ID',
  appId: 'TODO: Replace with your app ID',
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

export {app, db};

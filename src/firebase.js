// src/firebase.js
// Firebase initialization for PrompZe Admin Dashboard

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyAPHlfYzAOE4q4qzkvrY01rjGPShZvg5ds',
  authDomain: 'prompze-app.firebaseapp.com',
  projectId: 'prompze-app',
  storageBucket: 'prompze-app.firebasestorage.app',
  messagingSenderId: '983210697247',
  appId: '1:983210697247:web:003a65c715118fc3feab2a',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

// Cloudinary config - used by AddPost/EditPost for image uploads
export const CLOUDINARY_CLOUD_NAME = 'djdsm6yue';
export const CLOUDINARY_UPLOAD_PRESET = 'prompze_admin_upload';

export default app;
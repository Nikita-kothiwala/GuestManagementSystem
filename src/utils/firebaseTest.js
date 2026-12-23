
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export const testFirebaseConnection = async () => {
  try {
    const docRef = await addDoc(collection(db, 'visitors'), {
      name: 'Test Visitor',
      phone: '9999999999',
      flat: 'A-204',
      purpose: 'Firebase Connection Test',
      status: 'Pending',
      createdAt: serverTimestamp(),
    });

    console.log('Firebase connected successfully!');
    console.log('Document ID:', docRef.id);

    return true;
  } catch (error) {
    console.log('Firebase connection error:', error);
    return false;
  }
};

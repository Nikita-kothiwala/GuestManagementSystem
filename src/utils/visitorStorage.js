
import {
  collection,
  addDoc,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../firebase/config';

const VISITORS_COLLECTION = 'visitors';


export const getVisitors = async () => {
  try {
    const querySnapshot = await getDocs(
      collection(db, VISITORS_COLLECTION)
    );

    const visitors = querySnapshot.docs.map((document) => ({
      ...document.data(),
      id: document.id,
    }));

    return visitors;
  } catch (error) {
    console.log('Error fetching visitors:', error);
    return [];
  }
};

// Save updated visitors
export const saveVisitors = async (visitors) => {
  try {
    for (const visitor of visitors) {
      await setDoc(
        doc(db, VISITORS_COLLECTION, visitor.id),
        visitor,
        { merge: true }
      );
    }

    console.log('Visitors updated successfully!');
  } catch (error) {
    console.log('Error updating visitors:', error);
  }
};

// Add new visitor
export const addVisitor = async (newVisitor) => {
  try {
    const docRef = await addDoc(
      collection(db, VISITORS_COLLECTION),
      {
        ...newVisitor,
        createdAt: serverTimestamp(),
      }
    );

    console.log('Visitor added successfully:', docRef.id);

    return true;
  } catch (error) {
    console.log('Error adding visitor:', error);
    return false;
  }
};

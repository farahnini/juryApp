import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB3uJO3Nw_pwIFrl3Cy93wqY_rVic24haU",
  authDomain: "pakaian-merdeka-2025.firebaseapp.com",
  projectId: "pakaian-merdeka-2025",
  storageBucket: "pakaian-merdeka-2025.firebasestorage.app",
  messagingSenderId: "890547174593",
  appId: "1:890547174593:web:8ef1c618baea614c136840",
  measurementId: "G-6GZC9S537V"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export { app };

// Save jury marks
export async function saveJuryMark(juryName, markah, submitted) {
  await setDoc(doc(db, 'jury_marks', juryName), {
    markah,
    submitted,
    updatedAt: new Date().toISOString()
  });
}

// Get all jury marks
export async function getAllJuryMarks() {
  const snapshot = await getDocs(collection(db, 'jury_marks'));
  const data = {};
  snapshot.forEach(doc => {
    data[doc.id] = doc.data();
  });
  return data;
}

// Get single jury mark
export async function getJuryMark(juryName) {
  const docSnap = await getDoc(doc(db, 'jury_marks', juryName));
  return docSnap.exists() ? docSnap.data() : null;
}
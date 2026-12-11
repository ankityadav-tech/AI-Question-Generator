
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "authexamnotes-89060.firebaseapp.com",
  projectId: "authexamnotes-89060",
  storageBucket: "authexamnotes-89060.firebasestorage.app",
  messagingSenderId: "257637453691",
  appId: "1:257637453691:web:2544e22aabea243ff0b7de"
};


const app = initializeApp(firebaseConfig);

const auth =getAuth(app)

const provider=new GoogleAuthProvider()

export {auth,provider}
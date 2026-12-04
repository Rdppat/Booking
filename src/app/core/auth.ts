import { getAuth } from 'firebase/auth';
import { firebaseApp } from './firebase';

// Chargé seulement par l'espace administrateur.
export const auth = getAuth(firebaseApp);

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { ShopUser } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  shopUser: ShopUser | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [shopUser, setShopUser] = useState<ShopUser | null>(null);
  const [loading, setLoading] = useState(true);

  const createOrGetShopUser = async (firebaseUser: User): Promise<ShopUser> => {
    const userRef = doc(db, 'shopUsers', firebaseUser.uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      const userData = userDoc.data() as ShopUser;
      // Always check if this email should have admin rights
      const shouldBeAdmin = firebaseUser.email === 'pawme+admin@ayvalabs.com';
      console.log('Existing user check:', { email: firebaseUser.email, currentAdmin: userData.isAdmin, shouldBeAdmin });
      
      // Update if admin status changed
      if (userData.isAdmin !== shouldBeAdmin) {
        console.log('Updating admin status to:', shouldBeAdmin);
        await updateDoc(userRef, { isAdmin: shouldBeAdmin });
        userData.isAdmin = shouldBeAdmin;
      }
      
      return userData;
    }

    const newUser: ShopUser = {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      isAdmin: firebaseUser.email === 'pawme+admin@ayvalabs.com',
      createdAt: new Date().toISOString(),
      orders: [],
    };

    await setDoc(userRef, newUser);
    return newUser;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed:', { firebaseUser: firebaseUser?.email, uid: firebaseUser?.uid });
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const su = await createOrGetShopUser(firebaseUser);
          console.log('Shop user loaded:', { email: su.email, isAdmin: su.isAdmin, name: su.name });
          setShopUser(su);
        } catch (e) {
          console.error('Error loading shop user:', e);
        }
      } else {
        setShopUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signInWithApple = async () => {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    await signInWithPopup(auth, provider);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setShopUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        shopUser,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signInWithApple,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

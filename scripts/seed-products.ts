import * as admin from 'firebase-admin';
import { PLACEHOLDER_PRODUCTS } from '../lib/placeholder-products';

// Initialize Firebase Admin
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}
const db = admin.firestore();

async function seedProducts() {
  console.log('🌱 Seeding products to Firestore...\n');

  for (const product of PLACEHOLDER_PRODUCTS) {
    try {
      await db.collection('shopProducts').add({
        ...product,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      console.log(`✅ Added: ${product.name}`);
    } catch (error: any) {
      console.error(`❌ Failed to add ${product.name}:`, error.message);
    }
  }

  console.log(`\n✨ Seeded ${PLACEHOLDER_PRODUCTS.length} products!`);
  process.exit(0);
}

seedProducts();

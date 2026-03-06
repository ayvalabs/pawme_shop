import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { PLACEHOLDER_PRODUCTS } from '@/lib/placeholder-products';

const ADMIN_EMAIL = 'pawme+admin@ayvalabs.com';

export async function POST(request: NextRequest) {
  try {
    const { userEmail } = await request.json();

    if (userEmail !== ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Check if products already exist
    const existingSnap = await adminDb.collection('shopProducts').limit(1).get();
    if (!existingSnap.empty) {
      return NextResponse.json({
        success: false,
        error: 'Products already exist. Delete existing products first to re-seed.',
        existingCount: (await adminDb.collection('shopProducts').count().get()).data().count,
      });
    }

    const batch = adminDb.batch();
    const now = new Date().toISOString();

    for (const product of PLACEHOLDER_PRODUCTS) {
      const ref = adminDb.collection('shopProducts').doc();
      batch.set(ref, {
        ...product,
        createdAt: now,
        updatedAt: now,
      });
    }

    await batch.commit();

    return NextResponse.json({
      success: true,
      count: PLACEHOLDER_PRODUCTS.length,
      message: `Seeded ${PLACEHOLDER_PRODUCTS.length} products`,
    });
  } catch (error: any) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

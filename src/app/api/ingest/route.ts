import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function POST(request: NextRequest) {
  try {
    const { sensorId, value } = await request.json();

    if (!sensorId || typeof value !== 'number') {
      return NextResponse.json({ error: 'Invalid payload. "sensorId" (string) and "value" (number) are required.' }, { status: 400 });
    }

    const docRef = await addDoc(collection(db, 'sensors', sensorId, 'data'), {
      value: value,
      time: serverTimestamp(),
    });

    return NextResponse.json({ success: true, documentId: docRef.id });
  } catch (error) {
    console.error('Error adding document: ', error);
    let errorMessage = 'An unknown error occurred.';
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return NextResponse.json({ error: 'Failed to ingest data.', details: errorMessage }, { status: 500 });
  }
}

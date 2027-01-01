// src/app/api/consult/create-room/route.ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { clientName = 'Client' } = await req.json().catch(() => ({}));
    const safeSlug = clientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 20);

    // Unique private room name on free Jitsi Meet (no card / no API key required)
    const roomName = `KavyasnutritionHub-${safeSlug || 'Consult'}-${Date.now().toString(36)}`;
    const roomUrl = `https://meet.ffmuc.net/${roomName}`;


    return NextResponse.json({
      roomName,
      roomUrl,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Unexpected error creating consultation room' },
      { status: 500 }
    );
  }
}

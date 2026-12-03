import { settingsService } from '@/services/settingsService';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { data, error } = await settingsService.getAllSettings();
    if (error) {
      return NextResponse.json({ success: false, error }, { status: 500 });
    }
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

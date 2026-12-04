import { NextRequest, NextResponse } from 'next/server';

const CLOUDFLARE_APK_URL = 'https://pub-8c464d0d92ff44abbf70c58c362ad258.r2.dev/noxismobilehub.apk';
const CLOUDFLARE_VERSION_URL = 'https://pub-8c464d0d92ff44abbf70c58c362ad258.r2.dev/version.json';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const info = searchParams.get('info');

  if (info === 'true' || searchParams.get('json') === 'true') {
    return NextResponse.json({
      name: 'Noxis Mobile Hub',
      version: '15.0.2',
      latest_version: '15.0.2',
      platform: 'Android 8.0+ (ARM64 & x86_64)',
      filename: 'noxismobilehub.apk',
      file_size_mb: 122.15,
      file_size_bytes: 128083577,
      hash: 'dc366d040102324afbf3211fdb8082b987f968c0ff7f297ced404eaee024c6f5',
      hash_sha256: 'dc366d040102324afbf3211fdb8082b987f968c0ff7f297ced404eaee024c6f5',
      direct_download_url: CLOUDFLARE_APK_URL,
      apk_url: CLOUDFLARE_APK_URL,
      manifest_url: CLOUDFLARE_VERSION_URL,
      release_notes: 'Official Noxis Hub Logo, Instant Direct Sync Engine, Local Hub Bridge & Splash Screen Polish',
      released_at: new Date().toISOString(),
      devices_ready: true,
    });
  }

  // Redirect to high-speed Cloudflare Edge CDN download
  return NextResponse.redirect(CLOUDFLARE_APK_URL, 307);
}

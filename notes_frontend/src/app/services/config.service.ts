import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  // PUBLIC_INTERFACE
  /**
   * Returns the API base URL from a meta tag if provided.
   * Add <meta name="api-base-url" content="https://your-backend-host/api"> to index.html to configure.
   * If not present, returns null. This is a placeholder for future backend integration.
   */
  getApiBaseUrl(): string | null {
    if (!this.isBrowser) return null;
    const meta = globalThis.document?.querySelector('meta[name="api-base-url"]') as HTMLMetaElement | null;
    return meta?.content || null;
  }
}

export interface ZernioPostRequest {
  scheduledAt?: string; // ISO string
  content: string;
  mediaItems?: Array<{
    type: string;
    url: string;
  }>;
  platforms: Array<{
    platform: string;
    accountId: string;
  }>;
  publishNow?: boolean;
}

export interface ZernioAccount {
  _id: string;
  platform: string;
  username: string;
  displayName: string;
  profilePicture?: string;
}

export class ZernioService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.ZERNIO_API_KEY!;
    this.baseUrl = process.env.ZERNIO_BASE_URL || 'https://zernio.com/api/v1';
  }

  async createPost(data: ZernioPostRequest) {
    if (!this.apiKey) {
      throw new Error('Zernio API Key is not configured');
    }

    const response = await fetch(`${this.baseUrl}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Zernio API Error: ${response.statusText} ${JSON.stringify(errorData)}`);
    }

    return response.json();
  }

  async getPresignedUrl(filename: string, contentType: string) {
    if (!this.apiKey) {
      throw new Error('Zernio API Key is not configured');
    }

    const response = await fetch(`${this.baseUrl}/media/presign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ filename, contentType }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Zernio Media Error: ${response.statusText} ${JSON.stringify(errorData)}`);
    }

    return response.json();
  }

  async getPosts(params: { status?: string; platform?: string; page?: number; limit?: number } = {}) {
    if (!this.apiKey) {
      throw new Error('Zernio API Key is not configured');
    }

    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.platform) query.append('platform', params.platform);
    if (params.page) query.append('page', params.page.toString());
    if (params.limit) query.append('limit', params.limit.toString());

    const response = await fetch(`${this.baseUrl}/posts?${query.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Zernio posts');
    }

    return response.json();
  }

  async getAccounts() {
    if (!this.apiKey) {
      throw new Error('Zernio API Key is not configured');
    }
    
    const response = await fetch(`${this.baseUrl}/accounts`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Zernio accounts');
    }

    return response.json();
  }

  async getProfiles() {
    if (!this.apiKey) {
      throw new Error('Zernio API Key is not configured');
    }

    const response = await fetch(`${this.baseUrl}/profiles`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Zernio profiles');
    }

    return response.json();
  }

  async getConnectUrl(platform: string, profileId: string, redirectUrl: string) {
    if (!this.apiKey) {
      throw new Error('Zernio API Key is not configured');
    }

    const query = new URLSearchParams({
      profileId,
      redirect_url: redirectUrl,
    });

    const response = await fetch(`${this.baseUrl}/connect/${platform}?${query.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Zernio Connect Error: ${errorData.error || response.statusText}`);
    }

    return response.json();
  }
}

export const zernio = new ZernioService();

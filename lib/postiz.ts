export interface PostizContent {
  content: string;
  title?: string;
}

export interface PostizPostRequest {
  content: string;
  scheduleDate?: string; // ISO string
  integrations?: string[]; // IDs of the integrations (channels)
}

export class PostizService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.POSTIZ_API_KEY!;
    this.baseUrl = process.env.POSTIZ_BASE_URL || 'https://api.postiz.com/public/v1';
  }

  async createPost(data: PostizPostRequest) {
    if (!this.apiKey) {
      throw new Error('Postiz API Key is not configured');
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
      throw new Error(`Postiz API Error: ${response.statusText} ${JSON.stringify(errorData)}`);
    }

    return response.json();
  }

  async getIntegrations() {
    const response = await fetch(`${this.baseUrl}/integrations`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Postiz integrations');
    }

    return response.json();
  }
}

export const postiz = new PostizService();

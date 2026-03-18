'use server';

import { postiz } from '@/lib/postiz';

export async function getIntegrationsAction() {
  try {
    const integrations = await postiz.getIntegrations();
    return { success: true, integrations };
  } catch (error: any) {
    console.error('Fetch Integrations Error:', error);
    return { success: false, error: error.message };
  }
}

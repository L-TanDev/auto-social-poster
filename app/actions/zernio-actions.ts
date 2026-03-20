'use server';

import { zernio } from '@/lib/zernio';
import { supabaseAdmin } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export async function createZernioPostAction(formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const scheduledAt = formData.get('scheduledAt') as string;
  const rawSelection = formData.getAll('accountSelection') as string[];
  const mediaUrls = formData.getAll('mediaUrl') as string[];
  const mediaTypes = formData.getAll('mediaType') as string[];
  
  const platforms = rawSelection.map(item => {
    const [accountId, platform] = item.split(':');
    return { accountId, platform };
  });

  try {
    // 1. Save to Supabase
    const { data: dbPost, error: dbError } = await supabaseAdmin
      .from('posts')
      .insert([
        {
          title,
          content,
          status: 'published',
          social_channels: platforms.map(p => `zernio:${p.platform}:${p.accountId}`),
        },
      ])
      .select()
      .single();

    if (dbError) throw new Error(`Database Error: ${dbError.message}`);

    // 2. Call Zernio API
    const now = new Date();
    const isImmediate = !scheduledAt || (new Date(scheduledAt).getTime() - now.getTime() < 120000); // within 2 mins

    const payload = {
      content: content,
      platforms: platforms,
      scheduledAt: scheduledAt || undefined,
      publishNow: isImmediate,
      mediaItems: mediaUrls.length > 0 ? mediaUrls.map((url, i) => ({
        url,
        type: mediaTypes[i] || 'image'
      })) : undefined
    };

    const zernioResponse = await zernio.createPost(payload);

    // 3. Update with Zernio ID if available in response
    if (zernioResponse && (zernioResponse.id || zernioResponse._id)) {
       await supabaseAdmin
        .from('posts')
        .update({ postiz_id: zernioResponse.id || zernioResponse._id }) 
        .eq('id', dbPost.id);
    }

    revalidatePath('/zernio');
    revalidatePath('/');
    
    return { success: true, post: dbPost };

  } catch (error: any) {
    console.error('Zernio Action Error:', error);
    return { success: false, error: error.message };
  }
}

export async function getZernioAccountsAction() {
  try {
    const data = await zernio.getAccounts();
    return { success: true, accounts: data.accounts || [] };
  } catch (error: any) {
    console.error('Fetch Accounts Error:', error);
    return { success: false, error: error.message };
  }
}
export async function getZernioPresignedUrlAction(filename: string, contentType: string) {
  try {
    const data = await zernio.getPresignedUrl(filename, contentType);
    return { success: true, ...data };
  } catch (error: any) {
    console.error('Presigned URL Error:', error);
    return { success: false, error: error.message };
  }
}

export async function getZernioPostsAction(params: any = {}) {
  try {
    const data = await zernio.getPosts(params);
    return { success: true, ...data };
  } catch (error: any) {
    console.error('Fetch Posts Error:', error);
    return { success: false, error: error.message };
  }
}
export async function getZernioProfilesAction() {
  try {
    const data = await zernio.getProfiles();
    return { success: true, profiles: data.profiles || [] };
  } catch (error: any) {
    console.error('Fetch Profiles Error:', error);
    return { success: false, error: error.message };
  }
}

export async function getZernioConnectUrlAction(platform: string, profileId: string, redirectUrl: string) {
  try {
    const data = await zernio.getConnectUrl(platform, profileId, redirectUrl);
    return { success: true, ...data };
  } catch (error: any) {
    console.error('Connect URL Error:', error);
    return { success: false, error: error.message };
  }
}

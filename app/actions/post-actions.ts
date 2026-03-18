'use server';

import { supabaseAdmin } from '@/lib/supabase';
import { postiz } from '@/lib/postiz';
import { revalidatePath } from 'next/cache';

export async function createPostAction(formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const publishToSocials = formData.get('publishToSocials') === 'on';
  const rawChannels = formData.getAll('channels') as string[];

  try {
    // 1. Save to Supabase
    const { data: post, error: dbError } = await supabaseAdmin
      .from('posts')
      .insert([
        {
          title,
          content,
          status: publishToSocials ? 'published' : 'draft',
          social_channels: rawChannels,
        },
      ])
      .select()
      .single();

    if (dbError) throw new Error(`Database Error: ${dbError.message}`);

    let postizResponse = null;
    let mediaResponse: any = null;

    // 2. If requested, send to Postiz
    if (publishToSocials && rawChannels.length > 0) {
      try {
        const imageFile = formData.get('image') as File | null;
        if (imageFile && imageFile.size > 0) {
          mediaResponse = await postiz.uploadMedia(imageFile);
        }

        const selectedChannels = rawChannels.map(v => {
          const [id, identifier] = v.split(':');
          return { id, identifier };
        });

        const payload = {
          type: 'now' as const,
          shortLink: false,
          date: new Date().toISOString(),
          tags: [],
          posts: selectedChannels.map(channel => {
            // Map identifiers to standard Postiz provider types
            let providerType = channel.identifier;
            if (providerType === 'twitter') providerType = 'x';
            
            // Build settings object
            const settings: any = { __type: providerType };
            if (providerType.includes('instagram')) {
              settings.post_type = 'post';
            }

            return {
              integration: { id: channel.id },
              value: [{ 
                content, 
                image: mediaResponse ? [{ 
                  id: mediaResponse.id,
                  path: mediaResponse.path
                }] : [] 
              }],
              settings,
            };
          }),
        };

        console.log('Postiz Payload:', JSON.stringify(payload, null, 2));
        postizResponse = await postiz.createPost(payload);

        // 3. Update post with Postiz ID (taking the first one)
        if (postizResponse && postizResponse.length > 0) {
          await supabaseAdmin
            .from('posts')
            .update({ postiz_id: postizResponse[0].postId })
            .eq('id', post.id);
        }
          
      } catch (postizError: any) {
        console.error('Postiz Error:', postizError);
        // We might want to update the status to 'failed' in DB if social posting failed
        await supabaseAdmin
          .from('posts')
          .update({ status: 'failed' })
          .eq('id', post.id);
        
        return { success: false, error: `Post saved to DB, but social posting failed: ${postizError.message}` };
      }
    }

    revalidatePath('/');
    return { success: true, post };
  } catch (error: any) {
    console.error('Action Error:', error);
    return { success: false, error: error.message };
  }
}

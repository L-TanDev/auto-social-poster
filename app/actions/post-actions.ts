'use server';

import { supabaseAdmin } from '@/lib/supabase';
import { postiz } from '@/lib/postiz';
import { revalidatePath } from 'next/cache';

export async function createPostAction(formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const publishToSocials = formData.get('publishToSocials') === 'on';
  const selectedChannels = formData.getAll('channels') as string[];

  try {
    // 1. Save to Supabase
    const { data: post, error: dbError } = await supabaseAdmin
      .from('posts')
      .insert([
        {
          title,
          content,
          status: publishToSocials ? 'published' : 'draft',
          social_channels: selectedChannels,
        },
      ])
      .select()
      .single();

    if (dbError) throw new Error(`Database Error: ${dbError.message}`);

    let postizResponse = null;

    // 2. If requested, send to Postiz
    if (publishToSocials && selectedChannels.length > 0) {
      try {
        postizResponse = await postiz.createPost({
          content: content, // Typically Postiz uses content for the post body
          integrations: selectedChannels,
        });

        // 3. Update post with Postiz ID
        await supabaseAdmin
          .from('posts')
          .update({ postiz_id: postizResponse.id })
          .eq('id', post.id);
          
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

import { projectId, publicAnonKey } from '../../../utils/supabase/info';

export async function initializeSampleData(accessToken: string) {
  try {
    // Create a general channel
    await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: 'general',
          description: 'General discussions for the university community',
          isPrivate: false,
        }),
      }
    );

    // Create announcements channel
    await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: 'announcements',
          description: 'Official university announcements',
          isPrivate: false,
        }),
      }
    );

    // Create study-group channel
    await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: 'study-group',
          description: 'Discuss studies and share resources',
          isPrivate: false,
        }),
      }
    );

    console.log('Sample channels created successfully');
  } catch (error) {
    console.error('Error creating sample data:', error);
  }
}

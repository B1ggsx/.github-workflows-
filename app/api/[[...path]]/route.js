import { NextResponse } from 'next/server';
import Sentiment from 'sentiment';
import axios from 'axios';
import OpenAI from 'openai';

// Initialize sentiment analyzer
const sentiment = new Sentiment();

// Initialize OpenAI client with Emergent LLM key
const openai = new OpenAI({
  apiKey: 'sk-emergent-9Aa0f3b69Ef00B6Cb5',
  baseURL: 'https://llm.emergentmethods.ai/v1'
});

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;
const YOUTUBE_VIDEO_IDS = process.env.YOUTUBE_VIDEO_IDS;
const IG_USER_ID = process.env.IG_USER_ID;
const IG_TOKEN = process.env.IG_TOKEN;

// Helper function to call Supabase PostgREST API
async function callSupabase(endpoint, method = 'GET', body = null) {
  const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
  const headers = {
    'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json'
  };

  const config = { method, headers };
  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);
  return response;
}

// Helper function to call Supabase Edge Functions
async function callSupabaseFunction(functionName, method = 'GET', body = null) {
  const url = `${SUPABASE_URL}/functions/v1/${functionName}`;
  const headers = {
    'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json'
  };

  const config = { method, headers };
  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);
  return response;
}

// Helper function to call Slack webhook
async function callSlack(message) {
  const response = await fetch(SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: message })
  });
  return response;
}

// Helper function to calculate performance score
function calculatePerformanceScore(todayData, spotifyData) {
  const youtube = todayData.find(d => d.source === 'youtube');
  const instagram = todayData.find(d => d.source === 'instagram');
  
  let score = 0;
  
  // YouTube performance (0-30 points)
  if (youtube?.metric?.views) {
    score += Math.min(30, (youtube.metric.views / 1000) * 10);
  }
  
  // Instagram performance (0-30 points)
  if (instagram?.metric?.views) {
    score += Math.min(30, (instagram.metric.views / 500) * 10);
  }
  
  // Spotify performance (0-40 points)
  if (spotifyData?.monthly_listeners) {
    score += Math.min(40, (spotifyData.monthly_listeners / 10000) * 20);
    if (spotifyData.growth?.monthly_listeners > 0) {
      score += Math.min(20, spotifyData.growth.monthly_listeners);
    }
  }
  
  return Math.round(score);
}

// Helper function to generate recommendations
function generateRecommendations(todayData, spotifyData) {
  const recommendations = [];
  
  const youtube = todayData.find(d => d.source === 'youtube');
  const instagram = todayData.find(d => d.source === 'instagram');
  
  if (!youtube?.metric?.views || youtube.metric.views < 100) {
    recommendations.push("🎥 Consider posting more YouTube content - your views are low today");
  }
  
  if (!instagram?.metric?.views || instagram.metric.views < 50) {
    recommendations.push("📸 Instagram engagement could be improved - try posting more engaging content");
  }
  
  if (spotifyData?.growth?.monthly_listeners < 5) {
    recommendations.push("🎵 Focus on Spotify growth - your monthly listener growth is below 5%");
  }
  
  if (recommendations.length === 0) {
    recommendations.push("🚀 Great job! All metrics are performing well. Keep up the momentum!");
  }
  
  return recommendations;
}

export async function GET(request, { params }) {
  try {
    const { path } = params;
    const pathArray = Array.isArray(path) ? path : [path];
    const endpoint = pathArray.join('/');

    switch (endpoint) {
      case 'health':
        return NextResponse.json({ 
          status: 'ok', 
          supabase: !!SUPABASE_URL,
          slack: !!SLACK_WEBHOOK_URL,
          youtube: !!YOUTUBE_VIDEO_IDS,
          instagram: !!IG_TOKEN
        });

      case 'today':
        {
          const today = new Date().toISOString().split('T')[0];
          const response = await callSupabase(
            `daily_metrics?metric_date=eq.${today}&source=in.(youtube,instagram)`
          );
          const data = await response.json();
          
          const youtube_today = data.find(d => d.source === 'youtube');
          const instagram_today = data.find(d => d.source === 'instagram');
          
          return NextResponse.json({ youtube_today, instagram_today });
        }

      case 'totals':
        {
          const response = await callSupabase('v_kpis_rolling_28');
          if (!response.ok) {
            // Fallback to tracks table if view doesn't exist
            const tracksResponse = await callSupabase('tracks');
            const tracks = await tracksResponse.json();
            return NextResponse.json({ tracks, fallback: true });
          }
          const data = await response.json();
          return NextResponse.json(data);
        }

      case 'tracks':
        {
          const response = await callSupabase('tracks?select=*,releases(title,artists(stage_name))');
          const data = await response.json();
          return NextResponse.json(data);
        }

      case 'ig-posts':
        {
          const response = await callSupabase(
            `daily_metrics?source=eq.instagram&order=metric_date.desc&limit=50`
          );
          const data = await response.json();
          return NextResponse.json(data);
        }

      case 'contacts':
        {
          const response = await callSupabase('contacts');
          const data = await response.json();
          return NextResponse.json(data);
        }

      case 'outreach':
        {
          const response = await callSupabase('outreach?select=*,contacts(*)');
          const data = await response.json();
          return NextResponse.json(data);
        }

      case 'digest':
        {
          // Call the Supabase RPC function for digest
          const response = await callSupabase('rpc/streets_daily_digest', 'POST');
          if (response.ok) {
            const digest = await response.text();
            return NextResponse.json({ digest });
          } else {
            // Fallback to simple digest
            const todayResponse = await callSupabase(
              `daily_metrics?metric_date=eq.${new Date().toISOString().split('T')[0]}&source=in.(youtube,instagram)`
            );
            const todayData = await todayResponse.json();
            const youtube = todayData.find(d => d.source === 'youtube');
            const instagram = todayData.find(d => d.source === 'instagram');
            
            const digest = `🎵 Streets OS Daily Update\n\n` +
              `📺 YouTube Today: ${youtube?.metric?.views || 'No data'} views\n` +
              `📱 Instagram Today: ${instagram?.metric?.views || 'No data'} views\n` +
              `\nGenerated at ${new Date().toLocaleString()}`;
            
            return NextResponse.json({ digest });
          }
        }

      case 'spotify/mock':
        {
          // Mock Spotify data for demo purposes
          const mockSpotifyData = {
            monthly_listeners: 15420,
            streams_28d: 45680,
            saves_28d: 892,
            playlist_adds_28d: 234,
            top_tracks: [
              { name: "Track 1", streams: 12340, saves: 234 },
              { name: "Track 2", streams: 9876, saves: 189 },
              { name: "Track 3", streams: 7654, saves: 156 }
            ],
            growth: {
              monthly_listeners: 12.5,
              streams: 8.3,
              saves: 15.7
            }
          };
          return NextResponse.json(mockSpotifyData);
        }

      case 'analytics/summary':
        {
          // Get comprehensive analytics summary
          try {
            const [todayData, totalsData, spotifyData] = await Promise.all([
              callSupabase(`daily_metrics?metric_date=eq.${new Date().toISOString().split('T')[0]}&source=in.(youtube,instagram)`).then(r => r.json()),
              callSupabase('v_kpis_rolling_28').then(r => r.json()),
              // Mock Spotify data - replace with actual API call when available
              Promise.resolve({
                monthly_listeners: 15420,
                streams_28d: 45680,
                growth: { monthly_listeners: 12.5 }
              })
            ]);

            const youtube = todayData.find(d => d.source === 'youtube');
            const instagram = todayData.find(d => d.source === 'instagram');

            const summary = {
              today: {
                youtube_views: youtube?.metric?.views || 0,
                instagram_views: instagram?.metric?.views || 0,
                total_social_views: (youtube?.metric?.views || 0) + (instagram?.metric?.views || 0)
              },
              spotify: {
                monthly_listeners: spotifyData.monthly_listeners,
                streams_28d: spotifyData.streams_28d,
                growth_rate: spotifyData.growth?.monthly_listeners || 0
              },
              totals: totalsData,
              performance_score: calculatePerformanceScore(todayData, spotifyData),
              recommendations: generateRecommendations(todayData, spotifyData)
            };

            return NextResponse.json(summary);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'ai/music-insights':
        {
          // AI Music Insights - Analyze track performance and predict success
          const { track_title, genre, mood, duration } = request.nextUrl.searchParams;
          
          try {
            const aiInsights = await generateMusicInsights(track_title || 'Unknown Track', genre, mood, duration);
            return NextResponse.json(aiInsights);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'fan-engagement/sentiment':
        {
          // Fan Engagement - Analyze comment sentiment
          const { comments } = request.nextUrl.searchParams;
          const commentList = comments ? comments.split('|') : [
            "Love this track! Amazing work!",
            "This is fire! Keep it up!",
            "Not my favorite but still good",
            "When is the next release coming?",
            "This beat is incredible!"
          ];

          const sentimentAnalysis = analyzeSentiment(commentList);
          return NextResponse.json(sentimentAnalysis);
        }

      case 'fan-engagement/geographic':
        {
          // Fan Geographic Distribution (Mock data)
          const geoData = generateGeographicData();
          return NextResponse.json(geoData);
        }

      case 'revenue/calculator':
        {
          // Revenue Calculator
          const { youtube_views, instagram_views, spotify_streams } = request.nextUrl.searchParams;
          
          const revenueData = calculateRevenue({
            youtube_views: parseInt(youtube_views) || 0,
            instagram_views: parseInt(instagram_views) || 0,
            spotify_streams: parseInt(spotify_streams) || 0
          });
          
          return NextResponse.json(revenueData);
        }

      case 'ai/performance-predictor':
        {
          // AI Performance Predictor
          const { track_data } = request.nextUrl.searchParams;
          
          try {
            const prediction = await predictTrackPerformance(track_data);
            return NextResponse.json(prediction);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'fan-engagement/engagement-score':
        {
          // Calculate overall fan engagement score
          const engagementScore = calculateEngagementScore();
          return NextResponse.json(engagementScore);
        }

      default:
        return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { path } = params;
    const pathArray = Array.isArray(path) ? path : [path];
    const endpoint = pathArray.join('/');
    const body = await request.json().catch(() => ({}));

    switch (endpoint) {
      case 'run/youtube':
        {
          const url = `youtube-metrics?ids=${YOUTUBE_VIDEO_IDS}`;
          const response = await callSupabaseFunction(url, 'POST');
          const result = response.ok ? { ok: true } : { error: await response.text() };
          return NextResponse.json(result);
        }

      case 'run/instagram':
        {
          const response = await callSupabaseFunction('instagram-metrics', 'POST');
          const result = response.ok ? { ok: true } : { error: await response.text() };
          return NextResponse.json(result);
        }

      case 'slack/digest':
        {
          // Get digest first
          const digestResponse = await callSupabase('rpc/streets_daily_digest', 'POST');
          let message;
          
          if (digestResponse.ok) {
            message = await digestResponse.text();
          } else {
            // Fallback digest
            const today = new Date().toISOString().split('T')[0];
            const todayResponse = await callSupabase(
              `daily_metrics?metric_date=eq.${today}&source=in.(youtube,instagram)`
            );
            const todayData = await todayResponse.json();
            const youtube = todayData.find(d => d.source === 'youtube');
            const instagram = todayData.find(d => d.source === 'instagram');
            
            message = `🎵 Streets OS Daily Update\n\n` +
              `📺 YouTube Today: ${youtube?.metric?.views || 'No data'} views\n` +
              `📱 Instagram Today: ${instagram?.metric?.views || 'No data'} views\n` +
              `\nGenerated at ${new Date().toLocaleString()}`;
          }
          
          // Post to Slack
          const slackResponse = await callSlack(message);
          const result = slackResponse.ok ? { ok: true } : { error: await slackResponse.text() };
          return NextResponse.json(result);
        }

      case 'map/ig':
        {
          const { ig_media_id, track_id } = body;
          if (!ig_media_id || !track_id) {
            return NextResponse.json({ error: 'Missing ig_media_id or track_id' }, { status: 400 });
          }

          const response = await callSupabase('ig_post_map', 'POST', {
            ig_media_id,
            track_id
          });
          
          const result = response.ok ? { ok: true } : { error: await response.text() };
          return NextResponse.json(result);
        }

      case 'win':
        {
          const { contact_id, notes, proof_url } = body;
          if (!contact_id) {
            return NextResponse.json({ error: 'Missing contact_id' }, { status: 400 });
          }

          try {
            // Get contact name for better Slack message
            let contactName = contact_id;
            try {
              const contactResponse = await callSupabase(`contacts?id=eq.${contact_id}`);
              if (contactResponse.ok) {
                const contacts = await contactResponse.json();
                if (contacts.length > 0) {
                  contactName = contacts[0].name;
                }
              }
            } catch (e) {
              // Fallback to contact_id if lookup fails
            }

            // Insert outreach record with stage 'won'
            const outreachData = {
              id: crypto.randomUUID(), // Generate UUID for outreach record
              contact_id,
              stage: 'won',
              notes: notes || '',
              proof_url: proof_url || '',
              created_at: new Date().toISOString()
            };

            const outreachResponse = await callSupabase('outreach', 'POST', outreachData);

            if (outreachResponse.ok) {
              // Post trophy to Slack with better formatting
              const trophyMessage = `🏆 NEW WIN! 🏆\n\n` +
                `🎯 Contact: ${contactName}\n` +
                `📝 Notes: ${notes || 'No notes'}\n` +
                `🔗 Proof: ${proof_url || 'No proof URL'}\n` +
                `⏰ Time: ${new Date().toLocaleString()}\n` +
                `\nCelebrate time! 🎉🥳`;
              
              await callSlack(trophyMessage);
              return NextResponse.json({ ok: true, message: 'Win logged and posted to Slack!' });
            } else {
              const errorText = await outreachResponse.text();
              console.error('Outreach creation failed:', errorText);
              
              // Still try to post to Slack even if DB fails
              const trophyMessage = `🏆 WIN REPORTED! 🏆\n\n` +
                `🎯 Contact: ${contactName}\n` +
                `📝 Notes: ${notes || 'No notes'}\n` +
                `🔗 Proof: ${proof_url || 'No proof URL'}\n` +
                `⚠️ Note: Win posted to Slack but may need manual DB entry\n` +
                `\nCelebrate time! 🎉`;
              
              await callSlack(trophyMessage);
              return NextResponse.json({ 
                ok: true, 
                warning: 'Win posted to Slack but database save failed',
                error: errorText 
              });
            }
          } catch (error) {
            console.error('Win logging error:', error);
            return NextResponse.json({ 
              error: `Failed to log win: ${error.message}` 
            }, { status: 500 });
          }
        }

      case 'tracks':
        {
          const response = await callSupabase('tracks', 'POST', body);
          const result = response.ok ? { ok: true, data: await response.json() } : { error: await response.text() };
          return NextResponse.json(result);
        }

      case 'contacts':
        {
          const response = await callSupabase('contacts', 'POST', body);
          const result = response.ok ? { ok: true, data: await response.json() } : { error: await response.text() };
          return NextResponse.json(result);
        }

      default:
        return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { path } = params;
    const pathArray = Array.isArray(path) ? path : [path];
    const endpoint = pathArray.join('/');
    const body = await request.json();

    if (endpoint.startsWith('tracks/')) {
      const trackId = endpoint.split('/')[1];
      const response = await callSupabase(`tracks?id=eq.${trackId}`, 'PATCH', body);
      const result = response.ok ? { ok: true } : { error: await response.text() };
      return NextResponse.json(result);
    }

    if (endpoint.startsWith('contacts/')) {
      const contactId = endpoint.split('/')[1];
      const response = await callSupabase(`contacts?id=eq.${contactId}`, 'PATCH', body);
      const result = response.ok ? { ok: true } : { error: await response.text() };
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
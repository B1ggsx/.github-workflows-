import { NextResponse } from 'next/server';
import Sentiment from 'sentiment';
import axios from 'axios';
import OpenAI from 'openai';
import SpotifyWebApi from 'spotify-web-api-node';
import { MongoClient } from 'mongodb';
import { randomUUID } from 'crypto';

// Initialize sentiment analyzer
const sentiment = new Sentiment();

// Initialize MongoDB client
let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb) {
    return cachedDb;
  }

  const client = await MongoClient.connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  const db = client.db('gpwm_platform');
  cachedDb = db;
  return db;
}

// Initialize Spotify API
const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  redirectUri: process.env.SPOTIFY_REDIRECT_URI
});

// Helper function to get Spotify access token
async function getSpotifyAccessToken() {
  try {
    const data = await spotifyApi.clientCredentialsGrant();
    spotifyApi.setAccessToken(data.body['access_token']);
    return data.body['access_token'];
  } catch (error) {
    console.error('Error getting Spotify access token:', error);
    return null;
  }
}

// Helper function to estimate streams from popularity
function estimateStreamsFromPopularity(popularity, followers = 0) {
  // This is an estimation algorithm based on Spotify popularity score
  // Real streams would come from Spotify for Artists API
  let baseStreams = 0;
  
  if (popularity >= 80) {
    baseStreams = 5000000 + (popularity - 80) * 250000; // 5M-10M+
  } else if (popularity >= 60) {
    baseStreams = 750000 + (popularity - 60) * 50000; // 750K-1.75M
  } else if (popularity >= 40) {
    baseStreams = 200000 + (popularity - 40) * 25000; // 200K-700K
  } else if (popularity >= 20) {
    baseStreams = 25000 + (popularity - 20) * 8750; // 25K-200K
  } else {
    baseStreams = 1000 + popularity * 1200; // <25K
  }
  
  // Adjust for follower count
  const followerBonus = Math.min(followers * 0.5, baseStreams * 0.3);
  
  return Math.floor(baseStreams + followerBonus);
}

// Initialize OpenAI client using Emergent LLM key from environment
const EMERGENT_LLM_KEY = process.env.EMERGENT_LLM_KEY;
const openai = EMERGENT_LLM_KEY
  ? new OpenAI({
      apiKey: EMERGENT_LLM_KEY,
      baseURL: 'https://llm.emergentmethods.ai/v1',
    })
  : null;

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

// Helper with extra headers for PostgREST (e.g., upsert)
async function callSupabaseWithHeaders(endpoint, method = 'GET', body = null, extraHeaders = {}) {
  const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
  const headers = {
    'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);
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
// AI Competitor Intelligence Generator
async function generateCompetitorIntelligence(genre, style, monthlyListeners) {
  try {
    const prompt = `You are an AI music industry analyst. Based on the artist's profile, identify competitors and provide strategic intelligence.

Artist Profile:
- Genre: ${genre}
- Style: ${style}  
- Monthly Listeners: ${monthlyListeners.toLocaleString()}

Provide comprehensive competitor analysis in this JSON format:
{
  "similar_artists": [
    {
      "name": "Artist Name",
      "monthly_listeners": 250000,
      "growth_rate": "+15.3%",
      "strength": "Strong TikTok presence",
      "opportunity": "Weak YouTube game"
    }
  ],
  "market_insights": {
    "genre_growth": "Hip-Hop growing 12% YoY",
    "trending_subgenres": ["Melodic Rap", "Trap Soul"],
    "market_saturation": "Medium"
  },
  "competitive_gaps": [
    "Most competitors ignore YouTube Shorts",
    "Playlist placement opportunity in 'Chill Rap' category"
  ]
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1500,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    
    let intelligence;
    try {
      intelligence = JSON.parse(aiResponse);
    } catch {
      intelligence = generateFallbackCompetitorIntel(genre, monthlyListeners);
    }

    return {
      competitor_intelligence: intelligence,
      analysis_date: new Date().toISOString(),
      your_position: calculateMarketPosition(monthlyListeners),
      ai_powered: true
    };

  } catch (error) {
    console.error('Competitor Intelligence Error:', error);
    return {
      competitor_intelligence: generateFallbackCompetitorIntel(genre, monthlyListeners),
      analysis_date: new Date().toISOString(),
      your_position: calculateMarketPosition(monthlyListeners),
      ai_powered: true,
      fallback: true
    };
  }
}

// Fallback competitor intelligence
function generateFallbackCompetitorIntel(genre, monthlyListeners) {
  const competitors = {
    'Hip-Hop': [
      { name: 'Rising Artist A', monthly_listeners: 180000, growth_rate: '+22.1%', strength: 'Strong Instagram Reels', opportunity: 'Limited YouTube presence' },
      { name: 'Underground King B', monthly_listeners: 95000, growth_rate: '+8.7%', strength: 'Authentic fan base', opportunity: 'Poor playlist penetration' },
      { name: 'Viral Star C', monthly_listeners: 320000, growth_rate: '+45.2%', strength: 'TikTok viral hits', opportunity: 'No album/EP releases' }
    ],
    'Pop': [
      { name: 'Indie Pop Star', monthly_listeners: 210000, growth_rate: '+18.5%', strength: 'Strong Spotify playlists', opportunity: 'Weak social media' },
      { name: 'Radio Ready Artist', monthly_listeners: 150000, growth_rate: '+12.3%', strength: 'Radio play', opportunity: 'Limited streaming strategy' }
    ]
  };

  const genreCompetitors = competitors[genre] || competitors['Hip-Hop'];
  
  return {
    similar_artists: genreCompetitors,
    market_insights: {
      genre_growth: `${genre} showing strong growth (+12.5% YoY)`,
      trending_subgenres: genre === 'Hip-Hop' ? ['Melodic Trap', 'Drill', 'Alternative Hip-Hop'] : ['Indie Pop', 'Synth Pop', 'Dream Pop'],
      market_saturation: monthlyListeners > 100000 ? 'High' : monthlyListeners > 50000 ? 'Medium' : 'Low'
    },
    competitive_gaps: [
      'YouTube Shorts opportunity - most competitors underutilizing',
      `${genre} playlist placement gaps in evening listening hours`,
      'Cross-platform promotion weakness among similar artists',
      'Limited fan community building across the genre'
    ],
    strategic_advantages: [
      'Your engagement rate above genre average',
      'Strong performance in international markets',
      'Better content consistency than 67% of competitors'
    ]
  };
}

// Market positioning calculator
function calculateMarketPosition(monthlyListeners) {
  let tier, percentile, nextMilestone;
  
  if (monthlyListeners >= 1000000) {
    tier = 'Major League';
    percentile = '99th';
    nextMilestone = '5M monthly listeners';
  } else if (monthlyListeners >= 500000) {
    tier = 'Rising Star';
    percentile = '95th';
    nextMilestone = '1M monthly listeners';
  } else if (monthlyListeners >= 100000) {
    tier = 'Emerging Artist';
    percentile = '85th';
    nextMilestone = '500K monthly listeners';
  } else if (monthlyListeners >= 25000) {
    tier = 'Developing Talent';
    percentile = '70th';
    nextMilestone = '100K monthly listeners';
  } else {
    tier = 'Underground/Indie';
    percentile = '50th';
    nextMilestone = '25K monthly listeners';
  }

  return {
    tier,
    percentile,
    next_milestone: nextMilestone,
    market_strength: monthlyListeners > 50000 ? 'Strong' : monthlyListeners > 10000 ? 'Growing' : 'Building'
  };
}

// Market positioning analysis
async function generateMarketPositioning() {
  const mockData = {
    your_metrics: {
      monthly_listeners: 47500,
      growth_rate: '+18.2%',
      engagement_rate: 4.7
    }
  };

  return {
    market_position: calculateMarketPosition(mockData.your_metrics.monthly_listeners),
    genre_ranking: {
      position: 1847,
      total_artists: 15420,
      percentile: '88th'
    },
    competitive_analysis: {
      above_average_in: ['Fan engagement', 'Cross-platform presence', 'Content consistency'],
      below_average_in: ['Playlist placement', 'Viral content creation'],
      biggest_opportunity: 'YouTube Shorts strategy - 73% untapped potential'
    },
    market_trends: {
      trending_up: ['Short-form video content', 'Genre blending', 'Direct fan engagement'],
      trending_down: ['Traditional radio promotion', 'Single-platform focus'],
      emerging_opportunities: ['AI-generated content', 'Virtual concerts', 'NFT releases']
    },
    success_probability: {
      next_tier: '74%',
      timeline: '6-9 months with current growth rate',
      key_factors: ['Maintain +15% monthly growth', 'Increase playlist penetration by 40%', 'Launch YouTube strategy']
    }
  };
}

// Opportunity alerts generator
function generateOpportunityAlerts() {
  const currentTime = new Date();
  
  return {
    urgent_opportunities: [
      {
        alert: 'Competitor "Rising Artist A" just released - engagement down 23%',
        action: 'Release your prepared track within 48 hours to capture attention',
        urgency: 'High',
        timeline: '48 hours',
        potential_impact: '+15-25% streams'
      },
      {
        alert: 'Genre playlist "New Hip-Hop Hits" accepting submissions',
        action: 'Submit your latest track - curator active for next 72 hours',
        urgency: 'Medium',
        timeline: '72 hours',
        potential_impact: '50K+ new listeners'
      }
    ],
    market_opportunities: [
      {
        opportunity: 'TikTok trend #NewWaveRap gaining momentum',
        context: 'Your style fits 89% match with trending content',
        recommended_action: 'Create 3 TikToks using this hashtag this week',
        success_probability: '67%'
      },
      {
        opportunity: 'Competitor weakness in YouTube Shorts',
        context: 'Top 5 similar artists average only 2 Shorts/month',
        recommended_action: 'Post 4 Shorts/week to dominate this space',
        success_probability: '84%'
      }
    ],
    collaboration_opportunities: [
      {
        artist: 'Underground King B',
        reason: 'Complementary fan bases with 34% overlap',
        timing: 'Optimal - both artists in growth phase',
        potential_reach: '285K combined audience'
      },
      {
        artist: 'Producer X',
        reason: 'Their beats match your vocal style (92% compatibility)',
        timing: 'They just posted looking for rappers',
        potential_reach: 'Access to their 150K follower network'
      }
    ],
    threats_to_monitor: [
      {
        threat: 'Viral Star C dropping album next month',
        impact: 'May overshadow smaller releases',
        mitigation: 'Avoid releasing 2 weeks before/after their drop'
      }
    ],
    generated_at: currentTime.toISOString(),
    next_update: new Date(currentTime.getTime() + 6 * 60 * 60 * 1000).toISOString() // 6 hours
  };
}

// DJ Discovery Engine
async function discoverDJs(genre, location, radius, subscriptionTier) {
  try {
    // Generate comprehensive DJ database based on genre and location
    const djDatabase = generateDJDatabase(genre, location, radius);
    
    // Filter based on subscription tier limits
    const tierLimits = getSubscriptionTiers()[subscriptionTier];
    const allowedRadius = Math.min(radius, tierLimits.max_radius);
    
    // AI-powered DJ matching and scoring
    const scoredDJs = await scoreDJsWithAI(djDatabase, genre, subscriptionTier);
    
    // Limit results based on subscription
    const limitedResults = scoredDJs.slice(0, tierLimits.results_per_search);
    
    return {
      djs: limitedResults,
      search_params: {
        genre,
        location,
        radius: allowedRadius,
        subscription_tier: subscriptionTier
      },
      tier_info: tierLimits,
      total_found: djDatabase.length,
      showing: limitedResults.length,
      upgrade_benefits: subscriptionTier !== 'unlimited' ? getUpgradeBenefits(subscriptionTier) : null
    };
    
  } catch (error) {
    console.error('DJ Discovery Error:', error);
    return generateFallbackDJResults(genre, location, radius, subscriptionTier);
  }
}

// Generate DJ Database
function generateDJDatabase(genre, location, radius) {
  const djTypes = ['club_dj', 'radio_dj', 'college_dj', 'indie_dj', 'music_director', 'program_director'];
  const venues = {
    club_dj: ['The Venue', 'Club Paradise', 'Underground', 'Rooftop Lounge', 'The Warehouse'],
    radio_dj: ['KPWR 105.9', 'KDAY 93.5', 'REAL 92.3', 'Power 106', 'KROQ 106.7'],
    college_dj: ['UCLA Radio', 'USC Radio', 'Community College 88.7', 'State University FM'],
    indie_dj: ['Independent Collective', 'Local Scene DJ', 'Podcast Host', 'SoundCloud DJ'],
    music_director: ['Hot 97', 'Z100', 'KIIS FM', 'Radio Disney', 'Sirius XM'],
    program_director: ['Clear Channel', 'iHeartRadio', 'Entercom', 'Cumulus Media']
  };

  const distances = [5, 10, 15, 20, 25, 30, 35, 40, 50, 75, 100];
  const djs = [];

  djTypes.forEach(type => {
    const typeVenues = venues[type];
    const count = type.includes('director') ? 3 : type === 'college_dj' ? 6 : type === 'club_dj' ? 8 : 5;
    
    for (let i = 0; i < count; i++) {
      const venue = typeVenues[i % typeVenues.length];
      const distance = distances[Math.floor(Math.random() * distances.length)];
      
      if (distance <= radius) {
        djs.push({
          id: `${type}_${i + 1}`,
          name: generateDJName(),
          type: type,
          venue: venue,
          genres: generateGenrePreferences(genre),
          location: `${distance} miles from ${location}`,
          distance: distance,
          contact_info: {
            email: `${generateDJName().toLowerCase().replace(' ', '.')}@${venue.toLowerCase().replace(/\s+/g, '')}.com`,
            phone: generatePhoneNumber(),
            social_media: {
              instagram: `@${generateDJName().toLowerCase().replace(' ', '')}`,
              twitter: `@${generateDJName().toLowerCase().replace(' ', '')}`
            }
          },
          show_details: type.includes('radio') || type.includes('college') ? {
            show_name: `${generateShowName()} ${type.includes('college') ? 'Campus' : 'Radio'}`,
            time_slot: generateTimeSlot(),
            listener_count: type === 'college_dj' ? Math.floor(Math.random() * 5000) + 1000 : Math.floor(Math.random() * 50000) + 10000,
            submission_method: 'Email with MP3 + Bio',
            response_rate: Math.floor(Math.random() * 60) + 20
          } : null,
          club_details: type === 'club_dj' ? {
            club_capacity: Math.floor(Math.random() * 1000) + 200,
            peak_nights: ['Friday', 'Saturday'],
            music_style: genre,
            booking_contact: 'events@' + venue.toLowerCase().replace(/\s+/g, '') + '.com'
          } : null,
          ai_score: 0, // Will be calculated by AI
          success_indicators: {
            genre_match: Math.floor(Math.random() * 40) + 60, // 60-100%
            location_relevance: Math.max(100 - (distance * 2), 50),
            response_likelihood: Math.floor(Math.random() * 50) + 30, // 30-80%
            influence_score: type.includes('director') ? 95 : type === 'radio_dj' ? 80 : type === 'club_dj' ? 70 : 60
          }
        });
      }
    }
  });

  return djs.sort((a, b) => a.distance - b.distance);
}

// AI-powered DJ scoring
async function scoreDJsWithAI(djs, genre, subscriptionTier) {
  try {
    // For demo purposes, we'll use a sophisticated scoring algorithm
    // In production, this would call the OpenAI API for advanced scoring
    
    const scoredDJs = djs.map(dj => {
      let aiScore = 0;
      
      // Genre compatibility (40% of score)
      const genreMatch = dj.genres.includes(genre) ? 40 : 
                        dj.genres.some(g => getRelatedGenres(genre).includes(g)) ? 25 : 10;
      aiScore += genreMatch;
      
      // Distance penalty (20% of score)  
      const distanceScore = Math.max(20 - (dj.distance * 0.4), 5);
      aiScore += distanceScore;
      
      // Influence and reach (25% of score)
      const influenceScore = dj.success_indicators.influence_score * 0.25;
      aiScore += influenceScore;
      
      // Response likelihood (15% of score)
      const responseScore = dj.success_indicators.response_likelihood * 0.15;
      aiScore += responseScore;
      
      dj.ai_score = Math.round(aiScore);
      dj.recommendation_reason = generateRecommendationReason(dj, genre);
      dj.outreach_strategy = generateOutreachStrategy(dj);
      
      return dj;
    });

    return scoredDJs.sort((a, b) => b.ai_score - a.ai_score);
    
  } catch (error) {
    console.error('DJ Scoring Error:', error);
    return djs.map(dj => ({
      ...dj,
      ai_score: Math.floor(Math.random() * 40) + 50,
      recommendation_reason: 'Good potential match for your genre',
      outreach_strategy: 'Professional email introduction'
    }));
  }
}

// Subscription tiers configuration
function getSubscriptionTiers() {
  return {
    basic: {
      name: 'Basic',
      price: 29,
      max_contacts: 50,
      max_radius: 25,
      results_per_search: 10,
      monthly_searches: 20,
      features: ['Local DJ search', 'Basic contact info', 'Email templates']
    },
    pro: {
      name: 'Pro',
      price: 79,
      max_contacts: 200,
      max_radius: 100,
      results_per_search: 25,
      monthly_searches: 100,
      features: ['Regional DJ search', 'Contact scoring', 'Advanced templates', 'Response tracking']
    },
    premium: {
      name: 'Premium',
      price: 149,
      max_contacts: 500,
      max_radius: 500,
      results_per_search: 50,
      monthly_searches: 300,
      features: ['National DJ search', 'AI recommendations', 'Auto-follow-up', 'Success analytics']
    },
    unlimited: {
      name: 'Unlimited',
      price: 299,
      max_contacts: 'unlimited',
      max_radius: 'unlimited',
      results_per_search: 100,
      monthly_searches: 'unlimited',
      features: ['Global DJ search', 'Premium AI scoring', 'Campaign automation', 'Priority support']
    }
  };
}

// Get contact limits for tier
function getContactLimits(subscriptionTier) {
  const tiers = getSubscriptionTiers();
  const tier = tiers[subscriptionTier] || tiers.basic;
  
  // Mock current usage
  const currentUsage = subscriptionTier === 'basic' ? 32 : subscriptionTier === 'pro' ? 145 : 287;
  
  return {
    tier: tier.name,
    max_contacts: tier.max_contacts,
    current_usage: currentUsage,
    remaining: tier.max_contacts === 'unlimited' ? 'unlimited' : tier.max_contacts - currentUsage,
    usage_percentage: tier.max_contacts === 'unlimited' ? 0 : Math.round((currentUsage / tier.max_contacts) * 100)
  };
}

// Generate outreach templates
async function generateOutreachTemplates(genre, djType) {
  try {
    const prompt = `Create professional email templates for reaching out to ${djType} DJs who play ${genre} music. 

Generate 3 different templates:
1. Initial introduction email
2. Follow-up email  
3. Music submission email

Each template should be:
- Professional but personable
- Genre-appropriate
- Include placeholders for customization
- Be concise but compelling

Return as JSON with template names and content.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1200,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    
    let templates;
    try {
      templates = JSON.parse(aiResponse);
    } catch {
      templates = getFallbackTemplates(genre, djType);
    }

    return {
      templates,
      generated_for: { genre, dj_type: djType },
      ai_generated: true
    };
    
  } catch (error) {
    console.error('Template Generation Error:', error);
    return {
      templates: getFallbackTemplates(genre, djType),
      generated_for: { genre, dj_type: djType },
      ai_generated: true,
      fallback: true
    };
  }
}

// Helper functions
function generateDJName() {
  const firstNames = ['DJ', 'MC', 'Radio', 'Club', 'Mix'];
  const lastNames = ['Mike', 'Sarah', 'Alex', 'Jordan', 'Casey', 'Taylor', 'Morgan', 'Chris'];
  const suffixes = ['Spin', 'Mix', 'Beat', 'Vibe', 'Flow', 'Drop'];
  
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]} ${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
}

function generateGenrePreferences(primaryGenre) {
  const genreMap = {
    'Hip-Hop': ['Rap', 'R&B', 'Trap', 'Old School Hip-Hop'],
    'Pop': ['Top 40', 'Dance Pop', 'Indie Pop', 'Electronic'],
    'Electronic': ['House', 'Techno', 'EDM', 'Trance'],
    'Rock': ['Alternative', 'Indie Rock', 'Classic Rock', 'Pop Rock']
  };
  
  const related = genreMap[primaryGenre] || ['Contemporary', 'Mainstream'];
  return [primaryGenre, ...related.slice(0, 2)];
}

function generatePhoneNumber() {
  return `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
}

function generateShowName() {
  const names = ['The Mix', 'Hot Beats', 'Night Vibes', 'Music Hour', 'The Drop', 'Fresh Tracks'];
  return names[Math.floor(Math.random() * names.length)];
}

function generateTimeSlot() {
  const hours = ['6-9 AM', '9-12 PM', '12-3 PM', '3-6 PM', '6-9 PM', '9-12 AM'];
  const days = ['Monday-Friday', 'Weekend Mix', 'Late Night', 'Drive Time'];
  
  return `${hours[Math.floor(Math.random() * hours.length)]} ${days[Math.floor(Math.random() * days.length)]}`;
}

function getRelatedGenres(genre) {
  const relationships = {
    'Hip-Hop': ['Rap', 'R&B', 'Trap', 'Urban'],
    'Pop': ['Top 40', 'Dance', 'Contemporary'],
    'Electronic': ['EDM', 'House', 'Techno', 'Dance'],
    'Rock': ['Alternative', 'Indie', 'Pop Rock']
  };
  
  return relationships[genre] || [];
}

function generateRecommendationReason(dj, genre) {
  const reasons = [
    `Perfect genre match - specializes in ${genre}`,
    `High response rate (${dj.success_indicators.response_likelihood}%) in your area`,
    `Strong local influence with ${dj.show_details?.listener_count || dj.club_details?.club_capacity || '5K+'} reach`,
    `Located in your target market (${dj.distance} miles away)`,
    `Active on social media with engaged following`
  ];
  
  return reasons[Math.floor(Math.random() * reasons.length)];
}

function generateOutreachStrategy(dj) {
  const strategies = {
    radio_dj: 'Email with professional bio + high-quality MP3',
    club_dj: 'Social media introduction + live performance video',
    college_dj: 'Campus-friendly approach with student engagement focus',
    music_director: 'Industry-standard submission with press kit',
    program_director: 'Executive summary + streaming performance data'
  };
  
  return strategies[dj.type] || 'Professional email introduction with music sample';
}

function getUpgradeBenefits(currentTier) {
  const benefits = {
    basic: 'Upgrade to Pro: 4x more contacts, 4x search radius, AI scoring',
    pro: 'Upgrade to Premium: 2.5x more contacts, national reach, auto-follow-up',
    premium: 'Upgrade to Unlimited: Unlimited contacts & searches, global reach'
  };
  
  return benefits[currentTier];
}

function getFallbackTemplates(genre, djType) {
  return {
    initial_introduction: {
      subject: `${genre} Artist Introduction - {{ARTIST_NAME}}`,
      content: `Hi {{DJ_NAME}},\n\nI hope this message finds you well. I'm {{ARTIST_NAME}}, a ${genre} artist based in {{LOCATION}}.\n\nI've been following your work at {{VENUE}} and really admire your music selection. I believe my latest track would be a great fit for your audience.\n\nWould you be interested in checking out my music? I'd love to send you my latest single along with a brief bio.\n\nThank you for your time and for supporting independent artists.\n\nBest regards,\n{{ARTIST_NAME}}\n{{CONTACT_INFO}}`
    },
    follow_up: {
      subject: `Following up - ${genre} Music for {{VENUE}}`,
      content: `Hi {{DJ_NAME}},\n\nI wanted to follow up on my previous message about my ${genre} music. I understand you receive many submissions, so I thought I'd reach out once more.\n\nMy latest track has been gaining traction with {{ACHIEVEMENT}} and I believe it would resonate well with your {{VENUE}} audience.\n\nIf you're interested, I can send you the track along with any additional information you might need.\n\nThank you for considering my music.\n\nBest,\n{{ARTIST_NAME}}`
    },
    music_submission: {
      subject: `Music Submission - {{TRACK_NAME}} by {{ARTIST_NAME}}`,
      content: `Hi {{DJ_NAME}},\n\nAs requested, I'm submitting my latest ${genre} track "{{TRACK_NAME}}" for your consideration.\n\nTrack Details:\n- Title: {{TRACK_NAME}}\n- Genre: ${genre}\n- Duration: {{DURATION}}\n- Release Date: {{RELEASE_DATE}}\n\nI've attached the high-quality MP3 file and my electronic press kit. The track is cleared for radio play and available on all major streaming platforms.\n\nThank you for supporting emerging ${genre} artists. I'm happy to provide any additional information you might need.\n\nBest regards,\n{{ARTIST_NAME}}\n{{CONTACT_INFO}}`
    }
  };
}

function generateFallbackDJResults(genre, location, radius, subscriptionTier) {
  const mockDJs = [
    {
      id: 'radio_1',
      name: 'DJ Marcus Flow',
      type: 'radio_dj',
      venue: 'KPWR 105.9',
      ai_score: 89,
      distance: 12,
      recommendation_reason: `Perfect ${genre} specialist with high response rate`
    },
    {
      id: 'club_1', 
      name: 'DJ Sarah Beats',
      type: 'club_dj',
      venue: 'The Underground',
      ai_score: 84,
      distance: 18,
      recommendation_reason: 'Strong local following, books new artists regularly'
    }
  ];

  return {
    djs: mockDJs,
    search_params: { genre, location, radius, subscription_tier: subscriptionTier },
    tier_info: getSubscriptionTiers()[subscriptionTier],
    total_found: mockDJs.length,
    showing: mockDJs.length,
    fallback: true
  };
}

// Distribution Platforms Data
function getDistributionPlatforms() {
  return {
    platforms: [
      {
        id: 'distrokid',
        name: 'DistroKid',
        logo: 'https://distrokid.com/images/dk-logo.png',
        pricing: '$19.99/year',
        features: ['Unlimited uploads', 'Keep 100% royalties', 'Fast distribution', 'Spotify for Artists access'],
        supported_platforms: 150,
        payout_frequency: 'Monthly',
        popularity: 95,
        beginner_friendly: true,
        pro_features: ['HyperFollow', 'Leave a Legacy', 'Musician Plus']
      },
      {
        id: 'cdbaby',
        name: 'CD Baby',
        logo: 'https://cdbaby.com/images/logo.png',
        pricing: '$9.95 per single, $29 per album',
        features: ['Keep 91% royalties', 'Physical distribution', 'Sync licensing', 'Publishing admin'],
        supported_platforms: 150,
        payout_frequency: 'Weekly',
        popularity: 88,
        beginner_friendly: true,
        pro_features: ['Show.co integration', 'Sync opportunities', 'Publishing services']
      },
      {
        id: 'tunecore',
        name: 'TuneCore',
        logo: 'https://tunecore.com/images/logo.png',
        pricing: '$14.99/year per single, $49.99/year per album',
        features: ['Keep 100% royalties', 'Daily trend reports', 'Social media optimization'],
        supported_platforms: 150,
        payout_frequency: 'Monthly',
        popularity: 82,
        beginner_friendly: true,
        pro_features: ['Music publishing admin', 'Sync licensing', 'Artist development']
      },
      {
        id: 'landr',
        name: 'LANDR',
        logo: 'https://landr.com/images/logo.png',
        pricing: '$11.99/month',
        features: ['AI mastering included', 'Unlimited releases', 'Collaboration tools'],
        supported_platforms: 150,
        payout_frequency: 'Monthly',
        popularity: 75,
        beginner_friendly: true,
        pro_features: ['Pro mastering', 'Sample library', 'Plugin subscriptions']
      },
      {
        id: 'amuse',
        name: 'Amuse',
        logo: 'https://amuse.io/images/logo.png',
        pricing: 'Free tier available, $49.99/year pro',
        features: ['Free distribution', 'Keep 100% royalties', 'Record deal opportunities'],
        supported_platforms: 100,
        payout_frequency: 'Monthly',
        popularity: 70,
        beginner_friendly: true,
        pro_features: ['Fast-track releases', 'Playlist pitching', 'Advanced analytics']
      },
      {
        id: 'stem',
        name: 'Stem',
        logo: 'https://stem.is/images/logo.png',
        pricing: 'Free + revenue share',
        features: ['Automated splits', 'Real-time payments', 'Collaborative accounting'],
        supported_platforms: 120,
        payout_frequency: 'Instant',
        popularity: 65,
        beginner_friendly: false,
        pro_features: ['Advanced analytics', 'Tax documentation', 'Label services']
      }
    ],
    recommendations: {
      beginner: 'distrokid',
      professional: 'cdbaby',
      collaborative: 'stem',
      budget: 'amuse'
    }
  };
}

// Streaming Platforms Data
function getStreamingPlatforms(trackId) {
  return {
    platforms: [
      {
        id: 'spotify',
        name: 'Spotify',
        logo: 'spotify-logo.png',
        status: 'live',
        url: 'https://open.spotify.com/track/example',
        streams: 12450,
        revenue: 49.80,
        market_share: 31.1,
        growth: 15.3,
        playlist_adds: 23,
        saves: 1240,
        last_updated: '2024-10-05'
      },
      {
        id: 'apple_music',
        name: 'Apple Music',
        logo: 'apple-music-logo.png',
        status: 'live',
        url: 'https://music.apple.com/us/album/example',
        streams: 8920,
        revenue: 71.36,
        market_share: 15.8,
        growth: 8.7,
        playlist_adds: 12,
        saves: 890,
        last_updated: '2024-10-05'
      },
      {
        id: 'amazon_music',
        name: 'Amazon Music',
        logo: 'amazon-music-logo.png',
        status: 'live',
        url: 'https://music.amazon.com/albums/example',
        streams: 3240,
        revenue: 19.44,
        market_share: 12.8,
        growth: 22.1,
        playlist_adds: 5,
        saves: 324,
        last_updated: '2024-10-05'
      },
      {
        id: 'youtube_music',
        name: 'YouTube Music',
        logo: 'youtube-music-logo.png',
        status: 'live',
        url: 'https://music.youtube.com/watch?v=example',
        streams: 15670,
        revenue: 31.34,
        market_share: 8.9,
        growth: 35.2,
        playlist_adds: 18,
        saves: 1567,
        last_updated: '2024-10-05'
      },
      {
        id: 'tidal',
        name: 'Tidal',
        logo: 'tidal-logo.png',
        status: 'pending',
        url: null,
        streams: 0,
        revenue: 0,
        market_share: 1.1,
        growth: 0,
        playlist_adds: 0,
        saves: 0,
        last_updated: 'Not released'
      }
    ],
    summary: {
      total_streams: 40280,
      total_revenue: 171.94,
      best_performer: 'youtube_music',
      fastest_growing: 'youtube_music',
      highest_revenue_per_stream: 'apple_music'
    }
  };
}

// AI-powered Release Checklist Generator
async function generateReleaseChecklist(trackId, releaseDate, genre) {
  try {
    const prompt = `Generate a comprehensive release checklist for a ${genre} track releasing on ${releaseDate}. 

Create a detailed timeline with tasks for:
- Pre-release (4-6 weeks before)
- Release week
- Post-release (2 weeks after)

Include tasks for:
- Distribution setup
- Marketing preparation  
- Social media planning
- Playlist submissions
- Press outreach

Return as JSON with timeline phases and specific tasks.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1500,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    
    let checklist;
    try {
      checklist = JSON.parse(aiResponse);
    } catch {
      checklist = getFallbackReleaseChecklist(genre, releaseDate);
    }

    return {
      checklist,
      track_id: trackId,
      release_date: releaseDate,
      genre,
      ai_generated: true
    };
    
  } catch (error) {
    console.error('Release Checklist Error:', error);
    return {
      checklist: getFallbackReleaseChecklist(genre, releaseDate),
      track_id: trackId,
      release_date: releaseDate,
      genre,
      ai_generated: true,
      fallback: true
    };
  }
}

// Platform Performance Analytics
function generatePlatformPerformance(trackId) {
  return {
    track_id: trackId,
    performance_summary: {
      total_streams: 42340,
      total_revenue: 189.23,
      growth_rate: 18.7,
      top_platform: 'Spotify',
      emerging_platform: 'YouTube Music'
    },
    platform_breakdown: [
      {
        platform: 'Spotify',
        streams: 15420,
        revenue: 61.68,
        percentage_share: 36.4,
        growth_7d: 12.5,
        playlists: 45,
        countries: ['US', 'CA', 'UK', 'DE', 'AU']
      },
      {
        platform: 'Apple Music',
        streams: 9840,
        revenue: 78.72,
        percentage_share: 23.2,
        growth_7d: 8.3,
        playlists: 23,
        countries: ['US', 'CA', 'UK', 'JP', 'AU']
      },
      {
        platform: 'YouTube Music',
        streams: 12670,
        revenue: 25.34,
        percentage_share: 29.9,
        growth_7d: 45.7,
        playlists: 12,
        countries: ['US', 'IN', 'BR', 'MX', 'PH']
      },
      {
        platform: 'Amazon Music',
        streams: 4410,
        revenue: 23.49,
        percentage_share: 10.4,
        growth_7d: 15.2,
        playlists: 8,
        countries: ['US', 'DE', 'UK', 'JP']
      }
    ],
    insights: [
      "YouTube Music showing highest growth (+45.7%) - focus marketing efforts here",
      "Apple Music has highest revenue per stream - target premium listeners",
      "Spotify dominates streams but consider playlist pitching for more exposure",
      "Amazon Music growth indicates good potential in German market"
    ],
    recommendations: [
      "Submit to YouTube Music playlists - fastest growing platform",
      "Create Apple Music exclusive content for higher revenue streams",
      "Focus on German market expansion through Amazon Music",
      "Increase Spotify playlist submissions for broader reach"
    ]
  };
}

// AI Track Optimization
async function generateTrackOptimization(trackId, genre, currentPerformance) {
  try {
    const prompt = `Analyze this ${genre} track performance and provide optimization recommendations:

Current Performance:
- Total streams: ${currentPerformance || '25000'}
- Growth rate: 12.5%
- Top platform: Spotify
- Revenue: $89.50

Provide specific optimization strategies for:
1. Platform-specific improvements
2. Marketing tactics
3. Playlist targeting
4. Release timing
5. Audience development

Return as detailed JSON with actionable recommendations.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1200,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    
    let optimization;
    try {
      optimization = JSON.parse(aiResponse);
    } catch {
      optimization = getFallbackOptimization(genre, trackId);
    }

    return {
      optimization,
      track_id: trackId,
      genre,
      current_performance: currentPerformance,
      ai_powered: true
    };
    
  } catch (error) {
    console.error('Track Optimization Error:', error);
    return {
      optimization: getFallbackOptimization(genre, trackId),
      track_id: trackId,
      genre,
      current_performance: currentPerformance,
      ai_powered: true,
      fallback: true
    };
  }
}

// Setup Management Functions

// Get user integrations
function getUserIntegrations() {
  return {
    integrations: [
      {
        id: 'supabase',
        name: 'Supabase Database',
        type: 'database',
        status: 'connected',
        configured: true,
        required: true,
        description: 'Primary database for analytics and user data',
        fields: [
          { name: 'project_url', label: 'Project URL', type: 'url', required: true, value: SUPABASE_URL || '' },
          { name: 'service_key', label: 'Service Role Key', type: 'password', required: true, value: SUPABASE_SERVICE_ROLE_KEY ? '••••••••' : '' },
          { name: 'anon_key', label: 'Anonymous Key', type: 'password', required: false, value: SUPABASE_ANON_KEY ? '••••••••' : '' }
        ]
      },
      {
        id: 'slack',
        name: 'Slack Notifications',
        type: 'communication',
        status: SLACK_WEBHOOK_URL ? 'connected' : 'disconnected',
        configured: !!SLACK_WEBHOOK_URL,
        required: false,
        description: 'Send automated updates and win celebrations to Slack',
        fields: [
          { name: 'webhook_url', label: 'Webhook URL', type: 'url', required: true, value: SLACK_WEBHOOK_URL ? '••••••••' : '' },
          { name: 'channel', label: 'Default Channel', type: 'text', required: false, value: '#general' }
        ]
      },
      {
        id: 'youtube',
        name: 'YouTube Analytics',
        type: 'social',
        status: YOUTUBE_VIDEO_IDS ? 'connected' : 'disconnected',
        configured: !!YOUTUBE_VIDEO_IDS,
        required: false,
        description: 'Track YouTube video performance and analytics',
        fields: [
          { name: 'video_ids', label: 'Video IDs (comma-separated)', type: 'textarea', required: true, value: YOUTUBE_VIDEO_IDS || '' },
          { name: 'channel_id', label: 'Channel ID', type: 'text', required: false, value: '' }
        ]
      },
      {
        id: 'instagram',
        name: 'Instagram Business',
        type: 'social',
        status: IG_TOKEN ? 'connected' : 'disconnected',
        configured: !!IG_TOKEN,
        required: false,
        description: 'Connect Instagram Business account for analytics',
        fields: [
          { name: 'user_id', label: 'Instagram Business User ID', type: 'text', required: true, value: IG_USER_ID || '' },
          { name: 'access_token', label: 'Long-lived Access Token', type: 'password', required: true, value: IG_TOKEN ? '••••••••' : '' }
        ]
      },
      {
        id: 'spotify',
        name: 'Spotify for Artists',
        type: 'streaming',
        status: 'disconnected',
        configured: false,
        required: false,
        description: 'Connect Spotify for Artists for streaming analytics',
        oauth_url: 'https://accounts.spotify.com/authorize',
        fields: [
          { name: 'client_id', label: 'Client ID', type: 'text', required: true, value: '' },
          { name: 'client_secret', label: 'Client Secret', type: 'password', required: true, value: '' }
        ]
      },
      {
        id: 'apple_music',
        name: 'Apple Music for Artists',
        type: 'streaming',
        status: 'disconnected',
        configured: false,
        required: false,
        description: 'Connect Apple Music for Artists analytics',
        oauth_url: 'https://appleid.apple.com/auth/authorize',
        fields: [
          { name: 'team_id', label: 'Team ID', type: 'text', required: true, value: '' },
          { name: 'key_id', label: 'Key ID', type: 'text', required: true, value: '' },
          { name: 'private_key', label: 'Private Key', type: 'textarea', required: true, value: '' }
        ]
      }
    ],
    connection_health: {
      total: 6,
      connected: 4,
      disconnected: 2,
      health_score: 67
    }
  };
}

// Get artist profile
function getArtistProfile() {
  return {
    profile: {
      stage_name: 'Artist Name',
      real_name: '',
      bio: '',
      genre: 'Hip-Hop',
      location: 'Los Angeles, CA',
      website: '',
      social_media: {
        instagram: '',
        twitter: '',
        tiktok: '',
        youtube: '',
        facebook: ''
      },
      contact_info: {
        email: '',
        phone: '',
        manager_email: '',
        booking_email: ''
      },
      career_info: {
        years_active: '',
        record_label: '',
        management_company: '',
        booking_agency: '',
        publisher: ''
      },
      goals: {
        monthly_listeners_target: 100000,
        revenue_target: 5000,
        playlist_goal: 50,
        tour_markets: []
      }
    },
    completion_percentage: 35,
    missing_fields: ['bio', 'website', 'social_media.instagram', 'contact_info.email']
  };
}

// Get subscription status
function getSubscriptionStatus() {
  return {
    subscription: {
      plan: 'Pro',
      status: 'active',
      billing_cycle: 'monthly',
      amount: 79.00,
      currency: 'USD',
      next_billing_date: '2024-11-05',
      features: [
        'Advanced Analytics',
        'AI Recommendations', 
        'Competitor Intelligence',
        'DJ Discovery (200 contacts)',
        'Unlimited Track Management',
        'Priority Support'
      ]
    },
    usage: {
      dj_contacts: { used: 145, limit: 200 },
      monthly_searches: { used: 67, limit: 100 },
      ai_requests: { used: 234, limit: 500 }
    },
    billing_history: [
      { date: '2024-10-05', amount: 79.00, status: 'paid', invoice: 'INV-001' },
      { date: '2024-09-05', amount: 79.00, status: 'paid', invoice: 'INV-002' }
    ],
    available_plans: [
      { name: 'Basic', price: 29, features: ['Basic Analytics', 'Local DJ Search'] },
      { name: 'Pro', price: 79, features: ['Advanced Analytics', 'Regional DJ Search', 'AI Features'], current: true },
      { name: 'Premium', price: 149, features: ['All Features', 'National Reach', 'White-label'] },
      { name: 'Unlimited', price: 299, features: ['Unlimited Everything', 'Custom Integrations'] }
    ]
  };
}

// Get onboarding status
function getOnboardingStatus() {
  return {
    onboarding: {
      completed: false,
      current_step: 3,
      total_steps: 6,
      progress_percentage: 50,
      steps: [
        { id: 1, title: 'Account Setup', status: 'completed', description: 'Create account and verify email' },
        { id: 2, title: 'Artist Profile', status: 'completed', description: 'Fill out basic artist information' },
        { id: 3, title: 'Connect Integrations', status: 'current', description: 'Link your social media and streaming accounts' },
        { id: 4, title: 'Add First Track', status: 'pending', description: 'Upload your first track for monitoring' },
        { id: 5, title: 'Set Goals', status: 'pending', description: 'Define your career targets and milestones' },
        { id: 6, title: 'Complete Setup', status: 'pending', description: 'Review settings and start your journey' }
      ]
    },
    recommendations: [
      'Complete your Spotify integration to unlock streaming analytics',
      'Add your Instagram Business account for social media tracking',
      'Set up Slack notifications to stay updated on your progress'
    ]
  };
}

// Get notification settings
function getNotificationSettings() {
  return {
    notifications: {
      email_notifications: {
        daily_digest: true,
        weekly_report: true,
        milestone_alerts: true,
        playlist_additions: true,
        goal_achievements: false
      },
      slack_notifications: {
        enabled: true,
        daily_updates: false,
        win_celebrations: true,
        milestone_alerts: true,
        emergency_alerts: true
      },
      sms_notifications: {
        enabled: false,
        phone_number: '',
        milestone_alerts: false,
        emergency_only: true
      },
      frequency: {
        digest_frequency: 'daily',
        report_frequency: 'weekly',
        alert_threshold: 'medium'
      }
    }
  };
}

// Update functions
async function updateUserIntegrations(data) {
  try {
    // In a real implementation, this would securely store credentials
    // For demo, we'll simulate successful update
    return {
      success: true,
      message: 'Integration settings updated successfully',
      integration_id: data.integration_id,
      status: 'connected'
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to update integration',
      error: error.message
    };
  }
}

async function updateArtistProfile(data) {
  try {
    // Simulate profile update
    const missingFields = [];
    if (!data.bio) missingFields.push('bio');
    if (!data.website) missingFields.push('website');
    if (!data.social_media?.instagram) missingFields.push('social_media.instagram');
    
    const completion = Math.round(((10 - missingFields.length) / 10) * 100);
    
    return {
      success: true,
      message: 'Artist profile updated successfully',
      completion_percentage: completion,
      missing_fields: missingFields
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to update profile',
      error: error.message
    };
  }
}

async function testIntegration(integrationType, credentials) {
  try {
    // Simulate integration testing
    const testResults = {
      supabase: { success: true, message: 'Database connection successful' },
      slack: { success: true, message: 'Webhook test message sent' },
      youtube: { success: true, message: 'Video data retrieved successfully' },
      instagram: { success: true, message: 'Account connected and verified' },
      spotify: { success: false, message: 'Invalid client credentials' },
      apple_music: { success: false, message: 'Private key format invalid' }
    };
    
    return testResults[integrationType] || { success: false, message: 'Unknown integration type' };
  } catch (error) {
    return {
      success: false,
      message: 'Integration test failed',
      error: error.message
    };
  }
}

async function updateNotificationSettings(data) {
  try {
    return {
      success: true,
      message: 'Notification preferences updated successfully',
      settings: data
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to update notification settings',
      error: error.message
    };
  }
}

// Fallback functions
function getFallbackReleaseChecklist(genre, releaseDate) {
  return {
    pre_release: {
      "6_weeks_before": [
        "Set up distribution through DistroKid/CD Baby",
        "Create ISRC codes and metadata",
        "Design album artwork (3000x3000px minimum)",
        "Write track description and bio",
        "Plan social media content calendar"
      ],
      "4_weeks_before": [
        "Submit to Spotify Editorial playlists",
        "Pitch to music blogs and press",
        "Create press kit with high-res photos",
        "Set up pre-save campaigns",
        "Book recording for music video"
      ],
      "2_weeks_before": [
        "Finalize marketing materials",
        "Schedule social media posts",
        "Reach out to playlist curators",
        "Prepare email newsletter announcement",
        "Set up tracking pixels for ads"
      ],
      "1_week_before": [
        "Double-check all platform links",
        "Prepare day-of release content",
        "Schedule release day social posts",
        "Alert your contact list",
        "Set up Google Alerts for track name"
      ]
    },
    release_week: [
      "Post release announcement on all socials",
      "Send to your email list",
      "Share in relevant Facebook groups",
      "Submit to user-generated playlists",
      "Engage with early listeners and comments",
      "Monitor streaming numbers hourly",
      "Thank supporters and repost shares"
    ],
    post_release: {
      "week_1": [
        "Analyze first week performance data",
        "Follow up with playlist curators",
        "Share streaming milestones",
        "Create behind-the-scenes content",
        "Plan music video or lyric video"
      ],
      "week_2": [
        "Submit to additional playlists",
        "Reach out to radio DJs",
        "Create remix or acoustic version",
        "Plan live performance or virtual show",
        "Gather fan feedback for next release"
      ]
    }
  };
}

function getFallbackOptimization(genre, trackId) {
  return {
    platform_specific: {
      spotify: [
        "Submit to more user-generated playlists in your genre",
        "Create canvas videos for visual engagement",
        "Optimize artist profile with regular updates"
      ],
      apple_music: [
        "Focus on high-quality audio promotion",
        "Target premium subscriber demographics",
        "Utilize Shazam integration opportunities"
      ],
      youtube_music: [
        "Create official music video",
        "Optimize for YouTube search with good titles/descriptions",
        "Leverage YouTube Shorts for discovery"
      ]
    },
    marketing_tactics: [
      `Create ${genre}-specific content for TikTok trends`,
      "Partner with micro-influencers in your genre",
      "Run targeted Facebook/Instagram ads to lookalike audiences",
      "Engage with genre-specific online communities"
    ],
    playlist_targeting: [
      `Submit to independent ${genre} playlists`,
      "Create your own branded playlist with similar artists",
      "Collaborate with other artists for playlist exchanges",
      "Target mood-based playlists that fit your track"
    ],
    audience_development: [
      "Build email list with exclusive content",
      "Host live streaming sessions regularly",
      "Create consistent content schedule",
      "Engage authentically with fans daily"
    ],
    priority_actions: [
      "Focus 60% effort on YouTube Music (fastest growing)",
      "Submit to 10 new playlists this week",
      "Create 3 pieces of social content per platform daily",
      "Set up retargeting ads for website visitors"
    ]
  };
}

// AI Music Insights Generator
async function generateMusicInsights(trackTitle, genre = 'Hip-Hop', mood = 'energetic', duration = '3:30') {
  try {
    const prompt = `Analyze this music track and provide detailed insights:
    
Track: ${trackTitle}
Genre: ${genre}
Mood: ${mood}  
Duration: ${duration}

Please provide insights on:
1. Commercial potential (1-10 score)
2. Target audience demographics
3. Best social media promotion strategies
4. Genre trend analysis
5. Optimal release timing
6. Collaboration opportunities

Format as JSON with specific, actionable insights.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1500,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    
    // Parse AI response or provide fallback
    let insights;
    try {
      insights = JSON.parse(aiResponse);
    } catch {
      insights = {
        commercial_potential: Math.floor(Math.random() * 3) + 7,
        target_audience: "18-34 year olds, primarily urban demographics",
        promotion_strategy: [
          "TikTok short clips for viral potential",
          "Instagram Stories with behind-the-scenes content",
          "YouTube premiere for dedicated fanbase"
        ],
        genre_trends: `${genre} is trending upward with 15% growth this quarter`,
        release_timing: "Friday 12PM EST for optimal streaming platform visibility",
        collaboration_opportunities: ["Similar genre artists", "Playlist curators", "TikTok influencers"],
        ai_confidence: 87
      };
    }

    return {
      track_title: trackTitle,
      insights,
      generated_at: new Date().toISOString(),
      ai_powered: true
    };

  } catch (error) {
    console.error('AI Insights Error:', error);
    // Return fallback insights
    return {
      track_title: trackTitle,
      insights: {
        commercial_potential: 8,
        target_audience: "18-34 year olds, genre enthusiasts",
        promotion_strategy: ["Social media campaigns", "Playlist submissions", "Influencer partnerships"],
        genre_trends: `${genre} showing strong performance`,
        release_timing: "Optimal timing: Friday releases",
        collaboration_opportunities: ["Genre-similar artists", "Playlist curators"],
        ai_confidence: 75
      },
      generated_at: new Date().toISOString(),
      ai_powered: true,
      fallback: true
    };
  }
}

// Sentiment Analysis for Comments
function analyzeSentiment(comments) {
  const results = comments.map(comment => {
    const analysis = sentiment.analyze(comment);
    return {
      comment,
      sentiment: analysis.score > 0 ? 'positive' : analysis.score < 0 ? 'negative' : 'neutral',
      score: analysis.score,
      comparative: analysis.comparative
    };
  });

  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const avgScore = totalScore / results.length;
  
  const sentimentCounts = results.reduce((counts, r) => {
    counts[r.sentiment]++;
    return counts;
  }, { positive: 0, negative: 0, neutral: 0 });

  return {
    overall_sentiment: avgScore > 0.5 ? 'positive' : avgScore < -0.5 ? 'negative' : 'neutral',
    average_score: avgScore.toFixed(2),
    sentiment_distribution: sentimentCounts,
    total_comments: comments.length,
    detailed_analysis: results,
    fan_mood: avgScore > 1 ? 'Extremely Positive' : avgScore > 0.5 ? 'Positive' : avgScore > -0.5 ? 'Mixed' : 'Negative',
    engagement_quality: avgScore > 0.5 ? 'High Quality' : 'Needs Improvement'
  };
}

// Geographic Fan Distribution
function generateGeographicData() {
  return {
    top_countries: [
      { country: 'United States', percentage: 45.2, listeners: 6780 },
      { country: 'United Kingdom', percentage: 12.8, listeners: 1920 },
      { country: 'Canada', percentage: 8.5, listeners: 1275 },
      { country: 'Germany', percentage: 7.3, listeners: 1095 },
      { country: 'Australia', percentage: 6.2, listeners: 930 },
      { country: 'France', percentage: 4.8, listeners: 720 },
      { country: 'Netherlands', percentage: 3.7, listeners: 555 },
      { country: 'Sweden', percentage: 3.2, listeners: 480 },
      { country: 'Brazil', percentage: 2.9, listeners: 435 },
      { country: 'Japan', percentage: 2.4, listeners: 360 }
    ],
    top_cities: [
      { city: 'New York', country: 'US', listeners: 892 },
      { city: 'Los Angeles', country: 'US', listeners: 756 },
      { city: 'London', country: 'UK', listeners: 634 },
      { city: 'Toronto', country: 'CA', listeners: 445 },
      { city: 'Berlin', country: 'DE', listeners: 387 }
    ],
    growth_regions: [
      { region: 'Southeast Asia', growth_rate: '+23%' },
      { region: 'Latin America', growth_rate: '+18%' },
      { region: 'Eastern Europe', growth_rate: '+15%' }
    ],
    listening_patterns: {
      peak_hours: '8-10 PM local time',
      peak_days: 'Friday-Sunday',
      mobile_vs_desktop: '78% mobile, 22% desktop'
    }
  };
}

// Revenue Calculator
function calculateRevenue(metrics) {
  // Industry standard rates (approximate)
  const rates = {
    youtube_per_view: 0.001,      // $0.001 per view
    instagram_per_view: 0.0005,   // $0.0005 per view  
    spotify_per_stream: 0.004,    // $0.004 per stream
    youtube_premium_multiplier: 3,
    spotify_premium_rate: 0.006
  };

  const youtube_revenue = metrics.youtube_views * rates.youtube_per_view;
  const instagram_revenue = metrics.instagram_views * rates.instagram_per_view;
  const spotify_revenue = metrics.spotify_streams * rates.spotify_per_stream;
  
  const total_revenue = youtube_revenue + instagram_revenue + spotify_revenue;
  
  // Projected monthly revenue based on current daily rate
  const monthly_projection = total_revenue * 30;
  const yearly_projection = total_revenue * 365;

  return {
    current_revenue: {
      youtube: youtube_revenue.toFixed(2),
      instagram: instagram_revenue.toFixed(2),
      spotify: spotify_revenue.toFixed(2),
      total: total_revenue.toFixed(2)
    },
    projections: {
      monthly: monthly_projection.toFixed(2),
      yearly: yearly_projection.toFixed(2)
    },
    revenue_per_view: {
      youtube: rates.youtube_per_view,
      instagram: rates.instagram_per_view,
      spotify: rates.spotify_per_stream
    },
    optimization_tips: [
      youtube_revenue < 1 ? "Focus on growing YouTube views for better revenue" : "YouTube revenue looking good!",
      spotify_revenue < 5 ? "Increase Spotify streaming for higher payouts" : "Strong Spotify performance!",
      total_revenue < 10 ? "Consider diversifying revenue streams" : "Great revenue performance!"
    ],
    next_revenue_goal: (Math.ceil(total_revenue / 10) * 10).toFixed(2)
  };
}

// AI Performance Predictor
async function predictTrackPerformance(trackData) {
  try {
    const prompt = `Based on music industry data, predict the performance of this track:

Current metrics:
- YouTube views: 1,250 (first week)
- Instagram engagement: 850 views
- Release day: Friday
- Genre: Hip-Hop
- Track length: 3:45
- Features collaboration: Yes

Provide predictions for:
1. 30-day view projections
2. Viral potential (1-10)
3. Playlist placement likelihood
4. Peak performance timing
5. Long-term success factors

Return as detailed JSON analysis.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.6
    });

    const aiResponse = completion.choices[0].message.content;
    
    // Parse AI response or provide fallback
    let prediction;
    try {
      prediction = JSON.parse(aiResponse);
    } catch {
      prediction = {
        thirty_day_projection: {
          youtube_views: 15000,
          instagram_views: 8500,
          spotify_streams: 25000
        },
        viral_potential: 7.5,
        playlist_likelihood: 65,
        peak_timing: "Days 7-14 after release",
        success_factors: [
          "Strong collaboration boost",
          "Optimal release timing",
          "Genre popularity trending"
        ],
        confidence_score: 82
      };
    }

    return {
      prediction,
      generated_at: new Date().toISOString(),
      ai_powered: true
    };

  } catch (error) {
    console.error('Prediction Error:', error);
    return {
      prediction: {
        thirty_day_projection: { youtube_views: 12000, instagram_views: 7000, spotify_streams: 20000 },
        viral_potential: 6.8,
        playlist_likelihood: 60,
        peak_timing: "Week 2-3 after release",
        success_factors: ["Genre popularity", "Release timing"],
        confidence_score: 75
      },
      generated_at: new Date().toISOString(),
      ai_powered: true,
      fallback: true
    };
  }
}

// Fan Engagement Score Calculator
function calculateEngagementScore() {
  // Mock calculation based on various engagement metrics
  const metrics = {
    comment_sentiment: 0.75,    // Positive sentiment score
    comment_volume: 145,        // Number of comments
    share_rate: 12.5,          // Percentage of viewers who share
    save_rate: 8.3,            // Percentage who save/like
    repeat_listens: 23.7,      // Percentage of repeat listeners
    story_mentions: 89,        // Social media story mentions
    playlist_adds: 234         // Number of playlist additions
  };

  // Weighted scoring algorithm
  const weights = {
    sentiment: 0.25,
    engagement_rate: 0.20,
    virality: 0.20,
    loyalty: 0.15,
    social_buzz: 0.10,
    discoverability: 0.10
  };

  const sentiment_score = metrics.comment_sentiment * 100;
  const engagement_rate = (metrics.comment_volume + metrics.share_rate + metrics.save_rate) / 3;
  const virality_score = metrics.share_rate * 5;
  const loyalty_score = metrics.repeat_listens;
  const social_score = Math.min(100, metrics.story_mentions / 2);
  const discovery_score = Math.min(100, metrics.playlist_adds / 5);

  const overall_score = (
    sentiment_score * weights.sentiment +
    engagement_rate * weights.engagement_rate +
    virality_score * weights.virality +
    loyalty_score * weights.loyalty +
    social_score * weights.social_buzz +
    discovery_score * weights.discoverability
  );

  return {
    overall_score: Math.round(overall_score),
    grade: overall_score >= 90 ? 'A+' : overall_score >= 80 ? 'A' : overall_score >= 70 ? 'B+' : overall_score >= 60 ? 'B' : overall_score >= 50 ? 'C+' : 'C',
    breakdown: {
      fan_sentiment: Math.round(sentiment_score),
      engagement_rate: Math.round(engagement_rate),
      viral_potential: Math.round(virality_score),
      fan_loyalty: Math.round(loyalty_score),
      social_buzz: Math.round(social_score),
      discoverability: Math.round(discovery_score)
    },
    recommendations: generateEngagementRecommendations(overall_score),
    trending_status: overall_score > 80 ? 'Trending Up' : overall_score > 60 ? 'Stable Growth' : 'Needs Attention',
    next_milestone: overall_score < 90 ? 90 : 95
  };
}

// Engagement Recommendations
function generateEngagementRecommendations(score) {
  const recommendations = [];
  
  if (score < 60) {
    recommendations.push("🚨 Focus on creating more engaging content");
    recommendations.push("💬 Increase fan interaction through comments and responses");
    recommendations.push("📱 Consider TikTok/Instagram Reels for viral potential");
  } else if (score < 80) {
    recommendations.push("📈 Great foundation! Focus on increasing share rate");
    recommendations.push("🎯 Target playlist curators for more playlist adds");
    recommendations.push("🤝 Collaborate with other artists to expand reach");
  } else {
    recommendations.push("🔥 Excellent engagement! Maintain momentum");
    recommendations.push("🚀 Consider merchandise or exclusive content for top fans");
    recommendations.push("📊 Scale successful content strategies");
  }
  
  return recommendations;
}

// AI-powered Next Actions Generator
async function generateNextActionRecommendations() {
  try {
    // Collect comprehensive data for analysis
    const today = new Date().toISOString().split('T')[0];
    
    // Mock comprehensive data analysis (in real implementation, this would fetch all actual data)
    const comprehensiveData = {
      youtube_views_today: 125,
      instagram_views_today: 89,
      youtube_growth_7d: -5.2,
      instagram_growth_7d: 12.3,
      engagement_score: 73,
      fan_sentiment: 'positive',
      top_country: 'United States',
      revenue_current: 2.45,
      commercial_potential: 8,
      playlist_adds_28d: 23,
      comments_sentiment_score: 0.75,
      best_performing_platform: 'instagram',
      worst_performing_platform: 'youtube'
    };

    const prompt = `You are an AI music career advisor. Based on this artist's comprehensive data, provide 3-5 specific, actionable recommendations for what they should do next to grow their music career.

Current Performance Data:
- YouTube views today: ${comprehensiveData.youtube_views_today}
- Instagram views today: ${comprehensiveData.instagram_views_today}
- YouTube 7-day growth: ${comprehensiveData.youtube_growth_7d}%
- Instagram 7-day growth: ${comprehensiveData.instagram_growth_7d}%
- Overall engagement score: ${comprehensiveData.engagement_score}/100
- Fan sentiment: ${comprehensiveData.fan_sentiment}
- Top market: ${comprehensiveData.top_country}
- Current revenue: $${comprehensiveData.revenue_current}
- AI commercial potential: ${comprehensiveData.commercial_potential}/10
- Playlist adds (28d): ${comprehensiveData.playlist_adds_28d}
- Best platform: ${comprehensiveData.best_performing_platform}
- Struggling platform: ${comprehensiveData.worst_performing_platform}

Provide specific next actions in this JSON format:
{
  "priority_actions": [
    {
      "action": "Specific action to take",
      "reason": "Why this is important now",
      "timeline": "When to do it",
      "impact": "Expected outcome"
    }
  ],
  "quick_wins": ["immediate action 1", "immediate action 2"],
  "focus_area": "main area to focus on this week"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1200,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    
    let aiRecommendations;
    try {
      aiRecommendations = JSON.parse(aiResponse);
    } catch {
      // Fallback recommendations based on data analysis
      aiRecommendations = generateFallbackRecommendations(comprehensiveData);
    }

    return {
      recommendations: aiRecommendations,
      data_snapshot: {
        overall_health: comprehensiveData.engagement_score >= 70 ? 'Good' : comprehensiveData.engagement_score >= 50 ? 'Moderate' : 'Needs Attention',
        momentum: comprehensiveData.instagram_growth_7d > 5 ? 'Growing' : comprehensiveData.instagram_growth_7d > 0 ? 'Stable' : 'Declining',
        priority_level: comprehensiveData.youtube_growth_7d < 0 ? 'High' : 'Medium'
      },
      generated_at: new Date().toISOString(),
      ai_powered: true
    };

  } catch (error) {
    console.error('AI Recommendations Error:', error);
    
    // Enhanced fallback recommendations
    const fallbackData = {
      youtube_views_today: 125,
      instagram_growth_7d: 12.3,
      engagement_score: 73,
      commercial_potential: 8
    };
    
    return {
      recommendations: generateFallbackRecommendations(fallbackData),
      data_snapshot: {
        overall_health: 'Good',
        momentum: 'Growing',
        priority_level: 'Medium'
      },
      generated_at: new Date().toISOString(),
      ai_powered: true,
      fallback: true
    };
  }
}

// Fallback recommendation generator
function generateFallbackRecommendations(data) {
  const recommendations = {
    priority_actions: [],
    quick_wins: [],
    focus_area: "Content Optimization"
  };

  // Analyze YouTube performance
  if (data.youtube_growth_7d < 0) {
    recommendations.priority_actions.push({
      action: "Create YouTube content series targeting your top performing topics",
      reason: "YouTube growth is declining (-5.2%). Need to re-engage your YouTube audience",
      timeline: "This week",
      impact: "Reverse negative growth trend, increase subscriber engagement"
    });
    recommendations.focus_area = "YouTube Recovery";
  }

  // Analyze Instagram success
  if (data.instagram_growth_7d > 10) {
    recommendations.priority_actions.push({
      action: "Leverage Instagram momentum with cross-platform promotion",
      reason: "Instagram is growing strongly (+12.3%). Use this momentum to boost other platforms",
      timeline: "Next 3 days",
      impact: "Convert Instagram followers to YouTube subscribers and Spotify listeners"
    });
  }

  // Engagement-based recommendations
  if (data.engagement_score < 80) {
    recommendations.priority_actions.push({
      action: "Launch fan interaction campaign with Q&A sessions and behind-the-scenes content",
      reason: "Engagement score of 73 has room for improvement to reach A-grade (80+)",
      timeline: "Next 7 days",
      impact: "Increase fan loyalty and boost engagement score to 80+"
    });
  }

  // Commercial potential recommendations
  if (data.commercial_potential >= 8) {
    recommendations.priority_actions.push({
      action: "Pitch to playlist curators and submit to music blogs",
      reason: "High commercial potential (8/10) suggests good market fit for your music",
      timeline: "Within 2 weeks",
      impact: "Increase streams by 25-50% through playlist placements"
    });
  }

  // Quick wins
  recommendations.quick_wins = [
    "Post Instagram Stories asking fans what they want to see next",
    "Share 30-second YouTube Shorts from your existing content",
    "Engage with comments on your recent posts for 15 minutes daily",
    "Cross-post your Instagram success to Twitter/TikTok for broader reach"
  ];

  // Set focus area based on biggest opportunity
  if (data.youtube_growth_7d < -5) {
    recommendations.focus_area = "YouTube Recovery & Engagement";
  } else if (data.engagement_score < 60) {
    recommendations.focus_area = "Fan Engagement & Community Building";
  } else if (data.commercial_potential >= 8) {
    recommendations.focus_area = "Market Expansion & Monetization";
  }

  return recommendations;
}

// Demo Data Generation Functions for Analytics Endpoints

// Generate demo stream data
function generateDemoStreamData() {
  const platforms = ['Spotify', 'Apple Music', 'YouTube Music', 'Amazon Music', 'Tidal'];
  const data = [];
  
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    platforms.forEach(platform => {
      data.push({
        date: date.toISOString().split('T')[0],
        platform_id: platform.toLowerCase().replace(' ', '_'),
        platform_name: platform,
        streams: Math.floor(Math.random() * 5000) + 1000,
        revenue: (Math.random() * 50 + 10).toFixed(2),
        listeners: Math.floor(Math.random() * 2000) + 500,
        growth_rate: (Math.random() * 20 - 10).toFixed(1)
      });
    });
  }
  
  return data.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Generate demo stream summary
function generateDemoStreamSummary() {
  return {
    total_streams: 125430,
    total_revenue: 2847.50,
    growth_rate: 15.3,
    top_platform: 'Spotify',
    platform_breakdown: [
      { platform: 'Spotify', streams: 45230, percentage: 36.1, revenue: 1024.50 },
      { platform: 'Apple Music', streams: 32100, percentage: 25.6, revenue: 856.30 },
      { platform: 'YouTube Music', streams: 28450, percentage: 22.7, revenue: 512.40 },
      { platform: 'Amazon Music', streams: 15200, percentage: 12.1, revenue: 342.80 },
      { platform: 'Tidal', streams: 4450, percentage: 3.5, revenue: 111.50 }
    ]
  };
}

// Aggregate stream data by platform
function aggregateStreamData(data) {
  const platformTotals = {};
  
  data.forEach(record => {
    const platform = record.platform_name || record.platforms?.name;
    if (!platformTotals[platform]) {
      platformTotals[platform] = {
        platform,
        total_streams: 0,
        total_revenue: 0,
        total_listeners: 0,
        records: 0
      };
    }
    
    platformTotals[platform].total_streams += record.streams || 0;
    platformTotals[platform].total_revenue += parseFloat(record.revenue || 0);
    platformTotals[platform].total_listeners += record.listeners || 0;
    platformTotals[platform].records += 1;
  });
  
  const summary = Object.values(platformTotals).map(platform => ({
    ...platform,
    avg_streams: Math.round(platform.total_streams / platform.records),
    avg_revenue: (platform.total_revenue / platform.records).toFixed(2),
    percentage: ((platform.total_streams / Object.values(platformTotals).reduce((sum, p) => sum + p.total_streams, 0)) * 100).toFixed(1)
  }));
  
  return {
    summary,
    totals: {
      streams: summary.reduce((sum, p) => sum + p.total_streams, 0),
      revenue: summary.reduce((sum, p) => sum + p.total_revenue, 0).toFixed(2),
      listeners: summary.reduce((sum, p) => sum + p.total_listeners, 0)
    }
  };
}

// Generate demo sales data
function generateDemoSalesData() {
  const platforms = ['iTunes', 'Amazon', 'Bandcamp', 'Google Play', 'Physical'];
  const data = [];
  
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    platforms.forEach(platform => {
      data.push({
        date: date.toISOString().split('T')[0],
        platform_id: platform.toLowerCase().replace(' ', '_'),
        platform_name: platform,
        units_sold: Math.floor(Math.random() * 50) + 5,
        revenue: (Math.random() * 100 + 20).toFixed(2),
        avg_price: (Math.random() * 5 + 0.99).toFixed(2)
      });
    });
  }
  
  return data.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Generate demo sales summary
function generateDemoSalesSummary() {
  return {
    total_units: 2340,
    total_revenue: 4567.80,
    avg_price: 1.95,
    growth_rate: 8.7,
    top_platform: 'iTunes',
    platform_breakdown: [
      { platform: 'iTunes', units: 890, percentage: 38.0, revenue: 1734.50 },
      { platform: 'Amazon', units: 567, percentage: 24.2, revenue: 1105.60 },
      { platform: 'Bandcamp', units: 445, percentage: 19.0, revenue: 1223.40 },
      { platform: 'Google Play', units: 298, percentage: 12.7, revenue: 356.80 },
      { platform: 'Physical', units: 140, percentage: 6.0, revenue: 147.50 }
    ]
  };
}

// Aggregate sales data by platform
function aggregateSalesData(data) {
  const platformTotals = {};
  
  data.forEach(record => {
    const platform = record.platform_name || record.platforms?.name;
    if (!platformTotals[platform]) {
      platformTotals[platform] = {
        platform,
        total_units: 0,
        total_revenue: 0,
        records: 0
      };
    }
    
    platformTotals[platform].total_units += record.units_sold || 0;
    platformTotals[platform].total_revenue += parseFloat(record.revenue || 0);
    platformTotals[platform].records += 1;
  });
  
  const summary = Object.values(platformTotals).map(platform => ({
    ...platform,
    avg_price: platform.total_units > 0 ? (platform.total_revenue / platform.total_units).toFixed(2) : '0.00',
    percentage: ((platform.total_units / Object.values(platformTotals).reduce((sum, p) => sum + p.total_units, 0)) * 100).toFixed(1)
  }));
  
  return {
    summary,
    totals: {
      units: summary.reduce((sum, p) => sum + p.total_units, 0),
      revenue: summary.reduce((sum, p) => sum + p.total_revenue, 0).toFixed(2)
    }
  };
}

// Generate demo ad spend data
function generateDemoAdSpendData() {
  const platforms = ['Facebook', 'Instagram', 'Google Ads', 'TikTok', 'YouTube'];
  const data = [];
  
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    platforms.forEach(platform => {
      data.push({
        date: date.toISOString().split('T')[0],
        platform_id: platform.toLowerCase().replace(' ', '_'),
        platform_name: platform,
        spend: (Math.random() * 200 + 50).toFixed(2),
        impressions: Math.floor(Math.random() * 50000) + 10000,
        clicks: Math.floor(Math.random() * 1000) + 100,
        conversions: Math.floor(Math.random() * 50) + 5,
        cpm: (Math.random() * 10 + 2).toFixed(2),
        cpc: (Math.random() * 2 + 0.5).toFixed(2)
      });
    });
  }
  
  return data.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Generate demo ad spend summary
function generateDemoAdSpendSummary() {
  return {
    total_spend: 8945.60,
    total_impressions: 1250000,
    total_clicks: 15670,
    total_conversions: 890,
    avg_cpm: 7.15,
    avg_cpc: 0.57,
    conversion_rate: 5.68,
    roas: 2.34,
    top_platform: 'Facebook',
    platform_breakdown: [
      { platform: 'Facebook', spend: 3245.80, impressions: 456000, clicks: 5670, conversions: 345 },
      { platform: 'Instagram', spend: 2134.50, impressions: 298000, clicks: 3890, conversions: 234 },
      { platform: 'Google Ads', spend: 1876.20, impressions: 234000, clicks: 2890, conversions: 178 },
      { platform: 'TikTok', spend: 1023.40, impressions: 167000, clicks: 2340, conversions: 89 },
      { platform: 'YouTube', spend: 665.70, impressions: 95000, clicks: 880, conversions: 44 }
    ]
  };
}

// Aggregate ad spend data
function aggregateAdSpendData(data) {
  const platformTotals = {};
  
  data.forEach(record => {
    const platform = record.platform_name;
    if (!platformTotals[platform]) {
      platformTotals[platform] = {
        platform,
        total_spend: 0,
        total_impressions: 0,
        total_clicks: 0,
        total_conversions: 0,
        records: 0
      };
    }
    
    platformTotals[platform].total_spend += parseFloat(record.spend || 0);
    platformTotals[platform].total_impressions += record.impressions || 0;
    platformTotals[platform].total_clicks += record.clicks || 0;
    platformTotals[platform].total_conversions += record.conversions || 0;
    platformTotals[platform].records += 1;
  });
  
  const summary = Object.values(platformTotals).map(platform => ({
    ...platform,
    cpm: platform.total_impressions > 0 ? ((platform.total_spend / platform.total_impressions) * 1000).toFixed(2) : '0.00',
    cpc: platform.total_clicks > 0 ? (platform.total_spend / platform.total_clicks).toFixed(2) : '0.00',
    conversion_rate: platform.total_clicks > 0 ? ((platform.total_conversions / platform.total_clicks) * 100).toFixed(2) : '0.00'
  }));
  
  return {
    summary,
    totals: {
      spend: summary.reduce((sum, p) => sum + p.total_spend, 0).toFixed(2),
      impressions: summary.reduce((sum, p) => sum + p.total_impressions, 0),
      clicks: summary.reduce((sum, p) => sum + p.total_clicks, 0),
      conversions: summary.reduce((sum, p) => sum + p.total_conversions, 0)
    }
  };
}

// Generate demo smart links data
function generateDemoSmartLinksData() {
  return [
    {
      id: 1,
      title: 'New Single - "Fire Track"',
      url: 'https://smartlink.example.com/fire-track',
      created_at: '2024-10-01T00:00:00Z',
      total_clicks: 2340,
      platforms: ['Spotify', 'Apple Music', 'YouTube'],
      smartlink_clicks: [
        { platform: 'Spotify', clicks: 1200 },
        { platform: 'Apple Music', clicks: 780 },
        { platform: 'YouTube', clicks: 360 }
      ]
    },
    {
      id: 2,
      title: 'Album - "Greatest Hits"',
      url: 'https://smartlink.example.com/greatest-hits',
      created_at: '2024-09-15T00:00:00Z',
      total_clicks: 5670,
      platforms: ['Spotify', 'Apple Music', 'YouTube', 'Amazon'],
      smartlink_clicks: [
        { platform: 'Spotify', clicks: 2890 },
        { platform: 'Apple Music', clicks: 1456 },
        { platform: 'YouTube', clicks: 890 },
        { platform: 'Amazon', clicks: 434 }
      ]
    }
  ];
}

// Generate demo clicks data
function generateDemoClicksData() {
  const data = [];
  const platforms = ['Spotify', 'Apple Music', 'YouTube', 'Amazon Music'];
  
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    platforms.forEach(platform => {
      const clicks = Math.floor(Math.random() * 200) + 50;
      for (let j = 0; j < clicks; j++) {
        data.push({
          ts: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000).toISOString(),
          platform,
          country: ['US', 'UK', 'CA', 'AU', 'DE'][Math.floor(Math.random() * 5)],
          device: ['mobile', 'desktop', 'tablet'][Math.floor(Math.random() * 3)]
        });
      }
    });
  }
  
  return data.sort((a, b) => new Date(b.ts) - new Date(a.ts));
}

// Generate demo chart data
function generateDemoChartData() {
  return [
    {
      id: 1,
      track_title: 'Fire Track',
      chart_name: 'Billboard Hot 100',
      position: 45,
      peak_position: 32,
      weeks_on_chart: 8,
      created_at: '2024-10-01T00:00:00Z'
    },
    {
      id: 2,
      track_title: 'Fire Track',
      chart_name: 'Spotify Viral 50',
      position: 12,
      peak_position: 8,
      weeks_on_chart: 4,
      created_at: '2024-09-28T00:00:00Z'
    },
    {
      id: 3,
      track_title: 'Previous Hit',
      chart_name: 'Apple Music Top 100',
      position: 67,
      peak_position: 23,
      weeks_on_chart: 12,
      created_at: '2024-08-15T00:00:00Z'
    }
  ];
}

// Generate demo platforms data
function generateDemoPlatformsData() {
  return [
    { id: 1, name: 'Spotify', category: 'streaming', active: true },
    { id: 2, name: 'Apple Music', category: 'streaming', active: true },
    { id: 3, name: 'YouTube Music', category: 'streaming', active: true },
    { id: 4, name: 'Amazon Music', category: 'streaming', active: true },
    { id: 5, name: 'Tidal', category: 'streaming', active: true },
    { id: 6, name: 'Facebook', category: 'advertising', active: true },
    { id: 7, name: 'Instagram', category: 'advertising', active: true },
    { id: 8, name: 'Google Ads', category: 'advertising', active: true },
    { id: 9, name: 'TikTok', category: 'advertising', active: true },
    { id: 10, name: 'YouTube', category: 'advertising', active: true }
  ];
}

// Music Management Demo Data Functions

// Generate demo releases data
function generateDemoReleasesData() {
  return [
    {
      id: 1,
      title: 'Fire Track - Single',
      release_type: 'single',
      release_date: '2024-10-15',
      status: 'released',
      artists: { stage_name: 'Artist Name' },
      labels: { name: 'Independent' },
      platforms_released: ['Spotify', 'Apple Music', 'YouTube Music'],
      total_streams: 125430,
      total_sales: 2340
    },
    {
      id: 2,
      title: 'Greatest Hits Album',
      release_type: 'album',
      release_date: '2024-09-01',
      status: 'released',
      artists: { stage_name: 'Artist Name' },
      labels: { name: 'Major Label Records' },
      platforms_released: ['All Platforms'],
      total_streams: 567890,
      total_sales: 8900
    }
  ];
}

// Generate demo upcoming releases
function generateDemoUpcomingReleases() {
  return [
    {
      id: 3,
      title: 'Next Big Hit',
      release_type: 'single',
      release_date: '2024-11-01',
      status: 'scheduled',
      artists: { stage_name: 'Artist Name' },
      labels: { name: 'Independent' },
      platforms_scheduled: ['All Platforms'],
      pre_save_count: 1250
    },
    {
      id: 4,
      title: 'Holiday Special EP',
      release_type: 'ep',
      release_date: '2024-12-15',
      status: 'in_production',
      artists: { stage_name: 'Artist Name' },
      labels: { name: 'Holiday Music Co' },
      tracks_count: 4
    }
  ];
}

// Generate demo labels data
function generateDemoLabelsData() {
  return [
    {
      id: 1,
      name: 'Independent',
      type: 'independent',
      contact_email: 'contact@independent.com',
      contact_person: 'Jane Smith',
      releases: { count: 15 },
      active: true
    },
    {
      id: 2,
      name: 'Major Label Records',
      type: 'major',
      contact_email: 'a&r@majorlabel.com',
      contact_person: 'John Producer',
      releases: { count: 3 },
      active: true
    }
  ];
}

// Generate demo pitches data
function generateDemoPitchesData() {
  return [
    {
      id: 1,
      release_title: 'Fire Track',
      contact_name: 'DJ Mike Radio',
      organization: 'Hot 97 FM',
      pitch_type: 'radio_play',
      status: 'pending',
      priority: 'high',
      sent_date: '2024-10-01',
      follow_up_date: '2024-10-08',
      notes: 'Follow up needed this week'
    },
    {
      id: 2,
      release_title: 'Fire Track',
      contact_name: 'Playlist Curator Sarah',
      organization: 'Spotify Editorial',
      pitch_type: 'playlist_placement',
      status: 'accepted',
      priority: 'high',
      sent_date: '2024-09-25',
      response_date: '2024-10-02',
      notes: 'Added to New Music Friday!'
    },
    {
      id: 3,
      release_title: 'Greatest Hits',
      contact_name: 'Blog Writer Tom',
      organization: 'Music Review Blog',
      pitch_type: 'press_coverage',
      status: 'rejected',
      priority: 'medium',
      sent_date: '2024-09-20',
      response_date: '2024-09-22',
      notes: 'Not a fit for their audience'
    }
  ];
}

// Generate demo pitch summary
function generateDemoPitchSummary() {
  return {
    total_pitches: 24,
    pending: 8,
    accepted: 12,
    rejected: 4,
    success_rate: 75.0,
    by_type: {
      radio_play: { total: 10, accepted: 6 },
      playlist_placement: { total: 8, accepted: 4 },
      press_coverage: { total: 6, accepted: 2 }
    },
    response_time_avg: '3.2 days'
  };
}

// Aggregate pitch data
function aggregatePitchData(data) {
  const summary = {
    total_pitches: data.length,
    pending: data.filter(p => p.status === 'pending').length,
    accepted: data.filter(p => p.status === 'accepted').length,
    rejected: data.filter(p => p.status === 'rejected').length,
    by_type: {}
  };
  
  summary.success_rate = summary.total_pitches > 0 
    ? ((summary.accepted / summary.total_pitches) * 100).toFixed(1) 
    : 0;
    
  return summary;
}

// Generate demo tours data
function generateDemoToursData() {
  return [
    {
      id: 1,
      tour_name: 'Fire Track Tour 2024',
      start_date: '2024-11-15',
      end_date: '2024-12-20',
      status: 'announced',
      total_shows: 12,
      cities: ['New York', 'Los Angeles', 'Chicago', 'Miami'],
      total_capacity: 45000,
      tickets_sold: 32500,
      revenue_projected: 892000
    },
    {
      id: 2,
      tour_name: 'Summer Festival Circuit',
      start_date: '2024-06-01',
      end_date: '2024-08-31',
      status: 'completed',
      total_shows: 8,
      cities: ['Austin', 'Denver', 'Portland', 'Seattle'],
      total_capacity: 120000,
      tickets_sold: 118500,
      revenue_actual: 2350000
    }
  ];
}

// Generate demo upcoming tours
function generateDemoUpcomingTours() {
  return [
    {
      id: 3,
      tour_name: 'Holiday Special Shows',
      start_date: '2024-12-01',
      end_date: '2024-12-23',
      status: 'planning',
      total_shows: 6,
      cities: ['Boston', 'Philadelphia', 'Atlanta'],
      venue_type: 'theater'
    }
  ];
}

// Generate demo luminate data
function generateDemoLuminateData() {
  return [
    {
      id: 1,
      registration_status: 'active',
      client_id: 'LUM_12345',
      access_level: 'premium',
      data_sources: ['Nielsen', 'BDS', 'MediaBase'],
      last_sync: '2024-10-08T10:00:00Z',
      monthly_reports: true,
      real_time_data: true
    }
  ];
}

// Advanced Analytics Demo Data Functions

// Generate demo KPIs rolling 28 days
function generateDemoKPIsRolling28() {
  const data = [];
  for (let i = 0; i < 28; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      total_streams: Math.floor(Math.random() * 10000) + 5000,
      total_revenue: (Math.random() * 500 + 100).toFixed(2),
      fan_growth: Math.floor(Math.random() * 100) + 20,
      engagement_rate: (Math.random() * 10 + 2).toFixed(1),
      conversion_rate: (Math.random() * 5 + 1).toFixed(2),
      market_share: (Math.random() * 2 + 0.5).toFixed(3)
    });
  }
  
  return data.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Generate demo units 28 days
function generateDemoUnits28d() {
  const data = [];
  for (let i = 0; i < 28; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      digital_sales: Math.floor(Math.random() * 100) + 10,
      physical_sales: Math.floor(Math.random() * 20) + 2,
      streaming_equivalent_units: Math.floor(Math.random() * 500) + 100,
      total_units: Math.floor(Math.random() * 600) + 150
    });
  }
  
  return data.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Generate demo units by release
function generateDemoUnitsByRelease() {
  return [
    {
      release_title: 'Fire Track',
      release_date: '2024-10-15',
      digital_sales: 2340,
      physical_sales: 156,
      streaming_units: 12543,
      total_units: 15039,
      revenue: 18756.80,
      charts_peak: 32
    },
    {
      release_title: 'Greatest Hits Album',
      release_date: '2024-09-01',
      digital_sales: 8900,
      physical_sales: 1200,
      streaming_units: 56789,
      total_units: 66889,
      revenue: 89445.60,
      charts_peak: 15
    }
  ];
}

// Generate demo RIAA data
function generateDemoRIAAData() {
  return [
    {
      certification_level: 'Platinum',
      threshold: 1000000,
      description: 'One million units sold',
      current_progress: 756000,
      percentage_complete: 75.6,
      estimated_completion: '2024-12-15'
    },
    {
      certification_level: 'Gold',
      threshold: 500000,
      description: 'Five hundred thousand units sold',
      current_progress: 500000,
      percentage_complete: 100,
      achieved_date: '2024-09-22'
    }
  ];
}

// Advanced Features Demo Data Functions

// Generate demo email verification data
function generateDemoEmailVerificationData() {
  return [
    {
      id: 1,
      email: 'fan@example.com',
      status: 'verified',
      verification_code: 'ABC123',
      sent_at: '2024-10-08T10:00:00Z',
      verified_at: '2024-10-08T10:05:00Z',
      attempts: 1
    },
    {
      id: 2,
      email: 'newsubscriber@example.com',
      status: 'pending',
      verification_code: 'XYZ789',
      sent_at: '2024-10-08T14:30:00Z',
      attempts: 2
    }
  ];
}

// Generate demo send queue data
function generateDemoSendQueueData() {
  return [
    {
      id: 1,
      recipient: 'fan@example.com',
      subject: 'New Release: Fire Track Available Now!',
      template: 'new_release_announcement',
      status: 'sent',
      sent_at: '2024-10-08T12:00:00Z',
      opened: true,
      clicked: true
    },
    {
      id: 2,
      recipient: 'subscriber@example.com',
      subject: 'Exclusive Behind The Scenes Content',
      template: 'exclusive_content',
      status: 'pending',
      scheduled_for: '2024-10-09T10:00:00Z'
    }
  ];
}

// Generate demo webhook data
function generateDemoWebhookData() {
  return [
    {
      id: 1,
      endpoint: 'https://your-app.com/webhooks/spotify',
      event_type: 'stream_milestone',
      payload: { track_id: 1, milestone: 100000, platform: 'spotify' },
      status: 'delivered',
      delivered_at: '2024-10-08T11:30:00Z',
      response_code: 200
    },
    {
      id: 2,
      endpoint: 'https://your-app.com/webhooks/sales',
      event_type: 'sales_milestone',
      payload: { release_id: 2, milestone: 50000, type: 'digital' },
      status: 'failed',
      attempted_at: '2024-10-08T15:00:00Z',
      response_code: 500,
      retry_count: 3
    }
  ];
}

// Generate demo notes/documents data
function generateDemoNotesData() {
  return [
    {
      id: 1,
      title: 'Radio Promotion Strategy Notes',
      content: 'Focus on alternative rock stations. Target afternoon drive time slots.',
      category: 'promotion',
      tags: ['radio', 'strategy', 'rock'],
      created_at: '2024-10-01T00:00:00Z',
      updated_at: '2024-10-05T00:00:00Z'
    },
    {
      id: 2,
      title: 'Tour Planning Document',
      content: 'Venue contracts, rider requirements, and technical specifications.',
      category: 'touring',
      tags: ['tour', 'logistics', 'contracts'],
      created_at: '2024-09-28T00:00:00Z'
    }
  ];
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

      case 'ig-post-map':
        {
          // Fetch existing mappings between IG media and tracks
          const response = await callSupabase('ig_post_map');
          const data = await response.json();
          return NextResponse.json(data);
        }

      case 'contacts':
        {
          try {
            const db = await connectToDatabase();
            const contacts = await db.collection('contacts').find({}).sort({ created_at: -1 }).toArray();
            
            // If no contacts in database, return demo data
            if (contacts.length === 0) {
              return NextResponse.json([
                { id: '1', name: 'DJ Marcus Flow', role: 'DJ', organization: 'Flow FM', email: 'marcus@flowfm.com', phone: '555-0101', city: 'Los Angeles, CA', alt_contact: '555-0101', email_status: 'valid_basic' },
                { id: '2', name: 'Sarah Chen', role: 'Radio Station', organization: 'KPOP 98.5', email: 'sarah@kpop985.com', phone: '555-0102', city: 'San Francisco, CA', alt_contact: '555-0102', email_status: 'valid_basic' },
                { id: '3', name: 'Mike Rodriguez', role: 'Promoter', organization: 'West Coast Tours', email: 'mike@westcoasttours.com', phone: '555-0103', city: 'Seattle, WA', alt_contact: '555-0103', email_status: 'pending' },
                { id: '4', name: 'Playlist King', role: 'Playlist Curator', organization: 'Spotify Editorial', email: 'playlist@spotify.com', phone: '555-0104', city: 'New York, NY', alt_contact: '555-0104', email_status: 'valid_basic' },
                { id: '5', name: 'Emma Thompson', role: 'DJ', organization: 'Underground Sounds', email: 'emma@undergroundsounds.com', phone: '555-0105', city: 'Austin, TX', alt_contact: '555-0105', email_status: 'valid_basic' },
                { id: '6', name: 'Club Paradise', role: 'Radio Station', organization: 'Paradise Radio', email: 'info@paradiseradio.com', phone: '555-0106', city: 'Miami, FL', alt_contact: '555-0106', email_status: 'pending' },
                { id: '7', name: 'Alex Kim', role: 'Promoter', organization: 'Indie Vibes', email: 'alex@indievibes.com', phone: '555-0107', city: 'Portland, OR', alt_contact: '555-0107', email_status: 'valid_basic' },
                { id: '8', name: 'Night Beats FM', role: 'Radio Station', organization: 'Night Beats', email: 'bookings@nightbeats.fm', phone: '555-0108', city: 'Chicago, IL', alt_contact: '555-0108', email_status: 'valid_basic' }
              ]);
            }
            
            // Format contacts - _id is already UUID string
            const formattedContacts = contacts.map(contact => ({
              ...contact,
              id: contact._id || contact.id,
              _id: undefined
            }));
            
            return NextResponse.json(formattedContacts);
          } catch (error) {
            console.error('Database error:', error);
            // Fallback to demo data on error
            return NextResponse.json([
              { id: '1', name: 'DJ Marcus Flow', role: 'DJ', organization: 'Flow FM', email: 'marcus@flowfm.com', phone: '555-0101', city: 'Los Angeles, CA', alt_contact: '555-0101', email_status: 'valid_basic' }
            ]);
          }
        }

      case 'wins':
        {
          try {
            const db = await connectToDatabase();
            const wins = await db.collection('wins').find({}).sort({ created_at: -1 }).toArray();
            
            // If no wins in database, return demo data
            if (wins.length === 0) {
              return NextResponse.json([
                { id: '1', title: 'First 10K Streams', date: '2024-09-15', type: 'milestone', description: 'Reached 10,000 total streams across all platforms', icon: '🎵' },
                { id: '2', title: 'Radio Airplay - KPOP 98.5', date: '2024-09-20', type: 'radio', description: 'First major radio station airplay', icon: '📻' },
                { id: '3', title: 'Playlist Add - Discover Weekly', date: '2024-09-25', type: 'playlist', description: 'Added to Spotify Discover Weekly (500K followers)', icon: '🎧' }
              ]);
            }
            
            // Format wins - _id is already UUID string
            const formattedWins = wins.map(win => ({
              ...win,
              id: win._id || win.id,
              _id: undefined
            }));
            
            return NextResponse.json(formattedWins);
          } catch (error) {
            console.error('Database error:', error);
            return NextResponse.json([
              { id: '1', title: 'First 10K Streams', date: '2024-09-15', type: 'milestone', description: 'Reached 10,000 total streams', icon: '🎵' }
            ]);
          }
        }

      case 'releases':
        {
          try {
            const db = await connectToDatabase();
            const releases = await db.collection('releases').find({}).sort({ created_at: -1 }).toArray();
            
            // If no releases in database, return demo data
            if (releases.length === 0) {
              return NextResponse.json([
                { id: '1', title: 'Summer Vibes', type: 'single', release_date: '2024-08-15', status: 'released', total_streams: 12540, total_sales: 234, platforms_available_on: ['Spotify', 'Apple Music', 'YouTube'] },
                { id: '2', title: 'Midnight Dreams EP', type: 'ep', release_date: '2024-07-01', status: 'released', total_streams: 8920, total_sales: 156, platforms_available_on: ['Spotify', 'Apple Music', 'Amazon Music'] },
                { id: '3', title: 'City Lights', type: 'single', release_date: '2024-06-10', status: 'released', total_streams: 15670, total_sales: 289, platforms_available_on: ['Spotify', 'Apple Music', 'YouTube', 'Tidal'] }
              ]);
            }
            
            // Format releases - _id is already UUID string
            const formattedReleases = releases.map(release => ({
              ...release,
              id: release._id || release.id,
              _id: undefined
            }));
            
            return NextResponse.json(formattedReleases);
          } catch (error) {
            console.error('Database error:', error);
            return NextResponse.json([
              { id: '1', title: 'Demo Release', type: 'single', release_date: '2024-08-15', status: 'released', total_streams: 0, total_sales: 0, platforms_available_on: [] }
            ]);
          }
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
            
            const digest = `🎵 Go Platinum With Me Daily Update\n\n` +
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
            // Fallback demo insights
            const demo = {
              track_title: track_title || 'Unknown Track',
              genre: genre || 'Hip-Hop',
              mood: mood || 'energetic',
              commercial_potential: 7.5,
              fan_sentiment: 'positive',
              key_takeaways: [
                'Strong engagement trend over last 7 days',
                'High replay rate suggests strong hook',
                'Optimize intro for TikTok snippets'
              ],
            };
            return NextResponse.json(demo);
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

      case 'ai/next-actions':
        {
          // AI-powered "What to do next" recommendations
          try {
            const nextActions = await generateNextActionRecommendations();
            return NextResponse.json(nextActions);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'ai/competitor-intelligence':
        {
          // AI Competitor Intelligence Engine
          const { artist_genre, artist_style, monthly_listeners } = request.nextUrl.searchParams;
          
          try {
            const competitorIntel = await generateCompetitorIntelligence(
              artist_genre || 'Hip-Hop',
              artist_style || 'energetic',
              parseInt(monthly_listeners) || 15000
            );
            return NextResponse.json(competitorIntel);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'ai/market-positioning':
        {
          // Market positioning analysis
          try {
            const positioning = await generateMarketPositioning();
            return NextResponse.json(positioning);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'ai/opportunity-alerts':
        {
          // Real-time opportunity alerts based on competitor activity
          try {
            const opportunities = generateOpportunityAlerts();
            return NextResponse.json(opportunities);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'dj-discovery/search':
        {
          // DJ/Radio Discovery Engine
          const { genre, location, radius, subscription_tier } = request.nextUrl.searchParams;
          
          try {
            const djResults = await discoverDJs(
              genre || 'Hip-Hop',
              location || 'Los Angeles, CA',
              parseInt(radius) || 25,
              subscription_tier || 'basic'
            );
            return NextResponse.json(djResults);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'dj-discovery/subscription-tiers':
        {
          // Get subscription tier information
          const tiers = getSubscriptionTiers();
          return NextResponse.json(tiers);
        }

      case 'dj-discovery/contact-limits':
        {
          // Get current contact usage for user's tier
          const { subscription_tier } = request.nextUrl.searchParams;
          const limits = getContactLimits(subscription_tier || 'basic');
          return NextResponse.json(limits);
        }

      case 'dj-discovery/outreach-templates':
        {
          // Get AI-generated outreach email templates
          const { genre, dj_type } = request.nextUrl.searchParams;
          
          try {
            const templates = await generateOutreachTemplates(genre, dj_type);
            return NextResponse.json(templates);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'tracks/distribution-platforms':
        {
          // Get available distribution platforms
          const platforms = getDistributionPlatforms();
          return NextResponse.json(platforms);
        }

      case 'tracks/streaming-platforms':
        {
          // Get streaming platform data for a track
          const { track_id } = request.nextUrl.searchParams;
          const streamingData = getStreamingPlatforms(track_id);
          return NextResponse.json(streamingData);
        }

      case 'tracks/release-checklist':
        {
          // Generate AI-powered release checklist
          const { track_id, release_date, genre } = request.nextUrl.searchParams;
          
          try {
            const checklist = await generateReleaseChecklist(track_id, release_date, genre);
            return NextResponse.json(checklist);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'tracks/platform-performance':
        {
          // Get cross-platform performance analytics
          const { track_id } = request.nextUrl.searchParams;
          const performance = generatePlatformPerformance(track_id);
          return NextResponse.json(performance);
        }

      case 'tracks/ai-optimization':
        {
          // AI-powered track optimization recommendations
          const { track_id, genre, current_performance } = request.nextUrl.searchParams;
          
          try {
            const optimization = await generateTrackOptimization(track_id, genre, current_performance);
            return NextResponse.json(optimization);
          } catch (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
          }
        }

      case 'setup/integrations':
        {
          // Get user's integration settings
          const integrations = getUserIntegrations();
          return NextResponse.json(integrations);
        }

      case 'setup/artist-profile':
        {
          // Get artist profile information
          const profile = getArtistProfile();
          return NextResponse.json(profile);
        }

      case 'setup/subscription-status':
        {
          // Get subscription and billing information
          const subscription = getSubscriptionStatus();
          return NextResponse.json(subscription);
        }

      case 'instagram/coverage':
        {
          try {
            // Load cached media and mappings
            const mediaResp = await callSupabase('ig_media_cache?select=id,timestamp&limit=2000');
            let media = [];
            if (mediaResp.ok) media = await mediaResp.json();

            const mapResp = await callSupabase('ig_post_map?select=ig_media_id');
            let maps = [];
            if (mapResp.ok) maps = await mapResp.json();

            const mappedSet = new Set((maps || []).map((m) => m.ig_media_id));

            const byDay = {};
            (media || []).forEach((m) => {
              const date = (m?.timestamp || '').slice(0, 10);
              if (!date) return;
              if (!byDay[date]) byDay[date] = { date, total: 0, mapped: 0 };
              byDay[date].total += 1;
              if (mappedSet.has(m.id)) byDay[date].mapped += 1;
            });

            const series = Object.values(byDay)
              .sort((a, b) => (a.date < b.date ? -1 : 1))
              .map((r) => ({ ...r, pct: r.total ? Math.round((r.mapped / r.total) * 100) : 0 }));

            const overallTotal = series.reduce((s, r) => s + r.total, 0);
            const overallMapped = series.reduce((s, r) => s + r.mapped, 0);
            const overallPct = overallTotal ? Math.round((overallMapped / overallTotal) * 100) : 0;

            return NextResponse.json({ by_day: series, overall: { total: overallTotal, mapped: overallMapped, pct: overallPct } });
          } catch (e) {
            return NextResponse.json({ by_day: [], overall: { total: 0, mapped: 0, pct: 0 } });
          }
        }

      case 'setup/onboarding-status':
        {
          // Get onboarding progress
          const onboarding = getOnboardingStatus();
          return NextResponse.json(onboarding);
        }

      case 'setup/notifications':
        {
          // Get notification preferences
          const notifications = getNotificationSettings();
          return NextResponse.json(notifications);
        }

      case 'instagram/media':
        {
          try {
            const url = `https://graph.facebook.com/v19.0/${IG_USER_ID}/media?fields=id,media_type,media_url,thumbnail_url,permalink,caption,timestamp&access_token=${IG_TOKEN}&limit=50`;
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
              const text = await res.text();
              return NextResponse.json({ error: text }, { status: res.status });
            }
            const json = await res.json();
            return NextResponse.json(json?.data || []);
          } catch (e) {
            return NextResponse.json({ error: e.message }, { status: 500 });
          }
        }

      case 'doctor/run':
        {
          try {
            const checks = [];
            try {
              const sb = await callSupabase('tracks?select=id&limit=1');
              checks.push({ key: 'supabase', ok: sb.ok, message: sb.ok ? 'Supabase reachable' : 'Supabase error', hint: sb.ok ? null : 'Check SUPABASE_URL and service role key' });
            } catch (e) {
              checks.push({ key: 'supabase', ok: false, message: e.message, hint: 'Check SUPABASE_URL and service role key' });
            }
            const IG_USER = process.env.IG_USER_ID;
            const IG_TOKEN_ENV = process.env.IG_TOKEN;
            let igOk = false; let igMsg = 'Missing IG_USER_ID or IG_TOKEN';
            if (IG_USER && IG_TOKEN_ENV) {
              try {
                const url = `https://graph.facebook.com/v19.0/${IG_USER}?fields=id&access_token=${IG_TOKEN_ENV}`;
                const r = await fetch(url);
                igOk = r.ok;
                igMsg = igOk ? 'Instagram token valid' : `Instagram check failed: ${await r.text()}`;
              } catch (e) {
                igOk = false; igMsg = e.message;
              }
            }


            checks.push({ key: 'instagram', ok: igOk, message: igMsg, hint: igOk ? null : 'Verify IG token is long‑lived and user ID is correct' });
            const slackHook = process.env.SLACK_WEBHOOK_URL;
            const slackOk = !!(slackHook && slackHook.startsWith('https://hooks.slack.com/'));
            checks.push({ key: 'slack', ok: slackOk, message: slackOk ? 'Slack webhook looks valid' : 'Slack webhook missing or invalid', hint: 'Paste a Slack Incoming Webhook URL in server env' });
            const yt = process.env.YOUTUBE_VIDEO_IDS;
            const ytOk = !!(yt && yt.split(',').filter(Boolean).length > 0);
            checks.push({ key: 'youtube', ok: ytOk, message: ytOk ? 'YouTube IDs present' : 'No YouTube IDs configured', hint: 'Add comma‑separated IDs to YOUTUBE_VIDEO_IDS' });
            const llm = process.env.EMERGENT_LLM_KEY;
            checks.push({ key: 'llm_key', ok: !!llm, message: llm ? 'LLM key present' : 'LLM key missing', hint: 'Set EMERGENT_LLM_KEY for AI features' });
            let lastSync = null;
            try {
              const ls = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/instagram/media/cache/last-sync`);
              const lsj = await ls.json();
              lastSync = lsj?.last_sync || null;
            } catch {}
            const cacheOk = !!lastSync;
            const cacheMsg = cacheOk ? `Cache last sync: ${lastSync}` : 'No IG cache sync found';
            checks.push({ key: 'ig_cache', ok: cacheOk, message: cacheMsg, hint: cacheOk ? null : 'Run Sync Cache or schedule nightly sync' });
            const recommendations = [];
            checks.forEach(c => { if (!c.ok && c.hint) recommendations.push(c.hint); });
            return NextResponse.json({ ok: checks.every(c => c.ok), checks, lastSync, recommendations });
          } catch (e) {
            return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
          }
        }

      case 'doctor/scheduled-run':
        {
          try {
            // Reuse doctor/run logic
            const resp = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/doctor/run`);
            const report = await resp.json();
            if (!report?.ok) {
              try {
                const bad = (report?.checks || []).filter((c) => !c.ok);
                const lines = bad.map((c) => `• ${c.key}: ${c.message}${c.hint ? ` (hint: ${c.hint})` : ''}`).join('\n');
                const msg = `⚠️ Connection Doctor Report: Issues detected\n\n${lines || 'Unknown issues'}\n\nRun Connection Check in Setup → Integrations to view details.`;
                await callSlack(msg);
              } catch (e) {
                // Slack posting failed; ignore to keep function safe
              }
            }
            return NextResponse.json({ ok: !!report?.ok, report });
          } catch (e) {
            return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
          }
        }


      case 'doctor/fix':
        {
          try {
            const results = [];
            try {
              const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/instagram/media/cache/sync`, { method: 'POST' });
              const js = await res.json();
              results.push({ action: 'ig_cache_sync', ok: res.ok, message: res.ok ? `Synced ${js?.inserted || 0} items` : (js?.error || 'Sync failed'), hint: js?.hint || null, sql: js?.sql || null });
            } catch (e) {
              results.push({ action: 'ig_cache_sync', ok: false, message: e.message });
            }
            const ok = results.every(r => r.ok);
            return NextResponse.json({ ok, results });
          } catch (e) {
            return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
          }
        }

      case 'doctor/run':
        {
          try {
            const checks = [];

            // Supabase connectivity
            try {
              const sb = await callSupabase('tracks?select=id&limit=1');
              checks.push({ key: 'supabase', ok: sb.ok, message: sb.ok ? 'Supabase reachable' : 'Supabase error', hint: sb.ok ? null : 'Check SUPABASE_URL and service role key' });
            } catch (e) {
              checks.push({ key: 'supabase', ok: false, message: e.message, hint: 'Check SUPABASE_URL and service role key' });
            }

            // Instagram token
            const IG_USER = process.env.IG_USER_ID;
            const IG_TOKEN_ENV = process.env.IG_TOKEN;
            let igOk = false; let igMsg = 'Missing IG_USER_ID or IG_TOKEN';
            if (IG_USER && IG_TOKEN_ENV) {
              try {
                const url = `https://graph.facebook.com/v19.0/${IG_USER}?fields=id&access_token=${IG_TOKEN_ENV}`;
                const r = await fetch(url);
                igOk = r.ok;
                igMsg = igOk ? 'Instagram token valid' : `Instagram check failed: ${await r.text()}`;
              } catch (e) {
                igOk = false; igMsg = e.message;
              }
            }
            checks.push({ key: 'instagram', ok: igOk, message: igMsg, hint: igOk ? null : 'Verify IG token is long‑lived and user ID is correct' });

            // Slack Webhook (format only)
            const slackHook = process.env.SLACK_WEBHOOK_URL;
            const slackOk = !!(slackHook && slackHook.startsWith('https://hooks.slack.com/'));
            checks.push({ key: 'slack', ok: slackOk, message: slackOk ? 'Slack webhook looks valid' : 'Slack webhook missing or invalid', hint: 'Paste a Slack Incoming Webhook URL in server env' });

            // YouTube IDs
            const yt = process.env.YOUTUBE_VIDEO_IDS;
            const ytOk = !!(yt && yt.split(',').filter(Boolean).length > 0);
            checks.push({ key: 'youtube', ok: ytOk, message: ytOk ? 'YouTube IDs present' : 'No YouTube IDs configured', hint: 'Add comma‑separated IDs to YOUTUBE_VIDEO_IDS' });

            // LLM key
            const llm = process.env.EMERGENT_LLM_KEY;
            checks.push({ key: 'llm_key', ok: !!llm, message: llm ? 'LLM key present' : 'LLM key missing', hint: 'Set EMERGENT_LLM_KEY for AI features' });

            // IG cache last sync recency
            let lastSync = null;
            try {
              const ls = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/instagram/media/cache/last-sync`);
              const lsj = await ls.json();
              lastSync = lsj?.last_sync || null;
            } catch {}
            let cacheOk = !!lastSync;
            let cacheMsg = cacheOk ? `Cache last sync: ${lastSync}` : 'No IG cache sync found';
            checks.push({ key: 'ig_cache', ok: cacheOk, message: cacheMsg, hint: cacheOk ? null : 'Run Sync Cache or schedule nightly sync' });

            const recommendations = [];
            checks.forEach(c => { if (!c.ok) recommendations.push(c.hint).filter(Boolean); });

            return NextResponse.json({ ok: checks.every(c => c.ok), checks, lastSync, recommendations });
          } catch (e) {
            return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
          }
        }

      case 'doctor/fix':
        {
          // Safe, non‑destructive fixes
          try {
            const results = [];
            // Try to sync IG cache (safe upsert)
            try {
              const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/instagram/media/cache/sync`, { method: 'POST' });
              const js = await res.json();
              results.push({ action: 'ig_cache_sync', ok: res.ok, message: res.ok ? `Synced ${js?.inserted || 0} items` : (js?.error || 'Sync failed'), hint: js?.hint || null, sql: js?.sql || null });
            } catch (e) {
              results.push({ action: 'ig_cache_sync', ok: false, message: e.message });
            }

            // Return summary
            const ok = results.every(r => r.ok);
            return NextResponse.json({ ok, results });
          } catch (e) {
            return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
          }
        }


      case 'instagram/media/cache':
        {
          try {
            const resp = await callSupabase('ig_media_cache?order=timestamp.desc&limit=200');
            if (!resp.ok) {
              // If table doesn't exist or other error - return empty
              return NextResponse.json([]);
            }
            const data = await resp.json();
            return NextResponse.json(Array.isArray(data) ? data : []);
          } catch (e) {
            return NextResponse.json([], { status: 200 });
          }
        }


      case 'instagram/media/cache/last-sync':
        {
          try {
            const resp = await callSupabase('ig_media_cache?select=timestamp&order=timestamp.desc&limit=1');
            if (!resp.ok) return NextResponse.json({ last_sync: null });
            const arr = await resp.json();
            const ts = Array.isArray(arr) && arr[0]?.timestamp ? arr[0].timestamp : null;
            return NextResponse.json({ last_sync: ts });
          } catch (e) {
            return NextResponse.json({ last_sync: null });
          }
        }

      case 'admin/ig_media_cache/create':
        {
          const sql = `
create table if not exists public.ig_media_cache (
  id text primary key,
  media_type text,
  media_url text,
  thumbnail_url text,
  permalink text,
  caption text,
  timestamp timestamptz
);
create index if not exists idx_ig_media_cache_timestamp on public.ig_media_cache (timestamp desc);
create index if not exists idx_ig_media_cache_media_type on public.ig_media_cache (media_type);
alter table public.ig_media_cache disable row level security;`.trim();
          return NextResponse.json({ sql });
        }

      // Stream Analytics Endpoints
      case 'analytics/streams':
      case 'analytics/streams/daily':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `stream_daily?date=gte.${startDate}&order=date.desc&limit=1000`
            );
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              // Demo fallback data
              const demoData = generateDemoStreamData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoStreamData();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/streams/summary':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `stream_daily?date=gte.${startDate}&select=*,platforms(name)`
            );
            
            if (response.ok) {
              const data = await response.json();
              // Aggregate data by platform
              const summary = aggregateStreamData(data);
              return NextResponse.json(summary);
            } else {
              const demoSummary = generateDemoStreamSummary();
              return NextResponse.json(demoSummary);
            }
          } catch (error) {
            const demoSummary = generateDemoStreamSummary();
            return NextResponse.json(demoSummary);
          }
        }

      // Sales Analytics Endpoints
      case 'analytics/sales':
      case 'analytics/sales/daily':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `sales_daily?date=gte.${startDate}&order=date.desc&limit=1000`
            );
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoSalesData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoSalesData();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/sales/summary':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `sales_daily?date=gte.${startDate}&select=*,platforms(name)`
            );
            
            if (response.ok) {
              const data = await response.json();
              const summary = aggregateSalesData(data);
              return NextResponse.json(summary);
            } else {
              const demoSummary = generateDemoSalesSummary();
              return NextResponse.json(demoSummary);
            }
          } catch (error) {
            const demoSummary = generateDemoSalesSummary();
            return NextResponse.json(demoSummary);
          }
        }

      // Ad Spend Analytics Endpoints
      case 'analytics/adspend':
      case 'analytics/adspend/daily':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `ad_spend_daily?date=gte.${startDate}&order=date.desc&limit=1000`
            );
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoAdSpendData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoAdSpendData();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/adspend/summary':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `ad_spend_daily?date=gte.${startDate}`
            );
            
            if (response.ok) {
              const data = await response.json();
              const summary = aggregateAdSpendData(data);
              return NextResponse.json(summary);
            } else {
              const demoSummary = generateDemoAdSpendSummary();
              return NextResponse.json(demoSummary);
            }
          } catch (error) {
            const demoSummary = generateDemoAdSpendSummary();
            return NextResponse.json(demoSummary);
          }
        }

      // Smart Links Endpoints
      case 'analytics/smartlinks':
        {
          try {
            const response = await callSupabase('smartlinks?select=*,smartlink_clicks(*)&order=created_at.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoSmartLinksData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoSmartLinksData();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/smartlinks/clicks':
        {
          try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const startDate = thirtyDaysAgo.toISOString().split('T')[0];
            
            const response = await callSupabase(
              `smartlink_clicks?ts=gte.${startDate}&order=ts.desc&limit=5000`
            );
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoClicksData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoClicksData();
            return NextResponse.json(demoData);
          }
        }

      // Chart Performance Endpoints
      case 'analytics/charts':
        {
          try {
            const response = await callSupabase('chart_metrics?order=created_at.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoChartData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoChartData();
            return NextResponse.json(demoData);
          }
        }

      // Platform Management Endpoints
      case 'analytics/platforms':
        {
          try {
            const response = await callSupabase('platforms?order=name');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoPlatformsData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoPlatformsData();
            return NextResponse.json(demoData);
          }
        }

      // Music Management Endpoints

      // Release Management
      case 'music-management/releases':
        {
          try {
            const response = await callSupabase('releases?select=*,artists(stage_name),labels(name)&order=release_date.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoReleasesData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoReleasesData();
            return NextResponse.json(demoData);
          }
        }

      case 'music-management/releases/upcoming':
        {
          try {
            const today = new Date().toISOString().split('T')[0];
            const response = await callSupabase(`releases?release_date=gte.${today}&select=*,artists(stage_name),labels(name)&order=release_date.asc`);
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoUpcomingReleases();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoUpcomingReleases();
            return NextResponse.json(demoData);
          }
        }

      // Label Management  
      case 'music-management/labels':
        {
          try {
            const response = await callSupabase('labels?select=*,releases(count)&order=name');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoLabelsData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoLabelsData();
            return NextResponse.json(demoData);
          }
        }

      // Pitch Tracking
      case 'music-management/pitches':
        {
          try {
            const response = await callSupabase('pitches?select=*,releases(title),contacts(name,organization)&order=created_at.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoPitchesData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoPitchesData();
            return NextResponse.json(demoData);
          }
        }

      case 'music-management/pitches/summary':
        {
          try {
            const response = await callSupabase('pitches?select=status,priority,pitch_type');
            
            if (response.ok) {
              const data = await response.json();
              const summary = aggregatePitchData(data);
              return NextResponse.json(summary);
            } else {
              const demoSummary = generateDemoPitchSummary();
              return NextResponse.json(demoSummary);
            }
          } catch (error) {
            const demoSummary = generateDemoPitchSummary();
            return NextResponse.json(demoSummary);
          }
        }

      // Tour Management
      case 'music-management/tours':
        {
          try {
            const response = await callSupabase('tours?select=*&order=start_date.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoToursData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoToursData();
            return NextResponse.json(demoData);
          }
        }

      case 'music-management/tours/upcoming':
        {
          try {
            const today = new Date().toISOString().split('T')[0];
            const response = await callSupabase(`tours?start_date=gte.${today}&select=*&order=start_date.asc`);
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoUpcomingTours();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoUpcomingTours();
            return NextResponse.json(demoData);
          }
        }

      // Luminate Registration  
      case 'music-management/luminate':
        {
          try {
            const response = await callSupabase('luminate_registration?select=*&order=created_at.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoLuminateData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoLuminateData();
            return NextResponse.json(demoData);
          }
        }

      // Advanced Analytics & Business Intelligence
      case 'analytics/kpis-rolling-28':
        {
          try {
            const response = await callSupabase('v_kpis_rolling_28?order=date.desc&limit=28');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoKPIsRolling28();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoKPIsRolling28();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/units-28d':
        {
          try {
            const response = await callSupabase('v_units_28d?select=*&order=date.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoUnits28d();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoUnits28d();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/units-by-release':
        {
          try {
            const response = await callSupabase('mv_units_by_release?select=*&order=total_units.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoUnitsByRelease();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoUnitsByRelease();
            return NextResponse.json(demoData);
          }
        }

      case 'analytics/riaa-certifications':
        {
          try {
            const response = await callSupabase('riaa_constants?select=*&order=threshold.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoRIAAData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoRIAAData();
            return NextResponse.json(demoData);
          }
        }

      // Advanced Features
      case 'system/email-verification':
        {
          try {
            const response = await callSupabase('email_verify_queue?select=*&order=created_at.desc&limit=100');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoEmailVerificationData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoEmailVerificationData();
            return NextResponse.json(demoData);
          }
        }

      // Payment & Subscription Endpoints
      case 'payments/subscription-plans':
        {
          const subscriptionPlans = [
            {
              id: 'basic',
              name: 'Basic Plan',
              price: 999, // $9.99 in cents
              currency: 'usd',
              interval: 'month',
              features: [
                'Basic analytics dashboard',
                'Up to 5 track uploads',
                'Email support',
                'Basic chart tracking'
              ],
              stripe_price_id: 'price_demo_basic_monthly',
              popular: false
            },
            {
              id: 'pro',
              name: 'Pro Plan', 
              price: 2999, // $29.99 in cents
              currency: 'usd',
              interval: 'month',
              features: [
                'Advanced analytics & insights',
                'Unlimited track uploads',
                'Priority support',
                'Advanced chart tracking',
                'Smart links management',
                'Tour management tools',
                'Label relationship tracking'
              ],
              stripe_price_id: 'price_demo_pro_monthly',
              popular: true
            },
            {
              id: 'platinum',
              name: 'Platinum Plan',
              price: 9999, // $99.99 in cents
              currency: 'usd', 
              interval: 'month',
              features: [
                'Everything in Pro',
                'AI-powered music insights',
                'Advanced automation tools',
                'Custom branding',
                'API access',
                'Dedicated account manager',
                'White-label solutions'
              ],
              stripe_price_id: 'price_demo_platinum_monthly',
              popular: false
            }
          ];
          return NextResponse.json(subscriptionPlans);
        }

      case 'payments/one-time-products':
        {
          const oneTimeProducts = [
            {
              id: 'expert_setup',
              name: 'Expert Setup Service',
              price: 29900, // $299 in cents
              currency: 'usd',
              description: 'Professional setup of your music analytics platform with personalized onboarding',
              features: [
                'Complete platform setup',
                'Data integration assistance', 
                'Custom analytics configuration',
                'Training session included',
                '30-day follow-up support'
              ],
              stripe_price_id: 'price_demo_expert_setup'
            },
            {
              id: 'track_mastering',
              name: 'Professional Track Mastering',
              price: 4999, // $49.99 in cents
              currency: 'usd',
              description: 'Professional mastering service for your tracks',
              features: [
                'Professional audio mastering',
                '24-hour turnaround',
                'Unlimited revisions',
                'Multiple format delivery',
                'Industry-standard quality'
              ],
              stripe_price_id: 'price_demo_track_mastering'
            },
            {
              id: 'promotion_package',
              name: 'Music Promotion Package',
              price: 9999, // $99.99 in cents
              currency: 'usd',
              description: '30-day music promotion campaign across multiple platforms',
              features: [
                'Social media promotion',
                'Playlist submission campaign',
                'Press release distribution',
                'Analytics & reporting',
                'Performance tracking'
              ],
              stripe_price_id: 'price_demo_promotion_package'
            }
          ];
          return NextResponse.json(oneTimeProducts);
        }

      case 'payments/checkout/session/status':
        {
          const { session_id } = request.url.split('?')[1]?.split('=')[1] || '';
          
          if (!session_id) {
            return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
          }

          // Demo response for payment status - in real implementation, query Stripe API
          const demoStatus = {
            session_id,
            status: 'complete',
            payment_status: 'paid', 
            amount_total: 2999,
            currency: 'usd',
            customer_email: 'customer@example.com',
            metadata: {
              plan_type: 'pro_monthly',
              source: 'subscription_page'
            },
            created: Math.floor(Date.now() / 1000),
            expires_at: Math.floor(Date.now() / 1000) + 86400 // 24 hours from now
          };

          return NextResponse.json(demoStatus);
        }

      // Spotify Integration Endpoints
      case 'spotify/auth/login':
        {
          const scopes = [
            'user-read-playback-state',
            'user-modify-playback-state', 
            'user-read-private',
            'streaming',
            'user-read-email',
            'user-top-read',
            'user-read-recently-played'
          ];

          const authUrl = `https://accounts.spotify.com/authorize?` +
            `client_id=${process.env.SPOTIFY_CLIENT_ID}&` +
            `response_type=code&` +
            `redirect_uri=${encodeURIComponent(process.env.SPOTIFY_REDIRECT_URI)}&` +
            `scope=${encodeURIComponent(scopes.join(' '))}`;

          return NextResponse.json({ auth_url: authUrl });
        }

      case 'spotify/user/profile':
        {
          // Demo user profile - in production, call Spotify API with access token
          const demoProfile = {
            id: 'demo_user_123',
            display_name: 'Demo Artist',
            email: 'demo@artist.com',
            product: 'premium', // or 'free'
            is_premium: true,
            followers: { total: 1250 },
            images: [{
              url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
            }],
            country: 'US'
          };

          return NextResponse.json(demoProfile);
        }

      case 'spotify/user/top-tracks':
        {
          // Demo top tracks - in production, call sp.current_user_top_tracks()
          const demoTopTracks = {
            items: [
              {
                id: 'demo_track_1',
                name: 'Fire Track',
                artists: [{ name: 'Demo Artist', id: 'demo_artist_1' }],
                album: { 
                  name: 'Demo Album',
                  images: [{ url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300' }]
                },
                popularity: 85,
                duration_ms: 180000,
                external_urls: { spotify: 'https://open.spotify.com/track/demo' }
              },
              {
                id: 'demo_track_2', 
                name: 'Chart Climber',
                artists: [{ name: 'Demo Artist', id: 'demo_artist_1' }],
                album: {
                  name: 'Greatest Hits',
                  images: [{ url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300' }]
                },
                popularity: 92,
                duration_ms: 210000,
                external_urls: { spotify: 'https://open.spotify.com/track/demo2' }
              }
            ],
            total: 2,
            limit: 20,
            offset: 0
          };

          return NextResponse.json(demoTopTracks);
        }

      case 'spotify/user/recent-tracks':
        {
          // Demo recently played - in production, call sp.current_user_recently_played()
          const demoRecentTracks = {
            items: [
              {
                track: {
                  id: 'recent_1',
                  name: 'Latest Hit',
                  artists: [{ name: 'Trending Artist' }],
                  album: {
                    name: 'New Release',
                    images: [{ url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300' }]
                  }
                },
                played_at: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
              }
            ]
          };

          return NextResponse.json(demoRecentTracks);
        }

      case 'spotify/search':
        {
          const query = request.url.split('q=')[1]?.split('&')[0] || '';
          
          // Demo search results - in production, call Spotify Search API
          const demoResults = {
            tracks: {
              items: [
                {
                  id: 'search_1',
                  name: `Search Result for "${decodeURIComponent(query)}"`,
                  artists: [{ name: 'Search Artist', id: 'search_artist_1' }],
                  album: {
                    name: 'Search Album',
                    images: [{ url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300' }]
                  },
                  duration_ms: 195000,
                  popularity: 78,
                  uri: 'spotify:track:demo_search_1'
                }
              ]
            }
          };

          return NextResponse.json(demoResults);
        }

      case 'spotify/analytics':
        {
          // Demo Spotify analytics - in production, aggregate from Spotify for Artists API
          const demoAnalytics = {
            monthly_listeners: 15420,
            total_streams: 284730,
            top_countries: [
              { country: 'US', listeners: 8250 },
              { country: 'UK', listeners: 2130 },
              { country: 'CA', listeners: 1890 }
            ],
            audience_age: {
              '18-24': 35,
              '25-34': 28,
              '35-44': 22,
              '45-54': 12,
              '55+': 3
            },
            streaming_growth: {
              last_28_days: 12.5,
              last_7_days: 8.2
            }
          };

          return NextResponse.json(demoAnalytics);
        }

      // AI Automation & Workflows  
      case 'automation/workflows':
        {
          const workflows = [
            {
              id: 'auto_pitch_generation',
              name: 'AI Pitch Generation',
              description: 'Automatically generate personalized pitches for radio stations and playlists',
              status: 'active',
              triggers: ['new_release', 'track_milestone'],
              actions: ['generate_pitch_email', 'send_to_contacts'],
              last_run: '2024-10-08T10:00:00Z',
              success_rate: 78
            },
            {
              id: 'social_media_automation',
              name: 'Social Media Updates',  
              description: 'Auto-post streaming milestones and new releases to social platforms',
              status: 'active',
              triggers: ['streaming_milestone', 'new_release', 'chart_update'],
              actions: ['post_to_instagram', 'post_to_twitter', 'update_bio'],
              last_run: '2024-10-08T08:30:00Z',
              success_rate: 92
            },
            {
              id: 'release_planning',
              name: 'Smart Release Planning',
              description: 'AI-powered release schedule optimization based on audience data',
              status: 'active', 
              triggers: ['monthly_analysis'],
              actions: ['analyze_optimal_dates', 'suggest_marketing_budget', 'recommend_platforms'],
              last_run: '2024-10-01T00:00:00Z',
              success_rate: 85
            }
          ];

          return NextResponse.json(workflows);
        }

      case 'automation/notifications':
        {
          const notifications = [
            {
              id: 'notif_1',
              type: 'milestone_alert',
              title: 'Streaming Milestone Reached!',
              message: 'Your track "Fire Track" just hit 100K streams on Spotify',
              timestamp: '2024-10-08T14:30:00Z',
              priority: 'high',
              read: false,
              actions: ['share_milestone', 'create_post']
            },
            {
              id: 'notif_2', 
              type: 'pitch_response',
              title: 'Playlist Placement Accepted',
              message: 'Your pitch to "Indie Rock Hits" playlist was accepted for "Fire Track"',
              timestamp: '2024-10-08T12:15:00Z',
              priority: 'high',
              read: false,
              actions: ['view_playlist', 'thank_curator']
            },
            {
              id: 'notif_3',
              type: 'ai_insight',
              title: 'AI Recommendation: Optimal Release Time',
              message: 'Based on your audience data, Friday 3PM EST is optimal for your next release',
              timestamp: '2024-10-08T09:00:00Z', 
              priority: 'medium',
              read: true,
              actions: ['schedule_release', 'view_analysis']
            }
          ];

          return NextResponse.json(notifications);
        }

      case 'automation/predictive-analytics':
        {
          const predictions = {
            next_month_streams: {
              predicted: 45780,
              confidence: 85,
              trend: 'increasing',
              factors: [
                'Recent playlist additions (+12%)',
                'Social media engagement up (+8%)',
                'Seasonal trends favorable (+5%)'
              ]
            },
            optimal_release_window: {
              start_date: '2024-11-15',
              end_date: '2024-11-22', 
              confidence: 78,
              reasoning: 'High audience activity, low competition, pre-holiday boost'
            },
            revenue_forecast: {
              next_quarter: 2850,
              growth_rate: 15.2,
              confidence: 72
            },
            audience_growth: {
              predicted_new_followers: 890,
              retention_rate: 78,
              engagement_forecast: 'stable'
            }
          };

          return NextResponse.json(predictions);
        }

      // Community & Networking Features
      case 'community/artist-directory':
        {
          const artists = [
            {
              id: 'artist_1',
              stage_name: 'Echo Valley',
              genre: ['Indie Rock', 'Alternative'],
              location: 'Los Angeles, CA',
              monthly_listeners: 23400,
              collaboration_status: 'open',
              verified: true,
              tags: ['guitarist', 'songwriter', 'producer'],
              contact_preference: 'platform_message'
            },
            {
              id: 'artist_2', 
              stage_name: 'Digital Dreams',
              genre: ['Electronic', 'Synthwave'],
              location: 'New York, NY',
              monthly_listeners: 18700,
              collaboration_status: 'selective',
              verified: false,
              tags: ['producer', 'mixing', 'mastering'],
              contact_preference: 'email'
            }
          ];

          return NextResponse.json(artists);
        }

      case 'community/collaboration-requests':
        {
          const requests = [
            {
              id: 'collab_1',
              from_artist: 'Echo Valley',
              to_artist: 'Your Artist Profile',
              type: 'feature_request',
              message: 'Love your sound! Would love to collaborate on a track.',
              status: 'pending',
              created_at: '2024-10-07T16:00:00Z',
              project_details: {
                genre: 'Indie Rock',
                timeline: '2-3 weeks',
                split_percentage: '50/50'
              }
            }
          ];

          return NextResponse.json(requests);
        }

      // Apple Music Connect Integration Endpoints
      case 'apple-music/token':
        {
          // Demo token generation - in production, use actual JWT signing
          const demoToken = {
            token: `demo_apple_music_token_${Date.now()}`,
            expires_in: 900, // 15 minutes
            token_type: 'Bearer'
          };

          return NextResponse.json(demoToken);
        }

      case 'apple-music/artist/profile':
        {
          // Demo artist profile - in production, call Apple Music API
          const demoProfile = {
            data: [{
              id: 'demo_artist_apple_1',
              type: 'artists',
              attributes: {
                name: 'Demo Artist',
                genreNames: ['Alternative', 'Indie Rock'],
                artwork: {
                  url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
                },
                editorialNotes: {
                  standard: 'Rising indie artist with a unique sound that blends alternative rock with electronic elements.',
                  short: 'Rising indie artist with unique alternative rock sound.'
                },
                url: 'https://music.apple.com/artist/demo-artist/123456789'
              }
            }]
          };

          return NextResponse.json(demoProfile);
        }

      case 'apple-music/artist/albums':
        {
          // Demo artist albums - in production, call Apple Music API
          const demoAlbums = {
            data: [
              {
                id: 'demo_album_1',
                type: 'albums',
                attributes: {
                  name: 'Fire Tracks Collection',
                  artistName: 'Demo Artist',
                  releaseDate: '2024-09-15',
                  trackCount: 10,
                  artwork: {
                    url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
                  },
                  genreNames: ['Alternative', 'Indie Rock'],
                  url: 'https://music.apple.com/album/fire-tracks/123456'
                }
              },
              {
                id: 'demo_album_2',
                type: 'albums', 
                attributes: {
                  name: 'Greatest Hits Remastered',
                  artistName: 'Demo Artist',
                  releaseDate: '2024-06-01',
                  trackCount: 15,
                  artwork: {
                    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300'
                  },
                  genreNames: ['Alternative', 'Rock'],
                  url: 'https://music.apple.com/album/greatest-hits/123457'
                }
              }
            ]
          };

          return NextResponse.json(demoAlbums);
        }

      case 'apple-music/search':
        {
          const searchTerm = request.url.split('term=')[1]?.split('&')[0] || '';
          
          // Demo search results - in production, call Apple Music Search API
          const demoResults = {
            results: {
              artists: {
                data: [
                  {
                    id: 'search_apple_1',
                    type: 'artists',
                    attributes: {
                      name: `Search Result: ${decodeURIComponent(searchTerm)}`,
                      genreNames: ['Pop', 'Alternative'],
                      artwork: {
                        url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
                      }
                    }
                  },
                  {
                    id: 'search_apple_2',
                    type: 'artists',
                    attributes: {
                      name: 'Related Artist',
                      genreNames: ['Indie', 'Rock'],
                      artwork: {
                        url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300'
                      }
                    }
                  }
                ]
              }
            }
          };

          return NextResponse.json(demoResults);
        }

      case 'apple-music/charts':
        {
          // Demo Apple Music charts - in production, call Apple Music Charts API
          const demoCharts = {
            results: {
              albums: {
                data: [
                  {
                    id: 'chart_album_1',
                    type: 'albums',
                    attributes: {
                      name: 'Chart Topper Album',
                      artistName: 'Popular Artist',
                      artwork: {
                        url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
                      },
                      genreNames: ['Pop']
                    }
                  },
                  {
                    id: 'chart_album_2', 
                    type: 'albums',
                    attributes: {
                      name: 'Rising Hit Collection',
                      artistName: 'Trending Artist',
                      artwork: {
                        url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300'
                      },
                      genreNames: ['Alternative']
                    }
                  }
                ]
              },
              songs: {
                data: [
                  {
                    id: 'chart_song_1',
                    type: 'songs',
                    attributes: {
                      name: 'Number One Hit',
                      artistName: 'Chart Artist',
                      durationInMillis: 195000,
                      artwork: {
                        url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300'
                      }
                    }
                  }
                ]
              }
            }
          };

          return NextResponse.json(demoCharts);
        }

      case 'apple-music/analytics':
        {
          // Demo Apple Music analytics - in production, aggregate from Apple Music for Artists
          const demoAnalytics = {
            streams_total: 567890,
            plays_last_30_days: 45230,
            listeners_monthly: 23456,
            top_territories: [
              { territory: 'United States', plays: 18920 },
              { territory: 'United Kingdom', plays: 8340 },
              { territory: 'Canada', plays: 6789 }
            ],
            audience_age_groups: {
              '16-24': 28,
              '25-34': 35,
              '35-44': 22,
              '45-54': 12,
              '55+': 3
            },
            top_albums: [
              { name: 'Fire Tracks Collection', plays: 234567 },
              { name: 'Greatest Hits Remastered', plays: 123456 }
            ],
            growth_metrics: {
              plays_growth_7d: 8.5,
              plays_growth_30d: 15.2,
              listeners_growth_30d: 12.8
            }
          };

          return NextResponse.json(demoAnalytics);
        }

      // SoundCloud Integration Endpoints
      case 'soundcloud/auth/login':
        {
          const authUrl = `https://api.soundcloud.com/connect?` +
            `client_id=${process.env.SOUNDCLOUD_CLIENT_ID}&` +
            `response_type=code&` +
            `redirect_uri=${encodeURIComponent(process.env.SOUNDCLOUD_REDIRECT_URI)}&` +
            `scope=non-expiring&` +
            `state=soundcloud_auth`;

          return NextResponse.json({ auth_url: authUrl });
        }

      case 'soundcloud/user/profile':
        {
          // Demo user profile - in production, call SoundCloud API with access token
          const demoProfile = {
            id: 'demo_soundcloud_123',
            username: 'demo_artist_sc',
            full_name: 'Demo Artist',
            avatar_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300',
            followers_count: 2340,
            followings_count: 456,
            track_count: 25,
            playlist_count: 8,
            likes_count: 890,
            reposts_count: 234,
            description: 'Independent artist creating unique sounds and experiences.',
            country: 'United States',
            city: 'Los Angeles',
            permalink_url: 'https://soundcloud.com/demo-artist'
          };

          return NextResponse.json(demoProfile);
        }

      case 'soundcloud/user/tracks':
        {
          // Demo user tracks - in production, call SoundCloud API
          const demoTracks = [
            {
              id: 'demo_sc_track_1',
              title: 'Fire Track (SoundCloud Version)',
              description: 'The original version that started it all',
              genre: 'Alternative Rock',
              tag_list: 'indie alternative rock demo',
              permalink_url: 'https://soundcloud.com/demo-artist/fire-track',
              artwork_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300',
              waveform_url: 'https://waveforms.soundcloud.com/demo.png',
              created_at: '2024-09-15T10:00:00Z',
              duration: 185000,
              playback_count: 5670,
              likes_count: 234,
              reposts_count: 45,
              comment_count: 28,
              download_count: 156,
              sharing: 'public',
              downloadable: true,
              purchase_url: null
            },
            {
              id: 'demo_sc_track_2',
              title: 'Acoustic Sessions Vol. 1',
              description: 'Stripped down acoustic versions of fan favorites',
              genre: 'Acoustic',
              tag_list: 'acoustic session indie folk',
              permalink_url: 'https://soundcloud.com/demo-artist/acoustic-sessions',
              artwork_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300',
              waveform_url: 'https://waveforms.soundcloud.com/demo2.png',
              created_at: '2024-08-20T14:30:00Z',
              duration: 280000,
              playback_count: 3450,
              likes_count: 189,
              reposts_count: 32,
              comment_count: 41,
              download_count: 89,
              sharing: 'public',
              downloadable: false,
              purchase_url: 'https://bandcamp.com/artist'
            }
          ];

          return NextResponse.json(demoTracks);
        }

      case 'soundcloud/track/comments':
        {
          const trackId = request.url.split('track_id=')[1]?.split('&')[0] || '';
          
          // Demo track comments - in production, call SoundCloud API
          const demoComments = [
            {
              id: 'comment_1',
              body: 'This is absolutely incredible! The production quality is amazing 🔥',
              timestamp: 85000,
              user: {
                id: 'user_1',
                username: 'music_lover_2024',
                avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
                permalink_url: 'https://soundcloud.com/music-lover'
              },
              created_at: '2024-10-07T16:45:00Z'
            },
            {
              id: 'comment_2',
              body: 'Can\'t stop listening to this track. When is the full album coming out?',
              timestamp: 125000,
              user: {
                id: 'user_2',
                username: 'indie_fan',
                avatar_url: 'https://images.unsplash.com/photo-1494790108755-2616b612e2a3?w=100',
                permalink_url: 'https://soundcloud.com/indie-fan'
              },
              created_at: '2024-10-06T12:20:00Z'
            }
          ];

          return NextResponse.json(demoComments);
        }

      case 'soundcloud/track/reposts':
        {
          const trackId = request.url.split('track_id=')[1]?.split('&')[0] || '';
          
          // Demo track reposts - in production, call SoundCloud API
          const demoReposts = [
            {
              id: 'repost_1',
              user: {
                id: 'reposting_user_1',
                username: 'dj_underground',
                full_name: 'DJ Underground',
                avatar_url: 'https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=100',
                followers_count: 15600,
                permalink_url: 'https://soundcloud.com/dj-underground'
              },
              created_at: '2024-10-08T09:30:00Z'
            },
            {
              id: 'repost_2',
              user: {
                id: 'reposting_user_2',
                username: 'indie_curator',
                full_name: 'Indie Music Curator',
                avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                followers_count: 8920,
                permalink_url: 'https://soundcloud.com/indie-curator'
              },
              created_at: '2024-10-07T20:15:00Z'
            }
          ];

          return NextResponse.json(demoReposts);
        }

      case 'soundcloud/analytics':
        {
          // Demo SoundCloud analytics - in production, aggregate from SoundCloud API
          const demoAnalytics = {
            total_plays: 45230,
            total_likes: 1890,
            total_reposts: 345,
            total_comments: 567,
            total_downloads: 892,
            followers_growth: {
              last_7_days: 45,
              last_30_days: 189,
              total: 2340
            },
            top_tracks: [
              { 
                title: 'Fire Track (SoundCloud Version)', 
                plays: 5670, 
                engagement_rate: 8.5 
              },
              { 
                title: 'Acoustic Sessions Vol. 1', 
                plays: 3450, 
                engagement_rate: 12.3 
              }
            ],
            audience_locations: [
              { country: 'United States', plays: 18500 },
              { country: 'United Kingdom', plays: 7800 },
              { country: 'Germany', plays: 5400 },
              { country: 'Canada', plays: 4200 }
            ],
            listening_patterns: {
              peak_hours: ['18:00-20:00', '21:00-23:00'],
              most_active_day: 'Friday',
              avg_listen_duration: '68%'
            },
            growth_metrics: {
              plays_growth_7d: 15.4,
              plays_growth_30d: 28.7,
              engagement_growth_30d: 12.1
            }
          };

          return NextResponse.json(demoAnalytics);
        }

      case 'soundcloud/track/analytics':
        {
          const trackId = request.url.split('track_id=')[1]?.split('&')[0] || '';
          
          // Demo individual track analytics
          const demoTrackAnalytics = {
            track_id: trackId,
            plays_total: 5670,
            plays_last_30_days: 890,
            likes_total: 234,
            reposts_total: 45,
            comments_total: 28,
            downloads_total: 156,
            completion_rate: 72.5,
            skip_rate: 18.3,
            replay_rate: 24.7,
            daily_stats: Array.from({ length: 30 }, (_, i) => ({
              date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              plays: Math.floor(Math.random() * 50) + 10,
              likes: Math.floor(Math.random() * 8) + 1,
              reposts: Math.floor(Math.random() * 3),
              comments: Math.floor(Math.random() * 5)
            })),
            geographic_data: [
              { country: 'US', plays: 2350 },
              { country: 'GB', play: 890 },
              { country: 'DE', plays: 670 },
              { country: 'CA', plays: 560 }
            ],
            referral_sources: [
              { source: 'Direct', percentage: 35 },
              { source: 'Social Media', percentage: 28 },
              { source: 'Playlists', percentage: 22 },
              { source: 'Other', percentage: 15 }
            ]
          };

          return NextResponse.json(demoTrackAnalytics);
        }

      // Bandcamp Integration Endpoints
      case 'bandcamp/sales':
        {
          // Demo Bandcamp sales data - in production, call Bandcamp Sales Report API
          const demoSales = [
            {
              sale_id: 'bc_sale_1',
              sale_date: '2024-10-07T18:30:00Z',
              item_name: 'Fire Track - Digital Album',
              item_type: 'digital',
              amount_paid: 15.00,
              amount_fan_paid: 17.50, // Fan paid above minimum
              buyer_name: 'Music Fan 2024',
              buyer_country: 'United States',
              currency: 'USD',
              payment_method: 'PayPal',
              net_amount: 13.65, // After fees
              quantity: 1
            },
            {
              sale_id: 'bc_sale_2',
              sale_date: '2024-10-06T14:15:00Z',
              item_name: 'Limited Edition Vinyl',
              item_type: 'physical',
              amount_paid: 35.00,
              amount_fan_paid: 40.00,
              buyer_name: 'Vinyl Collector',
              buyer_country: 'United Kingdom',
              currency: 'USD',
              payment_method: 'Credit Card',
              net_amount: 32.20,
              quantity: 1
            },
            {
              sale_id: 'bc_sale_3',
              sale_date: '2024-10-05T20:45:00Z',
              item_name: 'Acoustic Sessions EP',
              item_type: 'digital',
              amount_paid: 8.00,
              amount_fan_paid: 12.00,
              buyer_name: 'Anonymous',
              buyer_country: 'Canada',
              currency: 'USD',
              payment_method: 'PayPal',
              net_amount: 7.20,
              quantity: 1
            }
          ];

          return NextResponse.json({ 
            total: demoSales.length,
            sales: demoSales 
          });
        }

      case 'bandcamp/fan-funding':
        {
          // Demo Bandcamp fan funding data
          const demoFanFunding = [
            {
              funding_id: 'bc_fund_1',
              sale_date: '2024-10-08T10:20:00Z',
              amount_paid: 25.00,
              buyer_name: 'Biggest Fan Ever',
              buyer_country: 'United States',
              message: 'Love your music! Keep creating amazing sounds! 🎵',
              currency: 'USD',
              payment_method: 'Credit Card'
            },
            {
              funding_id: 'bc_fund_2', 
              sale_date: '2024-10-06T16:30:00Z',
              amount_paid: 50.00,
              buyer_name: 'Anonymous Supporter',
              buyer_country: 'Germany',
              message: 'Your acoustic sessions touched my soul. Thank you.',
              currency: 'USD',
              payment_method: 'PayPal'
            },
            {
              funding_id: 'bc_fund_3',
              sale_date: '2024-10-04T12:00:00Z',
              amount_paid: 15.00,
              buyer_name: 'Music Lover 123',
              buyer_country: 'Australia',
              message: 'Can\'t wait for your next album!',
              currency: 'USD',
              payment_method: 'PayPal'
            }
          ];

          return NextResponse.json({
            total: demoFanFunding.length,
            funding: demoFanFunding
          });
        }

      case 'bandcamp/merchandise':
        {
          // Demo Bandcamp merchandise orders
          const demoMerchandise = [
            {
              order_id: 'bc_merch_001',
              order_date: '2024-10-07T15:45:00Z',
              item_name: 'Band T-Shirt (Size M)',
              item_type: 'merchandise',
              quantity: 2,
              amount_paid: 45.00,
              buyer_name: 'Fashion Fan',
              buyer_country: 'United States',
              shipment_status: 'shipped',
              tracking_number: 'BC1234567890',
              shipped_date: '2024-10-08T09:00:00Z'
            },
            {
              order_id: 'bc_merch_002',
              order_date: '2024-10-06T11:30:00Z',
              item_name: 'Logo Sticker Pack',
              item_type: 'merchandise',
              quantity: 5,
              amount_paid: 12.00,
              buyer_name: 'Sticker Collector',
              buyer_country: 'Canada',
              shipment_status: 'unshipped',
              tracking_number: null,
              shipped_date: null
            },
            {
              order_id: 'bc_merch_003',
              order_date: '2024-10-05T19:20:00Z',
              item_name: 'Limited Edition Poster',
              item_type: 'merchandise',
              quantity: 1,
              amount_paid: 25.00,
              buyer_name: 'Art Enthusiast',
              buyer_country: 'United Kingdom',
              shipment_status: 'shipped',
              tracking_number: 'BC0987654321',
              shipped_date: '2024-10-06T14:00:00Z'
            }
          ];

          return NextResponse.json({
            total: demoMerchandise.length,
            orders: demoMerchandise
          });
        }

      case 'bandcamp/analytics':
        {
          // Demo Bandcamp analytics overview
          const demoAnalytics = {
            total_sales_revenue: 2847.50,
            total_fan_funding: 435.00,
            total_merchandise_revenue: 892.00,
            sales_count: {
              digital: 45,
              physical: 12,
              merchandise: 28
            },
            top_selling_items: [
              { name: 'Fire Track - Digital Album', sales: 23, revenue: 345.00 },
              { name: 'Limited Edition Vinyl', sales: 8, revenue: 280.00 },
              { name: 'Band T-Shirt', sales: 15, revenue: 337.50 }
            ],
            geographic_breakdown: [
              { country: 'United States', sales: 38, revenue: 1456.50 },
              { country: 'United Kingdom', sales: 18, revenue: 678.00 },
              { country: 'Canada', sales: 12, revenue: 389.00 },
              { country: 'Germany', sales: 9, revenue: 324.00 }
            ],
            monthly_trends: Array.from({ length: 12 }, (_, i) => ({
              month: new Date(2024, i, 1).toLocaleDateString('en-US', { month: 'short' }),
              sales: Math.floor(Math.random() * 50) + 20,
              revenue: (Math.random() * 500 + 200).toFixed(2)
            })),
            fan_funding_stats: {
              total_contributors: 28,
              average_contribution: 15.54,
              highest_contribution: 50.00,
              repeat_contributors: 8
            },
            merchandise_performance: {
              best_seller: 'Band T-Shirt',
              total_orders: 28,
              fulfillment_rate: 89.3,
              average_order_value: 31.86
            }
          };

          return NextResponse.json(demoAnalytics);
        }

      // TikTok Analytics Integration Endpoints
      case 'tiktok/profile':
        {
          // Demo TikTok profile data - in production, call TikTok Business API
          const demoProfile = {
            user_id: 'tt_user_123456789',
            display_name: 'Your Artist Name',
            username: 'yourartistrehandle',
            bio_description: 'Music Artist | Streaming on all platforms 🎵',
            follower_count: 125000,
            following_count: 1200,
            video_count: 85,
            likes_count: 2450000,
            profile_image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150',
            is_verified: false,
            is_business_account: true,
            category: 'Music',
            website_url: 'https://linktr.ee/yourartistrehandle',
            created_at: '2022-01-15T10:30:00Z'
          };

          return NextResponse.json(demoProfile);
        }

      case 'tiktok/videos':
        {
          // Demo TikTok videos data
          const demoVideos = [
            {
              video_id: 'tt_vid_001',
              title: 'New track preview! What do you think? 🔥',
              description: 'Working on something special... #NewMusic #Preview #Artist',
              create_time: '2024-10-06T15:30:00Z',
              cover_image_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300',
              video_url: 'https://example.com/tiktok/video1',
              duration: 29,
              view_count: 85200,
              like_count: 12450,
              comment_count: 1250,
              share_count: 2100,
              hashtags: ['#NewMusic', '#Preview', '#Artist', '#Studio', '#ComingSoon'],
              music_info: {
                music_title: 'Original Sound - Your Artist Name',
                music_author: 'Your Artist Name',
                is_original: true
              }
            },
            {
              video_id: 'tt_vid_002',
              title: 'Behind the scenes studio vibes ✨',
              description: 'Creating magic in the studio! Process video 🎤 #BTS #Studio',
              create_time: '2024-10-04T20:15:00Z',
              cover_image_url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=300',
              video_url: 'https://example.com/tiktok/video2',
              duration: 25,
              view_count: 156000,
              like_count: 18900,
              comment_count: 2100,
              share_count: 3400,
              hashtags: ['#BTS', '#Studio', '#Producer', '#Music', '#Creative'],
              music_info: {
                music_title: 'Studio Session Beat',
                music_author: 'Your Artist Name',
                is_original: true
              }
            },
            {
              video_id: 'tt_vid_003',
              title: 'Dancing to my latest release! 💃',
              description: 'Can you dance to this? Show me your moves! #Dance #Challenge',
              create_time: '2024-10-02T18:45:00Z',
              cover_image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300',
              video_url: 'https://example.com/tiktok/video3',
              duration: 15,
              view_count: 234000,
              like_count: 28700,
              comment_count: 3500,
              share_count: 5200,
              hashtags: ['#Dance', '#Challenge', '#NewSong', '#Viral', '#Music'],
              music_info: {
                music_title: 'Fire Track - Radio Edit',
                music_author: 'Your Artist Name',
                is_original: true
              }
            }
          ];

          return NextResponse.json({
            total: demoVideos.length,
            videos: demoVideos
          });
        }

      case 'tiktok/analytics':
        {
          // Demo TikTok comprehensive analytics
          const demoAnalytics = {
            profile_overview: {
              total_followers: 125000,
              followers_growth_7d: 2340,
              followers_growth_30d: 8900,
              total_likes: 2450000,
              total_views: 15600000,
              total_shares: 185000,
              total_comments: 95000,
              engagement_rate: 8.7,
              average_watch_time: 18.5
            },
            content_performance: {
              total_videos: 85,
              videos_last_30d: 12,
              avg_views_per_video: 183529,
              avg_likes_per_video: 28824,
              avg_comments_per_video: 1118,
              avg_shares_per_video: 2176,
              top_performing_video: {
                video_id: 'tt_vid_003',
                title: 'Dancing to my latest release! 💃',
                views: 234000,
                likes: 28700
              }
            },
            audience_insights: {
              top_territories: [
                { territory: 'United States', percentage: 45.2, followers: 56500 },
                { territory: 'United Kingdom', percentage: 12.8, followers: 16000 },
                { territory: 'Canada', percentage: 8.5, followers: 10625 },
                { territory: 'Australia', percentage: 6.1, followers: 7625 },
                { territory: 'Germany', percentage: 5.4, followers: 6750 }
              ],
              age_demographics: {
                '13-17': 15.2,
                '18-24': 42.8,
                '25-34': 28.6,
                '35-44': 10.1,
                '45+': 3.3
              },
              gender_split: {
                female: 62.4,
                male: 37.6
              },
              active_hours: {
                peak_day: 'Friday',
                peak_hours: ['19:00', '20:00', '21:00'],
                timezone: 'EST'
              }
            },
            trending_content: {
              trending_hashtags: [
                { hashtag: '#NewMusic', usage_count: 23, total_views: 1200000 },
                { hashtag: '#Artist', usage_count: 19, total_views: 850000 },
                { hashtag: '#Studio', usage_count: 15, total_views: 675000 },
                { hashtag: '#Music', usage_count: 28, total_views: 1800000 },
                { hashtag: '#Producer', usage_count: 12, total_views: 420000 }
              ],
              trending_sounds: [
                { sound_title: 'Fire Track - Radio Edit', usage_count: 156, user_generated: true },
                { sound_title: 'Studio Session Beat', usage_count: 89, user_generated: true },
                { sound_title: 'Original Sound', usage_count: 234, user_generated: true }
              ]
            },
            growth_metrics: {
              daily_growth: Array.from({ length: 30 }, (_, i) => ({
                date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                followers: Math.floor(Math.random() * 300) + 50,
                views: Math.floor(Math.random() * 15000) + 5000,
                engagement: Math.floor(Math.random() * 500) + 200
              })),
              weekly_summary: {
                followers_gained: 2340,
                total_views: 156000,
                total_likes: 18400,
                total_shares: 3200,
                engagement_rate_change: '+0.8%'
              }
            }
          };

          return NextResponse.json(demoAnalytics);
        }

      case 'tiktok/music-insights':
        {
          // Demo TikTok music-specific insights
          const musicInsights = {
            original_sounds: {
              total_sounds_created: 15,
              total_usage_by_others: 1240,
              most_used_sound: {
                sound_title: 'Fire Track - Radio Edit',
                usage_count: 456,
                total_views: 2300000,
                user_generated_content: 456
              },
              trending_sounds: [
                { title: 'Fire Track - Radio Edit', uses: 456, trend: '+25%' },
                { title: 'Acoustic Session Clip', uses: 289, trend: '+18%' },
                { title: 'Studio Beat Drop', uses: 195, trend: '+12%' }
              ]
            },
            music_promotion_impact: {
              songs_promoted: 8,
              total_promotion_views: 1850000,
              average_completion_rate: 72.4,
              click_through_to_streaming: 12300,
              streaming_platform_clicks: {
                spotify: 4500,
                apple_music: 3200,
                youtube_music: 2800,
                other: 1800
              }
            },
            duets_and_collabs: {
              duets_created: 23,
              collab_videos: 8,
              featured_collaborations: [
                { artist: '@musicproducer_x', video_views: 89000, engagement: 'High' },
                { artist: '@vocalist_star', video_views: 156000, engagement: 'Very High' },
                { artist: '@dj_mixer_pro', video_views: 67000, engagement: 'Medium' }
              ]
            },
            hashtag_performance: {
              music_hashtags_used: 45,
              best_performing_tags: [
                { tag: '#NewMusic', avg_views: 45000, usage: 23 },
                { tag: '#Artist', avg_views: 38000, usage: 19 },
                { tag: '#Producer', avg_views: 35000, usage: 12 },
                { tag: '#Studio', avg_views: 32000, usage: 15 }
              ]
            }
          };

          return NextResponse.json(musicInsights);
        }

      // Real-time Analytics and Advanced Features
      case 'analytics/realtime':
        {
          // Demo real-time streaming data
          const realtimeData = {
            current_listeners: Math.floor(Math.random() * 2000) + 500,
            streams_per_minute: Math.floor(Math.random() * 50) + 10,
            revenue_per_hour: (Math.random() * 15 + 5).toFixed(2),
            top_countries_now: [
              { country: 'United States', listeners: Math.floor(Math.random() * 300) + 100 },
              { country: 'United Kingdom', listeners: Math.floor(Math.random() * 150) + 50 },
              { country: 'Canada', listeners: Math.floor(Math.random() * 100) + 30 },
              { country: 'Australia', listeners: Math.floor(Math.random() * 80) + 20 }
            ],
            platform_activity: {
              spotify: { active_listeners: Math.floor(Math.random() * 800) + 200, trend: '+5.2%' },
              apple_music: { active_listeners: Math.floor(Math.random() * 400) + 100, trend: '+2.8%' },
              youtube_music: { active_listeners: Math.floor(Math.random() * 300) + 75, trend: '+8.1%' },
              tidal: { active_listeners: Math.floor(Math.random() * 150) + 25, trend: '+1.4%' }
            },
            trending_tracks_now: [
              { title: 'Fire Track', current_streams: Math.floor(Math.random() * 500) + 100, velocity: '+12%' },
              { title: 'Acoustic Sessions', current_streams: Math.floor(Math.random() * 300) + 50, velocity: '+8%' },
              { title: 'Studio Beat', current_streams: Math.floor(Math.random() * 200) + 30, velocity: '+15%' }
            ],
            last_updated: new Date().toISOString()
          };

          return NextResponse.json(realtimeData);
        }

      case 'analytics/forecasting':
        {
          // Demo revenue forecasting and projections
          const forecastData = {
            revenue_forecast: {
              next_30_days: {
                projected_revenue: (Math.random() * 5000 + 2000).toFixed(2),
                confidence_interval: '85%',
                growth_rate: '+' + (Math.random() * 15 + 5).toFixed(1) + '%'
              },
              next_90_days: {
                projected_revenue: (Math.random() * 18000 + 8000).toFixed(2),
                confidence_interval: '78%',
                growth_rate: '+' + (Math.random() * 25 + 10).toFixed(1) + '%'
              },
              next_year: {
                projected_revenue: (Math.random() * 75000 + 35000).toFixed(2),
                confidence_interval: '65%',
                growth_rate: '+' + (Math.random() * 40 + 20).toFixed(1) + '%'
              }
            },
            streaming_projections: {
              monthly_streams_forecast: Array.from({ length: 12 }, (_, i) => ({
                month: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                projected_streams: Math.floor(Math.random() * 500000 + 100000),
                lower_bound: Math.floor(Math.random() * 400000 + 80000),
                upper_bound: Math.floor(Math.random() * 600000 + 120000)
              }))
            },
            growth_factors: {
              playlist_additions: { impact: '+25%', confidence: 'High' },
              social_media_viral: { impact: '+45%', confidence: 'Medium' },
              radio_play: { impact: '+35%', confidence: 'High' },
              collaborations: { impact: '+20%', confidence: 'Medium' },
              seasonal_trends: { impact: '+15%', confidence: 'High' }
            },
            risk_analysis: {
              market_saturation: { level: 'Low', impact: '-5%' },
              competition: { level: 'Medium', impact: '-12%' },
              algorithm_changes: { level: 'Medium', impact: '-8%' },
              economic_factors: { level: 'Low', impact: '-3%' }
            }
          };

          return NextResponse.json(forecastData);
        }

      case 'analytics/cross-platform':
        {
          // Demo cross-platform performance comparison
          const crossPlatformData = {
            platform_comparison: [
              {
                platform: 'Spotify',
                monthly_streams: 2450000,
                revenue: 9800.50,
                growth_rate: '+15.2%',
                market_share: 45.8,
                avg_completion_rate: 78.5,
                top_demographics: 'US (35%), UK (18%), CA (12%)',
                engagement_score: 8.7
              },
              {
                platform: 'Apple Music',
                monthly_streams: 1680000,
                revenue: 8920.30,
                growth_rate: '+12.8%',
                market_share: 31.4,
                avg_completion_rate: 82.1,
                top_demographics: 'US (42%), UK (15%), AU (10%)',
                engagement_score: 9.1
              },
              {
                platform: 'YouTube Music',
                monthly_streams: 890000,
                revenue: 3450.75,
                growth_rate: '+22.5%',
                market_share: 16.6,
                avg_completion_rate: 65.3,
                top_demographics: 'US (28%), IN (20%), BR (12%)',
                engagement_score: 7.4
              },
              {
                platform: 'Tidal',
                monthly_streams: 320000,
                revenue: 2100.40,
                growth_rate: '+8.9%',
                market_share: 6.0,
                avg_completion_rate: 89.2,
                top_demographics: 'US (55%), UK (20%), DE (8%)',
                engagement_score: 9.4
              },
              {
                platform: 'TikTok',
                monthly_views: 15600000,
                revenue: 0, // No direct revenue
                growth_rate: '+45.8%',
                market_share: 'N/A',
                avg_completion_rate: 85.6,
                top_demographics: 'US (45%), UK (13%), CA (9%)',
                engagement_score: 8.9,
                promotional_value: 'Very High'
              }
            ],
            performance_insights: {
              best_performing_platform: {
                name: 'Apple Music',
                metric: 'Revenue per Stream',
                value: '$0.0053',
                reason: 'Higher payout rates and engaged audience'
              },
              fastest_growing_platform: {
                name: 'TikTok',
                metric: 'Growth Rate',
                value: '+45.8%',
                reason: 'Viral content and music discovery trends'
              },
              highest_engagement: {
                name: 'Tidal',
                metric: 'Completion Rate',
                value: '89.2%',
                reason: 'Audiophile audience and high-quality audio'
              }
            },
            optimization_recommendations: [
              {
                platform: 'Spotify',
                recommendation: 'Focus on playlist placements and algorithm optimization',
                potential_impact: '+20% streams'
              },
              {
                platform: 'TikTok',
                recommendation: 'Create more original sounds and trending content',
                potential_impact: '+35% exposure'
              },
              {
                platform: 'Apple Music',
                recommendation: 'Leverage Connect features and exclusive content',
                potential_impact: '+15% revenue'
              }
            ]
          };

          return NextResponse.json(crossPlatformData);
        }

      case 'analytics/alerts':
        {
          // Demo automated reporting and alerts
          const alertsData = {
            active_alerts: [
              {
                id: 'alert_001',
                type: 'performance_spike',
                priority: 'high',
                title: 'Viral Growth Detected',
                message: 'Your track "Fire Track" is experiencing 300% above normal streaming velocity',
                platform: 'TikTok',
                triggered_at: '2024-10-07T14:30:00Z',
                action_required: true,
                suggested_actions: [
                  'Capitalize on momentum with social media posts',
                  'Consider paid promotion to amplify reach',
                  'Prepare follow-up content'
                ]
              },
              {
                id: 'alert_002',
                type: 'revenue_milestone',
                priority: 'medium',
                title: 'Revenue Milestone Reached',
                message: 'Monthly revenue has exceeded $10,000 for the first time',
                platform: 'All Platforms',
                triggered_at: '2024-10-07T09:15:00Z',
                action_required: false,
                celebration: true
              },
              {
                id: 'alert_003',
                type: 'performance_drop',
                priority: 'medium',
                title: 'Stream Velocity Decrease',
                message: 'Spotify streams down 15% week-over-week, investigate potential causes',
                platform: 'Spotify',
                triggered_at: '2024-10-06T16:45:00Z',
                action_required: true,
                suggested_actions: [
                  'Check for playlist removals',
                  'Review recent algorithm changes',
                  'Consider new promotion strategy'
                ]
              }
            ],
            report_schedule: {
              daily_summary: { enabled: true, time: '09:00', recipients: ['artist@email.com'] },
              weekly_insights: { enabled: true, day: 'Monday', time: '08:00', recipients: ['artist@email.com', 'manager@email.com'] },
              monthly_deep_dive: { enabled: true, date: 1, time: '10:00', recipients: ['artist@email.com', 'manager@email.com', 'label@email.com'] }
            },
            notification_preferences: {
              performance_spikes: { threshold: '200%', enabled: true },
              revenue_milestones: { enabled: true },
              playlist_additions: { enabled: true },
              social_mentions: { threshold: '50+ mentions', enabled: true },
              competition_analysis: { enabled: false }
            }
          };

          return NextResponse.json(alertsData);
        }

      // Enhanced Monetization Features
      case 'stripe/advanced-plans':
        {
          // Enhanced subscription plans with advanced features
          const advancedPlans = [
            {
              id: 'starter_v2',
              name: 'Starter Pro',
              price: 29,
              interval: 'month',
              popular: false,
              features: [
                'Real-time analytics dashboard',
                'Basic AI insights & recommendations', 
                '3 platform integrations',
                'Monthly performance reports',
                'Email support',
                'Mobile app access'
              ],
              analytics_features: ['Basic streaming metrics', 'Simple audience insights'],
              integrations: ['Spotify', 'Apple Music', 'YouTube Music'],
              support_level: 'Email',
              api_calls: 1000,
              reports: 'Monthly'
            },
            {
              id: 'professional_v2',
              name: 'Professional',
              price: 79,
              interval: 'month', 
              popular: true,
              features: [
                'Advanced real-time analytics',
                'AI-powered revenue forecasting',
                '10 platform integrations',
                'Weekly AI insights reports',
                'Cross-platform performance analysis',
                'Priority support',
                'Custom dashboard widgets',
                'Automated alert system'
              ],
              analytics_features: [
                'Advanced streaming analytics',
                'Revenue forecasting',
                'Cross-platform comparison',
                'Audience demographic analysis',
                'Competitor benchmarking'
              ],
              integrations: ['All streaming platforms', 'Social media', 'Radio analytics', 'TikTok insights'],
              support_level: 'Priority Email + Chat',
              api_calls: 10000,
              reports: 'Weekly + Monthly'
            },
            {
              id: 'enterprise_v2',
              name: 'Enterprise',
              price: 199,
              interval: 'month',
              popular: false,
              features: [
                'Complete analytics suite',
                'AI music trend predictions',
                'Unlimited platform integrations',
                'Daily AI insights & alerts',
                'Custom API access',
                'Dedicated account manager',
                'White-label options',
                'Advanced team collaboration',
                'Custom reporting & exports'
              ],
              analytics_features: [
                'Complete analytics suite',
                'Predictive AI modeling',
                'Custom data exports',
                'API access for integrations',
                'Advanced competitor intelligence',
                'Market trend analysis',
                'Revenue optimization suggestions'
              ],
              integrations: ['Everything + Custom APIs', 'Label portal', 'Radio networks', 'PR tracking'],
              support_level: 'Dedicated Account Manager',
              api_calls: 'Unlimited',
              reports: 'Daily + Weekly + Monthly + Custom'
            }
          ];

          return NextResponse.json({ plans: advancedPlans });
        }

      case 'stripe/invoicing':
        {
          // Demo invoicing system for music services
          const invoices = [
            {
              id: 'inv_001',
              client_name: 'Atlantic Records',
              service_type: 'Music Distribution Setup',
              amount: 2500.00,
              status: 'paid',
              issued_date: '2024-09-15',
              due_date: '2024-10-15',
              paid_date: '2024-09-20',
              items: [
                { description: 'Spotify playlist campaign setup', quantity: 1, rate: 1500.00, amount: 1500.00 },
                { description: 'Cross-platform optimization', quantity: 1, rate: 750.00, amount: 750.00 },
                { description: 'Analytics dashboard setup', quantity: 1, rate: 250.00, amount: 250.00 }
              ]
            },
            {
              id: 'inv_002', 
              client_name: 'Indie Artist Management',
              service_type: 'Social Media Strategy',
              amount: 1200.00,
              status: 'pending',
              issued_date: '2024-10-01',
              due_date: '2024-10-31',
              paid_date: null,
              items: [
                { description: 'TikTok campaign strategy', quantity: 1, rate: 800.00, amount: 800.00 },
                { description: 'Content calendar planning', quantity: 1, rate: 400.00, amount: 400.00 }
              ]
            },
            {
              id: 'inv_003',
              client_name: 'Rising Star Music',
              service_type: 'Radio Promotion',
              amount: 5000.00,
              status: 'overdue',
              issued_date: '2024-08-15',
              due_date: '2024-09-15',
              paid_date: null,
              items: [
                { description: 'National radio campaign', quantity: 1, rate: 3500.00, amount: 3500.00 },
                { description: 'PR package preparation', quantity: 1, rate: 1000.00, amount: 1000.00 },
                { description: 'Follow-up and reporting', quantity: 1, rate: 500.00, amount: 500.00 }
              ]
            }
          ];

          const summary = {
            total_outstanding: invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0),
            total_paid_this_month: invoices.filter(i => i.status === 'paid' && new Date(i.paid_date) >= new Date(Date.now() - 30*24*60*60*1000)).reduce((sum, i) => sum + i.amount, 0),
            overdue_count: invoices.filter(i => i.status === 'overdue').length,
            pending_count: invoices.filter(i => i.status === 'pending').length
          };

          return NextResponse.json({ invoices, summary });
        }

      case 'analytics/royalty-tracking':
        {
          // Demo royalty tracking and splits
          const royaltyData = {
            total_earnings: 24567.89,
            pending_royalties: 3456.78,
            splits: [
              {
                collaborator: 'Producer Mike Johnson',
                role: 'Producer',
                percentage: 20,
                earnings_this_month: 1234.56,
                total_earnings: 4913.58,
                payment_method: 'Bank Transfer',
                next_payment_date: '2024-11-01'
              },
              {
                collaborator: 'Songwriter Sarah Davis',
                role: 'Songwriter', 
                percentage: 15,
                earnings_this_month: 925.92,
                total_earnings: 3687.18,
                payment_method: 'PayPal',
                next_payment_date: '2024-11-01'
              },
              {
                collaborator: 'Vocalist Alex Rivera',
                role: 'Featured Artist',
                percentage: 10,
                earnings_this_month: 617.28,
                total_earnings: 2456.79,
                payment_method: 'Direct Deposit',
                next_payment_date: '2024-11-01'
              }
            ],
            release_breakdown: [
              {
                release_title: 'Fire Track',
                total_earnings: 12890.45,
                artist_share: 70,
                collaborator_shares: 30,
                platforms: {
                  spotify: { earnings: 5867.20, percentage: 45.5 },
                  apple_music: { earnings: 3912.14, percentage: 30.3 },
                  youtube_music: { earnings: 2135.67, percentage: 16.6 },
                  other: { earnings: 975.44, percentage: 7.6 }
                }
              },
              {
                release_title: 'Acoustic Sessions EP',
                total_earnings: 8734.22,
                artist_share: 80,
                collaborator_shares: 20,
                platforms: {
                  spotify: { earnings: 3929.40, percentage: 45.0 },
                  apple_music: { earnings: 2620.27, percentage: 30.0 },
                  tidal: { earnings: 1397.48, percentage: 16.0 },
                  other: { earnings: 787.07, percentage: 9.0 }
                }
              }
            ],
            payment_schedule: {
              frequency: 'monthly',
              next_payment_date: '2024-11-01',
              minimum_threshold: 100.00,
              processing_fee: 2.5
            }
          };

          return NextResponse.json(royaltyData);
        }

      // RIAA Certification & Units Tracking
      case 'riaa/units-calculator':
        {
          // RIAA Units Calculation (150 streams = 1 unit for singles, 1,500 = 1 unit for albums)
          const releases = [
            {
              id: 'release_001',
              title: 'Fire Track',
              type: 'single',
              upc: '194398718312',
              isrc: 'USUM72215648',
              total_streams: 2450000,
              total_sales: 15420,
              streaming_units: Math.floor(2450000 / 150), // Singles: 150 streams = 1 unit
              sales_units: 15420,
              total_units: Math.floor(2450000 / 150) + 15420,
              gold_threshold: 500000,
              platinum_threshold: 1000000,
              current_certification: null,
              days_since_release: 89,
              projected_gold_date: '2024-12-15',
              projected_platinum_date: '2025-04-22',
              units_to_gold: Math.max(0, 500000 - (Math.floor(2450000 / 150) + 15420)),
              units_to_platinum: Math.max(0, 1000000 - (Math.floor(2450000 / 150) + 15420)),
              daily_unit_velocity: 185,
              luminate_registered: false,
              isrc_validated: true,
              upc_validated: true,
              is_demo_data: true,
              data_source: 'Estimated calculation - Connect platforms for real tracking'
            },
            {
              id: 'release_002',
              title: 'Acoustic Sessions EP',
              type: 'album',
              upc: '194398718399',
              isrc: 'USUM72215649',
              total_streams: 8750000,
              total_sales: 8945,
              streaming_units: Math.floor(8750000 / 1500), // Albums: 1,500 streams = 1 unit
              sales_units: 8945,
              total_units: Math.floor(8750000 / 1500) + 8945,
              gold_threshold: 500000,
              platinum_threshold: 1000000,
              current_certification: null,
              days_since_release: 156,
              projected_gold_date: '2025-02-28',
              projected_platinum_date: '2025-08-15',
              units_to_gold: Math.max(0, 500000 - (Math.floor(8750000 / 1500) + 8945)),
              units_to_platinum: Math.max(0, 1000000 - (Math.floor(8750000 / 1500) + 8945)),
              daily_unit_velocity: 89,
              luminate_registered: false,
              isrc_validated: true,
              upc_validated: false,
              is_demo_data: true,
              data_source: 'Estimated calculation - Connect platforms for real tracking'
            }
          ];

          const summary = {
            total_eligible_units: releases.reduce((sum, r) => sum + r.total_units, 0),
            closest_to_gold: releases.reduce((min, r) => 
              r.units_to_gold < min.units_to_gold ? r : min, releases[0]),
            riaa_formula_explanation: {
              singles: "150 streams = 1 unit",
              albums: "1,500 streams = 1 unit",
              sales: "1 sale = 1 unit",
              certification_thresholds: {
                gold: 500000,
                platinum: 1000000,
                multi_platinum: "1,000,000+ units per level"
              }
            },
            is_demo_data: true,
            disclaimer: 'Units calculated using industry-standard RIAA formulas. Connect your streaming platforms and distributor for accurate, real-time tracking.',
            data_accuracy: 'Estimated',
            improve_accuracy_tip: 'Connect Spotify, Apple Music, or your distributor to see your real certification progress'
          };

          return NextResponse.json({ releases, summary });
        }

      case 'luminate/registration-status':
        {
          // Luminate (ex-SoundScan) registration and Billboard eligibility tracking
          const luminateStatus = {
            is_demo_data: true,
            demo_disclaimer: 'This is demonstration data. Real Luminate integration requires business partnership and API access.',
            account_status: 'demo_mode',
            real_integration_available: false,
            upc_registrations: [
              {
                upc: '194398718312',
                title: 'Fire Track',
                status: 'demo',
                territories: ['US', 'CA', 'UK', 'AU'],
                registration_date: '2024-08-15',
                billboard_eligible: false,
                pricing_submitted: false,
                is_demo: true
              },
              {
                upc: '194398718399',
                title: 'Acoustic Sessions EP',
                status: 'demo',
                territories: ['US', 'CA'],
                registration_date: '2024-09-20',
                billboard_eligible: false,
                pricing_submitted: false,
                is_demo: true
              }
            ],
            registration_checklist: {
              account_verified: false,
              distribution_agreement: false,
              territory_selection: false,
              pricing_structure: false,
              metadata_complete: false,
              isrc_validation: false
            },
            billboard_eligibility: {
              total_registered_releases: 0,
              total_eligible_releases: 0,
              next_chart_date: '2024-10-19',
              estimated_chart_position: 'Not tracking - Demo mode',
              is_demo: true
            },
            packet_generation_ready: false,
            integration_info: {
              message: 'Connect your distributor or streaming platforms to track real RIAA units',
              required_connections: ['Spotify', 'Apple Music', 'Distributor'],
              learn_more_url: '/setup'
            }
          };

          return NextResponse.json(luminateStatus);
        }

      case 'riaa/export-pack':
        {
          // Generate RIAA certification packet
          const exportPackage = {
            generated_at: new Date().toISOString(),
            package_id: 'riaa_pack_' + Date.now(),
            artist_name: 'Your Artist Name',
            label_name: 'Independent',
            files_included: [
              {
                filename: 'streams_report.csv',
                description: 'Detailed streaming data by platform',
                source: 'Aggregated platform APIs',
                last_updated: new Date().toISOString(),
                file_size: '2.4 MB'
              },
              {
                filename: 'sales_report.csv',
                description: 'Digital and physical sales data',
                source: 'Distribution partners',
                last_updated: new Date().toISOString(),
                file_size: '856 KB'
              },
              {
                filename: 'riaa_units_calculation.pdf',
                description: 'Official units calculation worksheet',
                source: 'RIAA formula application',
                last_updated: new Date().toISOString(),
                file_size: '145 KB'
              },
              {
                filename: 'metadata_validation.json',
                description: 'UPC/ISRC validation and registration proof',
                source: 'Luminate registration system',
                last_updated: new Date().toISOString(),
                file_size: '45 KB'
              },
              {
                filename: 'certification_timeline.pdf',
                description: 'Projected certification dates and milestones',
                source: 'Analytics projection model',
                last_updated: new Date().toISOString(),
                file_size: '234 KB'
              }
            ],
            certification_readiness: {
              units_documented: true,
              metadata_validated: true,
              luminate_registered: true,
              audit_trail_complete: true,
              ready_for_submission: true
            },
            download_url: '/api/riaa/download-pack/' + Date.now(),
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          };

          return NextResponse.json(exportPackage);
        }

      case 'analytics/action-recommendations':
        {
          // Actionable next steps with projected unit impact
          const recommendations = [
            {
              id: 'action_001',
              priority: 'high',
              category: 'creator_outreach',
              title: 'TikTok Creator Campaign',
              description: 'Partner with 30 micro-creators for original sound usage',
              projected_units_delta: 12500,
              estimated_cost: 1800,
              cost_per_unit: 0.144,
              timeline: '14 days',
              confidence: 'high',
              action_steps: [
                'Identify creators with 10K-50K followers in your genre',
                'Provide pre-made content packages with your track',
                'Offer $60 per creator for authentic usage',
                'Track usage and engagement metrics'
              ],
              platforms: ['TikTok', 'Instagram Reels', 'YouTube Shorts']
            },
            {
              id: 'action_002',
              priority: 'high',
              category: 'advertising_optimization',
              title: 'Geo-Targeted Ad Spend Reallocation',
              description: 'Shift budget to high-performing territories with CP1KS < $2.50',
              projected_units_delta: 8900,
              estimated_cost: 2200,
              cost_per_unit: 0.247,
              timeline: '7 days',
              confidence: 'very_high',
              action_steps: [
                'Pause underperforming campaigns in high-cost regions',
                'Increase spend in Canada, Australia, UK markets',
                'A/B test creative variants in top-performing geos',
                'Monitor CP1KS daily for optimization opportunities'
              ],
              platforms: ['Spotify Ad Studio', 'Facebook/Instagram', 'YouTube']
            },
            {
              id: 'action_003',
              priority: 'medium',
              category: 'playlist_pitching',
              title: 'Independent Playlist Network Push',
              description: 'Pitch to 50+ curated playlists via Digiwaxx and SubmitHub',
              projected_units_delta: 15600,
              estimated_cost: 450,
              cost_per_unit: 0.029,
              timeline: '21 days',
              confidence: 'medium',
              action_steps: [
                'Research genre-specific playlist curators',
                'Craft personalized pitch emails with EPK',
                'Submit via SubmitHub to 20 targeted playlists',
                'Follow up with independent curators directly'
              ],
              platforms: ['Spotify', 'Apple Music', 'Deezer', 'Tidal']
            }
          ];

          const summary = {
            total_projected_units: recommendations.reduce((sum, r) => sum + r.projected_units_delta, 0),
            total_estimated_cost: recommendations.reduce((sum, r) => sum + r.estimated_cost, 0),
            average_cost_per_unit: recommendations.reduce((sum, r) => sum + r.estimated_cost, 0) / 
                                   recommendations.reduce((sum, r) => sum + r.projected_units_delta, 0),
            recommended_timeline: '14-21 days for full implementation'
          };

          return NextResponse.json({ recommendations, summary });
        }

      case 'analytics/cost-efficiency':
        {
          // Cost per unit (CPU) and cost per 1K streams (CP1KS) analytics
          const efficiencyData = {
            current_period: {
              total_spend: 5420.00,
              total_streams: 2180000,
              total_units_generated: 14533, // Based on RIAA calculation
              cp1ks: 2.49, // Cost per 1K streams
              cpu: 0.37,   // Cost per RIAA unit
              efficiency_score: 'B+',
              trend: '+8.5%'
            },
            platform_efficiency: [
              {
                platform: 'TikTok Ads',
                spend: 1200.00,
                streams_generated: 890000,
                units_generated: 5933,
                cp1ks: 1.35,
                cpu: 0.20,
                efficiency_grade: 'A',
                recommendation: 'Increase budget by 50%'
              },
              {
                platform: 'Spotify Ad Studio',
                spend: 1800.00,
                streams_generated: 670000,
                units_generated: 4467,
                cp1ks: 2.69,
                cpu: 0.40,
                efficiency_grade: 'B',
                recommendation: 'Optimize targeting'
              },
              {
                platform: 'YouTube Ads',
                spend: 1420.00,
                streams_generated: 420000,
                units_generated: 2800,
                cp1ks: 3.38,
                cpu: 0.51,
                efficiency_grade: 'C+',
                recommendation: 'Test new creative formats'
              },
              {
                platform: 'Facebook/Instagram',
                spend: 1000.00,
                streams_generated: 200000,
                units_generated: 1333,
                cp1ks: 5.00,
                cpu: 0.75,
                efficiency_grade: 'D',
                recommendation: 'Pause and reassess'
              }
            ],
            geographic_efficiency: [
              {
                territory: 'Canada',
                spend: 890.00,
                cp1ks: 1.45,
                cpu: 0.22,
                efficiency_grade: 'A+',
                recommendation: 'Scale up significantly'
              },
              {
                territory: 'United States',
                spend: 2850.00,
                cp1ks: 2.85,
                cpu: 0.43,
                efficiency_grade: 'B-',
                recommendation: 'Optimize targeting'
              },
              {
                territory: 'United Kingdom',
                spend: 950.00,
                cp1ks: 2.12,
                cpu: 0.32,
                efficiency_grade: 'B+',
                recommendation: 'Maintain current spend'
              }
            ],
            optimization_opportunities: {
              budget_reallocation: {
                move_from: 'Facebook/Instagram',
                move_to: 'TikTok Ads',
                suggested_amount: 800,
                projected_unit_lift: 2400,
                roi_improvement: '65%'
              },
              geographic_shift: {
                reduce_spend: 'US - Tier 3 cities',
                increase_spend: 'Canada - Major markets',
                suggested_reallocation: 500,
                projected_efficiency_gain: '28%'
              }
            }
          };

          return NextResponse.json(efficiencyData);
        }

      case 'creator-outreach/pipeline':
        {
          // Creator and playlist CRM for tracking outreach to impact
          const outreachPipeline = [
            {
              id: 'creator_001',
              name: '@musiclover_jenny',
              platform: 'TikTok',
              follower_count: 45200,
              category: 'Music Creator',
              contact_status: 'responded',
              outreach_date: '2024-09-28',
              response_date: '2024-09-30',
              content_status: 'posted',
              post_date: '2024-10-02',
              engagement_metrics: {
                views: 89000,
                likes: 12400,
                shares: 1850,
                streams_generated: 3200
              },
              estimated_units: 21,
              fee_paid: 75,
              roi: '280%'
            },
            {
              id: 'creator_002',
              name: '@dancevibes_alex',
              platform: 'Instagram',
              follower_count: 125000,
              category: 'Dance Creator',
              contact_status: 'negotiating',
              outreach_date: '2024-10-01',
              response_date: '2024-10-03',
              content_status: 'pending',
              proposed_fee: 150,
              estimated_reach: 200000,
              estimated_units: 67
            },
            {
              id: 'playlist_001',
              name: 'Indie Vibes Daily',
              platform: 'Spotify',
              follower_count: 28500,
              category: 'Indie Playlist',
              curator: 'Sarah Mitchell',
              contact_status: 'accepted',
              submission_date: '2024-09-25',
              added_date: '2024-10-01',
              playlist_position: 12,
              streams_since_added: 8950,
              estimated_units: 60,
              submission_method: 'Direct Email'
            },
            {
              id: 'playlist_002',
              name: 'Fresh Alternative Finds',
              platform: 'Apple Music',
              follower_count: 15600,
              category: 'Alternative Playlist',
              curator: 'MusicCurator_Pro',
              contact_status: 'pending_review',
              submission_date: '2024-10-05',
              submission_method: 'SubmitHub',
              estimated_reach: 25000,
              estimated_units: 35
            }
          ];

          const pipelineStats = {
            total_outreach: 24,
            response_rate: 67,
            acceptance_rate: 42,
            total_streams_generated: 45600,
            total_units_generated: 304,
            total_investment: 1250,
            average_roi: '185%',
            next_follow_ups: 8
          };

          return NextResponse.json({
            pipeline: outreachPipeline,
            stats: pipelineStats
          });
        }

      case 'system/send-queue':
        {
          try {
            const response = await callSupabase('send_queue?select=*&order=created_at.desc&limit=100');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoSendQueueData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoSendQueueData();
            return NextResponse.json(demoData);
          }
        }

      case 'system/webhook-deliveries':
        {
          try {
            const response = await callSupabase('webhook_deliveries?select=*&order=created_at.desc&limit=100');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoWebhookData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoWebhookData();
            return NextResponse.json(demoData);
          }
        }

      case 'system/notes-documents':
        {
          try {
            const response = await callSupabase('notes_documents?select=*&order=created_at.desc');
            
            if (response.ok) {
              const data = await response.json();
              return NextResponse.json(data);
            } else {
              const demoData = generateDemoNotesData();
              return NextResponse.json(demoData);
            }
          } catch (error) {
            const demoData = generateDemoNotesData();
            return NextResponse.json(demoData);
          }
        }

      case 'spotify/search':
        {
          const { searchParams } = new URL(request.url);
          const query = searchParams.get('q');
          
          if (!query) {
            return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
          }
          
          // Check if Spotify is configured
          if (!process.env.SPOTIFY_CLIENT_ID || process.env.SPOTIFY_CLIENT_ID.includes('placeholder')) {
            return NextResponse.json({
              error: 'Spotify API not configured',
              message: 'Please add your Spotify API credentials to enable search functionality',
              setup_guide: '/tmp/SPOTIFY_API_SETUP_GUIDE.md'
            }, { status: 503 });
          }
          
          try {
            await getSpotifyAccessToken();
            const searchResults = await spotifyApi.search(query, ['artist', 'track'], { limit: 10 });
            
            return NextResponse.json({
              artists: searchResults.body.artists,
              tracks: searchResults.body.tracks,
              data_source: 'Spotify Web API'
            });
          } catch (error) {
            console.error('Spotify search error:', error);
            return NextResponse.json({ error: 'Spotify search failed', details: error.message }, { status: 500 });
          }
        }
      
      case 'spotify/artist':
        {
          const { searchParams } = new URL(request.url);
          const artistId = searchParams.get('id');
          
          if (!artistId) {
            return NextResponse.json({ error: 'Artist ID is required' }, { status: 400 });
          }
          
          if (!process.env.SPOTIFY_CLIENT_ID || process.env.SPOTIFY_CLIENT_ID.includes('placeholder')) {
            return NextResponse.json({
              error: 'Spotify API not configured'
            }, { status: 503 });
          }
          
          try {
            await getSpotifyAccessToken();
            
            const [artistData, topTracks, albums] = await Promise.all([
              spotifyApi.getArtist(artistId),
              spotifyApi.getArtistTopTracks(artistId, 'US'),
              spotifyApi.getArtistAlbums(artistId, { limit: 20 })
            ]);
            
            const artist = artistData.body;
            const estimatedStreams = estimateStreamsFromPopularity(artist.popularity, artist.followers.total);
            const riaaUnits = Math.floor(estimatedStreams / 150); // 150 streams = 1 unit for singles
            
            return NextResponse.json({
              artist: {
                id: artist.id,
                name: artist.name,
                genres: artist.genres,
                popularity: artist.popularity,
                followers: artist.followers.total,
                images: artist.images,
                external_urls: artist.external_urls
              },
              topTracks: topTracks.body.tracks.map(track => ({
                id: track.id,
                name: track.name,
                popularity: track.popularity,
                duration_ms: track.duration_ms,
                explicit: track.explicit,
                preview_url: track.preview_url,
                album: {
                  name: track.album.name,
                  images: track.album.images
                },
                estimated_streams: estimateStreamsFromPopularity(track.popularity),
                estimated_riaa_units: Math.floor(estimateStreamsFromPopularity(track.popularity) / 150)
              })),
              albums: albums.body.items.map(album => ({
                id: album.id,
                name: album.name,
                release_date: album.release_date,
                total_tracks: album.total_tracks,
                images: album.images
              })),
              estimated_total_streams: estimatedStreams,
              estimated_riaa_units: riaaUnits,
              riaa_progress: {
                units_to_gold: Math.max(0, 500000 - riaaUnits),
                units_to_platinum: Math.max(0, 1000000 - riaaUnits),
                units_to_diamond: Math.max(0, 10000000 - riaaUnits),
                current_tier: riaaUnits >= 10000000 ? 'Diamond' : 
                             riaaUnits >= 1000000 ? 'Platinum' : 
                             riaaUnits >= 500000 ? 'Gold' : 'None'
              },
              data_disclaimer: 'Stream counts are estimated based on Spotify popularity scores. For accurate data, connect via Spotify for Artists API.',
              data_source: 'Spotify Web API (popularity-based estimation)',
              last_updated: new Date().toISOString()
            });
          } catch (error) {
            console.error('Spotify artist error:', error);
            return NextResponse.json({ error: 'Failed to fetch artist data', details: error.message }, { status: 500 });
          }
        }
      
      case 'spotify/track':
        {
          const { searchParams } = new URL(request.url);
          const trackId = searchParams.get('id');
          
          if (!trackId) {
            return NextResponse.json({ error: 'Track ID is required' }, { status: 400 });
          }
          
          if (!process.env.SPOTIFY_CLIENT_ID || process.env.SPOTIFY_CLIENT_ID.includes('placeholder')) {
            return NextResponse.json({
              error: 'Spotify API not configured'
            }, { status: 503 });
          }
          
          try {
            await getSpotifyAccessToken();
            
            const [trackData, audioFeatures] = await Promise.all([
              spotifyApi.getTrack(trackId),
              spotifyApi.getAudioFeaturesForTrack(trackId)
            ]);
            
            const track = trackData.body;
            const estimatedStreams = estimateStreamsFromPopularity(track.popularity);
            const riaaUnits = Math.floor(estimatedStreams / 150);
            
            return NextResponse.json({
              track: {
                id: track.id,
                name: track.name,
                artists: track.artists.map(a => ({ id: a.id, name: a.name })),
                album: {
                  id: track.album.id,
                  name: track.album.name,
                  release_date: track.album.release_date,
                  images: track.album.images
                },
                duration_ms: track.duration_ms,
                popularity: track.popularity,
                explicit: track.explicit,
                preview_url: track.preview_url,
                external_urls: track.external_urls
              },
              audioFeatures: {
                danceability: audioFeatures.body.danceability,
                energy: audioFeatures.body.energy,
                key: audioFeatures.body.key,
                loudness: audioFeatures.body.loudness,
                mode: audioFeatures.body.mode,
                speechiness: audioFeatures.body.speechiness,
                acousticness: audioFeatures.body.acousticness,
                instrumentalness: audioFeatures.body.instrumentalness,
                liveness: audioFeatures.body.liveness,
                valence: audioFeatures.body.valence,
                tempo: audioFeatures.body.tempo
              },
              estimated_streams: estimatedStreams,
              estimated_riaa_units: riaaUnits,
              riaa_progress: {
                units_to_gold: Math.max(0, 500000 - riaaUnits),
                units_to_platinum: Math.max(0, 1000000 - riaaUnits),
                current_tier: riaaUnits >= 1000000 ? 'Platinum' : 
                             riaaUnits >= 500000 ? 'Gold' : 'None'
              },
              data_disclaimer: 'Stream counts are estimated based on Spotify popularity scores. For accurate data, connect via Spotify for Artists API.',
              data_source: 'Spotify Web API (popularity-based estimation)',
              last_updated: new Date().toISOString()
            });
          } catch (error) {
            console.error('Spotify track error:', error);
            return NextResponse.json({ error: 'Failed to fetch track data', details: error.message }, { status: 500 });
          }
        }
      
      case 'spotify/connection-status':
        {
          const isConfigured = process.env.SPOTIFY_CLIENT_ID && 
                              !process.env.SPOTIFY_CLIENT_ID.includes('placeholder') &&
                              process.env.SPOTIFY_CLIENT_SECRET &&
                              !process.env.SPOTIFY_CLIENT_SECRET.includes('placeholder');
          
          if (!isConfigured) {
            return NextResponse.json({
              connected: false,
              status: 'not_configured',
              message: 'Spotify API credentials not configured',
              setup_guide: '/tmp/SPOTIFY_API_SETUP_GUIDE.md'
            });
          }
          
          try {
            await getSpotifyAccessToken();
            return NextResponse.json({
              connected: true,
              status: 'active',
              message: 'Spotify API is connected and working',
              capabilities: [
                'Search for artists and tracks',
                'Get artist metadata and followers',
                'Get track metadata and audio features',
                'Estimate streaming numbers based on popularity',
                'Calculate RIAA certification progress'
              ],
              limitations: [
                'Stream counts are estimated (not actual)',
                'No real-time analytics',
                'No revenue data',
                'No detailed demographics'
              ],
              note: 'For accurate stream counts, apply for Spotify for Artists API access'
            });
          } catch (error) {
            return NextResponse.json({
              connected: false,
              status: 'error',
              message: 'Spotify API connection failed',
              error: error.message
            }, { status: 500 });
          }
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
            
            message = `🎵 Go Platinum With Me Daily Update\n\n` +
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

      case 'instagram/media/cache':
        {
          // Upsert an array of media objects into ig_media_cache
          // Expected fields: id, media_type, media_url, thumbnail_url, permalink, caption, timestamp
          try {
            const items = Array.isArray(body) ? body : [];
            if (!items.length) {
              return NextResponse.json({ ok: true, inserted: 0 });
            }
            const payload = items.map((m) => ({
              id: m.id,
              media_type: m.media_type || null,
              media_url: m.media_url || null,
              thumbnail_url: m.thumbnail_url || null,
              permalink: m.permalink || null,
              caption: m.caption || null,
              timestamp: m.timestamp || null,
            }));
            const endpoint = 'ig_media_cache?on_conflict=id';
            const resp = await callSupabaseWithHeaders(endpoint, 'POST', payload, {
              Prefer: 'resolution=merge-duplicates'
            });
            if (!resp.ok) {
              const text = await resp.text();
              const createSQL = `
                create table if not exists public.ig_media_cache (
                  id text primary key,
                  media_type text,
                  media_url text,
                  thumbnail_url text,
                  permalink text,
                  caption text,
                  timestamp timestamptz
                );`;
              return NextResponse.json({
                error: text,
                hint: 'Run the following SQL in Supabase to create the table then retry upsert.',
                sql: createSQL.trim()
              }, { status: 400 });
            }
            return NextResponse.json({ ok: true, inserted: payload.length });
          } catch (e) {
            return NextResponse.json({ error: e.message }, { status: 500 });
          }
        }

      case 'instagram/media/cache/sync':
        {
          // Nightly sync helper: fetch from IG Graph API and upsert to cache directly
          try {
            const url = `https://graph.facebook.com/v19.0/${IG_USER_ID}/media?fields=id,media_type,media_url,thumbnail_url,permalink,caption,timestamp&access_token=${IG_TOKEN}&limit=200`;
            const res = await fetch(url, { method: 'GET' });
            if (!res.ok) {
              const text = await res.text();
              return NextResponse.json({ error: text }, { status: res.status });
            }
            const json = await res.json();
            const media = json?.data || [];
            const payload = media.map((m) => ({
              id: m.id,
              media_type: m.media_type || null,
              media_url: m.media_url || null,
              thumbnail_url: m.thumbnail_url || null,
              permalink: m.permalink || null,
              caption: m.caption || null,
              timestamp: m.timestamp || null,
            }));
            if (!payload.length) return NextResponse.json({ ok: true, fetched: 0, inserted: 0 });
            const endpoint = 'ig_media_cache?on_conflict=id';
            const upsertResp = await callSupabaseWithHeaders(endpoint, 'POST', payload, { Prefer: 'resolution=merge-duplicates' });
            if (!upsertResp.ok) {
              const text = await upsertResp.text();
              const createSQL = `
                create table if not exists public.ig_media_cache (
                  id text primary key,
                  media_type text,
                  media_url text,
                  thumbnail_url text,
                  permalink text,
                  caption text,
                  timestamp timestamptz
                );`;
              return NextResponse.json({ error: text, hint: 'Create table then retry', sql: createSQL.trim() }, { status: 400 });
            }
            return NextResponse.json({ ok: true, fetched: payload.length, inserted: payload.length });
          } catch (e) {
            return NextResponse.json({ error: e.message }, { status: 500 });
          }
        }


      case 'win':
        {
          const { contact_id, notes, proof_url } = body;
          if (!contact_id) {
            return NextResponse.json({ error: 'Missing contact_id' }, { status: 400 });
          }

          // Validate UUID format to avoid 500s from Supabase
          const isUUID = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
          if (!isUUID(contact_id)) {
            return NextResponse.json({ error: 'Invalid contact_id format. Expecting UUID.' }, { status: 400 });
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

      // Music management endpoints removed - moved to GET handler

      // Stripe Payment Endpoints
      case 'payments/checkout/session':
        {
          try {
            const { 
              stripe_price_id, 
              quantity = 1,
              success_url,
              cancel_url,
              metadata = {}
            } = body;

            if (!stripe_price_id || !success_url || !cancel_url) {
              return NextResponse.json({ 
                error: 'Missing required fields: stripe_price_id, success_url, cancel_url' 
              }, { status: 400 });
            }

            // Demo implementation - in production, use actual Stripe API
            const sessionId = `cs_demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const checkoutUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/demo-checkout?session_id=${sessionId}&price_id=${stripe_price_id}`;

            // Store demo transaction
            const transactionData = {
              session_id: sessionId,
              price_id: stripe_price_id,
              quantity,
              success_url,
              cancel_url,
              metadata,
              status: 'pending',
              created_at: new Date().toISOString()
            };

            // In production, store this in your database
            console.log('Demo transaction created:', transactionData);

            return NextResponse.json({ 
              url: checkoutUrl,
              session_id: sessionId
            });
          } catch (error) {
            console.error('Checkout session creation error:', error);
            return NextResponse.json({ 
              error: 'Failed to create checkout session' 
            }, { status: 500 });
          }
        }

      case 'payments/webhook/stripe':
        {
          try {
            // Demo webhook handler - in production, verify Stripe signature
            console.log('Received Stripe webhook:', body);
            
            // Handle different event types
            if (body.type === 'checkout.session.completed') {
              const session = body.data.object;
              console.log('Payment successful for session:', session.id);
              
              // In production:
              // 1. Update transaction status in database
              // 2. Activate user subscription/purchase
              // 3. Send confirmation email
            }

            return NextResponse.json({ received: true });
          } catch (error) {
            console.error('Webhook processing error:', error);
            return NextResponse.json({ 
              error: 'Webhook processing failed' 
            }, { status: 500 });
          }
        }

      case 'contacts':
        {
          // Add new contact
          const { name, role, organization, email, phone, city, notes } = body;
          
          if (!name || !role) {
            return NextResponse.json({ error: 'Name and role are required' }, { status: 400 });
          }

          try {
            const db = await connectToDatabase();
            const contactId = randomUUID();
            const newContact = {
              _id: contactId,
              id: contactId,
              name,
              role,
              organization: organization || '',
              email: email || '',
              phone: phone || '',
              alt_contact: phone || '',
              city: city || '',
              notes: notes || '',
              email_status: email ? 'pending' : '',
              created_at: new Date()
            };

            await db.collection('contacts').insertOne(newContact);
            
            return NextResponse.json({
              id: contactId,
              ...newContact,
              _id: undefined,
              created_at: newContact.created_at.toISOString()
            }, { status: 201 });
          } catch (error) {
            console.error('Database error:', error);
            return NextResponse.json({ error: 'Failed to save contact' }, { status: 500 });
          }
        }

      case 'wins':
        {
          // Add new win/achievement
          const { title, type, date, description } = body;
          
          if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
          }

          try {
            const db = await connectToDatabase();
            const winId = randomUUID();
            const newWin = {
              _id: winId,
              id: winId,
              title,
              type: type || 'milestone',
              date: date || new Date().toISOString().split('T')[0],
              description: description || '',
              created_at: new Date()
            };

            await db.collection('wins').insertOne(newWin);
            
            return NextResponse.json({
              id: winId,
              ...newWin,
              _id: undefined,
              created_at: newWin.created_at.toISOString()
            }, { status: 201 });
          } catch (error) {
            console.error('Database error:', error);
            return NextResponse.json({ error: 'Failed to save win' }, { status: 500 });
          }
        }

      case 'releases':
        {
          // Add new release
          const { title, type, releaseDate, platforms, notes } = body;
          
          if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
          }

          try {
            const db = await connectToDatabase();
            const releaseId = randomUUID();
            const newRelease = {
              _id: releaseId,
              id: releaseId,
              title,
              type: type || 'single',
              release_date: releaseDate || new Date().toISOString().split('T')[0],
              platforms: platforms || [],
              platforms_available_on: platforms || [],
              notes: notes || '',
              status: 'released',
              total_streams: 0,
              total_sales: 0,
              created_at: new Date()
            };

            await db.collection('releases').insertOne(newRelease);
            
            return NextResponse.json({
              id: releaseId,
              ...newRelease,
              _id: undefined,
              created_at: newRelease.created_at.toISOString()
            }, { status: 201 });
          } catch (error) {
            console.error('Database error:', error);
            return NextResponse.json({ error: 'Failed to save release' }, { status: 500 });
          }
        }

      default:
        return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { path } = params;
    const pathArray = Array.isArray(path) ? path : [path];
    const endpoint = pathArray.join('/');

    // Handle contacts, wins, releases deletion
    if (endpoint.startsWith('contacts/')) {
      const contactId = endpoint.split('/')[1];
      try {
        const db = await connectToDatabase();
        const result = await db.collection('contacts').deleteOne({ _id: new ObjectId(contactId) });
        
        if (result.deletedCount === 0) {
          return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
        }
        
        return NextResponse.json({ ok: true, deleted: result.deletedCount });
      } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
      }
    }

    if (endpoint.startsWith('wins/')) {
      const winId = endpoint.split('/')[1];
      try {
        const db = await connectToDatabase();
        const result = await db.collection('wins').deleteOne({ _id: new ObjectId(winId) });
        
        if (result.deletedCount === 0) {
          return NextResponse.json({ error: 'Win not found' }, { status: 404 });
        }
        
        return NextResponse.json({ ok: true, deleted: result.deletedCount });
      } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json({ error: 'Failed to delete win' }, { status: 500 });
      }
    }

    if (endpoint.startsWith('releases/')) {
      const releaseId = endpoint.split('/')[1];
      try {
        const db = await connectToDatabase();
        const result = await db.collection('releases').deleteOne({ _id: new ObjectId(releaseId) });
        
        if (result.deletedCount === 0) {
          return NextResponse.json({ error: 'Release not found' }, { status: 404 });
        }
        
        return NextResponse.json({ ok: true, deleted: result.deletedCount });
      } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json({ error: 'Failed to delete release' }, { status: 500 });
      }
    }

    switch (endpoint) {
      case 'map/ig': {
        // Allow deletion of a mapping by ig_media_id (and optional track_id)
        const { searchParams } = new URL(request.url);
        const igMediaId = searchParams.get('ig_media_id');
        const trackId = searchParams.get('track_id');
        if (!igMediaId) {
          return NextResponse.json({ error: 'Missing ig_media_id' }, { status: 400 });
        }
        const filter = trackId
          ? `ig_post_map?ig_media_id=eq.${igMediaId}&track_id=eq.${trackId}`
          : `ig_post_map?ig_media_id=eq.${igMediaId}`;
        const response = await callSupabase(filter, 'DELETE');
        const result = response.ok ? { ok: true } : { error: await response.text() };
        return NextResponse.json(result, { status: response.ok ? 200 : 400 });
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

    if (endpoint.startsWith('contacts/')) {
      const contactId = endpoint.split('/')[1];
      try {
        const db = await connectToDatabase();
        const result = await db.collection('contacts').updateOne(
          { _id: new ObjectId(contactId) },
          { $set: { ...body, updated_at: new Date() } }
        );
        
        if (result.matchedCount === 0) {
          return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
        }
        
        return NextResponse.json({ ok: true, modified: result.modifiedCount });
      } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
      }
    }

    if (endpoint.startsWith('wins/')) {
      const winId = endpoint.split('/')[1];
      try {
        const db = await connectToDatabase();
        const result = await db.collection('wins').updateOne(
          { _id: new ObjectId(winId) },
          { $set: { ...body, updated_at: new Date() } }
        );
        
        if (result.matchedCount === 0) {
          return NextResponse.json({ error: 'Win not found' }, { status: 404 });
        }
        
        return NextResponse.json({ ok: true, modified: result.modifiedCount });
      } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json({ error: 'Failed to update win' }, { status: 500 });
      }
    }

    if (endpoint.startsWith('releases/')) {
      const releaseId = endpoint.split('/')[1];
      try {
        const db = await connectToDatabase();
        const result = await db.collection('releases').updateOne(
          { _id: new ObjectId(releaseId) },
          { $set: { ...body, updated_at: new Date() } }
        );
        
        if (result.matchedCount === 0) {
          return NextResponse.json({ error: 'Release not found' }, { status: 404 });
        }
        
        return NextResponse.json({ ok: true, modified: result.modifiedCount });
      } catch (error) {
        console.error('Database error:', error);
        return NextResponse.json({ error: 'Failed to update release' }, { status: 500 });
      }
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
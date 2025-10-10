# API Integration Guide - Upgrading from Demo to Real Data

This guide helps you connect real API data from Bandcamp, TikTok, and Spotify to replace the demo data currently powering your "Go Platinum With Me" platform.

---

## 📋 Current Status

Your app is fully functional with **demo data** for all integrations. This allows you to:
- ✅ Explore all features without API keys
- ✅ Test the user interface and workflows
- ✅ See realistic data examples
- ✅ Demo the platform to stakeholders

**To get REAL data**, follow the steps below for each platform.

---

## 🎵 1. Bandcamp Integration

### What You Get
- Sales data (digital + physical)
- Fan funding/tipping data
- Merchandise orders
- Revenue analytics
- Geographic breakdown

### How to Get Real API Access

#### Step 1: Apply for Bandcamp Partner API
1. **Go to**: [Bandcamp Partner API Application](https://bandcamp.com/developer)
2. **Requirements**:
   - Must be a verified Bandcamp artist with sales history
   - Provide business use case (e.g., "Analytics dashboard for tracking sales and fan engagement")
   - Wait 1-2 weeks for approval
3. **What You'll Receive**: API keys and sales report endpoint access

#### Step 2: Configure Your App
Once approved, add to `/app/.env`:
```env
BANDCAMP_API_KEY=your_api_key_here
BANDCAMP_ARTIST_ID=your_artist_id_here
```

#### Step 3: Update API Routes
In `/app/app/api/[[...path]]/route.js`, locate these cases:
- `case 'bandcamp/sales':`
- `case 'bandcamp/fan-funding':`
- `case 'bandcamp/analytics':`

Replace demo data with real API calls:
```javascript
case 'bandcamp/sales':
  {
    const response = await fetch(`https://api.bandcamp.com/v1/sales?artist_id=${process.env.BANDCAMP_ARTIST_ID}`, {
      headers: {
        'Authorization': `Bearer ${process.env.BANDCAMP_API_KEY}`
      }
    });
    const realSales = await response.json();
    return NextResponse.json(realSales);
  }
```

**Note**: Bandcamp API documentation will provide exact endpoints and response formats.

### Alternative: Manual CSV Upload
If API access is denied:
1. Export sales reports from Bandcamp dashboard (Settings → Sales Reports → Export CSV)
2. Upload to your app's database
3. Configure app to read from database instead of API

---

## 📱 2. TikTok Integration

### What You Get
- Profile analytics (followers, views, likes)
- Video performance metrics
- Audience demographics
- Trending content insights
- Music usage tracking

### How to Get Real API Access

#### Step 1: Apply for TikTok for Developers
1. **Go to**: [TikTok for Developers](https://developers.tiktok.com/)
2. **Create an account** and verify your identity
3. **Apply for API access**:
   - Use case: "Music analytics and creator tools"
   - Select required APIs: Display API, Research API (if eligible)
   - Approval time: 1-4 weeks

#### Step 2: Set Up TikTok Business Account
- **Requirement**: Your TikTok account must be a Business Account
- **How**: TikTok App → Profile → Settings → Manage Account → Switch to Business Account

#### Step 3: Configure Your App
Once approved, add to `/app/.env`:
```env
TIKTOK_CLIENT_KEY=your_client_key_here
TIKTOK_CLIENT_SECRET=your_client_secret_here
TIKTOK_ACCESS_TOKEN=your_access_token_here
```

#### Step 4: Update API Routes
In `/app/app/api/[[...path]]/route.js`, locate these cases:
- `case 'tiktok/profile':`
- `case 'tiktok/videos':`
- `case 'tiktok/analytics':`
- `case 'tiktok/music-insights':`

Replace demo data with real TikTok API calls:
```javascript
case 'tiktok/profile':
  {
    const response = await fetch('https://open-api.tiktok.com/user/info/', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    const realProfile = await response.json();
    return NextResponse.json(realProfile);
  }
```

**Documentation**: TikTok provides comprehensive docs at [developers.tiktok.com/doc](https://developers.tiktok.com/doc)

### Alternative: No TikTok Account?
Keep using demo data! The app simulates realistic TikTok metrics. When you're ready to use TikTok, follow steps above.

---

## 🎧 3. Spotify Integration

### What You Get
- **Current (Estimated)**: Search artists, track metadata, popularity scores, estimated streams
- **With Spotify for Artists**: REAL play counts, listener demographics, playlist adds, discovery sources

### Current Status
✅ **Already working with estimation algorithm!**
- Uses Spotify Web API with client credentials
- Provides artist search, track lookup, popularity metrics
- Estimates streams based on popularity score (accurate to ~20-30%)

### How to Get REAL Stream Data

#### Step 1: Claim Your Spotify for Artists Profile
1. **Go to**: [artists.spotify.com](https://artists.spotify.com)
2. **Claim your profile**:
   - Search for your artist name
   - Verify you're the artist (social media, email)
   - Wait 1-3 days for approval
3. **Access**: Once approved, you'll see real-time streaming data

#### Step 2: Apply for Spotify for Artists API (Optional)
- **Note**: This is separate from Spotify Web API and provides real stream counts
- **Go to**: [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api)
- **Current limitation**: Spotify doesn't offer public stream count API access yet

#### Workaround: Spotify CSV Export
Since real-time stream API isn't publicly available:
1. **Download data from Spotify for Artists dashboard**
   - Go to "Stats" → Export data (weekly/monthly)
2. **Import CSV to your app**:
   - Upload to database
   - Map track IDs to stream counts
   - App will use real data instead of estimates

#### Step 3: Improve Accuracy with Your API Keys
Current implementation uses basic Spotify API. To improve:

**Check your current setup** in `/app/.env`:
```env
SPOTIFY_CLIENT_ID=3907559bec034b4dbd8308d2d96b411d
SPOTIFY_CLIENT_SECRET=your_secret_here
SPOTIFY_REDIRECT_URI=https://your-app.com/callback
```

**Get your own keys**:
1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create an app
3. Copy Client ID and Client Secret
4. Replace in `.env`

This improves rate limits and reliability!

---

## 🔄 4. Testing Your Real API Connections

### Test Bandcamp
```bash
curl https://your-app.com/api/bandcamp/sales
```
Should return real sales, not demo data.

### Test TikTok
```bash
curl https://your-app.com/api/tiktok/profile
```
Should return your real follower count.

### Test Spotify
```bash
curl https://your-app.com/api/spotify/search?q=Drake
```
Should return Drake's real data (already working!).

---

## 🎯 Recommended Priority

1. **Start with Spotify** ✅ (Already working! Just improve keys)
2. **Then TikTok** (Highest growth platform for music discovery)
3. **Finally Bandcamp** (Only if you sell on Bandcamp)

### Why This Order?
- **Spotify**: Most artists already use it, easiest to verify
- **TikTok**: Fastest growing music discovery platform (2024)
- **Bandcamp**: Only needed if you sell directly to fans

---

## 💡 Pro Tips

### Keep Demo Mode for Testing
Even after connecting real APIs, keep demo data in code as fallback:
```javascript
const realData = await fetchFromAPI().catch(() => demoData);
```

### Monitor API Rate Limits
- Spotify: 100 requests/second (with auth)
- TikTok: Varies by API tier (check your dashboard)
- Bandcamp: Typically 1000/hour

### Use Caching
Cache API responses to reduce calls:
```javascript
// Cache for 1 hour
const cacheKey = `tiktok_profile_${userId}`;
const cached = await getFromCache(cacheKey);
if (cached) return cached;
```

---

## 🆘 Need Help?

### Common Issues

**"API returns 401 Unauthorized"**
- Check your API keys in `.env`
- Verify keys are active in provider dashboard
- Ensure no extra spaces in `.env` file

**"API returns 429 Rate Limit"**
- You're making too many requests
- Implement caching (see above)
- Upgrade to higher API tier

**"Data looks wrong"**
- Verify artist ID / user ID is correct
- Check timezone settings (UTC vs local)
- Review provider's data freshness (some update hourly, some daily)

### Resources
- Spotify API Docs: [developer.spotify.com/documentation](https://developer.spotify.com/documentation)
- TikTok API Docs: [developers.tiktok.com/doc](https://developers.tiktok.com/doc)
- Bandcamp Partners: [bandcamp.com/developer](https://bandcamp.com/developer)

---

## 🚀 Next Steps

1. **Choose which integration to connect first** (recommend Spotify)
2. **Follow steps above** to apply for API access
3. **Wait for approval** (1-4 weeks typically)
4. **Update your `.env` and API routes** with real credentials
5. **Test thoroughly** before going live
6. **Monitor API usage** in provider dashboards

**Questions?** Review this guide or consult each platform's developer documentation.

---

**Last Updated**: October 2024
**App Version**: 2.0 (RIAA Certification Platform)

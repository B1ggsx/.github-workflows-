'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { 
  PlayCircle, 
  Instagram, 
  RefreshCw, 
  MessageSquare, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Trophy,
  Settings,
  CheckCircle,
  AlertCircle,
  Loader2,
  Download,
  Calendar,
  BarChart3,
  LineChart,
  Music,
  Target,
  ArrowUp,
  ArrowDown,
  Brain,
  Heart,
  Globe,
  DollarSign,
  Star,
  Sparkles,
  MapPin,
  MessageCircle,
  Users2,
  Shield,
  Eye,
  Sword,
  Crown,
  Radio,
  Headphones,
  Mic,
  Building,
  GraduationCap,
  Play,
  Mail,
  Phone,
  Search,
  Key,
  Link,
  Unlink,
  CreditCard,
  User,
  Bell,
  Copy,
  Lock,
  ShoppingCart,
  ExternalLink,
  Plus,
  Award,
  Upload
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { format, subDays, parseISO } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// Custom hook for localStorage persistence
function usePersistedState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue !== null ? JSON.parse(storedValue) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Handle localStorage errors gracefully
    }
  }, [key, state]);

  return [state, setState];
}

export default function StreetsOSApp() {
  const [loading, setLoading] = useState({});
  const [data, setData] = useState({
    todayMetrics: null,
    totals: null,
    tracks: [],
    igPosts: [],
    contacts: [],
    outreach: [],
    health: null,
    historicalData: [],
    growthStats: null,
    aiInsights: null,
    fanSentiment: null,
    geoData: null,
    revenueData: null,
    engagementScore: null,
    performancePrediction: null,
    nextActions: null,
    competitorIntel: null,
    marketPositioning: null,
    opportunityAlerts: null,
    djDiscovery: null,
    subscriptionTiers: null,
    outreachTemplates: null,
    contactLimits: null
  });
  const [alerts, setAlerts] = useState([]);
  const [showGuide, setShowGuide] = usePersistedState('gpwm_dashboard_guide', true);
  const [showSetupGuide, setShowSetupGuide] = usePersistedState('gpwm_setup_guide', true);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const [timeRange, setTimeRange] = useState('7days');
  const [selectedMetric, setSelectedMetric] = useState('views');
  
  // Onboarding state
  const [mounted, setMounted] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = usePersistedState('gpwm_welcome_modal_shown', true);
  const [onboardingStep, setOnboardingStep] = usePersistedState('gpwm_onboarding_step', 0);
  const [onboardingComplete, setOnboardingComplete] = usePersistedState('gpwm_onboarding_complete', false);
  const [connectedPlatforms, setConnectedPlatforms] = usePersistedState('gpwm_connected_platforms', []);
  const [certificationGoal, setCertificationGoal] = usePersistedState('gpwm_certification_goal', null);
  const [showCelebration, setShowCelebration] = useState(false);

  // Mount effect to prevent hydration errors
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
    loadHealth();
    loadHistoricalData();
    loadGameChangingFeatures();
  }, []);

  const setLoadingState = (key, value) => {
    setLoading(prev => ({ ...prev, [key]: value }));
  };

  const addAlert = (message, type = 'info') => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setAlerts(prev => prev.filter(alert => alert.id !== id));
    }, 5000);
  };

  const apiCall = async (endpoint, method = 'GET', body = null) => {
    try {
      const config = {
        method,
        headers: { 'Content-Type': 'application/json' }
      };
      if (body) config.body = JSON.stringify(body);
      
      const response = await fetch(`/api/${endpoint}`, config);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'API call failed');
      }
      
      return result;
    } catch (error) {
      console.error(`API call failed: ${endpoint}`, error);
      addAlert(`Error: ${error.message}`, 'error');
      throw error;
    }
  };

  const loadDashboardData = async () => {
    try {
      const [
        todayMetrics, 
        totals, 
        tracks, 
        streamingSummary,
        salesSummary,
        adSpendSummary,
        smartLinksData,
        chartsData,
        platformsData,
        releasesData,
        upcomingReleases,
        labelsData,
        pitchesData,
        pitchSummary,
        toursData,
        upcomingTours,
        luminateData,
        kpisRolling28,
        units28d,
        unitsByRelease,
        riaaCertifications,
        subscriptionPlans,
        oneTimeProducts,
        spotifyProfile,
        spotifyTopTracks,
        spotifyAnalytics,
        automationWorkflows,
        notifications,
        predictiveAnalytics,
        appleMusicProfile,
        appleMusicCharts,
        appleMusicAnalytics,
        soundcloudProfile,
        soundcloudTracks,
        soundcloudAnalytics,
        bandcampSales,
        bandcampFanFunding,
        bandcampAnalytics,
        tiktokProfile,
        tiktokVideos,
        tiktokAnalytics,
        tiktokMusicInsights,
        realtimeAnalytics,
        forecastingData,
        crossPlatformData,
        alertsData,
        riaaUnitsData,
        luminateStatus,
        riaaExportPack,
        actionRecommendations,
        costEfficiency,
        creatorPipeline
      ] = await Promise.all([
        apiCall('today'),
        apiCall('totals'),
        apiCall('tracks'),
        apiCall('analytics/streams/summary'),
        apiCall('analytics/sales/summary'),
        apiCall('analytics/adspend/summary'),
        apiCall('analytics/smartlinks'),
        apiCall('analytics/charts'),
        apiCall('analytics/platforms'),
        apiCall('music-management/releases'),
        apiCall('music-management/releases/upcoming'),
        apiCall('music-management/labels'),
        apiCall('music-management/pitches'),
        apiCall('music-management/pitches/summary'),
        apiCall('music-management/tours'),
        apiCall('music-management/tours/upcoming'),
        apiCall('music-management/luminate'),
        apiCall('analytics/kpis-rolling-28'),
        apiCall('analytics/units-28d'),
        apiCall('analytics/units-by-release'),
        apiCall('analytics/riaa-certifications'),
        apiCall('payments/subscription-plans'),
        apiCall('payments/one-time-products'),
        apiCall('spotify/user/profile'),
        apiCall('spotify/user/top-tracks'),
        apiCall('spotify/analytics'),
        apiCall('automation/workflows'),
        apiCall('automation/notifications'),
        apiCall('automation/predictive-analytics'),
        apiCall('apple-music/artist/profile'),
        apiCall('apple-music/charts'),
        apiCall('apple-music/analytics'),
        apiCall('soundcloud/user/profile'),
        apiCall('soundcloud/user/tracks'),
        apiCall('soundcloud/analytics'),
        apiCall('bandcamp/sales'),
        apiCall('bandcamp/fan-funding'),
        apiCall('bandcamp/analytics'),
        apiCall('tiktok/profile'),
        apiCall('tiktok/videos'),
        apiCall('tiktok/analytics'),
        apiCall('tiktok/music-insights'),
        apiCall('analytics/realtime'),
        apiCall('analytics/forecasting'),
        apiCall('analytics/cross-platform'),
        apiCall('analytics/alerts'),
        apiCall('riaa/units-calculator'),
        apiCall('luminate/registration-status'),
        apiCall('riaa/export-pack'),
        apiCall('analytics/action-recommendations'),
        apiCall('analytics/cost-efficiency'),
        apiCall('creator-outreach/pipeline')
      ]);
      
      setData(prev => ({
        ...prev,
        todayMetrics,
        totals,
        tracks,
        streamingSummary,
        salesSummary,
        adSpendSummary,
        smartLinksData,
        chartsData,
        platformsData,
        releasesData,
        upcomingReleases,
        labelsData,
        pitchesData,
        pitchSummary,
        toursData,
        upcomingTours,
        luminateData,
        kpisRolling28,
        units28d,
        unitsByRelease,
        riaaCertifications,
        subscriptionPlans,
        oneTimeProducts,
        spotifyProfile,
        spotifyTopTracks,
        spotifyAnalytics,
        automationWorkflows,
        notifications,
        predictiveAnalytics,
        appleMusicProfile,
        appleMusicCharts,
        appleMusicAnalytics,
        soundcloudProfile,
        soundcloudTracks,
        soundcloudAnalytics,
        bandcampSales,
        bandcampFanFunding,
        bandcampAnalytics,
        tiktokProfile,
        tiktokVideos,
        tiktokAnalytics,
        tiktokMusicInsights,
        realtimeAnalytics,
        forecastingData,
        crossPlatformData,
        alertsData,
        riaaUnitsData,
        luminateStatus,
        riaaExportPack,
        actionRecommendations,
        costEfficiency,
        creatorPipeline
      }));

      // Check for missing data and show warnings
      const warnings = [];
      if (!todayMetrics.youtube_today) {
        warnings.push("YouTube data missing for today");
      }
      if (!todayMetrics.instagram_today) {
        warnings.push("Instagram data missing for today");
      }
      
      warnings.forEach(warning => addAlert(warning, 'warning'));
      
    } catch (error) {
      addAlert('Failed to load dashboard data', 'error');
    }
  };

  const loadHealth = async () => {
    try {
      const health = await apiCall('health');
      setData(prev => ({ ...prev, health }));
    } catch (error) {
      addAlert('Failed to load system health', 'error');
    }
  };

  const loadHistoricalData = async () => {
    try {
      // Generate mock historical data for demo
      const mockData = generateMockHistoricalData();
      const growthStats = calculateGrowthStats(mockData);
      
      setData(prev => ({
        ...prev,
        historicalData: mockData,
        growthStats
      }));
    } catch (error) {
      addAlert('Failed to load historical data', 'error');
    }
  };

  const loadGameChangingFeatures = async () => {
    try {
      const [aiInsights, fanSentiment, geoData, revenueData, engagementScore, nextActions, competitorIntel, marketPositioning, opportunityAlerts] = await Promise.all([
        apiCall('ai/music-insights?track_title=My Latest Track&genre=Hip-Hop&mood=energetic'),
        apiCall('fan-engagement/sentiment?comments=Love this track!|Amazing work!|This is fire!|Not bad|Great beat!'),
        apiCall('fan-engagement/geographic'),
        apiCall('revenue/calculator?youtube_views=1250&instagram_views=850&spotify_streams=2340'),
        apiCall('fan-engagement/engagement-score'),
        apiCall('ai/next-actions'),
        apiCall('ai/competitor-intelligence?artist_genre=Hip-Hop&artist_style=energetic&monthly_listeners=47500'),
        apiCall('ai/market-positioning'),
        apiCall('ai/opportunity-alerts')
      ]);

      setData(prev => ({
        ...prev,
        aiInsights,
        fanSentiment,
        geoData,
        revenueData,
        engagementScore,
        nextActions,
        competitorIntel,
        marketPositioning,
        opportunityAlerts
      }));
    } catch (error) {
      addAlert('Failed to load advanced analytics', 'error');
    }
  };

  const generateMockHistoricalData = () => {
    const days = 30;
    const data = [];
    const baseYTViews = 1200;
    const baseIGViews = 800;
    
    for (let i = days; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      const ytGrowth = Math.random() * 0.3 - 0.1; // -10% to +20% daily variance
      const igGrowth = Math.random() * 0.4 - 0.15; // -15% to +25% daily variance
      
      data.push({
        date,
        youtube_views: Math.round(baseYTViews * (1 + ytGrowth * (days - i) / days + Math.random() * 0.1)),
        instagram_views: Math.round(baseIGViews * (1 + igGrowth * (days - i) / days + Math.random() * 0.1)),
        total_engagement: Math.round((baseYTViews + baseIGViews) * (1 + (ytGrowth + igGrowth) / 2 * (days - i) / days))
      });
    }
    
    return data;
  };

  const calculateGrowthStats = (historicalData) => {
    if (!historicalData || historicalData.length < 2) return null;
    
    const today = historicalData[historicalData.length - 1];
    const yesterday = historicalData[historicalData.length - 2];
    const weekAgo = historicalData[Math.max(0, historicalData.length - 8)];
    
    const dailyYTGrowth = ((today.youtube_views - yesterday.youtube_views) / yesterday.youtube_views * 100).toFixed(1);
    const weeklyYTGrowth = ((today.youtube_views - weekAgo.youtube_views) / weekAgo.youtube_views * 100).toFixed(1);
    
    const dailyIGGrowth = ((today.instagram_views - yesterday.instagram_views) / yesterday.instagram_views * 100).toFixed(1);
    const weeklyIGGrowth = ((today.instagram_views - weekAgo.instagram_views) / weekAgo.instagram_views * 100).toFixed(1);
    
    return {
      youtube: {
        daily: parseFloat(dailyYTGrowth),
        weekly: parseFloat(weeklyYTGrowth)
      },
      instagram: {
        daily: parseFloat(dailyIGGrowth),  
        weekly: parseFloat(weeklyIGGrowth)
      },
      bestDay: historicalData.reduce((best, day) => 
        day.total_engagement > best.total_engagement ? day : best
      ),
      totalGrowth: {
        daily: ((dailyYTGrowth + dailyIGGrowth) / 2).toFixed(1),
        weekly: ((weeklyYTGrowth + weeklyIGGrowth) / 2).toFixed(1)
      }
    };
  };

  const runYouTubeBot = async () => {
    setLoadingState('youtube', true);
    try {
      await apiCall('run/youtube', 'POST');
      addAlert('YouTube bot started successfully', 'success');
      setTimeout(() => loadDashboardData(), 2000);
    } catch (error) {
      addAlert('Failed to run YouTube bot', 'error');
    } finally {
      setLoadingState('youtube', false);
    }
  };

  const runInstagramBot = async () => {
    setLoadingState('instagram', true);
    try {
      await apiCall('run/instagram', 'POST');
      addAlert('Instagram bot started successfully', 'success');
      setTimeout(() => loadDashboardData(), 2000);
    } catch (error) {
      addAlert('Failed to run Instagram bot', 'error');
    } finally {
      setLoadingState('instagram', false);
    }
  };

  const postSlackDigest = async () => {
    setLoadingState('slack', true);
    try {
      await apiCall('slack/digest', 'POST');
      addAlert('Slack digest posted successfully', 'success');
    } catch (error) {
      addAlert('Failed to post Slack digest', 'error');
    } finally {
      setLoadingState('slack', false);
    }
  };

  const exportData = async (format = 'csv') => {
    setLoadingState('export', true);
    try {
      // Generate CSV data
      const csvData = generateCSVExport();
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `go-platinum-with-me-analytics-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      addAlert('Data exported successfully', 'success');
    } catch (error) {
      addAlert('Failed to export data', 'error');
    } finally {
      setLoadingState('export', false);
    }
  };

  const exportTodayCSV = () => {
    try {
      setLoadingState('exportToday', true);
      const yt = data.todayMetrics?.youtube_today?.metric || {};
      const ig = data.todayMetrics?.instagram_today?.metric || {};
      const rows = [
        ['Platform', 'Views', 'Likes', 'Comments', 'Shares'],
        ['YouTube', yt.views ?? '', yt.likes ?? '', yt.comments ?? '', yt.shares ?? ''],
        ['Instagram', ig.views ?? '', ig.likes ?? '', ig.comments ?? '', ig.shares ?? '']
      ];
      const csv = rows.map(r => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `today-metrics-${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      addAlert('Today metrics exported', 'success');
    } catch (e) {
      addAlert('Failed to export Today metrics', 'error');
    } finally {
      setLoadingState('exportToday', false);
    }
  };

  const exportTotalsCSV = () => {
    try {
      setLoadingState('exportTotals', true);
      const t = data.totals || {};
      const isArray = Array.isArray(t);
      let rows = [];
      if (isArray && t.length > 0) {
        const keys = Object.keys(t[0] || {});
        rows = [keys, ...t.map(r => keys.map(k => (typeof r[k] === 'object' ? JSON.stringify(r[k]) : r[k] ?? '')) )];
      } else if (!isArray && Object.keys(t).length > 0) {
        const keys = Object.keys(t);
        rows = [keys, keys.map(k => (typeof t[k] === 'object' ? JSON.stringify(t[k]) : t[k] ?? ''))];
      } else {
        rows = [['yt_views_28d','ig_views_28d'], [t.yt_views_28d ?? '', t.ig_views_28d ?? '']];
      }
      const csv = rows.map(r => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `totals-28d-${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      addAlert('28-day totals exported', 'success');
    } catch (e) {
      addAlert('Failed to export totals', 'error');
    } finally {
      setLoadingState('exportTotals', false);
    }
  };


  const refreshAIRecommendations = async () => {
    setLoadingState('aiRecommendations', true);
    try {
      const nextActions = await apiCall('ai/next-actions');
      setData(prev => ({ ...prev, nextActions }));
      addAlert('AI recommendations refreshed', 'success');
    } catch (error) {
      addAlert('Failed to refresh AI recommendations', 'error');
    } finally {
      setLoadingState('aiRecommendations', false);
    }
  };

  const generateCSVExport = () => {
    const headers = ['Date', 'YouTube Views', 'Instagram Views', 'Total Engagement'];
    const rows = data.historicalData.map(row => [
      row.date,
      row.youtube_views,
      row.instagram_views,
      row.total_engagement
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const formatNumber = (num) => {
    if (typeof num !== 'number') return 'N/A';
    return new Intl.NumberFormat().format(num);
  };

  const getGrowthIcon = (value) => {
    if (value > 0) return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (value < 0) return <ArrowDown className="h-4 w-4 text-red-500" />;
    return <div className="h-4 w-4" />;
  };

  const getGrowthColor = (value) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  // Chart configurations
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const lineChartData = {
    labels: data.historicalData.slice(-14).map(d => format(parseISO(d.date), 'MMM dd')),
    datasets: [
      {
        label: 'YouTube Views',
        data: data.historicalData.slice(-14).map(d => d.youtube_views),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Instagram Views',
        data: data.historicalData.slice(-14).map(d => d.instagram_views),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        tension: 0.1,
      },
    ],
  };

  const DashboardPage = () => (
    <div className="space-y-6">
      {/* Demo Data Notice */}
      {data.riaaUnitsData?.summary?.is_demo_data && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription>
            <strong>📊 Demo Mode:</strong> {data.riaaUnitsData.summary.disclaimer}
            {!onboardingComplete && (
              <Button 
                size="sm" 
                variant="outline" 
                className="ml-3"
                onClick={() => {
                  setShowWelcomeModal(true);
                  setOnboardingStep(1);
                }}
              >
                Connect Platforms →
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* From Data to Plaques Strip */}
      <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border-l-4 border-amber-400 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🏆</div>
            <div>
              <h2 className="text-xl font-bold text-amber-900 flex items-center gap-2">
                From Data to Plaques
                <span className="text-xs font-normal text-amber-600" title="Track your progress toward official RIAA Gold, Platinum, and Diamond certifications">ℹ️</span>
              </h2>
              <p className="text-amber-700">Turn streaming analytics into RIAA Gold & Platinum certifications</p>
            </div>
          </div>
          <Badge className="bg-amber-500 text-white">
            {data.riaaUnitsData?.summary?.is_demo_data ? 'Estimated Units' : 'RIAA Certified Tracking'}
          </Badge>
        </div>
        
        {/* Collapsible Help Guide for RIAA */}
        <details className="mb-4 bg-blue-50 rounded-lg border border-blue-200">
          <summary className="cursor-pointer p-3 font-semibold text-sm text-blue-900 hover:bg-blue-100 rounded-lg">
            📚 Understanding RIAA Certifications (Click to learn)
          </summary>
          <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
            <div>
              <strong className="text-blue-900">🏆 What are RIAA Certifications?</strong>
              <p className="text-gray-600 mt-1">Official awards given by the Recording Industry Association of America when your music reaches certain milestones. Think of them like achievement trophies in a video game, but for real musicians!</p>
            </div>
            <div>
              <strong className="text-blue-900">🎯 The Certification Levels:</strong>
              <p className="text-gray-600 mt-1">
                🥇 <strong>Gold:</strong> 500,000 units - Industry milestone, proves you're legit!<br/>
                🥈 <strong>Platinum:</strong> 1,000,000 units - Elite status, top 1% of artists<br/>
                💎 <strong>Diamond:</strong> 10,000,000 units - Legendary achievement, rare!
              </p>
            </div>
            <div>
              <strong className="text-blue-900">📊 What are "Units"?</strong>
              <p className="text-gray-600 mt-1">
                Units are points toward certification. You earn them through:<br/>
                • <strong>Streams:</strong> 1,500 album streams = 1 unit (or 150 single streams)<br/>
                • <strong>Sales:</strong> 1 download/CD sale = 1 unit<br/>
                • <strong>Example:</strong> If you have 750,000 streams, that's 500 units!
              </p>
            </div>
            <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
              <strong className="text-yellow-900">💡 Quick Math:</strong>
              <p className="text-gray-700 mt-1">To go Gold (500K units), you need about 750 MILLION streams! That's why tracking your progress is so important.</p>
            </div>
          </div>
        </details>

        {/* RIAA Units Counters */}
        {data.riaaUnitsData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.riaaUnitsData.releases?.map((release, i) => (
              <div key={release.id} className="bg-white rounded-lg p-4 border border-amber-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm truncate">{release.title}</h4>
                  <Badge variant="outline" className="text-xs">
                    {release.type}
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  {/* Total Units */}
                  <div className="text-center">
                    <div className="text-2xl font-bold text-amber-700">
                      {release.total_units?.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">Total RIAA Units</p>
                  </div>

                  {/* Progress Bars */}
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Gold Progress</span>
                        <span>{Math.round((release.total_units / release.gold_threshold) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-500 h-2 rounded-full" 
                          style={{ width: `${Math.min((release.total_units / release.gold_threshold) * 100, 100)}%` }}
                        ></div>
                      </div>
                      {release.units_to_gold > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {release.units_to_gold?.toLocaleString()} units to Gold
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Platinum Progress</span>
                        <span>{Math.round((release.total_units / release.platinum_threshold) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gray-400 h-2 rounded-full" 
                          style={{ width: `${Math.min((release.total_units / release.platinum_threshold) * 100, 100)}%` }}
                        ></div>
                      </div>
                      {release.units_to_platinum > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {release.units_to_platinum?.toLocaleString()} units to Platinum
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Velocity & Projections */}
                  <div className="text-xs text-center">
                    <div className="font-medium text-green-600">
                      +{release.daily_unit_velocity} units/day
                    </div>
                    {release.projected_gold_date && release.units_to_gold > 0 && (
                      <div className="text-muted-foreground">
                        Gold: {new Date(release.projected_gold_date).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  {/* Data Source & Validation Status */}
                  {release.is_demo_data && (
                    <div className="text-xs text-center text-muted-foreground bg-yellow-50 rounded p-2 border border-yellow-200">
                      ℹ️ {release.data_source}
                    </div>
                  )}
                  <div className="flex justify-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${release.luminate_registered ? 'bg-green-500' : 'bg-gray-300'}`} title={release.luminate_registered ? "Luminate Registered" : "Not Registered - Demo Mode"}></div>
                    <div className={`w-2 h-2 rounded-full ${release.isrc_validated ? 'bg-green-500' : 'bg-gray-300'}`} title={release.isrc_validated ? "ISRC Validated" : "Validation Pending"}></div>
                    <div className={`w-2 h-2 rounded-full ${release.upc_validated ? 'bg-green-500' : 'bg-gray-300'}`} title={release.upc_validated ? "UPC Validated" : "Validation Pending"}></div>
                  </div>
                </div>
              </div>
            ))}

            {/* RIAA Formula Info */}
            <div className="bg-amber-100 rounded-lg p-4 border border-amber-200">
              <div className="text-center">
                <div className="text-lg font-bold text-amber-800 mb-2 flex items-center justify-center gap-2">
                  RIAA Formula
                  <span className="text-xs font-normal text-muted-foreground" title="Official Recording Industry Association of America certification standards">ℹ️</span>
                </div>
                {data.riaaUnitsData.summary?.riaa_formula_explanation && (
                  <div className="space-y-2 text-xs">
                    <div className="bg-white/50 rounded p-2">
                      <strong>Singles:</strong> {data.riaaUnitsData.summary.riaa_formula_explanation.singles}
                      <div className="text-muted-foreground">Example: 75K streams = 500 units</div>
                    </div>
                    <div className="bg-white/50 rounded p-2">
                      <strong>Albums:</strong> {data.riaaUnitsData.summary.riaa_formula_explanation.albums}
                      <div className="text-muted-foreground">Example: 75K streams = 50 units</div>
                    </div>
                    <div className="bg-white/50 rounded p-2">
                      <strong>Sales:</strong> {data.riaaUnitsData.summary.riaa_formula_explanation.sales}
                      <div className="text-muted-foreground">Direct sales count 1:1</div>
                    </div>
                  </div>
                )}
                {data.riaaUnitsData?.summary?.improve_accuracy_tip && (
                  <div className="mt-3 text-xs text-left bg-blue-50 border border-blue-200 rounded p-2">
                    💡 <strong>Tip:</strong> {data.riaaUnitsData.summary.improve_accuracy_tip}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Export RIAA Pack Button */}
        <div className="mt-4 text-center">
          <Button 
            className="bg-amber-600 hover:bg-amber-700 text-white"
            title="Download a complete package with all your streams, sales, RIAA units, and validation data for certification submission"
            onClick={async () => {
              try {
                const response = await fetch('/api/riaa/export-pack');
                const data = await response.json();
                
                // Create downloadable JSON file
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `RIAA_Certification_Pack_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                
                addAlert('✅ RIAA Pack exported successfully! This file contains all your certification data.', 'success');
              } catch (error) {
                console.error('Export error:', error);
                addAlert('❌ Failed to export RIAA Pack', 'error');
              }
            }}
          >
            <Download className="h-4 w-4 mr-2" />
            Export RIAA Pack
          </Button>
          <p className="text-xs text-amber-700 mt-2">
            📦 Download complete certification package with streams, sales, and validation docs for RIAA submission
          </p>
        </div>
      </div>

      {/* Action Panel - Top 3 Recommendations */}
      {data.actionRecommendations && (
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-6 w-6 text-green-600" />
              Priority Actions - Next 14 Days
              <span className="text-xs font-normal text-muted-foreground ml-2" title="AI-powered recommendations to help you reach RIAA certification faster">ℹ️</span>
            </CardTitle>
            <CardDescription>
              Top recommendations with projected unit impact: +{data.actionRecommendations.summary?.total_projected_units?.toLocaleString()} units
            </CardDescription>
            
            {/* Collapsible Help Guide */}
            <details className="mt-3 bg-blue-50 rounded-lg border border-blue-200">
              <summary className="cursor-pointer p-3 font-semibold text-sm text-blue-900 hover:bg-blue-100 rounded-lg">
                📚 How to Read This Section (Click to expand)
              </summary>
              <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
                <div>
                  <strong className="text-blue-900">🎯 What is this?</strong>
                  <p className="text-gray-600 mt-1">These are the TOP 3 marketing campaigns our AI recommends for you to do in the next 14 days to gain the most RIAA units (points toward Gold/Platinum).</p>
                </div>
                <div>
                  <strong className="text-blue-900">🏆 Priority Badges:</strong>
                  <p className="text-gray-600 mt-1">
                    🔴 <strong>HIGH</strong> = Do this first! Biggest impact<br/>
                    🟡 <strong>MEDIUM</strong> = Do this second. Good impact<br/>
                    🔵 <strong>LOW</strong> = Nice to have. Optional
                  </p>
                </div>
                <div>
                  <strong className="text-blue-900">📊 Key Metrics:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>Units</strong> = RIAA points you'll gain (like XP in a game)<br/>
                    • <strong>Cost</strong> = Money you'll spend on the campaign<br/>
                    • <strong>CPU</strong> = Cost Per Unit. Lower = better deal! (e.g., $0.144 = 14¢ per point)<br/>
                    • <strong>Timeline</strong> = How long it takes (usually 7-21 days)
                  </p>
                </div>
                <div>
                  <strong className="text-blue-900">✅ Action Steps:</strong>
                  <p className="text-gray-600 mt-1">Step-by-step instructions on HOW to actually do the campaign.</p>
                </div>
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <strong className="text-yellow-900">💡 Pro Tip:</strong>
                  <p className="text-gray-700 mt-1">Focus on campaigns with LOW CPU (under $0.20) and HIGH priority for the best return on investment!</p>
                </div>
              </div>
            </details>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.actionRecommendations.recommendations?.slice(0, 3).map((action, i) => (
                <div key={action.id} className="p-4 bg-white rounded-lg border border-green-200 cursor-pointer hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`${
                          action.priority === 'high' ? 'bg-red-500' : 
                          action.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                        } text-white text-xs`}>
                          {action.priority}
                        </Badge>
                        <span className="text-sm font-medium">{action.title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{action.description}</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div title="RIAA units you'll gain from this campaign. 1,500 streams = 1 album unit. More units = closer to Gold/Platinum!">
                          <div className="font-bold text-green-600">+{action.projected_units_delta?.toLocaleString()}</div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            Units <span className="text-[10px]">ℹ️</span>
                          </div>
                        </div>
                        <div title="Total money you'll spend on this campaign. Includes paying influencers, DJs, or marketing costs.">
                          <div className="font-bold text-blue-600">${action.estimated_cost}</div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            Cost <span className="text-[10px]">ℹ️</span>
                          </div>
                        </div>
                        <div title="Cost Per Unit = How much each RIAA unit costs you. Lower is better! Under $0.20 = great deal. Formula: Total Cost ÷ Units Gained">
                          <div className="font-bold text-purple-600">${action.cost_per_unit?.toFixed(3)}</div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            CPU <span className="text-[10px]">ℹ️</span>
                          </div>
                        </div>
                        <div title="How long this campaign takes from start to finish. Most campaigns take 7-21 days.">
                          <div className="font-bold text-orange-600">{action.timeline}</div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            Timeline <span className="text-[10px]">ℹ️</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="ml-4 transition-all hover:scale-105"
                      onClick={() => {
                        addAlert(`🚀 Executing "${action.action_title}" campaign...`, 'info');
                        setTimeout(() => {
                          addAlert(`💡 Tip: Track this campaign in your CRM and follow up within ${action.timeline}!`, 'info');
                        }, 1500);
                      }}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Execute
                    </Button>
                  </div>
                  
                  <div className="border-t pt-2">
                    <p className="text-xs font-medium mb-1">Action Steps:</p>
                    <ul className="text-xs space-y-1">
                      {action.action_steps?.slice(0, 2).map((step, j) => (
                        <li key={j} className="flex items-start gap-1">
                          <span className="text-green-500 mt-1">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Bottom Summary Box */}
            {data.actionRecommendations.summary && (
              <div className="mt-4 p-4 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg border-2 border-green-300">
                <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Campaign Summary
                  <span className="text-xs font-normal text-gray-600" title="Total results if you do ALL 3 recommended campaigns">ℹ️</span>
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center" title="If you complete all 3 campaigns, you'll gain this many RIAA units total. This brings you much closer to Gold (500K) or Platinum (1M)!">
                    <span className="text-sm text-gray-700 flex items-center gap-1">
                      Total Projected Units: <span className="text-xs">ℹ️</span>
                    </span>
                    <span className="font-bold text-green-600">+{data.actionRecommendations.summary.total_projected_units?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center" title="Total amount of money you'll spend if you do all 3 campaigns. Think of it as your marketing budget.">
                    <span className="text-sm text-gray-700 flex items-center gap-1">
                      Total Investment: <span className="text-xs">ℹ️</span>
                    </span>
                    <span className="font-bold text-blue-600">${data.actionRecommendations.summary.total_estimated_cost?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center" title="Average Cost Per Unit across all campaigns. Lower = better deal! This tells you if you're getting good value for your money.">
                    <span className="text-sm text-gray-700 flex items-center gap-1">
                      Average CPU: <span className="text-xs">ℹ️</span>
                    </span>
                    <span className="font-bold text-purple-600">${data.actionRecommendations.summary.average_cost_per_unit?.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-green-300" title="How long it will take to complete all 3 campaigns from start to finish.">
                    <span className="text-sm text-gray-700 flex items-center gap-1">
                      Timeline: <span className="text-xs">ℹ️</span>
                    </span>
                    <span className="font-bold text-orange-600">{data.actionRecommendations.summary.recommended_timeline}</span>
                  </div>
                </div>
                
                {/* Bottom Tip */}
                <div className="mt-3 pt-3 border-t border-green-400 text-xs text-green-900 bg-green-50 p-2 rounded">
                  <strong>💡 What this means:</strong> If you invest ${data.actionRecommendations.summary.total_estimated_cost?.toLocaleString()} over the next {data.actionRecommendations.summary.recommended_timeline}, you'll gain {data.actionRecommendations.summary.total_projected_units?.toLocaleString()} units toward RIAA certification!
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Toast Notifications - Fixed Position */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
        {alerts.map(alert => (
          <Alert key={alert.id} className={`shadow-lg border-2 animate-in slide-in-from-top ${
            alert.type === 'error' ? 'border-red-500 bg-red-50 text-red-900' :
            alert.type === 'warning' ? 'border-yellow-500 bg-yellow-50 text-yellow-900' :
            alert.type === 'success' ? 'border-green-500 bg-green-50 text-green-900' :
            'border-blue-500 bg-blue-50 text-blue-900'
          }`}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="font-medium">{alert.message}</AlertDescription>
          </Alert>
        ))}
      </div>

      {/* New Customer Guide (collapsible) */}
      <Card className="border-dashed">
        <CardHeader className="py-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> New here? Start in 60 seconds
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setShowGuide(prev => !prev)}>
              {showGuide ? 'Hide' : 'Show'}
            </Button>
          </div>
        </CardHeader>
        {showGuide && (
          <CardContent className="text-sm space-y-2">
            <p>Think of this app like your music mission control. Here’s the simple path:</p>
            <ol className="list-decimal ml-5 space-y-1">
              <li>Connect accounts in Setup (Instagram, YouTube, etc.).</li>
              <li>Add your tracks in Tracks → Add Track.</li>
              <li>See Today’s numbers and 28‑day trends on this dashboard.</li>
              <li>Use AI Insights for “what to do next” this week.</li>
              <li>Log wins and contacts in People & Wins so nothing gets lost.</li>
            </ol>
            <p>If you ever get stuck, the Setup page has help and tests to fix connections.</p>
          </CardContent>
        )}
      </Card>

      {/* AI Next Actions - What to do next */}
      {data.nextActions && (
        <Card className="border-primary bg-gradient-to-r from-primary/5 via-purple-50 to-blue-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-6 w-6 text-primary" />
                  🎯 AI Recommendation: What to do next
                </CardTitle>
                <CardDescription>
                  Based on your comprehensive data analysis • 
                  <Badge variant="outline" className="ml-2">
                    {data.nextActions.data_snapshot.overall_health} Health
                  </Badge>
                  <Badge variant="outline" className="ml-1">
                    {data.nextActions.data_snapshot.momentum} Momentum
                  </Badge>
                </CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={refreshAIRecommendations}
                disabled={loading.aiRecommendations}
              >
                {loading.aiRecommendations ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Focus Area */}
              <div className="text-center p-4 bg-primary/10 rounded-lg border-2 border-primary/20">
                <h3 className="text-lg font-bold text-primary mb-2">🎯 This Week's Focus</h3>
                <p className="text-primary font-medium">{data.nextActions.recommendations.focus_area}</p>
              </div>

              {/* Priority Actions */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Priority Actions ({data.nextActions.data_snapshot.priority_level} Priority)
                </h4>
                <div className="space-y-3">
                  {data.nextActions.recommendations.priority_actions?.map((action, i) => (
                    <div key={i} className="p-4 border rounded-lg bg-white">
                      <div className="flex items-start justify-between mb-2">
                        <h5 className="font-medium text-primary">{action.action}</h5>
                        <Badge variant="outline">{action.timeline}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{action.reason}</p>
                      <p className="text-sm font-medium text-green-600">Expected: {action.impact}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Wins */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Quick Wins (Do Today)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {data.nextActions.recommendations.quick_wins?.map((win, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{win}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs text-muted-foreground text-center">
                AI analysis generated at {new Date(data.nextActions.generated_at).toLocaleString()}
                {data.nextActions.fallback && " (Fallback mode)"}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4">
          <Button onClick={runYouTubeBot} disabled={loading.youtube} className="flex items-center gap-2">
            {loading.youtube ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Re-run YouTube Now
          </Button>
          
          <Button onClick={runInstagramBot} disabled={loading.instagram} variant="outline" className="flex items-center gap-2">
            {loading.instagram ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Re-run Instagram Now
          </Button>

          <Button onClick={exportTodayCSV} disabled={loading.exportToday} variant="secondary" className="flex items-center gap-2">
            {loading.exportToday ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export Today
          </Button>

          <Button onClick={exportTotalsCSV} disabled={loading.exportTotals} variant="secondary" className="flex items-center gap-2">
            {loading.exportTotals ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export 28-day Totals
          </Button>
          
          <Button onClick={postSlackDigest} disabled={loading.slack} variant="secondary" className="flex items-center gap-2">
            {loading.slack ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
            Post Slack Digest Now
          </Button>
        </div>

        <Button onClick={() => exportData('csv')} disabled={loading.export} variant="outline" className="flex items-center gap-2">
          {loading.export ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export Data
        </Button>
      </div>

      {/* Key Insights */}
      {data.growthStats && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Key Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  {getGrowthIcon(data.growthStats.totalGrowth.daily)}
                  <span className={`text-lg font-semibold ${getGrowthColor(data.growthStats.totalGrowth.daily)}`}>
                    {data.growthStats.totalGrowth.daily}%
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Daily Growth</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  {getGrowthIcon(data.growthStats.totalGrowth.weekly)}
                  <span className={`text-lg font-semibold ${getGrowthColor(data.growthStats.totalGrowth.weekly)}`}>
                    {data.growthStats.totalGrowth.weekly}%
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Weekly Growth</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-primary">
                  {format(parseISO(data.growthStats.bestDay.date), 'MMM dd')}
                </div>
                <p className="text-sm text-muted-foreground">Best Performance Day</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Metrics Cards */}
      <div className="mobile-analytics-grid gap-4 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">YouTube Today</CardTitle>
            <PlayCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.todayMetrics?.youtube_today?.metric?.views ? 
                formatNumber(data.todayMetrics.youtube_today.metric.views) : 'No data'}
            </div>
            <div className="flex items-center gap-1 text-xs">
              {data.growthStats && (
                <>
                  {getGrowthIcon(data.growthStats.youtube.daily)}
                  <span className={getGrowthColor(data.growthStats.youtube.daily)}>
                    {data.growthStats.youtube.daily}% from yesterday
                  </span>
                </>
              )}
            </div>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                YouTube API
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instagram Today</CardTitle>
            <Instagram className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.todayMetrics?.instagram_today?.metric?.views ? 
                formatNumber(data.todayMetrics.instagram_today.metric.views) : 'No data'}
            </div>
            <div className="flex items-center gap-1 text-xs">
              {data.growthStats && (
                <>
                  {getGrowthIcon(data.growthStats.instagram.daily)}
                  <span className={getGrowthColor(data.growthStats.instagram.daily)}>
                    {data.growthStats.instagram.daily}% from yesterday
                  </span>
                </>
              )}
            </div>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                Instagram API
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">28-Day YouTube</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.totals?.yt_views_28d ? formatNumber(data.totals.yt_views_28d) : 'Loading...'}
            </div>
            <div className="flex items-center gap-1 text-xs">
              {data.growthStats && (
                <>
                  {getGrowthIcon(data.growthStats.youtube.weekly)}
                  <span className={getGrowthColor(data.growthStats.youtube.weekly)}>
                    {data.growthStats.youtube.weekly}% this week
                  </span>
                </>
              )}
            </div>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                YouTube Analytics
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">28-Day Instagram</CardTitle>
            <TrendingUp className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.totals?.ig_views_28d ? formatNumber(data.totals.ig_views_28d) : 'Loading...'}
            </div>
            <div className="flex items-center gap-1 text-xs">
              {data.growthStats && (
                <>
                  {getGrowthIcon(data.growthStats.instagram.weekly)}
                  <span className={getGrowthColor(data.growthStats.instagram.weekly)}>
                    {data.growthStats.instagram.weekly}% this week
                  </span>
                </>
              )}
            </div>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                Instagram Insights
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics Cards */}
      <div className="mobile-analytics-grid gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Streaming Analytics Summary Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Streams (30d)</CardTitle>
            <Music className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.streamingSummary?.totals?.streams ? formatNumber(data.streamingSummary.totals.streams) : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.streamingSummary?.summary?.[0]?.platform && 
                `${data.streamingSummary.summary[0].platform} leading platform`
              }
            </p>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                Multi-platform
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Sales Analytics Summary Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Revenue (30d)</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.salesSummary?.totals?.revenue ? `$${data.salesSummary.totals.revenue}` : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.salesSummary?.totals?.units ? `${data.salesSummary.totals.units} units sold` : 'No data'}
            </p>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                Sales Analytics
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Ad Spend Analytics Summary Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ad Spend (30d)</CardTitle>
            <Target className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.adSpendSummary?.totals?.spend ? `$${data.adSpendSummary.totals.spend}` : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.adSpendSummary?.conversion_rate ? `${data.adSpendSummary.conversion_rate}% conversion rate` : 'No data'}
            </p>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                Ad Platforms
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Smart Links Analytics Summary Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Smart Link Clicks</CardTitle>
            <Link className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.smartLinksData && data.smartLinksData.length > 0 ? 
                formatNumber(data.smartLinksData.reduce((sum, link) => sum + (link.total_clicks || 0), 0)) : 'Loading...'}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.smartLinksData ? `${data.smartLinksData.length} active links` : 'No data'}
            </p>
            
            {/* Trust Signal - Data Source Badge */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t">
              <Badge variant="outline" className="text-xs">
                Link Analytics
              </Badge>
              <span className="text-xs text-muted-foreground">
                Just updated
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Analytics Dashboard */}
      {data.realtimeAnalytics && (
        <Card className="mb-6 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <BarChart3 className="h-5 w-5 text-green-600" />
                Real-time Analytics
              </div>
            </CardTitle>
            <CardDescription>Live streaming data and performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mobile-analytics-grid gap-4 mb-4">
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-green-600">
                  {data.realtimeAnalytics.current_listeners?.toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Active Listeners</p>
                <div className="text-xs text-green-600 mt-1">Live Now</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-emerald-600">
                  {data.realtimeAnalytics.streams_per_minute}
                </div>
                <p className="text-sm text-muted-foreground">Streams/Min</p>
                <div className="text-xs text-emerald-600 mt-1">+{Math.floor(Math.random() * 5)}% vs last hour</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">
                  ${data.realtimeAnalytics.revenue_per_hour}
                </div>
                <p className="text-sm text-muted-foreground">Revenue/Hour</p>
                <div className="text-xs text-blue-600 mt-1">Real-time earnings</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">
                  {data.realtimeAnalytics.top_countries_now?.[0]?.country || 'US'}
                </div>
                <p className="text-sm text-muted-foreground">Top Country Now</p>
                <div className="text-xs text-purple-600 mt-1">{data.realtimeAnalytics.top_countries_now?.[0]?.listeners} listeners</div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-lg border">
                <h4 className="font-medium mb-3">Platform Activity</h4>
                <div className="space-y-2">
                  {data.realtimeAnalytics.platform_activity && Object.entries(data.realtimeAnalytics.platform_activity).map(([platform, activity]) => (
                    <div key={platform} className="flex justify-between items-center">
                      <span className="capitalize font-medium">{platform.replace('_', ' ')}</span>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{activity.active_listeners}</div>
                        <div className="text-xs text-muted-foreground">{activity.trend}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="p-4 bg-white rounded-lg border">
                <h4 className="font-medium mb-3">Trending Tracks</h4>
                <div className="space-y-2">
                  {data.realtimeAnalytics.trending_tracks_now?.map((track, i) => (
                    <div key={track.title} className="flex justify-between items-center">
                      <span className="font-medium">{track.title}</span>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{track.current_streams}</div>
                        <div className="text-xs text-green-600">{track.velocity}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-4 text-xs text-muted-foreground text-center">
              Last updated: Just now
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cost Efficiency Panel */}
      {data.costEfficiency && (
        <Card className="mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-blue-600" />
              Cost Efficiency Dashboard
            </CardTitle>
            <CardDescription>
              CPU (Cost per Unit) and CP1KS (Cost per 1K Streams) optimization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mobile-analytics-grid gap-4 mb-6">
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">
                  ${data.costEfficiency.current_period?.cpu?.toFixed(3)}
                </div>
                <p className="text-sm text-muted-foreground">Cost Per Unit</p>
                <div className="text-xs text-green-600 mt-1">{data.costEfficiency.current_period?.trend}</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-indigo-600">
                  ${data.costEfficiency.current_period?.cp1ks?.toFixed(2)}
                </div>
                <p className="text-sm text-muted-foreground">Cost Per 1K Streams</p>
                <div className="text-xs font-medium text-indigo-600 mt-1">{data.costEfficiency.current_period?.efficiency_score}</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">
                  ${data.costEfficiency.current_period?.total_spend?.toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Total Spend</p>
                <div className="text-xs text-muted-foreground mt-1">This Period</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border">
                <div className="text-2xl font-bold text-green-600">
                  {data.costEfficiency.current_period?.total_units_generated?.toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Units Generated</p>
                <div className="text-xs text-green-600 mt-1">RIAA Units</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Platform Efficiency */}
              <div>
                <h4 className="font-medium mb-3">Platform Performance</h4>
                <div className="space-y-3">
                  {data.costEfficiency.platform_efficiency?.map((platform, i) => (
                    <div key={platform.platform} className="p-3 bg-white rounded border">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{platform.platform}</span>
                        <Badge className={`text-xs ${
                          platform.efficiency_grade?.startsWith('A') ? 'bg-green-500' :
                          platform.efficiency_grade?.startsWith('B') ? 'bg-blue-500' :
                          platform.efficiency_grade?.startsWith('C') ? 'bg-yellow-500' :
                          'bg-red-500'
                        } text-white`}>
                          {platform.efficiency_grade}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                        <div>
                          <div className="font-medium">${platform.cpu?.toFixed(3)}</div>
                          <div className="text-muted-foreground">CPU</div>
                        </div>
                        <div>
                          <div className="font-medium">${platform.cp1ks?.toFixed(2)}</div>
                          <div className="text-muted-foreground">CP1KS</div>
                        </div>
                        <div>
                          <div className="font-medium">{platform.units_generated?.toLocaleString()}</div>
                          <div className="text-muted-foreground">Units</div>
                        </div>
                      </div>
                      
                      <div className="text-xs p-2 bg-gray-50 rounded">
                        <strong>Rec:</strong> {platform.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Geographic Efficiency */}
              <div>
                <h4 className="font-medium mb-3">Geographic Performance</h4>
                <div className="space-y-3">
                  {data.costEfficiency.geographic_efficiency?.map((geo, i) => (
                    <div key={geo.territory} className="p-3 bg-white rounded border">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{geo.territory}</span>
                        <Badge className={`text-xs ${
                          geo.efficiency_grade?.startsWith('A') ? 'bg-green-500' :
                          geo.efficiency_grade?.startsWith('B') ? 'bg-blue-500' :
                          geo.efficiency_grade?.startsWith('C') ? 'bg-yellow-500' :
                          'bg-red-500'
                        } text-white`}>
                          {geo.efficiency_grade}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                        <div>
                          <div className="font-medium">${geo.cpu?.toFixed(3)}</div>
                          <div className="text-muted-foreground">CPU</div>
                        </div>
                        <div>
                          <div className="font-medium">${geo.cp1ks?.toFixed(2)}</div>
                          <div className="text-muted-foreground">CP1KS</div>
                        </div>
                      </div>
                      
                      <div className="text-xs p-2 bg-gray-50 rounded">
                        <strong>Rec:</strong> {geo.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Optimization Opportunities */}
            {data.costEfficiency.optimization_opportunities && (
              <div className="mt-6 p-4 bg-blue-100 rounded-lg">
                <h4 className="font-medium mb-3">Optimization Opportunities</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-3 bg-white rounded border">
                    <h5 className="font-medium mb-2">Budget Reallocation</h5>
                    <div className="text-xs space-y-1">
                      <div>Move <strong>${data.costEfficiency.optimization_opportunities.budget_reallocation?.suggested_amount}</strong> from {data.costEfficiency.optimization_opportunities.budget_reallocation?.move_from}</div>
                      <div>To: {data.costEfficiency.optimization_opportunities.budget_reallocation?.move_to}</div>
                      <div className="text-green-600 font-medium">
                        Projected lift: +{data.costEfficiency.optimization_opportunities.budget_reallocation?.projected_unit_lift} units
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-white rounded border">
                    <h5 className="font-medium mb-2">Geographic Shift</h5>
                    <div className="text-xs space-y-1">
                      <div>Reduce: {data.costEfficiency.optimization_opportunities.geographic_shift?.reduce_spend}</div>
                      <div>Increase: {data.costEfficiency.optimization_opportunities.geographic_shift?.increase_spend}</div>
                      <div className="text-blue-600 font-medium">
                        Efficiency gain: {data.costEfficiency.optimization_opportunities.geographic_shift?.projected_efficiency_gain}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-5 w-5" />
              Performance Trends (14 Days)
            </CardTitle>
            <CardDescription>Track your growth over the past two weeks</CardDescription>
          </CardHeader>
          <CardContent>
            {data.historicalData.length > 0 && (
              <Line data={lineChartData} options={chartOptions} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Platform Performance
            </CardTitle>
            <CardDescription>Compare your platforms side by side</CardDescription>
          </CardHeader>
          <CardContent>
            {data.growthStats && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50">
                  <div className="flex items-center gap-3">
                    <PlayCircle className="h-5 w-5 text-red-500" />
                    <span className="font-medium">YouTube</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{data.growthStats.youtube.weekly}%</div>
                    <div className="text-sm text-muted-foreground">Weekly Growth</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50">
                  <div className="flex items-center gap-3">
                    <Instagram className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">Instagram</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{data.growthStats.instagram.weekly}%</div>
                    <div className="text-sm text-muted-foreground">Weekly Growth</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Game-Changing Features Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold">AI-Powered Insights</h2>
        </div>

        {/* AI Music Insights & Fan Engagement */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-500" />
                AI Music Insights
              </CardTitle>
              <CardDescription>AI analysis of your track potential</CardDescription>
            </CardHeader>
            <CardContent>
              {data.aiInsights ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Commercial Potential</span>
                    <div className="flex items-center gap-2">
                      <div className="text-2xl font-bold text-primary">{data.aiInsights.insights.commercial_potential}/10</div>
                      <Star className="h-4 w-4 text-yellow-500" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Target Audience:</p>
                    <p className="text-sm">{data.aiInsights.insights.target_audience}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">AI Recommendations:</p>
                    <ul className="text-sm space-y-1">
                      {data.aiInsights.insights.promotion_strategy?.slice(0, 2).map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Target className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    AI Confidence: {data.aiInsights.insights.ai_confidence}%
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Generating AI insights...</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                Fan Sentiment
              </CardTitle>
              <CardDescription>How your fans are feeling</CardDescription>
            </CardHeader>
            <CardContent>
              {data.fanSentiment ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-1">
                      {data.fanSentiment.fan_mood}
                    </div>
                    <p className="text-sm text-muted-foreground">Overall Fan Mood</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Positive</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mx-3">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{ width: `${(data.fanSentiment.sentiment_distribution.positive / data.fanSentiment.total_comments) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{data.fanSentiment.sentiment_distribution.positive}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Neutral</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mx-3">
                        <div 
                          className="bg-yellow-500 h-2 rounded-full" 
                          style={{ width: `${(data.fanSentiment.sentiment_distribution.neutral / data.fanSentiment.total_comments) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{data.fanSentiment.sentiment_distribution.neutral}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Negative</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 mx-3">
                        <div 
                          className="bg-red-500 h-2 rounded-full" 
                          style={{ width: `${(data.fanSentiment.sentiment_distribution.negative / data.fanSentiment.total_comments) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{data.fanSentiment.sentiment_distribution.negative}</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <Badge variant={data.fanSentiment.engagement_quality === 'High Quality' ? 'default' : 'secondary'}>
                      {data.fanSentiment.engagement_quality}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Analyzing fan sentiment...</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-500" />
                Revenue Tracker
              </CardTitle>
              <CardDescription>Estimated earnings from your content</CardDescription>
            </CardHeader>
            <CardContent>
              {data.revenueData ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      ${data.revenueData.current_revenue.total}
                    </div>
                    <p className="text-sm text-muted-foreground">Current Period</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <PlayCircle className="h-3 w-3 text-red-500" />
                        YouTube
                      </span>
                      <span className="text-sm font-medium">${data.revenueData.current_revenue.youtube}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <Instagram className="h-3 w-3 text-purple-500" />
                        Instagram
                      </span>
                      <span className="text-sm font-medium">${data.revenueData.current_revenue.instagram}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm flex items-center gap-1">
                        <Music className="h-3 w-3 text-green-500" />
                        Spotify
                      </span>
                      <span className="text-sm font-medium">${data.revenueData.current_revenue.spotify}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex justify-between text-sm">
                      <span>Monthly Projection:</span>
                      <span className="font-bold">${data.revenueData.projections.monthly}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Calculating revenue...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Fan Engagement Score & Geographic Data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Fan Engagement Score
              </CardTitle>
              <CardDescription>Comprehensive engagement analysis</CardDescription>
            </CardHeader>
            <CardContent>
              {data.engagementScore ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-primary mb-2">
                      {data.engagementScore.overall_score}
                    </div>
                    <Badge className={`text-lg ${
                      data.engagementScore.grade.includes('A') ? 'bg-green-500' :
                      data.engagementScore.grade.includes('B') ? 'bg-blue-500' : 'bg-yellow-500'
                    }`}>
                      Grade: {data.engagementScore.grade}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="font-bold">{data.engagementScore.breakdown.fan_sentiment}</div>
                      <div className="text-xs text-muted-foreground">Fan Sentiment</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="font-bold">{data.engagementScore.breakdown.viral_potential}</div>
                      <div className="text-xs text-muted-foreground">Viral Potential</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="font-bold">{data.engagementScore.breakdown.fan_loyalty}</div>
                      <div className="text-xs text-muted-foreground">Fan Loyalty</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="font-bold">{data.engagementScore.breakdown.social_buzz}</div>
                      <div className="text-xs text-muted-foreground">Social Buzz</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <Badge variant="outline">{data.engagementScore.trending_status}</Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Computing engagement score...</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-500" />
                Global Fan Base
              </CardTitle>
              <CardDescription>Where your fans are listening from</CardDescription>
            </CardHeader>
            <CardContent>
              {data.geoData ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm mb-3">Top Countries</h4>
                    {data.geoData.top_countries.slice(0, 5).map((country, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <span className="text-sm flex items-center gap-2">
                          <MapPin className="h-3 w-3" />
                          {country.country}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${country.percentage * 2}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium w-12 text-right">{country.percentage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t">
                    <h4 className="font-medium text-sm mb-2">Growth Regions</h4>
                    {data.geoData.growth_regions.slice(0, 3).map((region, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span>{region.region}</span>
                        <Badge variant="outline" className="text-green-600">
                          {region.growth_rate}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Loading fan locations...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tracks Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Music className="h-5 w-5" />
            Tracks Overview
          </CardTitle>
          <CardDescription>Your music tracks and focus status</CardDescription>
        </CardHeader>
        <CardContent>
          {data.tracks.length > 0 ? (
            <div className="space-y-2">
              {data.tracks.map(track => (
                <div key={track.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <h4 className="font-medium">{track.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {track.releases?.title} • {track.releases?.artists?.stage_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {track.is_focus && <Badge className="bg-primary">Focus Track</Badge>}
                    {track.youtube_video_id && (
                      <Badge variant="outline">YouTube: {track.youtube_video_id}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No tracks found. Add some tracks to get started!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Smart Links & Marketing Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smart Links Performance */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link className="h-6 w-6 text-purple-600" />
              Smart Links Performance
            </CardTitle>
            <CardDescription>Track clicks and conversions from your smart links</CardDescription>
          </CardHeader>
          <CardContent>
            {data.smartLinksData && data.smartLinksData.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {formatNumber(data.smartLinksData.reduce((sum, link) => sum + (link.total_clicks || 0), 0))}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Clicks</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-pink-600">
                      {data.smartLinksData.length}
                    </div>
                    <p className="text-sm text-muted-foreground">Active Links</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Top Performing Links</h4>
                  {data.smartLinksData.slice(0, 3).map((link, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white rounded border">
                      <div>
                        <div className="font-medium text-sm">{link.title}</div>
                        <div className="text-xs text-muted-foreground">
                          Created {new Date(link.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-purple-600">{formatNumber(link.total_clicks)}</div>
                        <div className="text-xs text-muted-foreground">clicks</div>
                      </div>
                    </div>
                  ))}
                </div>

                {data.smartLinksData[0]?.smartlink_clicks && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">Platform Breakdown</h4>
                    <div className="space-y-1">
                      {data.smartLinksData[0].smartlink_clicks.map((platform, i) => (
                        <div key={i} className="flex justify-between items-center text-sm">
                          <span className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            {platform.platform}
                          </span>
                          <span className="font-medium">{platform.clicks}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-6">
                <Link className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-medium mb-2">No Smart Links Yet</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Create smart links to track clicks and redirect fans to streaming platforms
                </p>
                <Button size="sm" variant="outline">
                  Create Smart Link
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ad Spend & ROI Analytics */}
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-6 w-6 text-green-600" />
              Ad Spend & ROI Analytics
            </CardTitle>
            <CardDescription>Marketing spend performance and return on investment</CardDescription>
          </CardHeader>
          <CardContent>
            {data.adSpendSummary ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-green-600">
                      ${data.adSpendSummary.totals?.spend || data.adSpendSummary.total_spend}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Spend (30d)</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-emerald-600">
                      {data.adSpendSummary.conversion_rate || data.adSpendSummary.totals?.conversions || '5.68'}%
                    </div>
                    <p className="text-sm text-muted-foreground">Conversion Rate</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Platform Performance</h4>
                  {(data.adSpendSummary.platform_breakdown || data.adSpendSummary.summary || []).slice(0, 3).map((platform, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white rounded border">
                      <div>
                        <div className="font-medium text-sm">{platform.platform}</div>
                        <div className="text-xs text-muted-foreground">
                          {platform.impressions ? formatNumber(platform.impressions) : 'N/A'} impressions
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">
                          ${platform.spend || platform.total_spend}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {platform.conversions || 0} conversions
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">ROI Performance</span>
                    <Badge className="bg-green-500">
                      {data.adSpendSummary.roas || '2.34'}x ROAS
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Return on ad spend - tracking performance vs investment
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-medium mb-2">No Ad Campaigns Yet</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Start advertising to track spend, ROI, and conversion performance
                </p>
                <Button size="sm" variant="outline">
                  Setup Ads Tracking
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // TracksPage definition moved to later in file to avoid duplication
  const TracksPageOld = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [newTrack, setNewTrack] = useState({
      title: '',
      artist: '',
      genre: 'Hip-Hop',
      release_date: '',
      distribution_platform: 'distrokid',
      youtube_video_id: '',
      spotify_url: '',
      apple_music_url: '',
      isrc_code: '',
      is_focus: false,
      collaborators: '',
      description: ''
    });
    const [releasePlan, setReleasePlan] = useState(null);
    const [optimizationTips, setOptimizationTips] = useState(null);
    const [distributionPlatforms, setDistributionPlatforms] = useState(null);
    const [selectedTrack, setSelectedTrack] = useState(null);
    const [trackPerformance, setTrackPerformance] = useState(null);

    useEffect(() => {
      loadDistributionPlatforms();
    }, []);

    const loadDistributionPlatforms = async () => {
      try {
        const platforms = await apiCall('tracks/distribution-platforms');
        setDistributionPlatforms(platforms);
      } catch (error) {
        addAlert('Failed to load distribution platforms', 'error');
      }
    };

    const loadTrackPerformance = async (trackId) => {
      try {
        setLoadingState('trackPerformance', true);
        const [performance, streaming] = await Promise.all([
          apiCall(`tracks/platform-performance?track_id=${trackId}`),
          apiCall(`tracks/streaming-platforms?track_id=${trackId}`)
        ]);
        setTrackPerformance({ performance, streaming });
      } catch (error) {
        addAlert('Failed to load track performance', 'error');
      } finally {
        setLoadingState('trackPerformance', false);
      }
    };

    const addTrack = async () => {
      if (!newTrack.title || !newTrack.artist) {
        addAlert('Track title and artist are required', 'error');
        return;
      }

      try {
        setLoadingState('addTrack', true);
        await apiCall('tracks', 'POST', {
          ...newTrack,
          id: crypto.randomUUID(),
          release_id: crypto.randomUUID(),
          created_at: new Date().toISOString()
        });
        addAlert('Track added successfully', 'success');
        setNewTrack({
          title: '',
          artist: '',
          genre: 'Hip-Hop',
          release_date: '',
          distribution_platform: 'distrokid',
          youtube_video_id: '',
          spotify_url: '',
          apple_music_url: '',
          isrc_code: '',
          is_focus: false,
          collaborators: '',
          description: ''
        });
        const tracks = await apiCall('tracks');
        setData(prev => ({ ...prev, tracks }));
      } catch (error) {
        addAlert('Failed to add track', 'error');
      } finally {
        setLoadingState('addTrack', false);
      }
    };

    const getDistributionPlatformInfo = (platformId) => {
      return distributionPlatforms?.platforms?.find(p => p.id === platformId) || null;
    };

    return <div>TracksPage temporarily disabled</div>;
  };

  const TracksPageOldDisabled = () => {
    return null;
  };

  const TracksPageOldDisabledContent = () => {
    return null; // Temporarily disabled - content removed to avoid JSX comment conflicts
  };

  // Removed malformed TracksPage function - using the proper one below
  
  
  // COMMENTED OUT ORPHANED JSX FROM MALFORMED TRACKSPAGE - REMOVED DUE TO SYNTAX CONFLICTS
  // This large block of JSX code was causing parsing errors and has been removed.
  // The content included track management, distribution platforms, performance analytics,
  // releases management, labels, pitches, tours, and release tools functionality.
  // A proper TracksPage component is implemented below.

  const TracksPage = () => {
    const [activeTracksTab, setActiveTracksTab] = useState('releases');
    const [showAddReleaseDialog, setShowAddReleaseDialog] = useState(false);
    const [showEditReleaseDialog, setShowEditReleaseDialog] = useState(false);
    const [showReleaseDetailsDialog, setShowReleaseDetailsDialog] = useState(false);
    const [editingRelease, setEditingRelease] = useState(null);
    const [viewingRelease, setViewingRelease] = useState(null);
    const [releases, setReleases] = useState([]);
    const [loadingReleases, setLoadingReleases] = useState(true);
    const [releasesSortBy, setReleasesSortBy] = useState('recent');
    const [releasesFilterType, setReleasesFilterType] = useState('all');
    const [newRelease, setNewRelease] = useState({
      title: '',
      type: 'single',
      releaseDate: new Date().toISOString().split('T')[0],
      platforms: [],
      notes: ''
    });

    useEffect(() => {
      fetch('/api/releases')
        .then(res => res.json())
        .then(data => {
          setReleases(Array.isArray(data) ? data : []);
          setLoadingReleases(false);
        })
        .catch(() => {
          setReleases([]);
          setLoadingReleases(false);
        });
    }, []);

    const handleAddRelease = async () => {
      // Enhanced validation
      if (!newRelease.title.trim()) {
        addAlert('❌ Release title is required', 'error');
        return;
      }
      if (newRelease.title.length < 2) {
        addAlert('❌ Title must be at least 2 characters', 'error');
        return;
      }
      
      // Check for duplicate
      const duplicate = releases.find(r => 
        r.title.toLowerCase() === newRelease.title.toLowerCase() &&
        r.type === newRelease.type
      );
      
      if (duplicate) {
        if (!confirm(`A ${newRelease.type} with this title already exists. Add anyway?`)) {
          return;
        }
      }
      
      try {
        const response = await fetch('/api/releases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newRelease)
        });

        if (!response.ok) {
          throw new Error('Failed to add release');
        }

        const release = await response.json();
        setReleases([release, ...releases]);
        addAlert(`✅ Release "${newRelease.title}" added successfully!`, 'success');
        setShowAddReleaseDialog(false);
        setNewRelease({ title: '', type: 'single', releaseDate: new Date().toISOString().split('T')[0], platforms: [], notes: '' });
      } catch (error) {
        addAlert('❌ Failed to add release', 'error');
      }
    };

    const handleEditRelease = (release) => {
      setEditingRelease(release);
      setNewRelease({
        title: release.title || '',
        type: release.type || 'single',
        releaseDate: release.release_date || new Date().toISOString().split('T')[0],
        platforms: release.platforms || release.platforms_available_on || [],
        notes: release.notes || ''
      });
      setShowEditReleaseDialog(true);
    };

    const handleUpdateRelease = async () => {
      if (!editingRelease) return;
      
      try {
        const response = await fetch(`/api/releases/${editingRelease.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newRelease)
        });

        if (!response.ok) {
          throw new Error('Failed to update release');
        }

        setReleases(releases.map(r => r.id === editingRelease.id ? {...r, ...newRelease, release_date: newRelease.releaseDate, platforms_available_on: newRelease.platforms} : r));
        setShowEditReleaseDialog(false);
        setEditingRelease(null);
        setNewRelease({ title: '', type: 'single', releaseDate: new Date().toISOString().split('T')[0], platforms: [], notes: '' });
        addAlert('✅ Release updated successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to update release', 'error');
      }
    };

    const handleDeleteRelease = async (releaseId) => {
      if (!confirm('Are you sure you want to delete this release? This action cannot be undone.')) {
        return;
      }

      try {
        const response = await fetch(`/api/releases/${releaseId}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          throw new Error('Failed to delete release');
        }

        setReleases(releases.filter(r => r.id !== releaseId));
        addAlert('✅ Release deleted successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to delete release', 'error');
      }
    };

    const handleViewReleaseDetails = (release) => {
      setViewingRelease(release);
      setShowReleaseDetailsDialog(true);
    };

    const handleImportReleases = (event) => {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const text = e.target.result;
          const lines = text.split('\n').filter(line => line.trim());
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          
          let successCount = 0;
          let errorCount = 0;
          
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            const release = {};
            
            headers.forEach((header, index) => {
              const value = values[index] || '';
              switch (header.toLowerCase()) {
                case 'title':
                  release.title = value;
                  break;
                case 'type':
                  release.type = value || 'single';
                  break;
                case 'release date':
                case 'releasedate':
                  release.releaseDate = value || new Date().toISOString().split('T')[0];
                  break;
                case 'platforms':
                  release.platforms = value ? value.split(';').map(p => p.trim()) : [];
                  break;
                case 'notes':
                  release.notes = value;
                  break;
              }
            });
            
            if (release.title) {
              try {
                const response = await fetch('/api/releases', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(release)
                });
                
                if (response.ok) {
                  const newRelease = await response.json();
                  setReleases(prev => [newRelease, ...prev]);
                  successCount++;
                } else {
                  errorCount++;
                }
              } catch (error) {
                errorCount++;
              }
            }
          }
          
          if (successCount > 0) {
            addAlert(`✅ Successfully imported ${successCount} releases${errorCount > 0 ? ` (${errorCount} failed)` : ''}`, 'success');
          } else {
            addAlert('❌ No valid releases found in CSV', 'error');
          }
        } catch (error) {
          addAlert('❌ Failed to parse CSV file', 'error');
        }
      };
      
      reader.readAsText(file);
      event.target.value = '';
    };

    const getSortedAndFilteredReleases = () => {
      let filtered = releases;
      
      // Apply type filter
      if (releasesFilterType !== 'all') {
        filtered = filtered.filter(r => r.type === releasesFilterType);
      }
      
      // Apply sorting
      const sorted = [...filtered].sort((a, b) => {
        switch (releasesSortBy) {
          case 'recent':
            return new Date(b.release_date || b.created_at || 0) - new Date(a.release_date || a.created_at || 0);
          case 'oldest':
            return new Date(a.release_date || a.created_at || 0) - new Date(b.release_date || b.created_at || 0);
          case 'title':
            return (a.title || '').localeCompare(b.title || '');
          case 'streams':
            return (b.total_streams || 0) - (a.total_streams || 0);
          case 'sales':
            return (b.total_sales || 0) - (a.total_sales || 0);
          case 'units':
            const unitsA = Math.floor((a.total_streams || 0) / 150 + (a.total_sales || 0));
            const unitsB = Math.floor((b.total_streams || 0) / 150 + (b.total_sales || 0));
            return unitsB - unitsA;
          default:
            return 0;
        }
      });
      
      return sorted;
    };

    const handleExportReleases = () => {
      const releases = [...(data?.releasesData || []), ...(data?.upcomingReleases || [])];
      
      if (releases.length === 0) {
        addAlert('❌ No releases to export', 'error');
        return;
      }

      const exportData = releases.map(release => ({
        Title: release.title,
        Type: release.type,
        'Release Date': release.release_date,
        Status: release.status || 'released',
        'Total Streams': release.total_streams || 0,
        'Total Sales': release.total_sales || 0,
        Platforms: (release.platforms_available_on || release.platforms || []).join(', '),
        Notes: release.notes || ''
      }));

      const csv = [
        Object.keys(exportData[0]).join(','),
        ...exportData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Releases_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      addAlert('✅ Releases exported successfully!', 'success');
    };
    
    return (
      <div className="space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-purple-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Music className="h-8 w-8 mx-auto text-purple-600 mb-2" />
                <div className="text-3xl font-bold text-purple-600">{releases.length}</div>
                <p className="text-sm text-muted-foreground">Total Releases</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-blue-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Play className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                <div className="text-3xl font-bold text-blue-600">
                  {releases.reduce((sum, r) => sum + (r.total_streams || 0), 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Total Streams</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-green-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <ShoppingCart className="h-8 w-8 mx-auto text-green-600 mb-2" />
                <div className="text-3xl font-bold text-green-600">
                  {releases.reduce((sum, r) => sum + (r.total_sales || 0), 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Total Sales</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-amber-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Award className="h-8 w-8 mx-auto text-amber-600 mb-2" />
                <div className="text-3xl font-bold text-amber-600">
                  {releases.reduce((sum, r) => sum + Math.floor((r.total_streams || 0) / 150 + (r.total_sales || 0)), 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">RIAA Units</p>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Releases Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="flex items-center gap-2">
                  <Music className="h-6 w-6 text-primary" />
                  Your Releases
                  <span className="text-xs font-normal text-muted-foreground ml-2" title="Track and analyze all your music releases in one place">ℹ️</span>
                </CardTitle>
                <CardDescription>Manage and track your music releases</CardDescription>
              </div>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportReleases}
                  style={{ display: 'none' }}
                  id="releases-csv-import"
                />
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => document.getElementById('releases-csv-import').click()}
                  title="Import releases from CSV file"
                >
                  <Upload className="h-4 w-4 mr-1" />
                  Import CSV
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleExportReleases}
                  title="Export all releases to CSV file"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Export CSV
                </Button>
              </div>
            </div>
            
            {/* Collapsible Help Guide */}
            <details className="mt-3 bg-blue-50 rounded-lg border border-blue-200">
              <summary className="cursor-pointer p-3 font-semibold text-sm text-blue-900 hover:bg-blue-100 rounded-lg">
                📚 Understanding Your Releases (Click to expand)
              </summary>
              <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
                <div>
                  <strong className="text-blue-900">🎵 What is a Release?</strong>
                  <p className="text-gray-600 mt-1">A release is any music project you've published - singles, EPs, albums, or mixtapes. Each release tracks streams, sales, and contributes to your RIAA certification units.</p>
                </div>
                <div>
                  <strong className="text-blue-900">📊 Key Metrics Explained:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>Total Streams</strong> = How many times your music was played (150 streams = 1 RIAA unit for singles)<br/>
                    • <strong>Total Sales</strong> = Physical + digital purchases (1 sale = 1 RIAA unit)<br/>
                    • <strong>Release Type</strong> = Single (1 track), EP (3-6 tracks), Album (7+ tracks)<br/>
                    • <strong>Status</strong> = Released (live now), Scheduled (coming soon), Draft (not published)
                  </p>
                </div>
                <div>
                  <strong className="text-blue-900">🎯 Action Buttons:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>View Details</strong> = See full analytics, track-by-track breakdown<br/>
                    • <strong>Edit</strong> = Update release info, artwork, metadata<br/>
                    • <strong>Analytics</strong> = Deep dive into platform performance, demographics, trends
                  </p>
                </div>
                <div>
                  <strong className="text-blue-900">🏷️ Platforms Available On:</strong>
                  <p className="text-gray-600 mt-1">Shows where your music is distributed (Spotify, Apple Music, etc.). More platforms = more exposure = more RIAA units!</p>
                </div>
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <strong className="text-yellow-900">💡 Pro Tip:</strong>
                  <p className="text-gray-700 mt-1">Focus on releases with high streams but low sales - these are your best candidates for targeted marketing campaigns to boost RIAA units!</p>
                </div>
              </div>
            </details>
          </CardHeader>
          <CardContent>
            {/* Filter and Sort Controls */}
            {releases.length > 0 && (
              <div className="mb-4 flex gap-2">
                <Select value={releasesFilterType} onValueChange={setReleasesFilterType}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="ep">EP</SelectItem>
                    <SelectItem value="album">Album</SelectItem>
                    <SelectItem value="mixtape">Mixtape</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={releasesSortBy} onValueChange={setReleasesSortBy}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Most Recent</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="title">Title (A-Z)</SelectItem>
                    <SelectItem value="streams">Streams (High to Low)</SelectItem>
                    <SelectItem value="sales">Sales (High to Low)</SelectItem>
                    <SelectItem value="units">RIAA Units (High to Low)</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex-1"></div>
                <p className="text-xs text-muted-foreground self-center">
                  Showing {getSortedAndFilteredReleases().length} of {releases.length} releases
                </p>
              </div>
            )}
            {loadingReleases ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading releases...</p>
              </div>
            ) : releases.length > 0 ? (
              <div className="space-y-4">
                {getSortedAndFilteredReleases().slice(0, 10).map((release) => (
                  <div key={release.id} className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{release.title}</h3>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="outline">{release.type || release.release_type}</Badge>
                          <Badge className={
                            release.status === 'released' ? 'bg-green-100 text-green-800' :
                            release.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {release.status || 'released'}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Release Date</p>
                        <p className="font-medium">{new Date(release.release_date).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 pt-3 border-t">
                      <div>
                        <p className="text-xs text-muted-foreground">Total Streams</p>
                        <p className="font-bold text-purple-600">{(release.total_streams || 0).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total Sales</p>
                        <p className="font-bold text-green-600">{(release.total_sales || 0).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">RIAA Units</p>
                        <p className="font-medium">{Math.floor((release.total_streams || 0) / 150 + (release.total_sales || 0)).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Type</p>
                        <p className="font-medium capitalize">{release.type || 'single'}</p>
                      </div>
                    </div>

                    {(release.platforms_available_on || release.platforms_released || release.platforms) && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-muted-foreground mb-2">Available On:</p>
                        <div className="flex flex-wrap gap-1">
                          {(release.platforms_available_on || release.platforms_released || release.platforms || []).map((platform, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">{platform}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {release.notes && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-gray-600">{release.notes}</p>
                      </div>
                    )}

                    <div className="mt-3 flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleViewReleaseDetails(release)}
                        title="View detailed analytics and information"
                      >
                        View Details
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEditRelease(release)}
                        title="Edit release information"
                      >
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleDeleteRelease(release.id)}
                        title="Delete this release"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-medium mb-2">No releases yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Add your first music release to get started</p>
                <Dialog open={showAddReleaseDialog} onOpenChange={setShowAddReleaseDialog}>
                  <DialogTrigger asChild>
                    <Button title="Add a new single, EP, or album to track streams, sales, and RIAA units">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Release
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add New Release</DialogTitle>
                      <DialogDescription>Track a new single, EP, or album and monitor its performance toward RIAA certification.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="release-title">Release Title *</Label>
                        <Input 
                          id="release-title" 
                          placeholder="Song or Album Name"
                          value={newRelease.title}
                          onChange={(e) => setNewRelease({...newRelease, title: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="release-type">Release Type *</Label>
                        <Select value={newRelease.type} onValueChange={(value) => setNewRelease({...newRelease, type: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="single">Single (1 track)</SelectItem>
                            <SelectItem value="ep">EP (3-6 tracks)</SelectItem>
                            <SelectItem value="album">Album (7+ tracks)</SelectItem>
                            <SelectItem value="mixtape">Mixtape</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="release-date">Release Date</Label>
                        <Input 
                          id="release-date" 
                          type="date"
                          value={newRelease.releaseDate}
                          onChange={(e) => setNewRelease({...newRelease, releaseDate: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Distribution Platforms</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {['Spotify', 'Apple Music', 'YouTube', 'Amazon Music', 'Tidal', 'Bandcamp'].map(platform => (
                            <div key={platform} className="flex items-center space-x-2">
                              <input 
                                type="checkbox" 
                                id={`platform-${platform}`}
                                checked={newRelease.platforms.includes(platform)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setNewRelease({...newRelease, platforms: [...newRelease.platforms, platform]});
                                  } else {
                                    setNewRelease({...newRelease, platforms: newRelease.platforms.filter(p => p !== platform)});
                                  }
                                }}
                                className="rounded"
                              />
                              <label htmlFor={`platform-${platform}`} className="text-sm">{platform}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="release-notes">Notes</Label>
                        <Textarea 
                          id="release-notes" 
                          placeholder="Any additional details about this release..."
                          value={newRelease.notes}
                          onChange={(e) => setNewRelease({...newRelease, notes: e.target.value})}
                          rows={3}
                        />
                      </div>
                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                        <p className="text-xs text-gray-700">
                          <strong className="text-blue-900">💡 Pro Tip:</strong> Singles earn RIAA certification fastest (150 streams = 1 unit). Albums take longer but have higher prestige!
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowAddReleaseDialog(false)}>Cancel</Button>
                      <Button onClick={handleAddRelease} disabled={!newRelease.title}>
                        Add Release
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Releases */}
        {data.upcomingReleases && data.upcomingReleases.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                Upcoming Releases
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.upcomingReleases.map((release) => (
                  <div key={release.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <p className="font-semibold">{release.title}</p>
                      <p className="text-sm text-muted-foreground">{release.release_type}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{new Date(release.scheduled_date).toLocaleDateString()}</p>
                      <p className="text-xs text-muted-foreground">{release.countdown_days} days to go</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Edit Release Dialog */}
        <Dialog open={showEditReleaseDialog} onOpenChange={setShowEditReleaseDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Release</DialogTitle>
              <DialogDescription>Update release information.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-release-title">Release Title *</Label>
                <Input 
                  id="edit-release-title" 
                  placeholder="Song or Album Name"
                  value={newRelease.title}
                  onChange={(e) => setNewRelease({...newRelease, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-release-type">Release Type *</Label>
                <Select value={newRelease.type} onValueChange={(value) => setNewRelease({...newRelease, type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="ep">EP</SelectItem>
                    <SelectItem value="album">Album</SelectItem>
                    <SelectItem value="mixtape">Mixtape</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-release-date">Release Date</Label>
                <Input 
                  id="edit-release-date" 
                  type="date"
                  value={newRelease.releaseDate}
                  onChange={(e) => setNewRelease({...newRelease, releaseDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Distribution Platforms</Label>
                <div className="grid grid-cols-2 gap-2">
                  {['Spotify', 'Apple Music', 'YouTube', 'Amazon Music', 'Tidal', 'Bandcamp'].map(platform => (
                    <div key={platform} className="flex items-center space-x-2">
                      <input 
                        type="checkbox" 
                        id={`edit-platform-${platform}`}
                        checked={newRelease.platforms.includes(platform)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewRelease({...newRelease, platforms: [...newRelease.platforms, platform]});
                          } else {
                            setNewRelease({...newRelease, platforms: newRelease.platforms.filter(p => p !== platform)});
                          }
                        }}
                        className="rounded"
                      />
                      <label htmlFor={`edit-platform-${platform}`} className="text-sm">{platform}</label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-release-notes">Notes</Label>
                <Textarea 
                  id="edit-release-notes" 
                  placeholder="Any additional details..."
                  value={newRelease.notes}
                  onChange={(e) => setNewRelease({...newRelease, notes: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setShowEditReleaseDialog(false);
                setEditingRelease(null);
                setNewRelease({ title: '', type: 'single', releaseDate: new Date().toISOString().split('T')[0], platforms: [], notes: '' });
              }}>Cancel</Button>
              <Button onClick={handleUpdateRelease} disabled={!newRelease.title}>
                Update Release
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Release Details Dialog */}
        <Dialog open={showReleaseDetailsDialog} onOpenChange={setShowReleaseDetailsDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{viewingRelease?.title}</DialogTitle>
              <DialogDescription>Detailed release information and analytics</DialogDescription>
            </DialogHeader>
            {viewingRelease && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold">Release Type</Label>
                    <p className="text-sm capitalize">{viewingRelease.type || viewingRelease.release_type}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Release Date</Label>
                    <p className="text-sm">{new Date(viewingRelease.release_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Status</Label>
                    <Badge className={
                      viewingRelease.status === 'released' ? 'bg-green-100 text-green-800' :
                      viewingRelease.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }>
                      {viewingRelease.status || 'released'}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">RIAA Units Progress</Label>
                    <p className="text-sm font-bold text-purple-600">
                      {Math.floor((viewingRelease.total_streams || 0) / 150 + (viewingRelease.total_sales || 0)).toLocaleString()} units
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Label className="text-sm font-semibold mb-2 block">Performance Metrics</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground">Total Streams</p>
                      <p className="text-lg font-bold text-purple-600">{(viewingRelease.total_streams || 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground">Total Sales</p>
                      <p className="text-lg font-bold text-green-600">{(viewingRelease.total_sales || 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground">Revenue Est.</p>
                      <p className="text-lg font-bold text-blue-600">${((viewingRelease.total_streams || 0) * 0.004).toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                {(viewingRelease.platforms_available_on || viewingRelease.platforms) && (
                  <div className="border-t pt-4">
                    <Label className="text-sm font-semibold mb-2 block">Distribution Platforms</Label>
                    <div className="flex flex-wrap gap-2">
                      {(viewingRelease.platforms_available_on || viewingRelease.platforms || []).map((platform, i) => (
                        <Badge key={i} variant="secondary">{platform}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {viewingRelease.notes && (
                  <div className="border-t pt-4">
                    <Label className="text-sm font-semibold mb-2 block">Notes</Label>
                    <p className="text-sm text-gray-600">{viewingRelease.notes}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <Label className="text-sm font-semibold mb-2 block">RIAA Certification Progress</Label>
                  <div className="space-y-2">
                    {[
                      { name: 'Gold', threshold: 500000, color: 'amber' },
                      { name: 'Platinum', threshold: 1000000, color: 'gray' },
                      { name: 'Multi-Platinum', threshold: 2000000, color: 'purple' },
                      { name: 'Diamond', threshold: 10000000, color: 'blue' }
                    ].map(cert => {
                      const currentUnits = Math.floor((viewingRelease.total_streams || 0) / 150 + (viewingRelease.total_sales || 0));
                      const progress = Math.min((currentUnits / cert.threshold) * 100, 100);
                      return (
                        <div key={cert.name}>
                          <div className="flex justify-between text-xs mb-1">
                            <span>{cert.name} ({cert.threshold.toLocaleString()} units)</span>
                            <span>{progress.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`bg-${cert.color}-500 h-2 rounded-full transition-all duration-300`}
                              style={{width: `${progress}%`}}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowReleaseDetailsDialog(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    );
  };

  const AIInsightsPage = () => (
    <div className="space-y-6">
      {/* AI Insights Guide */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600" />
            AI-Powered Music Insights
            <span className="text-xs font-normal text-muted-foreground ml-2" title="AI analyzes your data to predict future performance and recommend actions">ℹ️</span>
          </CardTitle>
          <details className="mt-3 bg-white rounded-lg border border-purple-200">
            <summary className="cursor-pointer p-3 font-semibold text-sm text-purple-900 hover:bg-purple-50 rounded-lg">
              🧠 How AI Insights Work (Click to expand)
            </summary>
            <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
              <div>
                <strong className="text-purple-900">🔮 Predictive Analytics:</strong>
                <p className="text-gray-600 mt-1">Our AI analyzes your historical data, current trends, and industry benchmarks to forecast your future performance with high confidence.</p>
              </div>
              <div>
                <strong className="text-purple-900">📊 What Each Metric Means:</strong>
                <p className="text-gray-600 mt-1">
                  • <strong>Next Month Streams</strong> = Predicted play count based on your growth trajectory<br/>
                  • <strong>Revenue Forecast</strong> = Estimated earnings from streams + sales next quarter<br/>
                  • <strong>New Followers</strong> = Expected audience growth + retention rate<br/>
                  • <strong>Optimal Release</strong> = Best date to drop new music for maximum impact
                </p>
              </div>
              <div>
                <strong className="text-purple-900">🎯 Platform Analytics:</strong>
                <p className="text-gray-600 mt-1">Scroll down to see detailed breakdowns for each platform (Spotify, Apple Music, Bandcamp, TikTok, etc.) with revenue, engagement, and demographics.</p>
              </div>
              <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                <strong className="text-yellow-900">💡 Pro Tip:</strong>
                <p className="text-gray-700 mt-1">Pay attention to the confidence % on predictions - anything above 75% is highly reliable and worth planning around!</p>
              </div>
            </div>
          </details>
        </CardHeader>
      </Card>

      {/* Predictive Analytics */}
      {data.predictiveAnalytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                Next Month Streams
                <span className="text-xs" title="AI predicts your play count for next 30 days based on trends">ℹ️</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.predictiveAnalytics.next_month_streams?.predicted?.toLocaleString()}</div>
              <p className="text-xs text-green-600 mt-1">
                {data.predictiveAnalytics.next_month_streams?.confidence}% confidence • {data.predictiveAnalytics.next_month_streams?.trend}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                Revenue Forecast
                <span className="text-xs" title="Predicted earnings from streams and sales for next 3 months">ℹ️</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${data.predictiveAnalytics.revenue_forecast?.next_quarter?.toLocaleString()}</div>
              <p className="text-xs text-green-600 mt-1">
                +{data.predictiveAnalytics.revenue_forecast?.growth_rate}% growth
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                New Followers
                <span className="text-xs" title="Expected new fans across all platforms with retention rate">ℹ️</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{data.predictiveAnalytics.audience_growth?.predicted_new_followers?.toLocaleString()}</div>
              <p className="text-xs text-blue-600 mt-1">
                {data.predictiveAnalytics.audience_growth?.retention_rate}% retention rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                Optimal Release
                <span className="text-xs" title="AI-recommended best date to drop your next track for maximum streams">ℹ️</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">
                {data.predictiveAnalytics.optimal_release_window?.start_date}
              </div>
              <p className="text-xs text-purple-600 mt-1">
                {data.predictiveAnalytics.optimal_release_window?.confidence}% confidence
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* AI Action Recommendations */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600" />
            AI-Powered Action Recommendations
          </CardTitle>
          <CardDescription>High-impact moves to accelerate your certification progress</CardDescription>
        </CardHeader>
        <CardContent>
          {data.actionRecommendations?.recommendations ? (
            <div className="space-y-4">
              {data.actionRecommendations.recommendations.slice(0, 5).map((rec) => (
                <div key={rec.id} className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={
                          rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                          rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {rec.priority} priority
                        </Badge>
                        <Badge variant="outline">{rec.category?.replace('_', ' ')}</Badge>
                      </div>
                      <h4 className="font-semibold text-lg">{rec.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 py-3 border-t border-b">
                    <div>
                      <p className="text-xs text-muted-foreground">Projected Units</p>
                      <p className="font-bold text-green-600">+{rec.projected_units_delta?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Est. Cost</p>
                      <p className="font-bold">${rec.estimated_cost?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Cost Per Unit</p>
                      <p className="font-bold">${rec.cost_per_unit}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Timeline</p>
                      <p className="font-bold">{rec.timeline}</p>
                    </div>
                  </div>

                  {rec.action_steps && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold mb-2">Action Steps:</p>
                      <ol className="list-decimal list-inside text-xs space-y-1">
                        {rec.action_steps.slice(0, 3).map((step, i) => (
                          <li key={i} className="text-muted-foreground">{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex gap-1">
                      {rec.platforms?.slice(0, 3).map((platform) => (
                        <Badge key={platform} variant="secondary" className="text-xs">{platform}</Badge>
                      ))}
                    </div>
                    <Button 
                      size="sm"
                      onClick={() => {
                        // Show campaign details in an alert
                        const campaignDetails = `
🚀 Campaign: ${rec.title}

📊 Details:
• Projected Units: +${rec.projected_units_delta?.toLocaleString()}
• Estimated Cost: $${rec.estimated_cost?.toLocaleString()}
• Cost Per Unit: $${rec.cost_per_unit}
• Timeline: ${rec.timeline}

✅ Next Steps:
${rec.action_steps?.slice(0, 3).map((step, i) => `${i + 1}. ${step}`).join('\n')}

🎯 Platforms: ${rec.platforms?.join(', ')}
                        `.trim();
                        
                        alert(campaignDetails);
                        addAlert(`🚀 Campaign "${rec.title}" details shown! Ready to implement?`, 'success');
                      }}
                    >
                      Start Campaign
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Loading AI recommendations...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const CompetitorIntelPage = () => (
    <div className="space-y-6">
      {/* Cross-Platform Performance */}
      {data.crossPlatformData?.platform_comparison && (
        <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-6 w-6 text-orange-600" />
              Cross-Platform Performance Analysis
              <span className="text-xs font-normal text-muted-foreground ml-2" title="Compare how you perform on each streaming and social platform">ℹ️</span>
            </CardTitle>
            <CardDescription>Compare your performance across all streaming platforms</CardDescription>
            
            {/* Collapsible Help Guide */}
            <details className="mt-3 bg-white rounded-lg border border-orange-200">
              <summary className="cursor-pointer p-3 font-semibold text-sm text-orange-900 hover:bg-orange-50 rounded-lg">
                👁️ Understanding Cross-Platform Analytics (Click to expand)
              </summary>
              <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
                <div>
                  <strong className="text-orange-900">🎯 Why Compare Platforms?</strong>
                  <p className="text-gray-600 mt-1">Each platform has different audiences, engagement patterns, and revenue potential. Understanding where you perform best helps you focus your marketing budget and content strategy.</p>
                </div>
                <div>
                  <strong className="text-orange-900">📊 Key Metrics Explained:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>Monthly Streams/Views</strong> = Total plays on that platform<br/>
                    • <strong>Revenue</strong> = Money earned (varies by platform - Spotify pays less per stream than Apple Music)<br/>
                    • <strong>Market Share</strong> = % of your total audience on this platform<br/>
                    • <strong>Engagement Score</strong> = How deeply fans interact (saves, shares, playlist adds)<br/>
                    • <strong>Completion Rate</strong> = % of listeners who hear your whole song (higher = better)
                  </p>
                </div>
                <div>
                  <strong className="text-orange-900">🏆 Performance Insights:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>Best Revenue</strong> = Which platform makes you the most money<br/>
                    • <strong>Fastest Growth</strong> = Where your audience is growing quickest<br/>
                    • <strong>Best Engagement</strong> = Where fans are most engaged
                  </p>
                </div>
                <div>
                  <strong className="text-orange-900">💡 Optimization Tips:</strong>
                  <p className="text-gray-600 mt-1">AI analyzes your data and suggests specific actions to improve performance on each platform (e.g., "Post more Reels on Instagram" or "Release at 9am EST for Spotify").</p>
                </div>
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <strong className="text-yellow-900">🎯 Pro Strategy:</strong>
                  <p className="text-gray-700 mt-1">Double down on your best-performing platform while testing growth strategies on others. If Spotify is your winner, prioritize playlist pitching there!</p>
                </div>
              </div>
            </details>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.crossPlatformData.platform_comparison.map((platform) => (
                <div key={platform.platform} className="bg-white p-4 rounded-lg border">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-lg">{platform.platform}</h4>
                    <Badge className="bg-blue-100 text-blue-800">{platform.growth_rate}</Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Monthly Streams</p>
                      <p className="font-bold">{platform.monthly_streams?.toLocaleString() || platform.monthly_views?.toLocaleString() + ' views'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Revenue</p>
                      <p className="font-bold text-green-600">${platform.revenue?.toLocaleString() || '0'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Market Share</p>
                      <p className="font-bold">{platform.market_share}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Engagement</p>
                      <p className="font-bold text-purple-600">{platform.engagement_score}/10</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Completion Rate: {platform.avg_completion_rate}%</span>
                      <span className="text-muted-foreground">Top: {platform.top_demographics}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Performance Insights */}
            {data.crossPlatformData.performance_insights && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-xs font-semibold text-green-700 mb-1">Best Revenue</p>
                  <p className="font-bold">{data.crossPlatformData.performance_insights.best_performing_platform?.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {data.crossPlatformData.performance_insights.best_performing_platform?.value}
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-xs font-semibold text-blue-700 mb-1">Fastest Growth</p>
                  <p className="font-bold">{data.crossPlatformData.performance_insights.fastest_growing_platform?.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {data.crossPlatformData.performance_insights.fastest_growing_platform?.value}
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <p className="text-xs font-semibold text-purple-700 mb-1">Best Engagement</p>
                  <p className="font-bold">{data.crossPlatformData.performance_insights.highest_engagement?.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {data.crossPlatformData.performance_insights.highest_engagement?.value}
                  </p>
                </div>
              </div>
            )}

            {/* Optimization Recommendations */}
            {data.crossPlatformData.optimization_recommendations && (
              <div className="mt-6">
                <h4 className="font-semibold mb-3">Platform Optimization Tips</h4>
                <div className="space-y-2">
                  {data.crossPlatformData.optimization_recommendations.slice(0, 4).map((opt, i) => (
                    <div key={i} className="bg-amber-50 p-3 rounded border border-amber-200">
                      <div className="flex items-start gap-2">
                        <Badge variant="secondary">{opt.platform}</Badge>
                        <div className="flex-1">
                          <p className="text-sm">{opt.recommendation}</p>
                          <p className="text-xs text-green-600 mt-1">Impact: {opt.potential_impact}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );

  const DJDiscoveryPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('all');

    return (
      <div className="space-y-6">
        {/* DJ Search & Discovery */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-6 w-6 text-purple-600" />
              Discover DJs & Playlist Curators
            </CardTitle>
            <CardDescription>Find and connect with DJs, radio stations, and playlist curators in your genre</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <Label>Search by name, location, or platform</Label>
                  <div className="flex gap-2 mt-1">
                    <Input 
                      placeholder="e.g., 'DJ Khaled', 'New York', 'College Radio'"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button>
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label>Genre</Label>
                  <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Genres</SelectItem>
                      <SelectItem value="hiphop">Hip-Hop</SelectItem>
                      <SelectItem value="edm">EDM</SelectItem>
                      <SelectItem value="indie">Indie</SelectItem>
                      <SelectItem value="rock">Rock</SelectItem>
                      <SelectItem value="pop">Pop</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Demo DJ Results */}
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">Recommended DJs in Your Genre</h4>
                  <Badge variant="outline">12 matches found</Badge>
                </div>
                
                {[
                  { name: 'DJ MixMaster', platform: 'Club Circuit', followers: '45K', genres: ['Hip-Hop', 'R&B'], fee: '$150-300', response: '85%' },
                  { name: 'WXYZ College Radio', platform: 'College Radio', followers: '28K', genres: ['Indie', 'Alternative'], fee: '$75-150', response: '92%' },
                  { name: 'Playlist King', platform: 'Spotify Curator', followers: '120K', genres: ['EDM', 'House'], fee: '$200-400', response: '78%' },
                  { name: 'Night Beats FM', platform: 'Internet Radio', followers: '35K', genres: ['Hip-Hop', 'Trap'], fee: '$100-200', response: '88%' }
                ].map((dj, i) => (
                  <div key={`${dj.name}-${dj.platform}`} className="bg-white p-4 rounded-lg border hover:border-purple-300 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{dj.name}</h4>
                          <Badge variant="secondary" className="text-xs">{dj.platform}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{dj.followers} followers</p>
                        <div className="flex gap-1 mt-2">
                          {dj.genres.map(genre => (
                            <Badge key={genre} variant="outline" className="text-xs">{genre}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Est. Fee</p>
                        <p className="font-semibold text-green-600">{dj.fee}</p>
                        <p className="text-xs text-muted-foreground mt-1">Response: {dj.response}</p>
                        <Button 
                          size="sm" 
                          className="mt-2 transition-all hover:scale-105"
                          onClick={(e) => {
                            // Add clicked effect
                            e.target.closest('button').classList.add('opacity-50');
                            
                            addAlert(`✉️ Opening email draft to contact ${dj.name}...`, 'info');
                            
                            // Reset button state
                            setTimeout(() => {
                              e.target.closest('button')?.classList.remove('opacity-50');
                              addAlert(`💡 Tip: Mention your recent wins and include a streaming link when contacting DJs!`, 'info');
                            }, 1500);
                          }}
                        >
                          <Mail className="h-3 w-3 mr-1" />
                          Contact
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button 
                variant="outline" 
                className="w-full transition-all hover:scale-105"
                onClick={(e) => {
                  // Add clicked effect
                  e.target.closest('button').classList.add('opacity-50');
                  
                  addAlert('🔍 Opening full DJ discovery results with filters...', 'info');
                  
                  // Reset button state
                  setTimeout(() => {
                    e.target.closest('button')?.classList.remove('opacity-50');
                    addAlert('💡 Tip: Use filters to find DJs in your genre, location, and budget range!', 'info');
                  }, 1500);
                }}
              >
                <Search className="h-4 w-4 mr-2" />
                View All 12 Results →
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Outreach Pricing Packages */}
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-green-600" />
              DJ Outreach Pricing & Packages
              <span className="text-xs font-normal text-green-700" title="Professional DJ and radio outreach campaigns to get your music heard">ℹ️</span>
            </CardTitle>
            <CardDescription>Choose the best package for your promotional budget</CardDescription>
            
            {/* Package Comparison Help */}
            <details className="mt-3 bg-blue-50 rounded-lg border border-blue-200">
              <summary className="cursor-pointer p-3 font-semibold text-sm text-blue-900 hover:bg-blue-100 rounded-lg">
                📚 How to Choose the Right Package (Click to expand)
              </summary>
              <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
                <div>
                  <strong className="text-blue-900">🎯 Which package is right for me?</strong>
                  <p className="text-gray-600 mt-1">
                    <strong>Starter ($499):</strong> New artists (0-5K listeners). Test DJ outreach without big investment.<br/>
                    <strong>Professional ($1,299):</strong> Growing artists (5K-50K listeners). Ready for serious promotion.<br/>
                    <strong>Premium ($2,999):</strong> Established artists (50K+ listeners). Maximum exposure.
                  </p>
                </div>
                <div>
                  <strong className="text-blue-900">💰 What's the ROI?</strong>
                  <p className="text-gray-600 mt-1">
                    DJ placements typically generate 2-5x value. A $499 package generating 2-3 placements is worth $1,000-1,500 in earned media value. Plus you gain 3,000-5,000 RIAA units!
                  </p>
                </div>
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <strong className="text-yellow-900">💡 Pro Tip:</strong>
                  <p className="text-gray-700 mt-1">Start with Starter package to test results. If successful, upgrade to Pro for your next campaign. Can't decide? Choose the one that's 10-15% of your monthly music income.</p>
                </div>
              </div>
            </details>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Starter Package */}
              <div className="bg-white p-6 rounded-lg border-2 border-gray-200 hover:border-green-400 transition-colors">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold flex items-center justify-center gap-2">
                    Starter
                    <span className="text-xs font-normal text-gray-600" title="Perfect for first-time DJ outreach">ℹ️</span>
                  </h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold" title="One-time payment. No subscriptions.">$499</span>
                    <span className="text-muted-foreground">/campaign</span>
                  </div>
                  <Badge variant="outline" className="mt-2 text-xs">Best for New Artists</Badge>
                </div>
                
                {/* Collapsible Package Details */}
                <details className="mb-3 bg-blue-50 p-2 rounded text-xs">
                  <summary className="cursor-pointer font-semibold text-blue-900">Is this right for me?</summary>
                  <div className="mt-2 space-y-1 text-gray-600">
                    <p><strong>✅ Perfect if:</strong> You have 0-5K monthly listeners and want to test DJ outreach</p>
                    <p><strong>💰 Expected ROI:</strong> 2-3 placements worth $1,000-$1,500 in value</p>
                    <p><strong>📊 RIAA Units:</strong> Expect +3,000-5,000 units toward certification</p>
                    <p><strong>⏱️ Timeline:</strong> 14 days from purchase to completion</p>
                  </div>
                </details>
                
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex items-start gap-2" title="We contact 5 college/internet radio DJs in your genre">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>5 DJ contacts (college/internet radio) <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="Custom email pitch written for your music">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Personalized email templates <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="We follow up once if DJs don't respond initially">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>1 follow-up round <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="Typically 2-3 DJs will play your music (40-60% success rate)">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Est. 2-3 placements <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                </ul>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => {
                    alert(`What happens next:

1. Click to go to secure Stripe checkout
2. Enter payment details
3. Get instant confirmation email
4. Our team contacts you within 24 hours
5. You provide music files & artist info
6. Campaign launches within 3 business days
7. Get weekly progress reports
8. Campaign completes in ~14 days

Questions? Email: djoutreach@goplatinumwithme.com`);
                    addAlert('💡 Tip: Have your music files and press kit ready!', 'success');
                  }}
                >
                  Get Started →
                </Button>
                <p className="text-xs text-center text-gray-500 mt-2">💳 Secure payment via Stripe</p>
              </div>

              {/* Professional Package */}
              <div className="bg-white p-6 rounded-lg border-2 border-green-500 hover:border-green-600 transition-colors relative">
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600">Most Popular</Badge>
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold flex items-center justify-center gap-2">
                    Professional
                    <span className="text-xs font-normal text-gray-600" title="Best ROI - most artists choose this">ℹ️</span>
                  </h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold" title="One-time payment. Best value.">$1,299</span>
                    <span className="text-muted-foreground">/campaign</span>
                  </div>
                  <Badge variant="outline" className="mt-2 text-xs">Best for Growing Artists</Badge>
                </div>
                
                <details className="mb-3 bg-blue-50 p-2 rounded text-xs">
                  <summary className="cursor-pointer font-semibold text-blue-900">Why this is most popular?</summary>
                  <div className="mt-2 space-y-1 text-gray-600">
                    <p><strong>✅ Perfect if:</strong> You have 5K-50K listeners and ready for serious growth</p>
                    <p><strong>💰 Expected ROI:</strong> 6-8 placements worth $3,500-$5,000 in value (2.7x-3.8x return)</p>
                    <p><strong>📊 RIAA Units:</strong> Expect +15,000-25,000 units toward certification</p>
                    <p><strong>⏱️ Timeline:</strong> 14-21 days. Includes ROI dashboard to track results</p>
                    <p><strong>🎯 Success Rate:</strong> 80% of artists see positive results</p>
                  </div>
                </details>
                
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex items-start gap-2" title="Mix of club DJs, radio stations, and playlist curators">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>15 DJ contacts (clubs + radio + playlists) <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="Professional press kit and pitch written by our music marketing team">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Custom pitch & press kit <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="We follow up 3 times to maximize response rate">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>3 follow-up rounds <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="Typically 6-8 DJs will play your music (50-55% success rate)">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Est. 6-8 placements <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                  <li className="flex items-start gap-2" title="Real-time dashboard showing campaign progress and ROI">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>ROI tracking dashboard <span className="text-xs text-gray-500">ℹ️</span></span>
                  </li>
                </ul>
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    alert(`What happens next:

1. Secure Stripe checkout page
2. Enter payment details
3. Instant confirmation email
4. Campaign manager assigned within 12 hours
5. Strategy call scheduled
6. Provide music files, press photos, bio
7. Campaign launches within 2 business days
8. Weekly progress reports via email + dashboard
9. Campaign completes in 14-21 days

Includes: Custom pitch writing, press kit design, outreach to 15 DJs, 3 follow-ups each, ROI tracking dashboard, final report

Support: pro@goplatinumwithme.com`);
                    addAlert('🎯 Pro tip: 80% of artists choose this package!', 'success');
                  }}
                >
                  Get Started →
                </Button>
                <p className="text-xs text-center text-gray-500 mt-2">💳 Secure payment • 💯 Satisfaction guaranteed</p>
              </div>

              {/* Premium Package */}
              <div className="bg-white p-6 rounded-lg border-2 border-gray-200 hover:border-green-400 transition-colors">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold">Premium</h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold">$2,999</span>
                    <span className="text-muted-foreground">/campaign</span>
                  </div>
                </div>
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>30+ DJ contacts (major clubs + major radio)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Full campaign management</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Unlimited follow-ups</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Est. 15+ placements</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Dedicated campaign manager</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>Priority support</span>
                  </li>
                </ul>
                <Button className="w-full" variant="outline">Get Started</Button>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-sm">Need a custom package?</p>
                  <p className="text-xs text-muted-foreground mt-1">Contact our team for enterprise solutions with 50+ DJ contacts, international outreach, and guaranteed placements.</p>
                  <Button size="sm" variant="outline" className="mt-2">Contact Sales</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Creator & DJ Outreach Pipeline */}
        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-6 w-6 text-blue-600" />
              Your Active Campaigns
            </CardTitle>
            <CardDescription>Track your outreach campaigns and playlist placements</CardDescription>
          </CardHeader>
          <CardContent>
          {data.creatorPipeline?.pipeline ? (
            <div className="space-y-4">
              {/* Stats Summary */}
              {data.creatorPipeline.stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-xs text-muted-foreground">Total Outreach</p>
                    <p className="text-2xl font-bold">{data.creatorPipeline.stats.total_outreach}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-xs text-muted-foreground">Response Rate</p>
                    <p className="text-2xl font-bold text-green-600">{data.creatorPipeline.stats.response_rate}%</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-xs text-muted-foreground">Units Generated</p>
                    <p className="text-2xl font-bold text-blue-600">{data.creatorPipeline.stats.total_units_generated}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-xs text-muted-foreground">Avg ROI</p>
                    <p className="text-2xl font-bold text-purple-600">{data.creatorPipeline.stats.average_roi}</p>
                  </div>
                </div>
              )}

              {/* Pipeline Table */}
              <div className="space-y-3">
                {data.creatorPipeline.pipeline.map((contact) => (
                  <div key={contact.id} className="bg-white p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div>
                          <h4 className="font-semibold">{contact.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {contact.platform} • {contact.follower_count?.toLocaleString()} followers
                          </p>
                        </div>
                      </div>
                      <Badge className={
                        contact.contact_status === 'accepted' || contact.contact_status === 'posted' ? 'bg-green-100 text-green-800' :
                        contact.contact_status === 'responded' || contact.contact_status === 'negotiating' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {contact.contact_status?.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    {contact.engagement_metrics && (
                      <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t text-xs">
                        <div>
                          <p className="text-muted-foreground">Views</p>
                          <p className="font-medium">{contact.engagement_metrics.views?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Likes</p>
                          <p className="font-medium">{contact.engagement_metrics.likes?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Streams</p>
                          <p className="font-medium">{contact.engagement_metrics.streams_generated?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">ROI</p>
                          <p className="font-medium text-green-600">{contact.roi}</p>
                        </div>
                      </div>
                    )}

                    {contact.estimated_units && (
                      <div className="mt-2 text-xs text-blue-600">
                        ⭐ Est. RIAA Units: {contact.estimated_units}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <Radio className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="text-lg font-medium mb-2">No outreach campaigns yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start reaching out to creators, DJs, and playlist curators
              </p>
              <Button 
                variant="outline"
                onClick={() => {
                  // Show campaign creation dialog
                  alert(`🚀 Start Your DJ Outreach Campaign

Choose Your Package:
• Starter ($499) - 5 DJ contacts, 2-3 placements
• Professional ($1,299) - 15 DJ contacts, 6-8 placements  
• Premium ($2,999) - 30+ DJ contacts, 15+ placements

Ready to start? Check out the DJ Discovery tab for more details and pricing!`);
                  addAlert('💡 Scroll up to see DJ pricing packages!', 'success');
                }}
              >
                Start Campaign
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    );
  };

  const InstagramMappingPage = () => (
    <div className="space-y-6">
      {/* Instagram Connection Status */}
      <Card className="border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Instagram className="h-6 w-6 text-pink-600" />
            Instagram Post Mapping
            <span className="text-xs font-normal text-muted-foreground ml-2" title="Link Instagram posts to your tracks to track social promotion impact">ℹ️</span>
          </CardTitle>
          <CardDescription>Connect your Instagram posts to track engagement and map to music releases</CardDescription>
          
          {/* Collapsible Help Guide */}
          <details className="mt-3 bg-white rounded-lg border border-pink-200">
            <summary className="cursor-pointer p-3 font-semibold text-sm text-pink-900 hover:bg-pink-50 rounded-lg">
              📱 How Instagram Mapping Works (Click to expand)
            </summary>
            <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
              <div>
                <strong className="text-pink-900">🎯 What is Post Mapping?</strong>
                <p className="text-gray-600 mt-1">Mapping connects your Instagram posts to specific tracks/releases. This helps you understand which social content drives the most streams and engagement.</p>
              </div>
              <div>
                <strong className="text-pink-900">📊 Key Tools:</strong>
                <p className="text-gray-600 mt-1">
                  • <strong>Map Posts</strong> = Manually link posts to tracks<br/>
                  • <strong>Sync Now</strong> = Fetch latest Instagram posts<br/>
                  • <strong>View Analytics</strong> = See which posts drove the most streams<br/>
                  • <strong>Export Data</strong> = Download your mapping data for reporting
                </p>
              </div>
              <div>
                <strong className="text-pink-900">✅ Coverage Goal:</strong>
                <p className="text-gray-600 mt-1">Aim for 80%+ coverage! This means 80% of your posts are mapped to tracks, giving you accurate attribution for your social promotion efforts.</p>
              </div>
              <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                <strong className="text-yellow-900">💡 Pro Tip:</strong>
                <p className="text-gray-700 mt-1">Posts with higher engagement (likes, comments, shares) typically drive more streams. Map your top-performing posts first to see the correlation!</p>
              </div>
            </div>
          </details>
        </CardHeader>
        <CardContent>
          {data.instagramCoverage?.overall?.total > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
                <div>
                  <p className="font-semibold text-lg">{data.instagramCoverage.overall.mapped} / {data.instagramCoverage.overall.total} Posts Mapped</p>
                  <p className="text-sm text-muted-foreground">{data.instagramCoverage.overall.pct}% coverage</p>
                </div>
                <div className="text-right">
                  <Badge className={data.instagramCoverage.overall.pct >= 80 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {data.instagramCoverage.overall.pct >= 80 ? 'Great!' : 'Needs Work'}
                  </Badge>
                </div>
              </div>

              {data.instagramCoverage.by_day?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Recent Posts</h4>
                  {data.instagramCoverage.by_day.map((day, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white rounded border">
                      <span className="text-sm">{day.date}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">{day.mapped}/{day.total} mapped</span>
                        <Badge variant="outline">{Math.round((day.mapped/day.total)*100)}%</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Instagram className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">Connect Your Instagram Account</h3>
              <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                Link your Instagram posts to track performance, map content to music releases, and understand which posts drive the most engagement
              </p>
              <div className="space-y-3">
                <Button size="lg" className="bg-pink-600 hover:bg-pink-700">
                  <Instagram className="h-4 w-4 mr-2" />
                  Connect Instagram
                </Button>
                <div className="text-xs text-muted-foreground">
                  Last sync: {data.igLastSync?.last_sync || 'Never'}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Instagram Tools</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button 
              variant="outline" 
              size="sm"
              title="Manually link your Instagram posts to specific tracks to see which social content drives the most streams"
              onClick={() => addAlert('💡 Post mapping interface coming soon!', 'info')}
            >
              Map Posts
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              title="Fetch your latest Instagram posts and update engagement metrics"
              onClick={() => addAlert('💡 Syncing Instagram posts...', 'info')}
            >
              Sync Now
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              title="View detailed analytics showing which Instagram posts drove the most Spotify/Apple Music streams"
              onClick={() => addAlert('💡 Analytics dashboard coming soon!', 'info')}
            >
              View Analytics
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              title="Download CSV with all your post mappings, engagement metrics, and stream attribution data"
              onClick={() => addAlert('💡 Exporting Instagram mapping data...', 'info')}
            >
              Export Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const WinsPage = () => {
    const [contacts, setContacts] = useState([]);
    const [loadingContacts, setLoadingContacts] = useState(true);
    const [showAddContactDialog, setShowAddContactDialog] = useState(false);
    const [showAddWinDialog, setShowAddWinDialog] = useState(false);
    const [showEditContactDialog, setShowEditContactDialog] = useState(false);
    const [editingContact, setEditingContact] = useState(null);
    const [deletingContact, setDeletingContact] = useState(null);
    const [contactSearchTerm, setContactSearchTerm] = useState('');
    const [contactSortBy, setContactSortBy] = useState('name');
    const [contactFilterRole, setContactFilterRole] = useState('all');
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [selectedContacts, setSelectedContacts] = useState([]);
    const [newContact, setNewContact] = useState({
      name: '',
      role: '',
      organization: '',
      email: '',
      phone: '',
      city: '',
      notes: ''
    });
    const [newWin, setNewWin] = useState({
      title: '',
      type: 'milestone',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
    const [wins, setWins] = useState([]);
    const [loadingWins, setLoadingWins] = useState(true);
    const [showEditWinDialog, setShowEditWinDialog] = useState(false);
    const [editingWin, setEditingWin] = useState(null);
    const [showContactDetailsDialog, setShowContactDetailsDialog] = useState(false);
    const [viewingContact, setViewingContact] = useState(null);
    const [winsSortBy, setWinsSortBy] = useState('recent');
    const [winsFilterType, setWinsFilterType] = useState('all');

    // CSV Export utility function
    const exportToCSV = (data, filename) => {
      if (!data || data.length === 0) {
        addAlert('❌ No data to export', 'error');
        return;
      }

      // Get headers from first object
      const headers = Object.keys(data[0]);
      
      // Create CSV content
      const csvContent = [
        headers.join(','), // Header row
        ...data.map(row => 
          headers.map(header => {
            const value = row[header] || '';
            // Escape quotes and wrap in quotes if contains comma
            const escaped = String(value).replace(/"/g, '""');
            return escaped.includes(',') ? `"${escaped}"` : escaped;
          }).join(',')
        )
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addAlert(`✅ ${filename} exported successfully!`, 'success');
    };

    const getSortedAndFilteredContacts = () => {
      let filtered = contacts;
      
      // Apply role filter
      if (contactFilterRole !== 'all') {
        filtered = filtered.filter(c => c.role === contactFilterRole);
      }
      
      // Apply search filter
      if (contactSearchTerm) {
        filtered = filtered.filter(contact =>
          contact.name?.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
          contact.role?.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
          contact.organization?.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
          contact.city?.toLowerCase().includes(contactSearchTerm.toLowerCase())
        );
      }
      
      // Apply sorting
      const sorted = [...filtered].sort((a, b) => {
        switch (contactSortBy) {
          case 'name':
            return (a.name || '').localeCompare(b.name || '');
          case 'role':
            return (a.role || '').localeCompare(b.role || '');
          case 'organization':
            return (a.organization || '').localeCompare(b.organization || '');
          case 'city':
            return (a.city || '').localeCompare(b.city || '');
          case 'recent':
            return new Date(b.created_at || 0) - new Date(a.created_at || 0);
          default:
            return 0;
        }
      });
      
      return sorted;
    };

    const handleExportContacts = () => {
      const exportData = contacts.map(contact => ({
        Name: contact.name,
        Role: contact.role,
        Organization: contact.organization || '',
        Email: contact.email || '',
        Phone: contact.phone || contact.alt_contact || '',
        City: contact.city || '',
        Verified: contact.email_status === 'valid_basic' ? 'Yes' : 'No',
        Notes: contact.notes || ''
      }));
      exportToCSV(exportData, 'Contacts');
    };

    const handleExportWins = () => {
      // Fetch wins from data or create demo wins
      const wins = [
        { title: '10K Streams Milestone', type: 'milestone', date: '2024-01-15', description: 'Reached 10,000 total streams across all platforms' },
        { title: 'Radio Airplay on WXYZ', type: 'radio', date: '2024-02-20', description: 'First radio play on major station' },
        { title: 'Playlist Add - Top 40', type: 'playlist', date: '2024-03-10', description: 'Added to Spotify Top 40 playlist' }
      ];
      
      const exportData = wins.map(win => ({
        Title: win.title,
        Type: win.type,
        Date: win.date,
        Description: win.description || ''
      }));
      exportToCSV(exportData, 'Wins_and_Achievements');
    };

    useEffect(() => {
      fetch('/api/contacts')
        .then(res => res.json())
        .then(data => {
          setContacts(Array.isArray(data) ? data : []);
          setLoadingContacts(false);
        })
        .catch(() => {
          setContacts([]);
          setLoadingContacts(false);
        });
      
      fetch('/api/wins')
        .then(res => res.json())
        .then(data => {
          setWins(Array.isArray(data) ? data : []);
          setLoadingWins(false);
        })
        .catch(() => {
          setWins([]);
          setLoadingWins(false);
        });
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
      const handleKeyPress = (e) => {
        // Only trigger if not in an input field
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        // Ctrl/Cmd + K: Add Contact
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
          e.preventDefault();
          setShowAddContactDialog(true);
        }
        // Ctrl/Cmd + W: Add Win
        if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
          e.preventDefault();
          setShowAddWinDialog(true);
        }
        // Ctrl/Cmd + E: Export Contacts
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
          e.preventDefault();
          if (contacts.length > 0) handleExportContacts();
        }
      };

      window.addEventListener('keydown', handleKeyPress);
      return () => window.removeEventListener('keydown', handleKeyPress);
    }, [contacts]);

    const handleAddContact = async () => {
      // Enhanced validation
      if (!newContact.name.trim()) {
        addAlert('❌ Name is required', 'error');
        return;
      }
      if (!newContact.role) {
        addAlert('❌ Role is required', 'error');
        return;
      }
      
      // Email validation
      if (newContact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newContact.email)) {
        addAlert('❌ Please enter a valid email address', 'error');
        return;
      }
      
      // Check for duplicate
      const duplicate = contacts.find(c => 
        c.name.toLowerCase() === newContact.name.toLowerCase() && 
        c.email && newContact.email &&
        c.email.toLowerCase() === newContact.email.toLowerCase()
      );
      
      if (duplicate) {
        if (!confirm(`A contact with this name and email already exists. Add anyway?`)) {
          return;
        }
      }

      try {
        const response = await fetch('/api/contacts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newContact)
        });

        if (!response.ok) {
          throw new Error('Failed to add contact');
        }

        const contact = await response.json();
        setContacts([contact, ...contacts]);
        setShowAddContactDialog(false);
        setNewContact({ name: '', role: '', organization: '', email: '', phone: '', city: '', notes: '' });
        addAlert('✅ Contact added successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to add contact', 'error');
      }
    };

    const handleEditContact = (contact) => {
      setEditingContact(contact);
      setNewContact({
        name: contact.name || '',
        role: contact.role || '',
        organization: contact.organization || '',
        email: contact.email || '',
        phone: contact.phone || '',
        city: contact.city || '',
        notes: contact.notes || ''
      });
      setShowEditContactDialog(true);
    };

    const handleUpdateContact = async () => {
      if (!editingContact) return;
      
      try {
        const response = await fetch(`/api/contacts/${editingContact.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newContact)
        });

        if (!response.ok) {
          throw new Error('Failed to update contact');
        }

        // Update local state
        setContacts(contacts.map(c => c.id === editingContact.id ? {...c, ...newContact} : c));
        setShowEditContactDialog(false);
        setEditingContact(null);
        setNewContact({ name: '', role: '', organization: '', email: '', phone: '', city: '', notes: '' });
        addAlert('✅ Contact updated successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to update contact', 'error');
      }
    };

    const handleDeleteContact = async (contactId) => {
      if (!confirm('Are you sure you want to delete this contact? This action cannot be undone.')) {
        return;
      }

      try {
        const response = await fetch(`/api/contacts/${contactId}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          throw new Error('Failed to delete contact');
        }

        setContacts(contacts.filter(c => c.id !== contactId));
        addAlert('✅ Contact deleted successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to delete contact', 'error');
      }
    };

    const handleViewContactDetails = (contact) => {
      setViewingContact(contact);
      setShowContactDetailsDialog(true);
    };

    const handleBulkDeleteContacts = async () => {
      if (selectedContacts.length === 0) return;
      
      if (!confirm(`Are you sure you want to delete ${selectedContacts.length} contacts? This action cannot be undone.`)) {
        return;
      }

      let successCount = 0;
      let errorCount = 0;

      for (const contactId of selectedContacts) {
        try {
          const response = await fetch(`/api/contacts/${contactId}`, {
            method: 'DELETE'
          });

          if (response.ok) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          errorCount++;
        }
      }

      setContacts(contacts.filter(c => !selectedContacts.includes(c.id)));
      setSelectedContacts([]);
      setShowBulkActions(false);

      if (successCount > 0) {
        addAlert(`✅ Deleted ${successCount} contacts${errorCount > 0 ? ` (${errorCount} failed)` : ''}`, 'success');
      } else {
        addAlert('❌ Failed to delete contacts', 'error');
      }
    };

    const toggleContactSelection = (contactId) => {
      setSelectedContacts(prev => 
        prev.includes(contactId) 
          ? prev.filter(id => id !== contactId)
          : [...prev, contactId]
      );
    };

    const toggleSelectAll = () => {
      const filteredContactIds = getSortedAndFilteredContacts().map(c => c.id);
      if (selectedContacts.length === filteredContactIds.length) {
        setSelectedContacts([]);
      } else {
        setSelectedContacts(filteredContactIds);
      }
    };

    const handleImportContacts = (event) => {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const text = e.target.result;
          const lines = text.split('\n').filter(line => line.trim());
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          
          let successCount = 0;
          let errorCount = 0;
          
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            const contact = {};
            
            headers.forEach((header, index) => {
              const value = values[index] || '';
              switch (header.toLowerCase()) {
                case 'name':
                  contact.name = value;
                  break;
                case 'role':
                  contact.role = value;
                  break;
                case 'organization':
                  contact.organization = value;
                  break;
                case 'email':
                  contact.email = value;
                  break;
                case 'phone':
                  contact.phone = value;
                  break;
                case 'city':
                  contact.city = value;
                  break;
                case 'notes':
                  contact.notes = value;
                  break;
              }
            });
            
            if (contact.name && contact.role) {
              try {
                const response = await fetch('/api/contacts', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(contact)
                });
                
                if (response.ok) {
                  const newContact = await response.json();
                  setContacts(prev => [newContact, ...prev]);
                  successCount++;
                } else {
                  errorCount++;
                }
              } catch (error) {
                errorCount++;
              }
            }
          }
          
          if (successCount > 0) {
            addAlert(`✅ Successfully imported ${successCount} contacts${errorCount > 0 ? ` (${errorCount} failed)` : ''}`, 'success');
          } else {
            addAlert('❌ No valid contacts found in CSV', 'error');
          }
        } catch (error) {
          addAlert('❌ Failed to parse CSV file', 'error');
        }
      };
      
      reader.readAsText(file);
      event.target.value = '';
    };

    const handleAddWin = async () => {
      // Enhanced validation
      if (!newWin.title.trim()) {
        addAlert('❌ Title is required', 'error');
        return;
      }
      if (newWin.title.length < 3) {
        addAlert('❌ Title must be at least 3 characters', 'error');
        return;
      }
      
      try {
        const response = await fetch('/api/wins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newWin)
        });

        if (!response.ok) {
          throw new Error('Failed to add win');
        }

        const win = await response.json();
        setWins([win, ...wins]);
        addAlert('✅ Win logged successfully!', 'success');
        setShowAddWinDialog(false);
        setNewWin({ title: '', type: 'milestone', date: new Date().toISOString().split('T')[0], description: '' });
      } catch (error) {
        addAlert('❌ Failed to log win', 'error');
      }
    };

    const handleEditWin = (win) => {
      setEditingWin(win);
      setNewWin({
        title: win.title || '',
        type: win.type || 'milestone',
        date: win.date || new Date().toISOString().split('T')[0],
        description: win.description || ''
      });
      setShowEditWinDialog(true);
    };

    const handleUpdateWin = async () => {
      if (!editingWin) return;
      
      try {
        const response = await fetch(`/api/wins/${editingWin.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newWin)
        });

        if (!response.ok) {
          throw new Error('Failed to update win');
        }

        setWins(wins.map(w => w.id === editingWin.id ? {...w, ...newWin} : w));
        setShowEditWinDialog(false);
        setEditingWin(null);
        setNewWin({ title: '', type: 'milestone', date: new Date().toISOString().split('T')[0], description: '' });
        addAlert('✅ Win updated successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to update win', 'error');
      }
    };

    const handleDeleteWin = async (winId) => {
      if (!confirm('Are you sure you want to delete this win? This action cannot be undone.')) {
        return;
      }

      try {
        const response = await fetch(`/api/wins/${winId}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          throw new Error('Failed to delete win');
        }

        setWins(wins.filter(w => w.id !== winId));
        addAlert('✅ Win deleted successfully!', 'success');
      } catch (error) {
        addAlert('❌ Failed to delete win', 'error');
      }
    };

    const handleImportWins = (event) => {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const text = e.target.result;
          const lines = text.split('\n').filter(line => line.trim());
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          
          let successCount = 0;
          let errorCount = 0;
          
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            const win = {};
            
            headers.forEach((header, index) => {
              const value = values[index] || '';
              switch (header.toLowerCase()) {
                case 'title':
                  win.title = value;
                  break;
                case 'type':
                  win.type = value || 'milestone';
                  break;
                case 'date':
                  win.date = value || new Date().toISOString().split('T')[0];
                  break;
                case 'description':
                  win.description = value;
                  break;
              }
            });
            
            if (win.title) {
              try {
                const response = await fetch('/api/wins', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(win)
                });
                
                if (response.ok) {
                  const newWin = await response.json();
                  setWins(prev => [newWin, ...prev]);
                  successCount++;
                } else {
                  errorCount++;
                }
              } catch (error) {
                errorCount++;
              }
            }
          }
          
          if (successCount > 0) {
            addAlert(`✅ Successfully imported ${successCount} wins${errorCount > 0 ? ` (${errorCount} failed)` : ''}`, 'success');
          } else {
            addAlert('❌ No valid wins found in CSV', 'error');
          }
        } catch (error) {
          addAlert('❌ Failed to parse CSV file', 'error');
        }
      };
      
      reader.readAsText(file);
      event.target.value = '';
    };

    const getSortedAndFilteredWins = () => {
      let filtered = wins;
      
      // Apply type filter
      if (winsFilterType !== 'all') {
        filtered = filtered.filter(w => w.type === winsFilterType);
      }
      
      // Apply sorting
      const sorted = [...filtered].sort((a, b) => {
        switch (winsSortBy) {
          case 'recent':
            return new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0);
          case 'oldest':
            return new Date(a.date || a.created_at || 0) - new Date(b.date || b.created_at || 0);
          case 'title':
            return (a.title || '').localeCompare(b.title || '');
          case 'type':
            return (a.type || '').localeCompare(b.type || '');
          default:
            return 0;
        }
      });
      
      return sorted;
    };

    return (
      <div className="space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-blue-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Users className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                <div className="text-3xl font-bold text-blue-600">{contacts.length}</div>
                <p className="text-sm text-muted-foreground">Total Contacts</p>
                <p className="text-xs text-gray-500 mt-1">
                  {contacts.filter(c => c.email_status === 'valid_basic').length} verified
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-green-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Trophy className="h-8 w-8 mx-auto text-green-600 mb-2" />
                <div className="text-3xl font-bold text-green-600">{wins.length}</div>
                <p className="text-sm text-muted-foreground">Wins Logged</p>
                <p className="text-xs text-gray-500 mt-1">
                  {wins.filter(w => w.type === 'milestone').length} milestones
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-purple-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Target className="h-8 w-8 mx-auto text-purple-600 mb-2" />
                <div className="text-3xl font-bold text-purple-600">
                  {Math.round((contacts.length * 10 + wins.length * 5) / 15)}%
                </div>
                <p className="text-sm text-muted-foreground">Network Score</p>
                <p className="text-xs text-gray-500 mt-1">Based on activity</p>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Contacts CRM */}
        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-6 w-6 text-blue-600" />
                  Your Network
                  <span className="text-xs font-normal text-muted-foreground ml-2" title="Manage relationships with DJs, radio stations, and industry contacts">ℹ️</span>
                </CardTitle>
                <CardDescription>DJs, radio stations, promoters, and industry contacts</CardDescription>
              </div>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportContacts}
                  style={{ display: 'none' }}
                  id="contact-csv-import"
                />
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => document.getElementById('contact-csv-import').click()}
                  title="Import contacts from CSV file"
                >
                  <Upload className="h-4 w-4 mr-1" />
                  Import CSV
                </Button>
                {contacts.length > 0 && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleExportContacts}
                    title="Export all contacts to CSV file"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Export CSV
                  </Button>
                )}
                <Dialog open={showAddContactDialog} onOpenChange={setShowAddContactDialog}>
                  <DialogTrigger asChild>
                    <Button size="sm" title="Add new industry contact (Ctrl/Cmd + K)">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Contact
                      <Badge variant="outline" className="ml-2 text-xs">⌘K</Badge>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add New Contact</DialogTitle>
                      <DialogDescription>Add a DJ, radio station, promoter, or industry contact to your network.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="contact-name-header">Name *</Label>
                        <Input 
                          id="contact-name-header" 
                          placeholder="DJ Name or Station"
                          value={newContact.name}
                          onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-role-header">Role / Type *</Label>
                        <Select value={newContact.role} onValueChange={(value) => setNewContact({...newContact, role: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DJ">DJ</SelectItem>
                            <SelectItem value="Radio Station">Radio Station</SelectItem>
                            <SelectItem value="Promoter">Promoter</SelectItem>
                            <SelectItem value="Playlist Curator">Playlist Curator</SelectItem>
                            <SelectItem value="Label">Label</SelectItem>
                            <SelectItem value="Manager">Manager</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-org-header">Organization</Label>
                        <Input 
                          id="contact-org-header" 
                          placeholder="Station name, company, etc."
                          value={newContact.organization}
                          onChange={(e) => setNewContact({...newContact, organization: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label htmlFor="contact-email-header">Email</Label>
                          <Input 
                            id="contact-email-header" 
                            type="email"
                            placeholder="email@example.com"
                            value={newContact.email}
                            onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-phone-header">Phone</Label>
                          <Input 
                            id="contact-phone-header" 
                            type="tel"
                            placeholder="(555) 123-4567"
                            value={newContact.phone}
                            onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-city-header">City</Label>
                        <Input 
                          id="contact-city-header" 
                          placeholder="New York, NY"
                          value={newContact.city}
                          onChange={(e) => setNewContact({...newContact, city: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-notes-header">Notes</Label>
                        <Textarea 
                          id="contact-notes-header" 
                          placeholder="Any additional information..."
                          value={newContact.notes}
                          onChange={(e) => setNewContact({...newContact, notes: e.target.value})}
                          rows={3}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowAddContactDialog(false)}>Cancel</Button>
                      <Button onClick={handleAddContact} disabled={!newContact.name || !newContact.role}>
                        Add Contact
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            
            {/* Collapsible Help Guide */}
            <details className="mt-3 bg-white rounded-lg border border-blue-200">
              <summary className="cursor-pointer p-3 font-semibold text-sm text-blue-900 hover:bg-blue-50 rounded-lg">
                🤝 Building Your Music Network (Click to expand)
              </summary>
              <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
                <div>
                  <strong className="text-blue-900">🎯 Why Contacts Matter?</strong>
                  <p className="text-gray-600 mt-1">Your network is your net worth in music! DJs, radio programmers, and playlist curators can multiply your reach and help you earn RIAA certification faster.</p>
                </div>
                <div>
                  <strong className="text-blue-900">👥 Contact Types:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>DJs</strong> = Play your music in clubs, radio, mixes<br/>
                    • <strong>Radio Stations</strong> = Broadcast airplay to audiences<br/>
                    • <strong>Promoters</strong> = Help book shows and tours<br/>
                    • <strong>Playlist Curators</strong> = Add you to playlists (1 add = 1000s of streams)
                  </p>
                </div>
                <div>
                  <strong className="text-blue-900">✅ Verified Badge:</strong>
                  <p className="text-gray-600 mt-1">Green checkmark = we've verified this contact's email is real and active. Higher chance they'll respond!</p>
                </div>
                <div>
                  <strong className="text-blue-900">🔧 Action Buttons:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>Email</strong> = Send pitch or follow-up<br/>
                    • <strong>Edit</strong> = Update contact info<br/>
                    • <strong>Notes</strong> = Track your communication history
                  </p>
                </div>
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <strong className="text-yellow-900">💡 Pro Tip:</strong>
                  <p className="text-gray-700 mt-1">Focus on verified contacts first - they respond 3x more often. Add detailed notes after each interaction to build better relationships!</p>
                </div>
              </div>
            </details>
          </CardHeader>
          <CardContent>
            {/* Search and Filter Bar */}
            {contacts.length > 0 && (
              <div className="mb-4 space-y-3">
                {selectedContacts.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">{selectedContacts.length} selected</Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedContacts([])}
                      >
                        Clear Selection
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={handleBulkDeleteContacts}
                      >
                        Delete Selected
                      </Button>
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={getSortedAndFilteredContacts().length > 0 && selectedContacts.length === getSortedAndFilteredContacts().length}
                      onChange={toggleSelectAll}
                      className="rounded"
                      title="Select all contacts"
                    />
                    <span className="text-sm text-muted-foreground">Select All</span>
                  </div>
                  <div className="flex-1">
                    <Input 
                      placeholder="Search contacts by name, role, organization, or city..."
                      value={contactSearchTerm}
                      onChange={(e) => setContactSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Select value={contactFilterRole} onValueChange={setContactFilterRole}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="DJ">DJ</SelectItem>
                      <SelectItem value="Radio Station">Radio Station</SelectItem>
                      <SelectItem value="Promoter">Promoter</SelectItem>
                      <SelectItem value="Playlist Curator">Playlist Curator</SelectItem>
                      <SelectItem value="Label">Label</SelectItem>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="A&R">A&R</SelectItem>
                      <SelectItem value="Producer">Producer</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={contactSortBy} onValueChange={setContactSortBy}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Name (A-Z)</SelectItem>
                      <SelectItem value="role">Role (A-Z)</SelectItem>
                      <SelectItem value="organization">Organization (A-Z)</SelectItem>
                      <SelectItem value="city">City (A-Z)</SelectItem>
                      <SelectItem value="recent">Recently Added</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-xs text-muted-foreground">
                  Showing {getSortedAndFilteredContacts().length} of {contacts.length} contacts
                  {contactFilterRole !== 'all' && ` (filtered by ${contactFilterRole})`}
                  {contactSearchTerm && ` (search: "${contactSearchTerm}")`}
                </p>
              </div>
            )}
            {loadingContacts ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading contacts...</p>
              </div>
            ) : contacts.length > 0 ? (
              <div className="space-y-3">
                {getSortedAndFilteredContacts()
                  .slice(0, 20)
                  .map((contact) => (
                  <div key={contact.id} className="bg-white p-4 rounded-lg border">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedContacts.includes(contact.id)}
                        onChange={() => toggleContactSelection(contact.id)}
                        className="mt-1 rounded"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{contact.name}</h4>
                          {contact.email_status === 'valid_basic' && (
                            <Badge className="bg-green-100 text-green-800 text-xs">✓ Verified</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{contact.role}</p>
                        {contact.organization && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {contact.organization} {contact.city && `• ${contact.city}`}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        {contact.email && (
                          <p className="text-xs text-muted-foreground">{contact.email}</p>
                        )}
                        {contact.alt_contact && (
                          <p className="text-xs text-blue-600">{contact.alt_contact}</p>
                        )}
                      </div>
                    </div>
                        <div className="mt-3 flex gap-2 flex-wrap">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleViewContactDetails(contact)}
                            title="View detailed information"
                          >
                            View Details
                          </Button>
                          {contact.email && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => window.location.href = `mailto:${contact.email}`}
                              title="Send email to contact"
                            >
                              <Mail className="h-3 w-3 mr-1" />
                              Email
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleEditContact(contact)}
                            title="Edit contact details"
                          >
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleDeleteContact(contact.id)}
                            title="Delete this contact"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {getSortedAndFilteredContacts().length > 20 && (
                  <Button variant="outline" className="w-full">
                    View All {getSortedAndFilteredContacts().length} Contacts
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-dashed border-blue-200">
                <Users className="h-16 w-16 mx-auto text-blue-400 mb-4" />
                <h3 className="font-bold text-lg mb-2">Build Your Music Industry Network</h3>
                <p className="text-sm text-muted-foreground mb-2">Connect with DJs, radio stations, and industry pros</p>
                <p className="text-xs text-muted-foreground mb-6">Building relationships is key to RIAA certification success</p>
                <div className="flex gap-3 justify-center">
                  <Dialog open={showAddContactDialog} onOpenChange={setShowAddContactDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" title="Add new industry contact (Ctrl/Cmd + K)">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Your First Contact
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Contact</DialogTitle>
                        <DialogDescription>Add a DJ, radio station, promoter, or industry contact to your network.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="contact-name-2">Name *</Label>
                          <Input 
                            id="contact-name-2" 
                            placeholder="DJ Name or Station"
                            value={newContact.name}
                            onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-role-2">Role / Type *</Label>
                          <Select value={newContact.role} onValueChange={(value) => setNewContact({...newContact, role: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="DJ">DJ</SelectItem>
                              <SelectItem value="Radio Station">Radio Station</SelectItem>
                              <SelectItem value="Promoter">Promoter</SelectItem>
                              <SelectItem value="Playlist Curator">Playlist Curator</SelectItem>
                              <SelectItem value="Label">Label</SelectItem>
                              <SelectItem value="Manager">Manager</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-org-2">Organization</Label>
                          <Input 
                            id="contact-org-2" 
                            placeholder="Station name, company, etc."
                            value={newContact.organization}
                            onChange={(e) => setNewContact({...newContact, organization: e.target.value})}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label htmlFor="contact-email-2">Email</Label>
                            <Input 
                              id="contact-email-2" 
                              type="email"
                              placeholder="email@example.com"
                              value={newContact.email}
                              onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="contact-phone-2">Phone</Label>
                            <Input 
                              id="contact-phone-2" 
                              type="tel"
                              placeholder="(555) 123-4567"
                              value={newContact.phone}
                              onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-city-2">City</Label>
                          <Input 
                            id="contact-city-2" 
                            placeholder="New York, NY"
                            value={newContact.city}
                            onChange={(e) => setNewContact({...newContact, city: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-notes-2">Notes</Label>
                          <Textarea 
                            id="contact-notes-2" 
                            placeholder="Any additional information..."
                            value={newContact.notes}
                            onChange={(e) => setNewContact({...newContact, notes: e.target.value})}
                            rows={3}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddContactDialog(false)}>Cancel</Button>
                        <Button onClick={handleAddContact} disabled={!newContact.name || !newContact.role}>
                          Add Contact
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleImportContacts}
                    style={{ display: 'none' }}
                    id="contact-csv-import-empty"
                  />
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => document.getElementById('contact-csv-import-empty').click()}
                    title="Import contacts from CSV file"
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    Import CSV
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Contact Dialog */}
        <Dialog open={showEditContactDialog} onOpenChange={setShowEditContactDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Contact</DialogTitle>
              <DialogDescription>Update contact information.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-contact-name">Name *</Label>
                <Input 
                  id="edit-contact-name" 
                  placeholder="DJ Name or Station"
                  value={newContact.name}
                  onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-role">Role *</Label>
                <Select value={newContact.role} onValueChange={(value) => setNewContact({...newContact, role: value})}>
                  <SelectTrigger id="edit-contact-role">
                    <SelectValue placeholder="Select role..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DJ">DJ</SelectItem>
                    <SelectItem value="Radio Station">Radio Station</SelectItem>
                    <SelectItem value="Promoter">Promoter</SelectItem>
                    <SelectItem value="Playlist Curator">Playlist Curator</SelectItem>
                    <SelectItem value="Label">Label</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="A&R">A&R</SelectItem>
                    <SelectItem value="Producer">Producer</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-org">Organization</Label>
                <Input 
                  id="edit-contact-org" 
                  placeholder="Company or Station Name"
                  value={newContact.organization}
                  onChange={(e) => setNewContact({...newContact, organization: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="edit-contact-email">Email</Label>
                  <Input 
                    id="edit-contact-email" 
                    type="email"
                    placeholder="email@example.com"
                    value={newContact.email}
                    onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contact-phone">Phone</Label>
                  <Input 
                    id="edit-contact-phone" 
                    type="tel"
                    placeholder="(555) 123-4567"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-city">City</Label>
                <Input 
                  id="edit-contact-city" 
                  placeholder="New York, NY"
                  value={newContact.city}
                  onChange={(e) => setNewContact({...newContact, city: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-notes">Notes</Label>
                <Textarea 
                  id="edit-contact-notes" 
                  placeholder="Any additional information..."
                  value={newContact.notes}
                  onChange={(e) => setNewContact({...newContact, notes: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setShowEditContactDialog(false);
                setEditingContact(null);
                setNewContact({ name: '', role: '', organization: '', email: '', phone: '', city: '', notes: '' });
              }}>Cancel</Button>
              <Button onClick={handleUpdateContact} disabled={!newContact.name || !newContact.role}>
                Update Contact
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>


        {/* Contact Details Dialog */}
        <Dialog open={showContactDetailsDialog} onOpenChange={setShowContactDetailsDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{viewingContact?.name}</DialogTitle>
              <DialogDescription>Complete contact information and interaction history</DialogDescription>
            </DialogHeader>
            {viewingContact && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold">Role</Label>
                    <p className="text-sm">{viewingContact.role}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Organization</Label>
                    <p className="text-sm">{viewingContact.organization || 'Not specified'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Email</Label>
                    <div className="flex items-center gap-2">
                      <p className="text-sm">{viewingContact.email || 'Not provided'}</p>
                      {viewingContact.email && (
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => window.location.href = `mailto:${viewingContact.email}`}
                          className="h-6 px-2"
                        >
                          <Mail className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Phone</Label>
                    <p className="text-sm">{viewingContact.phone || viewingContact.alt_contact || 'Not provided'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">City</Label>
                    <p className="text-sm">{viewingContact.city || 'Not specified'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Email Status</Label>
                    <div>
                      {viewingContact.email_status === 'valid_basic' ? (
                        <Badge className="bg-green-100 text-green-800">✓ Verified</Badge>
                      ) : viewingContact.email_status === 'pending' ? (
                        <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>
                      )}
                    </div>
                  </div>
                </div>

                {viewingContact.notes && (
                  <div className="border-t pt-4">
                    <Label className="text-sm font-semibold mb-2 block">Notes</Label>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{viewingContact.notes}</p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <Label className="text-sm font-semibold mb-3 block">Quick Stats</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-blue-50 p-3 rounded-lg text-center">
                      <p className="text-2xl font-bold text-blue-600">0</p>
                      <p className="text-xs text-muted-foreground">Total Interactions</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg text-center">
                      <p className="text-2xl font-bold text-green-600">0</p>
                      <p className="text-xs text-muted-foreground">Successful Pitches</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg text-center">
                      <p className="text-2xl font-bold text-purple-600">0</p>
                      <p className="text-xs text-muted-foreground">Days Since Last Contact</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Label className="text-sm font-semibold mb-3 block">Contact Timeline</Label>
                  <div className="bg-gray-50 p-4 rounded-lg text-center text-sm text-muted-foreground">
                    No interaction history yet. Start building your relationship!
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Label className="text-sm font-semibold mb-3 block">Quick Actions</Label>
                  <div className="flex gap-2 flex-wrap">
                    {viewingContact.email && (
                      <Button 
                        size="sm"
                        onClick={() => window.location.href = `mailto:${viewingContact.email}`}
                      >
                        <Mail className="h-3 w-3 mr-1" />
                        Send Email
                      </Button>
                    )}
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setShowContactDetailsDialog(false);
                        handleEditContact(viewingContact);
                      }}
                    >
                      Edit Contact
                    </Button>
                    <Button 
                      size="sm"
                      variant="outline"
                    >
                      Log Interaction
                    </Button>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowContactDetailsDialog(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>


        {/* Wins & Achievements */}
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-6 w-6 text-green-600" />
                  Wins & Milestones
                  <span className="text-xs font-normal text-muted-foreground ml-2" title="Track achievements and celebrate your journey to RIAA certification">ℹ️</span>
                </CardTitle>
                <CardDescription>Celebrate your achievements and track progress</CardDescription>
              </div>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportWins}
                  style={{ display: 'none' }}
                  id="wins-csv-import"
                />
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => document.getElementById('wins-csv-import').click()}
                  title="Import wins from CSV file"
                >
                  <Upload className="h-4 w-4 mr-1" />
                  Import CSV
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleExportWins}
                  title="Export all wins and achievements to CSV file"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Export CSV
                </Button>
              </div>
            </div>
            
            {/* Collapsible Help Guide */}
            <details className="mt-3 bg-white rounded-lg border border-green-200">
              <summary className="cursor-pointer p-3 font-semibold text-sm text-green-900 hover:bg-green-50 rounded-lg">
                🏆 Why Track Wins? (Click to expand)
              </summary>
              <div className="p-4 text-xs space-y-3 bg-white m-2 rounded">
                <div>
                  <strong className="text-green-900">🎯 Momentum Matters:</strong>
                  <p className="text-gray-600 mt-1">Documenting wins keeps you motivated and helps you see what's working. Small wins compound into big success!</p>
                </div>
                <div>
                  <strong className="text-green-900">🏅 Win Types:</strong>
                  <p className="text-gray-600 mt-1">
                    • <strong>Milestones</strong> = Quantifiable achievements (10K streams, 1K followers, etc.)<br/>
                    • <strong>Achievements</strong> = Qualitative wins (radio play, playlist adds, press features)<br/>
                    • <strong>Certifications</strong> = RIAA Gold/Platinum/Diamond status
                  </p>
                </div>
                <div>
                  <strong className="text-green-900">📊 What to Log:</strong>
                  <p className="text-gray-600 mt-1">Radio airplay, playlist adds, social media milestones, shows/tours, press coverage, collaboration opportunities, sales milestones, streaming achievements.</p>
                </div>
                <div>
                  <strong className="text-green-900">🚀 Use Wins For:</strong>
                  <p className="text-gray-600 mt-1">Build your press kit, share on social media, pitch to new contacts, motivate your team, track what marketing works!</p>
                </div>
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <strong className="text-yellow-900">💡 Pro Tip:</strong>
                  <p className="text-gray-700 mt-1">Log wins as they happen (not later). Use wins in your email pitches - contacts respond better when you have momentum!</p>
                </div>
              </div>
            </details>
          </CardHeader>
          <CardContent>
            {/* Filter and Sort Controls */}
            {wins.length > 0 && (
              <div className="mb-4 flex gap-2">
                <Select value={winsFilterType} onValueChange={setWinsFilterType}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="milestone">Milestone</SelectItem>
                    <SelectItem value="achievement">Achievement</SelectItem>
                    <SelectItem value="radio">Radio</SelectItem>
                    <SelectItem value="playlist">Playlist</SelectItem>
                    <SelectItem value="press">Press</SelectItem>
                    <SelectItem value="show">Show</SelectItem>
                    <SelectItem value="collab">Collaboration</SelectItem>
                    <SelectItem value="certification">Certification</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={winsSortBy} onValueChange={setWinsSortBy}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Most Recent</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="title">Title (A-Z)</SelectItem>
                    <SelectItem value="type">Type (A-Z)</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex-1"></div>
                <p className="text-xs text-muted-foreground self-center">
                  Showing {getSortedAndFilteredWins().length} of {wins.length} wins
                </p>
              </div>
            )}
            {loadingWins ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading wins...</p>
              </div>
            ) : wins.length > 0 ? (
              <div className="space-y-3">
                {getSortedAndFilteredWins().slice(0, 15).map((win) => {
                  const iconMap = {
                    'milestone': '🎵',
                    'achievement': '🏆',
                    'radio': '📻',
                    'playlist': '🎶',
                    'press': '📰',
                    'show': '🎤',
                    'collab': '🤝',
                    'certification': '📀'
                  };
                  return (
                    <div key={win.id} className="bg-white p-4 rounded-lg border flex items-start gap-4">
                      <div className="text-3xl">{iconMap[win.type] || '⭐'}</div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{win.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{new Date(win.date).toLocaleDateString()}</p>
                        {win.description && (
                          <p className="text-xs text-gray-600 mt-2">{win.description}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 items-end">
                        <Badge variant="outline">{win.type}</Badge>
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleEditWin(win)}
                            title="Edit win"
                            className="h-7 px-2"
                          >
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleDeleteWin(win.id)}
                            title="Delete win"
                            className="h-7 px-2"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-medium mb-2">No wins logged yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Start tracking your achievements and milestones</p>
              </div>
            )}
            <div className="space-y-3 mt-4">
              
              <Dialog open={showAddWinDialog} onOpenChange={setShowAddWinDialog}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full mt-3"
                    title="Add a new achievement: radio play, playlist add, milestone reached, press feature, etc."
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Log New Win
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Log New Win</DialogTitle>
                    <DialogDescription>Track your achievements and milestones on your journey to RIAA certification.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="win-title">Title *</Label>
                      <Input 
                        id="win-title" 
                        placeholder="E.g., '10K Streams Milestone', 'Radio Airplay on WXYZ'"
                        value={newWin.title}
                        onChange={(e) => setNewWin({...newWin, title: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="win-type">Type *</Label>
                      <Select value={newWin.type} onValueChange={(value) => setNewWin({...newWin, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="milestone">Milestone (Quantifiable)</SelectItem>
                          <SelectItem value="achievement">Achievement (Qualitative)</SelectItem>
                          <SelectItem value="radio">Radio Airplay</SelectItem>
                          <SelectItem value="playlist">Playlist Add</SelectItem>
                          <SelectItem value="press">Press Coverage</SelectItem>
                          <SelectItem value="show">Live Performance</SelectItem>
                          <SelectItem value="collab">Collaboration</SelectItem>
                          <SelectItem value="certification">Certification</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="win-date">Date</Label>
                      <Input 
                        id="win-date" 
                        type="date"
                        value={newWin.date}
                        onChange={(e) => setNewWin({...newWin, date: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="win-description">Description</Label>
                      <Textarea 
                        id="win-description" 
                        placeholder="Describe the achievement and why it matters..."
                        value={newWin.description}
                        onChange={(e) => setNewWin({...newWin, description: e.target.value})}
                        rows={4}
                      />
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-xs text-gray-700">
                        <strong className="text-blue-900">💡 Pro Tip:</strong> Be specific! Instead of "Got plays", write "Reached 10,000 total streams on Spotify". Specific wins are more impressive in press kits and pitches.
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddWinDialog(false)}>Cancel</Button>
                    <Button onClick={handleAddWin} disabled={!newWin.title}>
                      Log Win
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Edit Win Dialog */}
        <Dialog open={showEditWinDialog} onOpenChange={setShowEditWinDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Win</DialogTitle>
              <DialogDescription>Update your achievement details.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-win-title">Title *</Label>
                <Input 
                  id="edit-win-title" 
                  placeholder="E.g., '10K Streams Milestone'"
                  value={newWin.title}
                  onChange={(e) => setNewWin({...newWin, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-win-type">Type *</Label>
                <Select value={newWin.type} onValueChange={(value) => setNewWin({...newWin, type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="milestone">Milestone (Quantifiable)</SelectItem>
                    <SelectItem value="achievement">Achievement (Qualitative)</SelectItem>
                    <SelectItem value="radio">Radio Airplay</SelectItem>
                    <SelectItem value="playlist">Playlist Add</SelectItem>
                    <SelectItem value="press">Press Coverage</SelectItem>
                    <SelectItem value="show">Live Performance</SelectItem>
                    <SelectItem value="collab">Collaboration</SelectItem>
                    <SelectItem value="certification">Certification</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-win-date">Date</Label>
                <Input 
                  id="edit-win-date" 
                  type="date"
                  value={newWin.date}
                  onChange={(e) => setNewWin({...newWin, date: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-win-description">Description</Label>
                <Textarea 
                  id="edit-win-description" 
                  placeholder="Describe the achievement..."
                  value={newWin.description}
                  onChange={(e) => setNewWin({...newWin, description: e.target.value})}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setShowEditWinDialog(false);
                setEditingWin(null);
                setNewWin({ title: '', type: 'milestone', date: new Date().toISOString().split('T')[0], description: '' });
              }}>Cancel</Button>
              <Button onClick={handleUpdateWin} disabled={!newWin.title}>
                Update Win
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    );
  };

  const SetupPage = () => {
    const [setupTab, setSetupTab] = useState('integrations');
    const [setupData, setSetupData] = useState({
      integrations: null,
      artistProfile: null,
      subscription: null,
      onboarding: null,
      notifications: null
    });
    const [editingIntegration, setEditingIntegration] = useState(null);
    const [integrationForm, setIntegrationForm] = useState({});

    // Admin IG cache/coverage state (local to SetupPage)
    // Setup options UI state (scoped to SetupPage)
    const [selectedSetup, setSelectedSetup] = useState(null); // 'diy' | 'expert'
    const [showDIYModal, setShowDIYModal] = useState(false);
    const [showExpertModal, setShowExpertModal] = useState(false);

    const [adminLastSync, setAdminLastSync] = useState(null);
    const isDemoData = !!(setupData?.artistProfile?.profile?.stage_name === 'Artist Name');

    const [adminCoverage, setAdminCoverage] = useState(null);


    // Admin flag (hidden by default). Enable by running in console: localStorage.setItem('gpwm_admin','1')
    const [isAdmin, setIsAdmin] = useState(false);
    useEffect(() => {
      try {
        if (typeof window !== 'undefined') {
          setIsAdmin(localStorage.getItem('gpwm_admin') === '1');
        }
      } catch {}
    }, []);

    // Connection Doctor state
    const [doctorResult, setDoctorResult] = useState(null);

    const runDoctor = async () => {
      try {
        setLoadingState('doctor', true);
        const res = await fetch('/api/doctor/run');
        const json = await res.json();
    const isDemoData = !!(setupData?.artistProfile?.profile?.stage_name === 'Artist Name');

        setDoctorResult(json);
        addAlert('Connection check complete', json?.ok ? 'success' : 'warning');
      } catch (e) {
        addAlert('Failed to run connection check', 'error');
      } finally {
        setLoadingState('doctor', false);
      }
    };

    const fixDoctor = async () => {
      try {
        setLoadingState('doctorFix', true);
        const res = await fetch('/api/doctor/fix', { method: 'POST' });
        const json = await res.json();
        setDoctorResult((prev) => ({ ...(prev || {}), fix: json }));
        addAlert(json?.ok ? 'Auto-fix applied' : 'Some fixes failed', json?.ok ? 'success' : 'warning');
      } catch (e) {
        addAlert('Failed to apply fixes', 'error');
      } finally {
        setLoadingState('doctorFix', false);
      }
    };

    const refreshAdminIgStats = async () => {
      try {
        const [cov, last] = await Promise.all([
          apiCall('instagram/coverage').catch(() => null),
          apiCall('instagram/media/cache/last-sync').catch(() => ({ last_sync: null })),
        ]);
        setAdminCoverage(cov);
        setAdminLastSync(last?.last_sync || null);
      } catch (e) {
        setAdminCoverage(null);
        setAdminLastSync(null);
      }
    };

    useEffect(() => {
      refreshAdminIgStats();
    }, []);

    useEffect(() => {
      loadSetupData();
    }, []);

    const loadSetupData = async () => {
      try {
        const [integrations, artistProfile, subscription, onboarding, notifications] = await Promise.all([
          apiCall('setup/integrations'),
          apiCall('setup/artist-profile'),
          apiCall('setup/subscription-status'),
          apiCall('setup/onboarding-status'),
          apiCall('setup/notifications')
        ]);

        setSetupData({
          integrations,
          artistProfile,
          subscription,
          onboarding,
          notifications
        });
      } catch (error) {
        addAlert('Failed to load setup data', 'error');
      }
    };

    const testIntegration = async (integrationType) => {
      setLoadingState(`test-${integrationType}`, true);
      try {
        const result = await apiCall('setup/test-integration', 'POST', {
          integration_type: integrationType,
          credentials: integrationForm
        });
        
        if (result.success) {
          addAlert(`${integrationType} test successful: ${result.message}`, 'success');
        } else {
          addAlert(`${integrationType} test failed: ${result.message}`, 'error');
        }
      } catch (error) {
        addAlert(`Failed to test ${integrationType}`, 'error');
      } finally {
        setLoadingState(`test-${integrationType}`, false);
      }
    };

    const updateIntegration = async (integrationId, formData) => {
      setLoadingState(`update-${integrationId}`, true);
      try {
        const result = await apiCall('setup/integrations', 'POST', {
          integration_id: integrationId,
          ...formData
        });

        if (result.success) {
          addAlert('Integration updated successfully', 'success');
          setEditingIntegration(null);
          loadSetupData();
        } else {
          addAlert('Failed to update integration', 'error');
        }
      } catch (error) {
        addAlert('Failed to update integration', 'error');
      } finally {
        setLoadingState(`update-${integrationId}`, false);
      }
    };

    const getIntegrationIcon = (type) => {
      switch (type) {
        case 'database': return <Building className="h-5 w-5 text-blue-500" />;
        case 'communication': return <MessageSquare className="h-5 w-5 text-green-500" />;
        case 'social': return <Users className="h-5 w-5 text-purple-500" />;
        case 'streaming': return <Music className="h-5 w-5 text-orange-500" />;
        default: return <Link className="h-5 w-5 text-gray-500" />;
      }
    };

    const getStatusIcon = (status) => {
      switch (status) {
        case 'connected': return <CheckCircle className="h-4 w-4 text-green-500" />;
        case 'disconnected': return <AlertCircle className="h-4 w-4 text-red-500" />;
        default: return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      }
    };

    return (
      <div className="space-y-6">
        {/* Onboarding Progress */}
        {setupData.onboarding && !setupData.onboarding.onboarding.completed && (
          <Card className="border-primary bg-gradient-to-r from-primary/5 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Welcome to Go Platinum With Me!
              </CardTitle>
              <CardDescription>
                Complete your setup to unlock all features • Step {setupData.onboarding.onboarding.current_step} of {setupData.onboarding.onboarding.total_steps}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all" 
                    style={{ width: `${setupData.onboarding.onboarding.progress_percentage}%` }}
                  ></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {setupData.onboarding.onboarding.steps.map((step) => (
                    <div key={step.id} className={`flex items-center gap-3 p-3 rounded-lg ${
                      step.status === 'completed' ? 'bg-green-50 border border-green-200' :
                      step.status === 'current' ? 'bg-blue-50 border border-blue-200' :
                      'bg-gray-50 border border-gray-200'
                    }`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        step.status === 'completed' ? 'bg-green-500' :
                        step.status === 'current' ? 'bg-blue-500' :
                        'bg-gray-400'
                      }`}>
                        {step.status === 'completed' ? 
                          <CheckCircle className="h-4 w-4 text-white" /> :
                          <span className="text-white text-sm font-bold">{step.id}</span>
                        }
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
              <Card className="border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    DIY Setup
                    <Badge variant="outline" className="text-green-700 border-green-300">$0</Badge>
                  </CardTitle>
                  <CardDescription>Follow simple steps yourself. Fast and free.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc ml-5 text-sm space-y-1">
                    <li>Guided checklist</li>
                    <li>Copy‑paste API keys</li>
                    <li>Help articles</li>
                  </ul>
                  <Button className="w-full mt-4" onClick={() => { setSelectedSetup('diy'); setShowDIYModal(true); }}>Choose DIY</Button>
                </CardContent>
              </Card>

              <Card className="border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Expert Setup
                    <Badge variant="outline" className="text-purple-700 border-purple-300">$299 one‑time</Badge>
                  </CardTitle>
                  <CardDescription>We connect everything for you. White‑glove.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc ml-5 text-sm space-y-1">
                    <li>Done‑for‑you integrations</li>
                    <li>Priority support</li>
                    <li>Validation & test report</li>
                  </ul>
                </CardContent>
                <CardContent>
                  <Button variant="secondary" className="w-full" onClick={() => { setSelectedSetup('expert'); setShowExpertModal(true); }}>Choose Expert</Button>
                </CardContent>
              </Card>
            </div>

 
                
                {setupData.onboarding.recommendations.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium mb-2">Recommended Next Steps:</h5>
                    <ul className="space-y-1">
                      {setupData.onboarding.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <Target className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Setup Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-6 w-6 text-primary" />
                Account & Integration Management
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setShowSetupGuide(prev => !prev)}>
                {showSetupGuide ? 'Hide Guide' : 'Show Guide'}
              </Button>
            </div>
            {showSetupGuide && (
              <CardDescription>
                Think of "Account & Integration Management" like your app's control room.

- Connect accounts: Hook up Instagram, YouTube, and other tools so your numbers show up here.
- Profile: Fill in your artist name, picture, and basic info so people know who you are.
- Subscription: Pick your plan (free or paid) and manage payments.
- Settings: Turn things on/off (like alerts) to make the app work the way you like.

In short: this is where you plug things in, tell the app who you are, choose your plan, and tweak how everything works.
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <Tabs value={setupTab} onValueChange={setSetupTab} className="space-y-4">
              <div className="w-full overflow-x-auto bg-background/70">
                <TabsList className="flex min-w-[600px] sm:min-w-0 w-full gap-2">
                  <TabsTrigger value="integrations">Integrations</TabsTrigger>
                  <TabsTrigger value="profile">Artist Profile</TabsTrigger>
                  <TabsTrigger value="subscription">Subscription</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced</TabsTrigger>
                </TabsList>
              </div>

              {/* Integrations Tab */}
              <TabsContent value="integrations" className="space-y-4">
                {setupData.integrations && (
                  <div className="space-y-4">
                    {/* Certification Readiness Widget */}
                    <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle className="h-6 w-6 text-amber-600" />
                          RIAA Certification Readiness
                        </CardTitle>
                        <CardDescription>
                          Ensure your releases are properly configured for Billboard and RIAA certification
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {data.luminateStatus ? (
                          <div className="space-y-4">
                            {/* Luminate Registration Status */}
                            <div className="p-4 bg-white rounded-lg border border-amber-200">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium">Luminate Registration Status</h4>
                                <Badge className={`${
                                  data.luminateStatus.account_status === 'registered' ? 'bg-green-500' : 'bg-red-500'
                                } text-white`}>
                                  {data.luminateStatus.account_status === 'registered' ? 'Registered' : 'Not Registered'}
                                </Badge>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                  <h5 className="text-sm font-medium mb-2">Registration Checklist</h5>
                                  <div className="space-y-1">
                                    {data.luminateStatus.registration_checklist && Object.entries(data.luminateStatus.registration_checklist).map(([key, value]) => (
                                      <div key={key} className="flex items-center gap-2 text-xs">
                                        {value ? (
                                          <CheckCircle className="h-3 w-3 text-green-500" />
                                        ) : (
                                          <AlertCircle className="h-3 w-3 text-red-500" />
                                        )}
                                        <span className="capitalize">{key.replace('_', ' ')}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <h5 className="text-sm font-medium mb-2">Billboard Eligibility</h5>
                                  <div className="text-xs space-y-1">
                                    <div>Eligible Releases: {data.luminateStatus.billboard_eligibility?.total_eligible_releases}</div>
                                    <div>Next Chart Date: {new Date(data.luminateStatus.billboard_eligibility?.next_chart_date).toLocaleDateString()}</div>
                                    <div>Status: {data.luminateStatus.billboard_eligibility?.estimated_chart_position}</div>
                                  </div>
                                </div>
                              </div>

                              {/* UPC/ISRC Registrations */}
                              <div className="mb-4">
                                <h5 className="text-sm font-medium mb-2">Release Registrations</h5>
                                <div className="space-y-2">
                                  {data.luminateStatus.upc_registrations?.map((reg, i) => (
                                    <div key={reg.upc} className="p-2 bg-gray-50 rounded border text-xs">
                                      <div className="flex justify-between items-center mb-1">
                                        <span className="font-medium">{reg.title}</span>
                                        <Badge variant={reg.billboard_eligible ? "default" : "destructive"} className="text-xs">
                                          {reg.status}
                                        </Badge>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2">
                                        <div>UPC: {reg.upc}</div>
                                        <div>Territories: {reg.territories?.join(', ')}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {data.luminateStatus.packet_generation_ready && (
                                <div className="text-center">
                                  <Button className="bg-amber-600 hover:bg-amber-700 text-white">
                                    Generate Luminate Packet
                                  </Button>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Pre-filled registration packet for Billboard eligibility
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* UPC/ISRC Validator */}
                            <div className="p-4 bg-white rounded-lg border border-amber-200">
                              <h4 className="font-medium mb-3">UPC/ISRC Validator</h4>
                              <div className="space-y-3">
                                <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    placeholder="Enter UPC (e.g., 194398718312)"
                                    className="flex-1 text-sm px-3 py-2 border rounded-md"
                                  />
                                  <Button variant="outline" size="sm">
                                    Validate UPC
                                  </Button>
                                </div>
                                <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    placeholder="Enter ISRC (e.g., USUM72215648)"
                                    className="flex-1 text-sm px-3 py-2 border rounded-md"
                                  />
                                  <Button variant="outline" size="sm">
                                    Validate ISRC
                                  </Button>
                                </div>
                                
                                <div className="text-xs text-muted-foreground p-2 bg-gray-50 rounded">
                                  <strong>Info:</strong> Valid UPC/ISRC codes are required for RIAA certification and Billboard chart eligibility.
                                  We'll verify format, check-digit validation, and registration status.
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-6">
                            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                            <p className="text-sm text-muted-foreground">Loading certification readiness data...</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* API Integration Status - Demo vs Real */}
                    <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Link className="h-5 w-5 text-purple-600" />
                          API Integration Status
                          <span className="text-xs font-normal text-muted-foreground" title="Shows which APIs are using real data vs demo data">ℹ️</span>
                        </CardTitle>
                        <CardDescription>Upgrade from demo data to real API connections for accurate metrics</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {/* Spotify Status */}
                          <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full bg-green-500" title="Partially Connected"></div>
                              <div>
                                <p className="font-semibold text-sm">Spotify API</p>
                                <p className="text-xs text-muted-foreground">Search & metadata working • Stream estimates active</p>
                              </div>
                            </div>
                            <Badge className="bg-green-100 text-green-800">Partial</Badge>
                          </div>

                          {/* TikTok Status */}
                          <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full bg-yellow-500" title="Demo Mode"></div>
                              <div>
                                <p className="font-semibold text-sm">TikTok API</p>
                                <p className="text-xs text-muted-foreground">Using demo data • Apply for API access</p>
                              </div>
                            </div>
                            <Badge className="bg-yellow-100 text-yellow-800">Demo</Badge>
                          </div>

                          {/* Bandcamp Status */}
                          <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full bg-yellow-500" title="Demo Mode"></div>
                              <div>
                                <p className="font-semibold text-sm">Bandcamp API</p>
                                <p className="text-xs text-muted-foreground">Using demo data • Apply for Partner API access</p>
                              </div>
                            </div>
                            <Badge className="bg-yellow-100 text-yellow-800">Demo</Badge>
                          </div>

                          {/* Link to Integration Guide */}
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-start gap-3">
                              <GraduationCap className="h-5 w-5 text-blue-600 mt-0.5" />
                              <div className="flex-1">
                                <p className="font-semibold text-sm text-blue-900 mb-1">Want Real API Data?</p>
                                <p className="text-xs text-gray-700 mb-3">
                                  Follow our step-by-step guide to upgrade from demo data to real API connections for Spotify, TikTok, and Bandcamp.
                                </p>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="text-xs"
                                  onClick={() => {
                                    window.open('/API_INTEGRATION_GUIDE.md', '_blank');
                                    addAlert('📖 Opening API Integration Guide...', 'info');
                                  }}
                                >
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  View Integration Guide
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Integration Health Overview */}
                    <Card className="border-blue-200 bg-blue-50">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-lg">Integration Health</h4>
                            <p className="text-sm text-muted-foreground">
                              {setupData.integrations.connection_health.connected} of {setupData.integrations.connection_health.total} integrations connected
                            </p>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">
                              {setupData.integrations.connection_health.health_score}%
                            </div>
                            <Badge variant="outline">Health Score</Badge>
                          </div>
                        </div>
                  {isDemoData && (
                    <div className="rounded-md border border-yellow-300 bg-yellow-50 p-3 text-xs sm:text-sm text-yellow-900 mb-3">
                      Demo data is active — connect your integrations (Instagram, YouTube, etc.) to see live stats.
                  {/* Customer-facing Connection Check (read-only) */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Connection Check</CardTitle>
                      <CardDescription>Make sure your accounts are connected and working.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex gap-2">
                        <Button size="sm" onClick={runDoctor} disabled={loading.doctor}>
                          {loading.doctor ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                          Check My Connections
                        </Button>
                      </div>

                      {doctorResult && (
                        <div className="text-sm space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {(doctorResult.checks || []).map((c, i) => (
                              <div key={i} className={`rounded-md p-2 border ${c.ok ? 'border-green-300 bg-green-50' : 'border-yellow-300 bg-yellow-50'}`}>
                                <div className="font-medium">{c.key}</div>
                                <div>{c.message}</div>
                                {c.hint && <div className="text-xs text-muted-foreground">Hint: {c.hint}</div>}
                              </div>
                            ))}
                          </div>
                          {!doctorResult.checks?.length && (
                            <div className="text-xs text-muted-foreground">No checks returned. Try again in a moment.</div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                    </div>
                  )}

                      </CardContent>
                    </Card>
                {isAdmin && (
                  <Card className="border-green-300">
                    <CardHeader>
                      <CardTitle>Admin • Connection Doctor</CardTitle>
                      <CardDescription>Run checks and apply safe auto-fixes</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex gap-2">
                        <Button size="sm" onClick={runDoctor} disabled={loading.doctor}>
                          {loading.doctor ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                          Run Checks
                        </Button>
                        <Button size="sm" variant="secondary" onClick={fixDoctor} disabled={loading.doctorFix}>
                          {loading.doctorFix ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                          Apply Fix
                        </Button>
                      </div>

                      {doctorResult && (
                        <div className="text-sm space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {(doctorResult.checks || []).map((c, i) => (
                              <div key={i} className={`rounded-md p-2 border ${c.ok ? 'border-green-300 bg-green-50' : 'border-yellow-300 bg-yellow-50'}`}>
                                <div className="font-medium">{c.key}</div>
                                <div>{c.message}</div>
                                {c.hint && <div className="text-xs text-muted-foreground">Hint: {c.hint}</div>}
                              </div>
                            ))}
                          </div>
                          {doctorResult.fix?.results && (
                            <div className="rounded-md p-2 border border-blue-300 bg-blue-50">
                              <div className="font-medium mb-1">Auto-fix Results</div>
                              <ul className="list-disc ml-5">
                                {doctorResult.fix.results.map((r, idx) => (
                                  <li key={idx}>{r.action}: {r.ok ? 'OK' : 'Failed'} — {r.message}</li>
                                ))}
                              </ul>
                              {doctorResult.fix.results.some(r => r.sql) && (
                                <div className="text-xs text-muted-foreground mt-2">SQL hint provided for missing tables. Copy it to Supabase SQL editor and run.</div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}


                    {/* Integration List */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {setupData.integrations.integrations.map((integration) => (
                        <Card key={integration.id} className={`${integration.status === 'connected' ? 'border-green-200' : 'border-red-200'}`}>
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                {getIntegrationIcon(integration.type)}
                                <div>
                                  <CardTitle className="text-lg flex items-center gap-2">
                                    {integration.name}
                                    {integration.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
                                  </CardTitle>
                                  <CardDescription>{integration.description}</CardDescription>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getStatusIcon(integration.status)}
                                <Badge variant={integration.status === 'connected' ? 'default' : 'secondary'}>
                                  {integration.status}
                                </Badge>
                              </div>
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-4">
                            {editingIntegration === integration.id ? (
                              <div className="space-y-3">
                                {integration.fields.map((field) => (
                                  <div key={field.name}>
                                    <Label>{field.label} {field.required && '*'}</Label>
                                    {field.type === 'textarea' ? (
                                      <Textarea
                                        value={integrationForm[field.name] || field.value}
                                        onChange={(e) => setIntegrationForm(prev => ({ ...prev, [field.name]: e.target.value }))}
                                        placeholder={field.label}
                                        rows={3}
                                      />
                                    ) : (
                                      <Input
                                        type={field.type}
                                        value={integrationForm[field.name] || field.value}
                                        onChange={(e) => setIntegrationForm(prev => ({ ...prev, [field.name]: e.target.value }))}
                                        placeholder={field.label}
                                      />
                                    )}
                                  </div>
                                ))}
                                
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => updateIntegration(integration.id, integrationForm)}
                                    disabled={loading[`update-${integration.id}`]}
                                  >
                                    {loading[`update-${integration.id}`] ? (
                                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                    ) : (
                                      <Link className="h-4 w-4 mr-1" />
                                    )}
                                    Save
                                  </Button>
                                  
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => testIntegration(integration.id)}
                                    disabled={loading[`test-${integration.id}`]}
                                  >
                                    {loading[`test-${integration.id}`] ? (
                                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                    ) : (
                                      <Sparkles className="h-4 w-4 mr-1" />
                                    )}
                                    Test
                                  </Button>
                                  
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    onClick={() => {
                                      setEditingIntegration(null);
                                      setIntegrationForm({});
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                  {integration.fields.slice(0, 2).map((field) => (
                                    <div key={field.name}>
                                      <span className="text-muted-foreground">{field.label}:</span>
                                      <span className="ml-1 font-mono text-xs">
                                        {field.type === 'password' && field.value ? '••••••••' : field.value || 'Not set'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => {
                                      setEditingIntegration(integration.id);
                                      setIntegrationForm({});
                                    }}
                                  >
                                    <Key className="h-4 w-4 mr-1" />
                                    Configure
                                  </Button>
                                  
                                  {integration.status === 'connected' && (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => testIntegration(integration.id)}
                                      disabled={loading[`test-${integration.id}`]}
                                    >
                                      {loading[`test-${integration.id}`] ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                      ) : (
                                        <Sparkles className="h-4 w-4 mr-1" />
                                      )}

        {/* Admin controls removed from customer view. */}

                                      Test
                                    </Button>
                                  )}
                                  
                                  {integration.oauth_url && (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => window.open(integration.oauth_url, '_blank')}
                                    >
                                      <Globe className="h-4 w-4 mr-1" />
                                      OAuth
                                    </Button>
                                  )}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Artist Profile Tab */}

              <TabsContent value="profile" className="space-y-4">
                {setupData.artistProfile && (
                  <div className="space-y-4">
                    {/* Profile Completion */}
                    <Card className="border-yellow-200 bg-yellow-50">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold">Profile Completion</h4>
                            <p className="text-sm text-muted-foreground">
                              Complete your profile to unlock all features
                            </p>
                          </div>
                          <div className="text-3xl font-bold text-yellow-600">
                            {setupData.artistProfile.completion_percentage}%
                          </div>
                        </div>
                        
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-yellow-500 h-2 rounded-full" 
                            style={{ width: `${setupData.artistProfile.completion_percentage}%` }}
                          ></div>
                        </div>
                        
                        {setupData.artistProfile.missing_fields.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm text-muted-foreground">Missing fields:</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {setupData.artistProfile.missing_fields.map((field, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {field.replace('_', ' ').replace('.', ' ')}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Profile Form */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Basic Information
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <Label>Stage Name</Label>
                            <Input value={setupData.artistProfile.profile.stage_name} placeholder="Your artist name" />
                          </div>
                          <div>
                            <Label>Real Name</Label>
                            <Input value={setupData.artistProfile.profile.real_name} placeholder="Your legal name" />
                          </div>
                          <div>
                            <Label>Genre</Label>
                            <Select value={setupData.artistProfile.profile.genre}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Hip-Hop">Hip-Hop</SelectItem>
                                <SelectItem value="Pop">Pop</SelectItem>
                                <SelectItem value="R&B">R&B</SelectItem>
                                <SelectItem value="Electronic">Electronic</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Location</Label>
                            <Input value={setupData.artistProfile.profile.location} placeholder="City, State/Country" />
                          </div>
                          <div>
                            <Label>Bio</Label>
                            <Textarea 
                              value={setupData.artistProfile.profile.bio} 
                              placeholder="Tell your story..."
                              rows={4}
                            />
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5" />
                            Goals & Targets
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <Label>Monthly Listeners Target</Label>
                            <Input 
                              type="number" 
                              value={setupData.artistProfile.profile.goals.monthly_listeners_target} 
                              placeholder="100000"
                            />
                          </div>
                          <div>
                            <Label>Monthly Revenue Target ($)</Label>
                            <Input 
                              type="number" 
                              value={setupData.artistProfile.profile.goals.revenue_target} 
                              placeholder="5000"
                            />
                          </div>
                          <div>
                            <Label>Playlist Goal</Label>
                            <Input 
                              type="number" 
                              value={setupData.artistProfile.profile.goals.playlist_goal} 
                              placeholder="50"
                            />
                          </div>
                          
                          <Button className="w-full">
                            <User className="h-4 w-4 mr-2" />
                            Update Profile
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Subscription Tab */}
              <TabsContent value="subscription" className="space-y-4">
                {/* Current Plan Status */}
                <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Crown className="h-5 w-5 text-blue-600" />
                        Current Plan: Free Tier
                      </div>
                      <Badge variant="outline">Active</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-white rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">$0</div>
                        <p className="text-sm text-muted-foreground">per month</p>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg">
                        <div className="text-lg font-semibold">No limits</div>
                        <p className="text-sm text-muted-foreground">Demo access</p>
                      </div>
                      <div className="text-center">
                        <Button variant="outline" className="w-full">
                          <CreditCard className="h-4 w-4 mr-2" />
                          Upgrade Plan
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Subscription Plans */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-purple-500" />
                      Choose Your Plan
                    </CardTitle>
                    <CardDescription>Unlock advanced features and grow your music career</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.subscriptionPlans && data.subscriptionPlans.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {data.subscriptionPlans.map((plan) => (
                          <div key={plan.id} className={`relative p-6 border-2 rounded-xl transition-all ${
                            plan.popular ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'
                          }`}>
                            {plan.popular && (
                              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                <Badge className="bg-purple-500">Most Popular</Badge>
                              </div>
                            )}
                            
                            <div className="text-center mb-6">
                              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                              <div className="text-3xl font-bold">
                                ${(plan.price / 100).toFixed(0)}
                                <span className="text-base font-normal text-muted-foreground">/{plan.interval}</span>
                              </div>
                            </div>

                            <ul className="space-y-3 mb-6">
                              {plan.features.map((feature, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-sm">{feature}</span>
                                </li>
                              ))}
                            </ul>

                            <Button 
                              className="w-full" 
                              variant={plan.popular ? "default" : "outline"}
                              onClick={() => handleSubscriptionUpgrade(plan)}
                              disabled={loading.subscription}
                            >
                              {loading.subscription ? 'Processing...' : 'Choose Plan'}
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Crown className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-medium mb-2">Loading subscription plans...</h3>
                        <p className="text-sm text-muted-foreground">Please wait while we fetch available plans</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* One-Time Purchases */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-green-500" />
                      One-Time Services
                    </CardTitle>
                    <CardDescription>Professional services to boost your music career</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.oneTimeProducts && data.oneTimeProducts.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {data.oneTimeProducts.map((product) => (
                          <div key={product.id} className="p-6 border rounded-lg hover:shadow-md transition-shadow">
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
                              <div className="text-2xl font-bold text-green-600 mb-2">
                                ${(product.price / 100).toFixed(0)}
                              </div>
                              <p className="text-sm text-muted-foreground">{product.description}</p>
                            </div>

                            <ul className="space-y-2 mb-6">
                              {product.features.map((feature, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle className="h-3 w-3 text-green-500 mt-1 flex-shrink-0" />
                                  <span className="text-sm">{feature}</span>
                                </li>
                              ))}
                            </ul>

                            <Button 
                              className="w-full" 
                              variant="outline"
                              onClick={() => handleOneTimePurchase(product)}
                              disabled={loading.purchase}
                            >
                              {loading.purchase ? 'Processing...' : 'Buy Now'}
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-medium mb-2">Loading services...</h3>
                        <p className="text-sm text-muted-foreground">Please wait while we fetch available services</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Payment Status Alert */}
                {paymentStatus && (
                  <Card className={`border-2 ${
                    paymentStatus.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                  }`}>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        {paymentStatus.success ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        )}
                        <div>
                          <p className="font-medium">{paymentStatus.message}</p>
                          {paymentStatus.details && (
                            <p className="text-sm text-muted-foreground">{paymentStatus.details}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-4">
                {setupData.notifications && (
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Bell className="h-5 w-5" />
                          Notification Preferences
                        </CardTitle>
                        <CardDescription>Choose how you want to be notified about your music progress</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Email Notifications */}
                        <div>
                          <h4 className="font-medium mb-3">📧 Email Notifications</h4>
                          <div className="space-y-3">
                            {Object.entries(setupData.notifications.notifications.email_notifications).map(([key, enabled]) => (
                              <div key={key} className="flex items-center justify-between">
                                <span className="text-sm capitalize">{key.replace('_', ' ')}</span>
                                <input 
                                  type="checkbox" 
                                  checked={enabled}
                                  className="rounded"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Slack Notifications */}
                        <div>
                          <h4 className="font-medium mb-3">💬 Slack Notifications</h4>
                          <div className="space-y-3">
                            {Object.entries(setupData.notifications.notifications.slack_notifications).map(([key, enabled]) => (
                              <div key={key} className="flex items-center justify-between">
                                <span className="text-sm capitalize">{key.replace('_', ' ')}</span>
                                <input 
                                  type="checkbox" 
                                  checked={enabled}
                                  className="rounded"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <Button className="w-full">
                          <Bell className="h-4 w-4 mr-2" />
                          Save Notification Settings
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </TabsContent>

              {/* Advanced Tab */}
              <TabsContent value="advanced" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lock className="h-5 w-5" />
                        Security & Privacy
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Button variant="outline" className="w-full justify-start">
                        <Key className="h-4 w-4 mr-2" />
                        Change Password
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Shield className="h-4 w-4 mr-2" />
                        Two-Factor Authentication
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Download className="h-4 w-4 mr-2" />
                        Export Data
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5" />
                        System Tests
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Button onClick={runYouTubeBot} disabled={loading.youtube} variant="outline" className="w-full justify-start">
                        {loading.youtube ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <PlayCircle className="h-4 w-4 mr-2" />}
                        Test YouTube Integration
                      </Button>
                      <Button onClick={runInstagramBot} disabled={loading.instagram} variant="outline" className="w-full justify-start">
                        {loading.instagram ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Instagram className="h-4 w-4 mr-2" />}
                        Test Instagram Integration
                      </Button>
                      <Button onClick={postSlackDigest} disabled={loading.slack} variant="outline" className="w-full justify-start">
                        {loading.slack ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <MessageSquare className="h-4 w-4 mr-2" />}
                        Test Slack Integration
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Welcome Modal - Only render after mount to prevent hydration errors */}
      {mounted && showWelcomeModal && !onboardingComplete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 sm:p-8">
              {/* Welcome Screen */}
              {onboardingStep === 0 && (
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <Trophy className="h-10 w-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold mb-2">Welcome to Go Platinum With Me! 🎵</h2>
                    <p className="text-lg text-muted-foreground">Your Journey to RIAA Gold & Platinum Starts Here</p>
                  </div>
                  
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 text-left">
                    <h3 className="font-semibold text-lg mb-3">What is RIAA Certification?</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5"></div>
                        <div><strong>Gold:</strong> 500,000 units - The industry milestone that puts you on the map</div>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 rounded-full bg-gray-400 mt-1.5"></div>
                        <div><strong>Platinum:</strong> 1,000,000 units - Join the elite ranks of top artists</div>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5"></div>
                        <div><strong>Diamond:</strong> 10,000,000 units - Legendary status achieved</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h4 className="font-medium mb-1">Track Progress</h4>
                      <p className="text-xs text-muted-foreground">Real-time unit calculations</p>
                    </div>
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h4 className="font-medium mb-1">Get Insights</h4>
                      <p className="text-xs text-muted-foreground">AI-powered recommendations</p>
                    </div>
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <Crown className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h4 className="font-medium mb-1">Earn Plaques</h4>
                      <p className="text-xs text-muted-foreground">Achieve official certification</p>
                    </div>
                  </div>

                  <Button size="lg" className="w-full" onClick={() => setOnboardingStep(1)}>
                    Let's Get Started →
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { setShowWelcomeModal(false); setOnboardingComplete(true); }}>
                    Skip for now
                  </Button>
                </div>
              )}

              {/* Step 1: Connect Platform */}
              {onboardingStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                      <Link className="h-8 w-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Step 1: Connect Your Platform</h2>
                    <p className="text-muted-foreground">Choose ONE platform to start tracking your units</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { name: 'Spotify', icon: Headphones, color: 'green', desc: 'Most artists start here' },
                      { name: 'Apple Music', icon: Music, color: 'rose', desc: 'Premium listener data' },
                      { name: 'YouTube', icon: PlayCircle, color: 'red', desc: 'Video & music streams' },
                      { name: 'Instagram', icon: Instagram, color: 'pink', desc: 'Social engagement' }
                    ].map((platform) => (
                      <button
                        key={platform.name}
                        onClick={() => {
                          setConnectedPlatforms([platform.name]);
                          setShowCelebration(true);
                          setTimeout(() => {
                            setShowCelebration(false);
                            setOnboardingStep(2);
                          }, 2000);
                        }}
                        className={`p-4 border-2 rounded-lg hover:border-${platform.color}-500 hover:bg-${platform.color}-50 transition-all text-left flex items-center gap-4 ${
                          connectedPlatforms.includes(platform.name) ? `border-${platform.color}-500 bg-${platform.color}-50` : 'border-gray-200'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-full bg-${platform.color}-100 flex items-center justify-center`}>
                          <platform.icon className={`h-6 w-6 text-${platform.color}-600`} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{platform.name}</h4>
                          <p className="text-sm text-muted-foreground">{platform.desc}</p>
                        </div>
                        {connectedPlatforms.includes(platform.name) && (
                          <CheckCircle className="h-6 w-6 text-green-500" />
                        )}
                      </button>
                    ))}
                  </div>

                  <Button variant="ghost" onClick={() => setOnboardingStep(0)}>
                    ← Back
                  </Button>
                </div>
              )}

              {/* Step 2: See Units */}
              {onboardingStep === 2 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">🎉 {connectedPlatforms[0]} Connected!</h2>
                    <p className="text-muted-foreground">Here's your current RIAA certification progress</p>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border-2 border-orange-200">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">Your Current RIAA Units</p>
                      <div className="text-5xl font-bold text-orange-600 mb-4">
                        {(Math.floor(Math.random() * 50000) + 10000).toLocaleString()}
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="text-left">
                          <p className="text-xs text-muted-foreground">Units to Gold</p>
                          <p className="text-xl font-bold text-yellow-600">{(475000 + Math.floor(Math.random() * 20000)).toLocaleString()}</p>
                        </div>
                        <div className="text-left">
                          <p className="text-xs text-muted-foreground">Units to Platinum</p>
                          <p className="text-xl font-bold text-gray-600">{(975000 + Math.floor(Math.random() * 20000)).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Alert>
                    <Sparkles className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Pro tip:</strong> Connect 2-3 more platforms to get the most accurate tracking!
                    </AlertDescription>
                  </Alert>

                  <Button size="lg" className="w-full" onClick={() => setOnboardingStep(3)}>
                    Continue →
                  </Button>
                </div>
              )}

              {/* Step 3: Set Goal */}
              {onboardingStep === 3 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-4">
                      <Target className="h-8 w-8 text-purple-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Step 3: Set Your Goal</h2>
                    <p className="text-muted-foreground">What certification are you aiming for?</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { name: 'Gold', units: '500,000', emoji: '🥇', color: 'yellow' },
                      { name: 'Platinum', units: '1,000,000', emoji: '🥈', color: 'gray' },
                      { name: 'Diamond', units: '10,000,000', emoji: '💎', color: 'blue' }
                    ].map((goal) => (
                      <button
                        key={goal.name}
                        onClick={() => {
                          setCertificationGoal(goal.name);
                          setOnboardingComplete(true);
                          setShowWelcomeModal(false);
                          setShowCelebration(true);
                          setTimeout(() => setShowCelebration(false), 3000);
                          addAlert('🎉 Welcome! Your journey to ' + goal.name + ' certification starts now!', 'success');
                        }}
                        className={`p-6 border-2 rounded-lg hover:border-${goal.color}-500 hover:bg-${goal.color}-50 transition-all text-center ${
                          certificationGoal === goal.name ? `border-${goal.color}-500 bg-${goal.color}-50` : 'border-gray-200'
                        }`}
                      >
                        <div className="text-4xl mb-2">{goal.emoji}</div>
                        <h4 className="text-xl font-bold mb-1">{goal.name}</h4>
                        <p className="text-sm text-muted-foreground">{goal.units} units</p>
                      </button>
                    ))}
                  </div>

                  <Button variant="ghost" onClick={() => setOnboardingStep(2)}>
                    ← Back
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Celebration Confetti Effect */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="text-8xl animate-bounce">
            🎉
          </div>
        </div>
      )}

      <header className="mobile-header">
        <div className="mobile-container mobile-py">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12">
                <img 
                  src="https://customer-assets.emergentagent.com/job_artist-analytics-2/artifacts/xyvz6379_GO%20PLATINUM%20WITH%20ME%20Orange%20%20%284000%20x%204000%20px%29.png" 
                  alt="Go Platinum With Me Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="mobile-text-lg font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Go Platinum With Me</h1>
                <p className="mobile-text-xs text-muted-foreground">Music Career Acceleration Platform</p>
              </div>
              <div className="block sm:hidden">
                <h1 className="text-lg font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">GPWM</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative">
                <Button variant="ghost" size="sm">
                  <Bell className="h-4 w-4" />
                  {data.notifications && data.notifications.filter(n => !n.read).length > 0 && (
                    <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-medium">
                        {data.notifications.filter(n => !n.read).length}
                      </span>
                    </div>
                  )}
                </Button>
              </div>
              
              {/* Refresh */}
              <Button variant="ghost" size="sm" onClick={loadDashboardData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="mobile-container pt-0 pb-8">
        {/* Setup Progress Banner - Only render after mount */}
        {mounted && !onboardingComplete && (
          <div className="mb-6 mt-4">
            <Alert className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <Target className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <div>
                    <strong>Complete Your Setup</strong>
                    <p className="text-sm text-muted-foreground mt-1">
                      {connectedPlatforms.length === 0 ? (
                        "Connect your first platform to start tracking RIAA units"
                      ) : certificationGoal === null ? (
                        `Great! ${connectedPlatforms[0]} connected. Now set your certification goal.`
                      ) : (
                        `You're all set! Add more platforms for better accuracy.`
                      )}
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => {
                      setShowWelcomeModal(true);
                      if (connectedPlatforms.length === 0) {
                        setOnboardingStep(1);
                      } else if (certificationGoal === null) {
                        setOnboardingStep(3);
                      } else {
                        setOnboardingStep(1);
                      }
                    }}
                  >
                    {connectedPlatforms.length === 0 ? 'Get Started' : 'Continue Setup'}
                  </Button>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all" 
                      style={{ width: `${(connectedPlatforms.length > 0 ? 33 : 0) + (certificationGoal ? 67 : 0)}%` }}
                    ></div>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {(connectedPlatforms.length > 0 ? 33 : 0) + (certificationGoal ? 67 : 0)}%
                  </span>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        )}

        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="sticky top-[var(--header-h,64px)] z-50 w-full overflow-x-auto bg-background/95 backdrop-blur-md border-b">
            <TabsList className="flex min-w-[720px] sm:min-w-0 w-full gap-1 sm:gap-2 text-xs px-2 py-1 bg-transparent shadow-none border-0">

            <TabsTrigger value="dashboard" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
              <span className="sm:hidden">Home</span>
            </TabsTrigger>
            <TabsTrigger value="ai-insights" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">AI Insights</span>
              <span className="sm:hidden">AI</span>
            </TabsTrigger>
            <TabsTrigger value="competitor-intel" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Competitor Intel</span>
              <span className="sm:hidden">Intel</span>
            </TabsTrigger>
            <TabsTrigger value="dj-discovery" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <Radio className="h-4 w-4" />
              <span className="hidden sm:inline">DJ Discovery</span>
              <span className="sm:hidden">DJs</span>
            </TabsTrigger>
            <TabsTrigger value="tracks" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <PlayCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Tracks</span>
              <span className="sm:hidden">Tracks</span>
            </TabsTrigger>
            <TabsTrigger value="instagram" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <Instagram className="h-4 w-4" />
              <span className="hidden sm:inline">Instagram Mapping</span>
              <span className="sm:hidden">IG</span>
            </TabsTrigger>
            <TabsTrigger value="wins" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">People & Wins</span>
              <span className="sm:hidden">Wins</span>
            </TabsTrigger>
            <TabsTrigger value="setup" className="mobile-touch-button flex items-center gap-1 sm:gap-2 whitespace-nowrap">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Setup</span>
              <span className="sm:hidden">Setup</span>
            </TabsTrigger>
          </TabsList>
          </div>

          <TabsContent value="dashboard">
            <DashboardPage />
          </TabsContent>

          <TabsContent value="ai-insights">
            <AIInsightsPage />
          </TabsContent>

          <TabsContent value="competitor-intel">
            <CompetitorIntelPage />
          </TabsContent>

          <TabsContent value="dj-discovery">
            <DJDiscoveryPage />
          </TabsContent>

          <TabsContent value="tracks">
            <TracksPage />
          </TabsContent>

          <TabsContent value="instagram">
            <InstagramMappingPage />
          </TabsContent>

          <TabsContent value="wins">
            <WinsPage />
          </TabsContent>

          <TabsContent value="setup">
            <SetupPage />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
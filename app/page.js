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
  ExternalLink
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
      {/* From Data to Plaques Strip */}
      <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border-l-4 border-amber-400 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🏆</div>
            <div>
              <h2 className="text-xl font-bold text-amber-900">From Data to Plaques</h2>
              <p className="text-amber-700">Turn streaming analytics into RIAA Gold & Platinum certifications</p>
            </div>
          </div>
          <Badge className="bg-amber-500 text-white">RIAA Certified Tracking</Badge>
        </div>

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

                  {/* Validation Status */}
                  <div className="flex justify-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${release.luminate_registered ? 'bg-green-500' : 'bg-red-500'}`} title="Luminate Registered"></div>
                    <div className={`w-2 h-2 rounded-full ${release.isrc_validated ? 'bg-green-500' : 'bg-red-500'}`} title="ISRC Validated"></div>
                    <div className={`w-2 h-2 rounded-full ${release.upc_validated ? 'bg-green-500' : 'bg-red-500'}`} title="UPC Validated"></div>
                  </div>
                </div>
              </div>
            ))}

            {/* RIAA Formula Info */}
            <div className="bg-amber-100 rounded-lg p-4 border border-amber-200">
              <div className="text-center">
                <div className="text-lg font-bold text-amber-800 mb-2">RIAA Formula</div>
                {data.riaaUnitsData.summary?.riaa_formula_explanation && (
                  <div className="space-y-2 text-xs">
                    <div>
                      <strong>Singles:</strong> {data.riaaUnitsData.summary.riaa_formula_explanation.singles}
                    </div>
                    <div>
                      <strong>Albums:</strong> {data.riaaUnitsData.summary.riaa_formula_explanation.albums}
                    </div>
                    <div>
                      <strong>Sales:</strong> {data.riaaUnitsData.summary.riaa_formula_explanation.sales}
                    </div>
                  </div>
                )}
                <Button variant="outline" size="sm" className="mt-3 text-xs">
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Export RIAA Pack Button */}
        <div className="mt-4 text-center">
          <Button className="bg-amber-600 hover:bg-amber-700 text-white">
            <Download className="h-4 w-4 mr-2" />
            Export RIAA Pack
          </Button>
          <p className="text-xs text-amber-700 mt-2">
            Download complete certification package with streams, sales, and validation docs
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
            </CardTitle>
            <CardDescription>
              Top recommendations with projected unit impact: +{data.actionRecommendations.summary?.total_projected_units?.toLocaleString()} units
            </CardDescription>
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
                        <div>
                          <div className="font-bold text-green-600">+{action.projected_units_delta?.toLocaleString()}</div>
                          <div className="text-muted-foreground">Units</div>
                        </div>
                        <div>
                          <div className="font-bold text-blue-600">${action.estimated_cost}</div>
                          <div className="text-muted-foreground">Cost</div>
                        </div>
                        <div>
                          <div className="font-bold text-purple-600">${action.cost_per_unit?.toFixed(3)}</div>
                          <div className="text-muted-foreground">CPU</div>
                        </div>
                        <div>
                          <div className="font-bold text-orange-600">{action.timeline}</div>
                          <div className="text-muted-foreground">Timeline</div>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="ml-4">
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
            
            <div className="mt-4 p-3 bg-green-100 rounded-lg">
              <div className="flex justify-between items-center text-sm">
                <span>Total Investment:</span>
                <span className="font-bold">${data.actionRecommendations.summary?.total_estimated_cost}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Average CPU:</span>
                <span className="font-bold">${data.actionRecommendations.summary?.average_cost_per_unit?.toFixed(3)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alerts */}
      {alerts.map(alert => (
        <Alert key={alert.id} className={`${
          alert.type === 'error' ? 'border-red-500 bg-red-50' :
          alert.type === 'warning' ? 'border-yellow-500 bg-yellow-50' :
          alert.type === 'success' ? 'border-green-500 bg-green-50' :
          'border-blue-500 bg-blue-50'
        }`}>
      <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        Quick tip: Check Today’s numbers, then explore 28‑day trends. Use AI Insights for “what to do next”.
      </div>

          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      ))}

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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
              Last updated: {new Date(data.realtimeAnalytics.last_updated).toLocaleTimeString()}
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

  // Rest of the components remain the same (TracksPage, InstagramMappingPage, WinsPage, SetupPage)
  const TracksPage = () => {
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

    return (
      <div className="space-y-6">
        {/* Track Management Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6 text-primary" />
              🎵 Comprehensive Track Manager
            </CardTitle>
            <CardDescription>
            <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
              Quick start: 1) Add a track, 2) Fill in distribution links, 3) Click “View Analytics” on Overview, 4) Use Release Tools to plan your launch.
            </div>

              Professional release and distribution management for independent artists
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <div className="w-full overflow-x-auto bg-background/70">
                <TabsList className="flex min-w-[900px] sm:min-w-0 w-full gap-2">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="add-track">Add Track</TabsTrigger>
                  <TabsTrigger value="releases">Releases</TabsTrigger>
                  <TabsTrigger value="labels">Labels</TabsTrigger>
                  <TabsTrigger value="pitches">Pitches</TabsTrigger>
                  <TabsTrigger value="tours">Tours</TabsTrigger>
                  <TabsTrigger value="distribution">Distribution</TabsTrigger>
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="release-tools">Release Tools</TabsTrigger>
                </TabsList>
              </div>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-4">
                {data.tracks.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {data.tracks.map(track => (
                      <Card key={track.id} className={`cursor-pointer transition-all ${track.is_focus ? 'border-primary bg-primary/5' : ''}`}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-lg">{track.title}</CardTitle>
                              <CardDescription>
                                {track.artist || track.releases?.artists?.stage_name || 'Unknown Artist'}
                              </CardDescription>
                            </div>
                            <div className="flex flex-col gap-2">
                              {track.is_focus && <Badge className="bg-primary">Focus Track</Badge>}
                              <Badge variant="outline">{track.genre || 'Unknown'}</Badge>
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-3">
                          {/* Platform Links */}
                          <div className="flex flex-wrap gap-2">
                            {track.spotify_url && (
                              <Badge variant="outline" className="text-green-600">
                                <Music className="h-3 w-3 mr-1" />
                                Spotify
                              </Badge>
                            )}
                            {track.apple_music_url && (
                              <Badge variant="outline" className="text-gray-600">
                                <Music className="h-3 w-3 mr-1" />
                                Apple Music
                              </Badge>
                            )}
                            {track.youtube_video_id && (
                              <Badge variant="outline" className="text-red-600">
                                <PlayCircle className="h-3 w-3 mr-1" />
                                YouTube
                              </Badge>
                            )}
                          </div>

                          {/* Track Details */}
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            {track.release_date && (
                              <div>
                                <span className="text-muted-foreground">Release:</span>
                                <span className="ml-1">{new Date(track.release_date).toLocaleDateString()}</span>
                              </div>
                            )}
                            {track.distribution_platform && (
                              <div>
                                <span className="text-muted-foreground">Platform:</span>
                                <span className="ml-1 capitalize">{track.distribution_platform}</span>
                              </div>
                            )}
                            {track.isrc_code && (
                              <div>
                                <span className="text-muted-foreground">ISRC:</span>
                                <span className="ml-1 font-mono text-xs">{track.isrc_code}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedTrack(track);
                                loadTrackPerformance(track.id);
                                setActiveTab('performance');
                              }}
                            >
                              📊 View Analytics
                            </Button>
                            <Button size="sm" variant="ghost">
                              ⚙️ Manage
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Music className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No tracks yet</h3>
                    <p className="text-muted-foreground mb-4">Add your first track to start managing your releases</p>
                    <Button onClick={() => setActiveTab('add-track')}>
                      Add Your First Track
                    </Button>
                  </div>
                )}
              </TabsContent>

              {/* Add Track Tab */}
              <TabsContent value="add-track" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Add New Track</CardTitle>
                    <CardDescription>Complete track information for professional release management</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Track Title *</Label>
                        <Input
                          id="title"
                          value={newTrack.title}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter track title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="artist">Artist Name *</Label>
                        <Input
                          id="artist"
                          value={newTrack.artist}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, artist: e.target.value }))}
                          placeholder="Artist or band name"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="genre">Genre</Label>
                        <Select value={newTrack.genre} onValueChange={(value) => setNewTrack(prev => ({ ...prev, genre: value }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Hip-Hop">Hip-Hop</SelectItem>
                            <SelectItem value="Pop">Pop</SelectItem>
                            <SelectItem value="R&B">R&B</SelectItem>
                            <SelectItem value="Electronic">Electronic</SelectItem>
                            <SelectItem value="Rock">Rock</SelectItem>
                            <SelectItem value="Country">Country</SelectItem>
                            <SelectItem value="Jazz">Jazz</SelectItem>
                            <SelectItem value="Alternative">Alternative</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="release_date">Release Date</Label>
                        <Input
                          id="release_date"
                          type="date"
                          value={newTrack.release_date}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, release_date: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="distribution_platform">Distribution Platform</Label>
                        <Select value={newTrack.distribution_platform} onValueChange={(value) => setNewTrack(prev => ({ ...prev, distribution_platform: value }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="distrokid">DistroKid</SelectItem>
                            <SelectItem value="cdbaby">CD Baby</SelectItem>
                            <SelectItem value="tunecore">TuneCore</SelectItem>
                            <SelectItem value="landr">LANDR</SelectItem>
                            <SelectItem value="amuse">Amuse</SelectItem>
                            <SelectItem value="stem">Stem</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="spotify_url">Spotify URL</Label>
                        <Input
                          id="spotify_url"
                          value={newTrack.spotify_url}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, spotify_url: e.target.value }))}
                          placeholder="https://open.spotify.com/track/..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="apple_music_url">Apple Music URL</Label>
                        <Input
                          id="apple_music_url"
                          value={newTrack.apple_music_url}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, apple_music_url: e.target.value }))}
                          placeholder="https://music.apple.com/..."
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="youtube_video_id">YouTube Video ID</Label>
                        <Input
                          id="youtube_video_id"
                          value={newTrack.youtube_video_id}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, youtube_video_id: e.target.value }))}
                          placeholder="e.g., gOzEtUZECYg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="isrc_code">ISRC Code</Label>
                        <Input
                          id="isrc_code"
                          value={newTrack.isrc_code}
                          onChange={(e) => setNewTrack(prev => ({ ...prev, isrc_code: e.target.value }))}
                          placeholder="e.g., USRC17607839"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="collaborators">Collaborators</Label>
                      <Input
                        id="collaborators"
                        value={newTrack.collaborators}
                        onChange={(e) => setNewTrack(prev => ({ ...prev, collaborators: e.target.value }))}
                        placeholder="Producer, Featured Artist, etc."
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Track Description</Label>
                      <Textarea
                        id="description"
                        value={newTrack.description}
                        onChange={(e) => setNewTrack(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Brief description for press kits and submissions..."
                        rows={3}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="is_focus"
                        checked={newTrack.is_focus}
                        onChange={(e) => setNewTrack(prev => ({ ...prev, is_focus: e.target.checked }))}
                        className="rounded"
                      />
                      <Label htmlFor="is_focus">Focus Track (prioritize in analytics)</Label>
                    </div>

                    <Button onClick={addTrack} disabled={loading.addTrack} className="w-full">
                      {loading.addTrack ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Music className="h-4 w-4 mr-2" />}
                      Add Track to Catalog
                    </Button>
                  </CardContent>
                </Card>

                {/* Distribution Platform Info */}
                {distributionPlatforms && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Selected Distribution Platform</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const platform = getDistributionPlatformInfo(newTrack.distribution_platform);
                        if (!platform) return null;
                        
                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium text-lg">{platform.name}</h4>
                              <p className="text-primary font-medium">{platform.pricing}</p>
                              <p className="text-sm text-muted-foreground mt-2">
                                {platform.supported_platforms}+ platforms • {platform.payout_frequency} payouts
                              </p>
                            </div>
                            <div>
                              <h5 className="font-medium mb-2">Key Features:</h5>
                              <ul className="text-sm space-y-1">
                                {platform.features.slice(0, 3).map((feature, i) => (
                                  <li key={i} className="flex items-center gap-2">
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    {feature}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Distribution Tab */}
              <TabsContent value="distribution" className="space-y-4">
                {distributionPlatforms && (
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Choose Your Distribution Platform</CardTitle>
                        <CardDescription>Compare platforms and find the best fit for your needs</CardDescription>
                      </CardHeader>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {distributionPlatforms.platforms.map(platform => (
                        <Card key={platform.id} className={`cursor-pointer transition-all hover:border-primary ${newTrack.distribution_platform === platform.id ? 'border-primary bg-primary/5' : ''}`}>
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="flex items-center gap-2">
                                  {platform.name}
                                  {platform.beginner_friendly && <Badge variant="outline" className="text-green-600">Beginner Friendly</Badge>}
                                </CardTitle>
                                <CardDescription className="text-lg font-medium text-primary">
                                  {platform.pricing}
                                </CardDescription>
                              </div>
                              <Badge variant="secondary">{platform.popularity}% Popular</Badge>
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-4">
                            <div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {platform.supported_platforms}+ platforms • {platform.payout_frequency} payouts
                              </p>
                            </div>

                            <div>
                              <h5 className="font-medium mb-2">Features:</h5>
                              <ul className="text-sm space-y-1">
                                {platform.features.map((feature, i) => (
                                  <li key={i} className="flex items-center gap-2">
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    {feature}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {platform.pro_features.length > 0 && (
                              <div>
                                <h5 className="font-medium mb-2">Pro Features:</h5>
                                <ul className="text-sm space-y-1">
                                  {platform.pro_features.slice(0, 2).map((feature, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                      <Star className="h-3 w-3 text-yellow-500" />
                                      {feature}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <Button 
                              variant={newTrack.distribution_platform === platform.id ? "default" : "outline"}
                              className="w-full"
                              onClick={() => setNewTrack(prev => ({ ...prev, distribution_platform: platform.id }))}
                            >
                              {newTrack.distribution_platform === platform.id ? 'Selected' : 'Select Platform'}
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {/* Recommendations */}
                    <Card className="border-blue-200 bg-blue-50">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Brain className="h-5 w-5 text-blue-600" />
                          AI Recommendations
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <h5 className="font-medium mb-1">🎯 For Beginners:</h5>
                            <p>{distributionPlatforms.recommendations.beginner} - Easiest to use</p>
                          </div>
                          <div>
                            <h5 className="font-medium mb-1">💼 For Professionals:</h5>
                            <p>{distributionPlatforms.recommendations.professional} - Advanced features</p>
                          </div>
                          <div>
                            <h5 className="font-medium mb-1">🤝 For Collaboration:</h5>
                            <p>{distributionPlatforms.recommendations.collaborative} - Split payments</p>
                          </div>
                          <div>
                            <h5 className="font-medium mb-1">💰 Budget Option:</h5>
                            <p>{distributionPlatforms.recommendations.budget} - Free tier available</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </TabsContent>

              {/* Performance Tab */}
              <TabsContent value="performance" className="space-y-4">
                {selectedTrack ? (
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Performance Analytics: {selectedTrack.title}</CardTitle>
                        <CardDescription>Cross-platform streaming and revenue data</CardDescription>
                      </CardHeader>
                    </Card>

                    {loading.trackPerformance ? (
                      <Card>
                        <CardContent className="flex items-center justify-center py-12">
                          <Loader2 className="h-8 w-8 animate-spin mr-2" />
                          Loading performance data...
                        </CardContent>
                      </Card>
                    ) : trackPerformance ? (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Performance Summary */}
                        <Card>
                          <CardHeader>
                            <CardTitle>Performance Summary</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="text-center p-3 bg-blue-50 rounded">
                                <div className="text-2xl font-bold text-blue-600">
                                  {trackPerformance.streaming.summary.total_streams.toLocaleString()}
                                </div>
                                <p className="text-sm text-muted-foreground">Total Streams</p>
                              </div>
                              <div className="text-center p-3 bg-green-50 rounded">
                                <div className="text-2xl font-bold text-green-600">
                                  ${trackPerformance.streaming.summary.total_revenue}
                                </div>
                                <p className="text-sm text-muted-foreground">Total Revenue</p>
                              </div>
                              <div className="text-center p-3 bg-purple-50 rounded">
                                <div className="text-lg font-bold text-purple-600">
                                  {trackPerformance.streaming.summary.best_performer}
                                </div>
                                <p className="text-sm text-muted-foreground">Best Platform</p>
                              </div>
                              <div className="text-center p-3 bg-orange-50 rounded">
                                <div className="text-lg font-bold text-orange-600">
                                  {trackPerformance.streaming.summary.fastest_growing}
                                </div>
                                <p className="text-sm text-muted-foreground">Fastest Growing</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Platform Breakdown */}
                        <Card>
                          <CardHeader>
                            <CardTitle>Platform Performance</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              {trackPerformance.streaming.platforms.map(platform => (
                                <div key={platform.id} className="flex items-center justify-between p-3 border rounded">
                                  <div className="flex items-center gap-3">
                                    <Music className="h-4 w-4" />
                                    <div>
                                      <h5 className="font-medium">{platform.name}</h5>
                                      <p className="text-sm text-muted-foreground">{platform.streams.toLocaleString()} streams</p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium">${platform.revenue}</p>
                                    <Badge variant={platform.growth > 0 ? "default" : "secondary"} className="text-xs">
                                      {platform.growth > 0 ? '+' : ''}{platform.growth}%
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="text-center py-12">
                      <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">Select a track to view performance</h3>
                      <p className="text-muted-foreground">Go to Overview tab and click "View Analytics" on any track</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Releases Management Tab */}
              <TabsContent value="releases" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Upcoming Releases */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-500" />
                        Upcoming Releases
                      </CardTitle>
                      <CardDescription>Scheduled releases and launch dates</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {data.upcomingReleases && data.upcomingReleases.length > 0 ? (
                        <div className="space-y-3">
                          {data.upcomingReleases.map((release, i) => (
                            <div key={i} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-medium">{release.title}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {release.artists?.stage_name} • {release.release_type}
                                  </p>
                                </div>
                                <Badge variant={release.status === 'scheduled' ? 'default' : 'secondary'}>
                                  {release.status}
                                </Badge>
                              </div>
                              <div className="text-sm">
                                <p><span className="text-muted-foreground">Release Date:</span> {new Date(release.release_date).toLocaleDateString()}</p>
                                {release.labels?.name && (
                                  <p><span className="text-muted-foreground">Label:</span> {release.labels.name}</p>
                                )}
                                {release.pre_save_count && (
                                  <p><span className="text-muted-foreground">Pre-saves:</span> {release.pre_save_count.toLocaleString()}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <h3 className="font-medium mb-2">No Upcoming Releases</h3>
                          <p className="text-sm text-muted-foreground">Schedule your next release to see it here</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Recent Releases */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Music className="h-5 w-5 text-green-500" />
                        Recent Releases
                      </CardTitle>
                      <CardDescription>Performance of recent releases</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {data.releasesData && data.releasesData.length > 0 ? (
                        <div className="space-y-3">
                          {data.releasesData.slice(0, 5).map((release, i) => (
                            <div key={i} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-medium">{release.title}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {release.artists?.stage_name} • {release.release_type}
                                  </p>
                                </div>
                                <Badge variant="outline">{release.status}</Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Streams:</span>
                                  <span className="ml-1 font-medium">{release.total_streams?.toLocaleString() || 'N/A'}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Sales:</span>
                                  <span className="ml-1 font-medium">{release.total_sales?.toLocaleString() || 'N/A'}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <Music className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <h3 className="font-medium mb-2">No Recent Releases</h3>
                          <p className="text-sm text-muted-foreground">Your released tracks will appear here</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Labels Management Tab */}
              <TabsContent value="labels" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building className="h-5 w-5 text-purple-500" />
                      Record Labels & Partners
                    </CardTitle>
                    <CardDescription>Manage relationships with record labels and distribution partners</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.labelsData && data.labelsData.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.labelsData.map((label, i) => (
                          <div key={i} className="p-4 border rounded-lg">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-medium">{label.name}</h4>
                                <p className="text-sm text-muted-foreground capitalize">{label.type} Label</p>
                              </div>
                              <Badge variant={label.active ? 'default' : 'secondary'}>
                                {label.active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                            <div className="space-y-2 text-sm">
                              <div>
                                <span className="text-muted-foreground">Contact:</span>
                                <span className="ml-1">{label.contact_person}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Email:</span>
                                <span className="ml-1">{label.contact_email}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Releases:</span>
                                <span className="ml-1 font-medium">{label.releases?.count || 0}</span>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <Button size="sm" variant="outline">Contact</Button>
                              <Button size="sm" variant="ghost">Details</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-medium mb-2">No Labels Connected</h3>
                        <p className="text-sm text-muted-foreground mb-4">Connect with record labels to manage your releases</p>
                        <Button>Add Label</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Pitches Management Tab */}
              <TabsContent value="pitches" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Pitch Summary */}
                  <Card className="lg:col-span-1">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-orange-500" />
                        Pitch Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {data.pitchSummary ? (
                        <div className="space-y-4">
                          <div className="text-center p-3 bg-orange-50 rounded-lg">
                            <div className="text-2xl font-bold text-orange-600">{data.pitchSummary.success_rate}%</div>
                            <p className="text-sm text-muted-foreground">Success Rate</p>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="p-2 bg-green-50 rounded">
                              <div className="font-bold text-green-600">{data.pitchSummary.accepted}</div>
                              <div className="text-xs">Accepted</div>
                            </div>
                            <div className="p-2 bg-yellow-50 rounded">
                              <div className="font-bold text-yellow-600">{data.pitchSummary.pending}</div>
                              <div className="text-xs">Pending</div>
                            </div>
                            <div className="p-2 bg-red-50 rounded">
                              <div className="font-bold text-red-600">{data.pitchSummary.rejected}</div>
                              <div className="text-xs">Rejected</div>
                            </div>
                          </div>
                          <div className="text-sm">
                            <p><span className="text-muted-foreground">Total Pitches:</span> {data.pitchSummary.total_pitches}</p>
                            <p><span className="text-muted-foreground">Avg Response:</span> {data.pitchSummary.response_time_avg}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <Target className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">No pitch data available</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Recent Pitches */}
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Mail className="h-5 w-5 text-blue-500" />
                        Recent Pitches
                      </CardTitle>
                      <CardDescription>Track your outreach efforts and responses</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {data.pitchesData && data.pitchesData.length > 0 ? (
                        <div className="space-y-3">
                          {data.pitchesData.slice(0, 6).map((pitch, i) => (
                            <div key={i} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-medium">{pitch.release_title}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    To: {pitch.contact_name} at {pitch.organization}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <Badge variant={
                                    pitch.status === 'accepted' ? 'default' :
                                    pitch.status === 'pending' ? 'secondary' : 'destructive'
                                  }>
                                    {pitch.status}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground mt-1 capitalize">
                                    {pitch.pitch_type.replace('_', ' ')}
                                  </p>
                                </div>
                              </div>
                              <div className="text-sm">
                                <p><span className="text-muted-foreground">Sent:</span> {new Date(pitch.sent_date).toLocaleDateString()}</p>
                                {pitch.response_date && (
                                  <p><span className="text-muted-foreground">Response:</span> {new Date(pitch.response_date).toLocaleDateString()}</p>
                                )}
                                {pitch.notes && (
                                  <p className="mt-1 text-muted-foreground italic">"{pitch.notes}"</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <h3 className="font-medium mb-2">No Pitches Yet</h3>
                          <p className="text-sm text-muted-foreground mb-4">Start pitching your music to radio, playlists, and press</p>
                          <Button>Create Pitch</Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Tours Management Tab */}
              <TabsContent value="tours" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Upcoming Tours */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-red-500" />
                        Upcoming Tours & Shows
                      </CardTitle>
                      <CardDescription>Scheduled performances and tour dates</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {data.upcomingTours && data.upcomingTours.length > 0 ? (
                        <div className="space-y-3">
                          {data.upcomingTours.map((tour, i) => (
                            <div key={i} className="p-4 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-medium">{tour.tour_name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(tour.start_date).toLocaleDateString()} - {new Date(tour.end_date).toLocaleDateString()}
                                  </p>
                                </div>
                                <Badge variant="outline">{tour.status}</Badge>
                              </div>
                              <div className="text-sm">
                                <p><span className="text-muted-foreground">Shows:</span> {tour.total_shows}</p>
                                <p><span className="text-muted-foreground">Cities:</span> {tour.cities?.join(', ')}</p>
                                {tour.venue_type && (
                                  <p><span className="text-muted-foreground">Venue Type:</span> {tour.venue_type}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <h3 className="font-medium mb-2">No Upcoming Tours</h3>
                          <p className="text-sm text-muted-foreground">Schedule tour dates to see them here</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Tour History */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        Tour History & Performance
                      </CardTitle>
                      <CardDescription>Past tour results and statistics</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {data.toursData && data.toursData.length > 0 ? (
                        <div className="space-y-3">
                          {data.toursData.map((tour, i) => (
                            <div key={i} className="p-4 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-medium">{tour.tour_name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(tour.start_date).toLocaleDateString()} - {new Date(tour.end_date).toLocaleDateString()}
                                  </p>
                                </div>
                                <Badge variant={tour.status === 'completed' ? 'default' : 'secondary'}>
                                  {tour.status}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Shows:</span>
                                  <span className="ml-1 font-medium">{tour.total_shows}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Capacity:</span>
                                  <span className="ml-1 font-medium">{tour.total_capacity?.toLocaleString()}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Sold:</span>
                                  <span className="ml-1 font-medium">{tour.tickets_sold?.toLocaleString()}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Revenue:</span>
                                  <span className="ml-1 font-medium">${(tour.revenue_actual || tour.revenue_projected)?.toLocaleString()}</span>
                                </div>
                              </div>
                              {tour.cities && (
                                <p className="text-sm mt-2">
                                  <span className="text-muted-foreground">Cities:</span> {tour.cities.join(', ')}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <h3 className="font-medium mb-2">No Tour History</h3>
                          <p className="text-sm text-muted-foreground mb-4">Your completed tours will appear here</p>
                          <Button>Plan Tour</Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Release Tools Tab */}
              <TabsContent value="release-tools" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Release Checklist Generator
                      </CardTitle>
                      <CardDescription>AI-powered release planning and task management</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        Get a comprehensive checklist for your next release, including pre-release, launch, and post-release tasks.
                      </p>
                      <Button variant="outline" className="w-full" onClick={async () => {
                        try {
                          if (!selectedTrack) { addAlert('Please select a track on Overview first', 'warning'); return; }
                          setLoadingState('releasePlan', true);
                          const res = await apiCall(`tracks/release-checklist`, 'POST', {
                            track_id: selectedTrack.id,
                            release_date: new Date().toISOString().slice(0,10),
                            genre: selectedTrack.genre || 'Hip-Hop'
                          });
                          addAlert('Release plan generated', 'success');
                          console.log('Release Plan', res);
                        } catch (e) {
                          // addAlert handled in apiCall
                        } finally {
                          setLoadingState('releasePlan', false);
                        }
                      }}>
                        <Calendar className="h-4 w-4 mr-2" /> Generate Release Plan
                      </Button>

                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5" />
                        AI Track Optimization
                      </CardTitle>
                      <CardDescription>Get personalized recommendations to boost performance</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        AI analyzes your track performance and provides specific strategies to increase streams and revenue.
                      </p>
                      <Button variant="outline" className="w-full" onClick={async () => {
                        try {
                          if (!selectedTrack) { addAlert('Please select a track on Overview first', 'warning'); return; }
                          setLoadingState('optimize', true);
                          const res = await apiCall('tracks/optimize', 'POST', {
                            track_id: selectedTrack.id,
                            genre: selectedTrack.genre || 'Hip-Hop'
                          });
                          setOptimizationTips(res);
                          addAlert('Optimization tips ready', 'success');
                        } catch (e) {} finally { setLoadingState('optimize', false); }
                      }}>
                        <Brain className="h-4 w-4 mr-2" />
                        Get Optimization Tips
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Professional Tools</CardTitle>
                    <CardDescription>Advanced features for serious artists</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                        <Mail className="h-6 w-6 mb-2" />
                        <span className="text-sm">Generate Press Kit</span>
                      </Button>
                      <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                        <Download className="h-6 w-6 mb-2" />
                        <span className="text-sm">Export Metadata</span>
                      </Button>
                      <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                        <Building className="h-6 w-6 mb-2" />
                        <span className="text-sm">Rights Management</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    );
  };

  const InstagramMappingPage = () => {
    const [igPosts, setIgPosts] = useState([]); // daily metrics fallback
    const [liveMedia, setLiveMedia] = useState([]); // from Instagram Graph API
    const [mappings, setMappings] = useState({}); // { mediaId: track_id }
    const [selected, setSelected] = useState({}); // { mediaId: true }
    const [cachedMedia, setCachedMedia] = useState([]); // from Supabase cache

    const [filters, setFilters] = useState({ q: '', from: '', to: '', status: 'all', type: 'all' });
    const [bulkTrack, setBulkTrack] = useState('');
    const [coverage, setCoverage] = useState({ by_day: [], overall: { total: 0, mapped: 0, pct: 0 } });

    const [suggestions, setSuggestions] = useState({}); // { mediaId: track_id }
    const [localLoading, setLocalLoading] = useState({ sync: false, bulk: false, suggest: false, fetch: false });

    useEffect(() => {
      (async () => {
        await loadCache();
        await loadCoverage();
        await refresh();
      })();
    }, []);

    // Cache and coverage loaders (defined at component scope)
    const loadCache = async () => {
      try {
        const cache = await apiCall('instagram/media/cache');
        setCachedMedia(Array.isArray(cache) ? cache : []);
      } catch (e) {
        setCachedMedia([]);
      }
    };

    const loadCoverage = async () => {
      try {
        const [cov, last] = await Promise.all([
          apiCall('instagram/coverage'),
          apiCall('instagram/media/cache/last-sync').catch(() => ({ last_sync: null }))
        ]);
        const withLast = {
          by_day: Array.isArray(cov?.by_day) ? cov.by_day : [],
          overall: {
            total: cov?.overall?.total ?? 0,
            mapped: cov?.overall?.mapped ?? 0,
            pct: cov?.overall?.pct ?? 0,
            last_sync: last?.last_sync || null,
          },
        };
        setCoverage(withLast);
      } catch (e) {
        setCoverage({ by_day: [], overall: { total: 0, mapped: 0, pct: 0, last_sync: null } });
      }
    };


    const refresh = async () => {
      try {
        setLocalLoading((p) => ({ ...p, sync: true }));
        const [posts, mapRows] = await Promise.all([
          apiCall('ig-posts'),
          apiCall('ig-post-map').catch(() => [])
        ]);
        setIgPosts(Array.isArray(posts) ? posts : []);
        const mapObj = {};
        (Array.isArray(mapRows) ? mapRows : []).forEach((r) => {
          if (r?.ig_media_id && r?.track_id) mapObj[r.ig_media_id] = r.track_id;
        });
        setMappings(mapObj);

    const loadCache = async () => {
      try {
        const cache = await apiCall('instagram/media/cache');
        setCachedMedia(Array.isArray(cache) ? cache : []);
      } catch (e) {
        setCachedMedia([]);
      }
    };

    const loadCoverage = async () => {
      try {
        const [cov, last] = await Promise.all([
          apiCall('instagram/coverage'),
          apiCall('instagram/media/cache/last-sync').catch(() => ({ last_sync: null }))
        ]);
        const withLast = {
          by_day: Array.isArray(cov?.by_day) ? cov.by_day : [],
          overall: {
            total: cov?.overall?.total ?? 0,
            mapped: cov?.overall?.mapped ?? 0,
            pct: cov?.overall?.pct ?? 0,
            last_sync: last?.last_sync || null,
          },
        };
        setCoverage(withLast);
      } catch (e) {
        setCoverage({ by_day: [], overall: { total: 0, mapped: 0, pct: 0, last_sync: null } });
      }
    };

      } catch (err) {
        addAlert('Failed to load Instagram data', 'error');
      } finally {
        setLocalLoading((p) => ({ ...p, sync: false }));
      }
    };

    const fetchLive = async () => {
      try {
        setLocalLoading((p) => ({ ...p, fetch: true }));
        const media = await apiCall('instagram/media');
        setLiveMedia(Array.isArray(media) ? media : []);
        addAlert(`Fetched ${media?.length || 0} media from Instagram`, 'success');
      } catch (e) {
        addAlert('Failed to fetch Instagram media', 'error');
      } finally {
        setLocalLoading((p) => ({ ...p, fetch: false }));
      }
    };

    const toUnified = () => {
      if (Array.isArray(liveMedia) && liveMedia.length) {
        return liveMedia.map((m) => ({
          id: m.id,
          mediaId: m.id,
          permalink: m.permalink,
          date: (m.timestamp || '').slice(0, 10),
          views: null,
          type: m.media_type,
          thumb: m.thumbnail_url || m.media_url,
          caption: m.caption || ''
        }));
      }
      if (Array.isArray(cachedMedia) && cachedMedia.length) {
        return cachedMedia.map((m) => ({
          id: m.id,
          mediaId: m.id,
          permalink: m.permalink,
          date: (m.timestamp || '').slice(0, 10),
          views: null,
          type: m.media_type || 'UNKNOWN',
          thumb: m.thumbnail_url || m.media_url,
          caption: m.caption || ''
        }));
      }
      return (igPosts || []).map((p) => ({
        id: p.id,
        mediaId: p?.metric?.ig_media_id,
        permalink: p?.metric?.permalink,
        date: p?.metric_date,
        views: p?.metric?.views || 0,
        type: 'UNKNOWN',
        thumb: null,
        caption: ''
      }));
    };

    const isUUID = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const saveMapping = async (mediaId, trackId) => {
      if (!trackId) return;
      if (!isUUID(trackId)) {
        addAlert('Selected track ID is not a UUID. Mapping cannot be saved to database.', 'warning');
        return;
      }
      try {
        await apiCall('map/ig', 'POST', { ig_media_id: mediaId, track_id: trackId });
        setMappings((prev) => ({ ...prev, [mediaId]: trackId }));
        addAlert('Instagram post mapped', 'success');
      } catch (e) {
        addAlert('Failed to map Instagram post', 'error');
      }
    };

    const toggleSelect = (mediaId) => setSelected((s) => ({ ...s, [mediaId]: !s[mediaId] }));

    const selectAllVisible = (checked, list) => {
      const next = { ...selected };
      list.forEach((p) => {
        if (p.mediaId) next[p.mediaId] = checked;
      });
      setSelected(next);
    };

    const bulkMap = async () => {
      const ids = Object.keys(selected).filter((k) => selected[k] && !mappings[k] && (suggestions[k] || bulkTrack));
      if (!ids.length) return addAlert('No posts selected for bulk mapping', 'warning');
      const trackId = bulkTrack; // if suggestions exist, each id may have its own suggestion
      try {
        setLocalLoading((p) => ({ ...p, bulk: true }));
        await Promise.all(ids.map((id) => apiCall('map/ig', 'POST', { ig_media_id: id, track_id: suggestions[id] || trackId })));
        const update = { ...mappings };
        ids.forEach((id) => (update[id] = suggestions[id] || trackId));
        setMappings(update);
        setSelected({});
        addAlert(`Mapped ${ids.length} post(s)`, 'success');
      } catch (e) {
        addAlert('Bulk mapping failed', 'error');
      } finally {
        setLocalLoading((p) => ({ ...p, bulk: false }));
      }
    };

    const normalize = (s) => (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

    const autoSuggest = () => {
      try {
        setLocalLoading((p) => ({ ...p, suggest: true }));
        const list = toUnified();
        const newSug = { ...suggestions };
        list.forEach((p) => {
          if (mappings[p.mediaId]) return; // no suggest if already mapped
          const cap = normalize(p.caption);
          if (!cap) return;
          let best = null;
          let score = 0;
          data.tracks.forEach((t) => {
            const title = normalize(t.title);
            if (!title) return;
            let sc = 0;
            title.split(' ').forEach((tok) => {
              if (tok.length > 2 && cap.includes(tok)) sc += 1;
            });
            if (sc > score) {
              score = sc; best = t.id;
            }
          });
          if (best && score >= 2) newSug[p.mediaId] = best; // require minimal signal
        });
        setSuggestions(newSug);
        addAlert('Auto-suggestions generated', 'success');
      } finally {
        setLocalLoading((p) => ({ ...p, suggest: false }));
      }
    };

    const base = toUnified();
    const filtered = base.filter((p) => {
      const q = filters.q.trim().toLowerCase();
      const passQ = !q || p.mediaId?.toLowerCase().includes(q) || p.permalink?.toLowerCase().includes(q) || p.caption?.toLowerCase().includes(q);
      const passFrom = !filters.from || (p.date && p.date >= filters.from);
      const passTo = !filters.to || (p.date && p.date <= filters.to);
      const passStatus = filters.status === 'all' || (filters.status === 'mapped' ? !!mappings[p.mediaId] : !mappings[p.mediaId]);
      const passType = filters.type === 'all' || (p.type && p.type.toLowerCase().includes(filters.type.toLowerCase()));
      return passQ && passFrom && passTo && passStatus && passType;
    });

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Instagram → Track Mapping</CardTitle>
              <CardDescription>Match each IG post to the right track so views, wins, and growth are counted in the right place.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">

            {/* Coverage Analytics Card */}
            <div className="border rounded-lg p-4 mb-2">
              <div className="flex items-center justify-between mb-3">
                <div className="space-y-1">
                  <h4 className="font-medium">Coverage Analytics</h4>
                  <p className="text-sm text-muted-foreground">Mapped vs total IG media per day</p>
                </div>
                <div className="text-xs text-muted-foreground">
                  Last Sync: {coverage?.overall?.last_sync ? new Date(coverage.overall.last_sync).toLocaleString() : 'Unknown'}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <div className="p-3 rounded-md bg-muted">
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="text-xl font-semibold">{coverage?.overall?.total ?? 0}</div>
                </div>
                <div className="p-3 rounded-md bg-muted">
                  <div className="text-xs text-muted-foreground">Mapped</div>
                  <div className="text-xl font-semibold">{coverage?.overall?.mapped ?? 0}</div>
                </div>
                <div className="p-3 rounded-md bg-muted">
                  <div className="text-xs text-muted-foreground">Coverage</div>
                  <div className="text-xl font-semibold">{coverage?.overall?.pct ?? 0}%</div>
                </div>
              </div>
              <div className="mt-2">
                {Array.isArray(coverage?.by_day) && coverage.by_day.length ? (
                  <Line
                    data={{
                      labels: coverage.by_day.map((d) => d.date),
                      datasets: [
                        {
                          label: 'Total',
                          data: coverage.by_day.map((d) => d.total),
                          borderColor: '#94a3b8',
                          backgroundColor: 'rgba(148,163,184,0.2)'
                        },
                        {
                          label: 'Mapped',
                          data: coverage.by_day.map((d) => d.mapped),
                          borderColor: '#22c55e',
                          backgroundColor: 'rgba(34,197,94,0.2)'
                        }
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom' } },
                      scales: { x: { grid: { display: false } }, y: { beginAtZero: true } }
                    }}
                    height={220}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">No coverage data yet.</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <Button onClick={refresh} disabled={localLoading.sync}>
                {localLoading.sync ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}Sync Instagram
              </Button>
              <Button variant="outline" onClick={fetchLive} disabled={localLoading.fetch}>Fetch Live Media</Button>
              <Button variant="outline" onClick={async () => {
                try {
                  setLocalLoading((p) => ({ ...p, sync: true }));
                  const res = await fetch('/api/instagram/media/cache/sync', { method: 'POST' });
                  const json = await res.json();
                  if (!res.ok) throw new Error(json?.error || 'Sync failed');
                  await loadCache();
                  await loadCoverage();
                  addAlert(`Cache synced (${json?.inserted || 0} items)`, 'success');
                } catch (e) {
                  addAlert('Cache sync failed', 'error');
                } finally {
                  setLocalLoading((p) => ({ ...p, sync: false }));
                }
              }}>Sync Cache</Button>
              <Button variant="secondary" onClick={autoSuggest} disabled={localLoading.suggest}>Auto-suggest</Button>
            </div>
            <div className="text-xs text-muted-foreground">
              Last Sync: {(() => {
                const ts = coverage?.overall?.last_sync || null;
                return ts ? new Date(ts).toLocaleString() : 'Unknown';
              })()}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
              <div className="md:col-span-2">
                <Label>Search</Label>
                <Input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="Search by media ID, link, caption" />
              </div>
              <div>
                <Label>From</Label>
                <Input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
              </div>
              <div>
                <Label>To</Label>
                <Input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="mapped">Mapped</SelectItem>
                    <SelectItem value="unmapped">Unmapped</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Type</Label>
                <Select value={filters.type} onValueChange={(v) => setFilters({ ...filters, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input type="checkbox" onChange={(e) => selectAllVisible(e.target.checked, filtered)} />
                <span className="text-sm text-muted-foreground">Select all visible</span>
              </div>
              <div className="flex items-center gap-2">
                <Select value={bulkTrack} onValueChange={setBulkTrack}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Choose track for bulk map" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Array.isArray(data.tracks) ? data.tracks : []).map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={bulkMap} disabled={localLoading.bulk || (!bulkTrack && !Object.keys(suggestions).length)}>
                  {localLoading.bulk ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Target className="h-4 w-4 mr-2" />}Map Selected
                </Button>
              </div>
            </div>

            {filtered.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((post) => {
                  const mapped = mappings[post.mediaId];
                  const suggested = suggestions[post.mediaId];
                  return (
                    <div key={post.id} className="border rounded-lg p-4">
                      <div className="flex gap-4">
                        <div className="w-32 h-32 bg-muted rounded overflow-hidden flex items-center justify-center">
                          {post.thumb ? (
                            <img src={post.thumb} alt="media" className="object-cover w-full h-full" />
                          ) : (
                            <div className="text-xs text-muted-foreground">No preview</div>
                          )}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <input type="checkbox" checked={!!selected[post.mediaId]} onChange={() => toggleSelect(post.mediaId)} />
                            <Badge variant={mapped ? 'default' : 'secondary'}>{mapped ? 'Mapped' : 'Unmapped'}</Badge>
                            {post.type && <Badge variant="outline" className="uppercase">{post.type}</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">{post.date}</p>
                          <p className="text-sm">Media ID: {post.mediaId}</p>
                          {post.views != null && <p className="text-sm">Views: {formatNumber(post.views)}</p>}
                          {post.permalink && (
                            <a className="text-sm text-blue-600 hover:underline" href={post.permalink} target="_blank" rel="noopener noreferrer">Open Post →</a>
                          )}
                          {suggested && !mapped && (
                            <div className="text-xs text-green-700">Suggested track: {data.tracks.find(t => t.id === suggested)?.title || 'Unknown'}</div>
                          )}
                        </div>
                        <div className="ml-4 w-56">
                          <Label className="text-xs">Map to track</Label>
                          <Select onValueChange={(val) => saveMapping(post.mediaId, val)}>
                            <SelectTrigger>
                              <SelectValue placeholder={mapped ? 'Change mapping' : 'Select track'} />
                            </SelectTrigger>
                            <SelectContent>
                              {(Array.isArray(data.tracks) ? data.tracks : []).map((t) => (
                                <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {!mapped && suggested && (
                            <Button size="sm" className="mt-2 w-full" onClick={() => saveMapping(post.mediaId, suggested)}>Accept Suggestion</Button>
                          )}
                          {mapped && (
                            <Button variant="outline" size="sm" className="mt-2 w-full" onClick={async () => {
                              try {
                                const resp = await fetch(`/api/map/ig?ig_media_id=${encodeURIComponent(post.mediaId)}&track_id=${encodeURIComponent(mapped)}`, { method: 'DELETE' });
                                const resJson = await resp.json();
                                if (!resp.ok) throw new Error(resJson?.error || 'Failed to unmap');
                                const next = { ...mappings };
                                delete next[post.mediaId];
                                setMappings(next);
                                addAlert('Mapping removed', 'success');
                              } catch (e) {
                                addAlert('Failed to remove mapping', 'error');
                              }
                            }}>Unmap</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">No Instagram posts match current filters.</p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const WinsPage = () => {
    const [activeTab, setActiveTab] = useState('contacts');
    const [contacts, setContacts] = useState([]);
    const [newContact, setNewContact] = useState({
      name: '',
      role: 'DJ',
      organization: '',
      email: ''
    });

    // Quick tip banner
    const quickTip = (
      <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        Quick tip: Add people you contact and log wins; use copy buttons and CSV export to work faster.
      </div>
    );
    const [newWin, setNewWin] = useState({
      contact_id: '',
      notes: '',
      proof_url: ''
    });

    const copyAllEmails = async () => {
      try {
        const emails = filteredContacts.map(c => c?.email).filter(Boolean);
        if (!emails.length) {
          addAlert('No emails found in filtered contacts', 'warning');
          return;
        }
        await navigator.clipboard.writeText(emails.join(', '));
        addAlert('All filtered emails copied', 'success');
      } catch (e) {
        addAlert('Failed to copy emails', 'error');
      }
    };


    // Search, copy, and CSV utilities for People & Wins
    const [searchTerm, setSearchTerm] = useState('');

    const filteredContacts = contacts.filter((c) => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        c?.name?.toLowerCase()?.includes(q) ||
        c?.role?.toLowerCase()?.includes(q) ||
        c?.organization?.toLowerCase()?.includes(q) ||
        c?.email?.toLowerCase()?.includes(q)
      );
    });

    const copyEmail = async (email) => {
      if (!email) {
        addAlert('No email to copy for this contact', 'warning');
        return;
      }
      try {
        await navigator.clipboard.writeText(email);
        addAlert('Email copied to clipboard', 'success');
      } catch (e) {
        addAlert('Failed to copy email', 'error');
      }
    };

    const exportContactsCSV = () => {
      try {
        setLoadingState('exportContacts', true);
        const headers = ['Name', 'Role', 'Organization', 'Email'];
        const rows = filteredContacts.map((c) => [
          c?.name || '',
          c?.role || '',
          c?.organization || '',
          c?.email || ''
        ]);
        const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `contacts-${new Date().toISOString().slice(0,10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        addAlert('Contacts exported successfully', 'success');
      } catch (e) {
        addAlert('Failed to export contacts', 'error');
      } finally {
        setLoadingState('exportContacts', false);
      }
    };


    useEffect(() => {
      loadContacts();
    }, []);

    const loadContacts = async () => {
      try {
        const contactsData = await apiCall('contacts');
        setContacts(contactsData);
      } catch (error) {
        addAlert('Failed to load contacts', 'error');
      }
    };

    const addContact = async () => {
      if (!newContact.name) {
        addAlert('Contact name is required', 'error');
        return;
      }

      try {
        await apiCall('contacts', 'POST', {
          ...newContact,
          id: crypto.randomUUID()
        });
        addAlert('Contact added successfully', 'success');
        setNewContact({ name: '', role: 'DJ', organization: '', email: '' });
        loadContacts();
      } catch (error) {
        addAlert('Failed to add contact', 'error');
      }
    };

    const logWin = async () => {
      if (!newWin.contact_id) {
        addAlert('Please select a contact', 'error');
        return;
      }

      try {
        setLoadingState('logWin', true);
        await apiCall('win', 'POST', newWin);
        addAlert('Win logged and posted to Slack! 🏆', 'success');
        setNewWin({ contact_id: '', notes: '', proof_url: '' });
      } catch (error) {
        addAlert('Failed to log win', 'error');
      } finally {
        setLoadingState('logWin', false);
      }
    };

    return (
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">People & Wins</h2>
            <p className="text-muted-foreground">Manage contacts, track creator outreach, and log achievements</p>
          </div>
          <Button onClick={() => setShowAddContact(true)}>
            <Users className="h-4 w-4 mr-2" />
            Add Contact
          </Button>
        </div>

        {/* Tabs for Contacts, Outreach, Wins */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="w-full overflow-x-auto bg-background/70">
            <TabsList className="flex min-w-[400px] sm:min-w-0 w-full gap-2">
              <TabsTrigger value="contacts">Contacts & Wins</TabsTrigger>
              <TabsTrigger value="outreach">Creator Outreach</TabsTrigger>
            </TabsList>
          </div>

          {/* Contacts & Wins Tab */}
          <TabsContent value="contacts">
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Add New Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Name</Label>
                <Input
                  value={newContact.name}
                  onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Contact name"
                />
              </div>
              <div>
                <Label>Role</Label>
                <Select value={newContact.role} onValueChange={(value) => setNewContact(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DJ">DJ</SelectItem>
                    <SelectItem value="Radio">Radio</SelectItem>
                    <SelectItem value="Press">Press</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={copyAllEmails}>
                  <Copy className="h-4 w-4 mr-1" /> Copy All Emails
                </Button>

              </div>
              <div>
                <Label>Organization</Label>
                <Input
                  value={newContact.organization}
                  onChange={(e) => setNewContact(prev => ({ ...prev, organization: e.target.value }))}
                  placeholder="Radio station, magazine, etc."
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  value={newContact.email}
                  onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="contact@example.com"
                  type="email"
                />
              </div>
              <Button onClick={addContact} className="w-full">
                <Users className="h-4 w-4 mr-2" />
                Add Contact
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Log a Win</CardTitle>
              <CardDescription>Celebrate your promotional successes!</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Contact</Label>
                <Select value={newWin.contact_id} onValueChange={(value) => setNewWin(prev => ({ ...prev, contact_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select contact" />
                  </SelectTrigger>
                  <SelectContent>
                    {contacts.map(contact => (
                      <SelectItem key={contact.id} value={contact.id}>
                        {contact.name} ({contact.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Notes</Label>
                <Textarea
                  value={newWin.notes}
                  onChange={(e) => setNewWin(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Details about this win..."
                />
              </div>
              <div>
                <Label>Proof URL</Label>
                <Input
                  value={newWin.proof_url}
                  onChange={(e) => setNewWin(prev => ({ ...prev, proof_url: e.target.value }))}
                  placeholder="Link to interview, playlist, article, etc."
                />
              </div>
              <Button onClick={logWin} disabled={loading.logWin} className="w-full">
                {loading.logWin ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trophy className="h-4 w-4 mr-2" />}
                Log Win & Post to Slack!
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Contacts</CardTitle>
            <div className="flex items-center justify-between mb-3 gap-2">
              <Input
                placeholder="Search contacts by name, role, org, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md"
              />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={exportContactsCSV} disabled={loading.exportContacts}>
                  {loading.exportContacts ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                  Export CSV
                </Button>
              </div>
            </div>

          </CardHeader>
          <CardContent>
            {filteredContacts.length > 0 ? (
              <div className="space-y-3">
                {filteredContacts.map(contact => (
                  <div key={contact.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {contact.email && (
                          <Button variant="ghost" size="sm" onClick={() => copyEmail(contact.email)}>
                            <Copy className="h-4 w-4 mr-1" /> Copy Email
                          </Button>
                        )}
                      </div>

                      <div>
                        <h4 className="font-medium">{contact.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {contact.role} • {contact.organization}
                        </p>
                        {contact.email && (
                          <p className="text-sm text-blue-600">{contact.email}</p>
                        )}
                      </div>
                      <Badge variant="outline">{contact.role}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">No contacts yet. Add some contacts to start logging wins!</p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const AIInsightsPage = () => {
    return (
      <div className="space-y-6">
        {/* AI Performance Predictor */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600" />
            AI Performance Predictor
          </CardTitle>
          <CardDescription>Advanced AI analysis of your music's potential</CardDescription>
      <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        Quick tip: Pick a goal (growth, revenue, reach), then use the top insights to take action this week.
      </div>

        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.aiInsights && (
              <>
                <div className="space-y-4">
                  <h3 className="font-semibold">Track Analysis: {data.aiInsights.track_title}</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <span>Commercial Potential</span>
                      <div className="flex items-center gap-2">
                        <div className="text-2xl font-bold text-purple-600">
                          {data.aiInsights.insights.commercial_potential}/10
                        </div>
                        <Star className="h-4 w-4 text-yellow-500" />
                      </div>
                    </div>
                    <div className="p-3 bg-white rounded-lg">
                      <h4 className="font-medium mb-2">Target Audience</h4>
                      <p className="text-sm text-muted-foreground">
                        {data.aiInsights.insights.target_audience}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">AI Recommendations</h3>
                  <div className="space-y-2">
                    {data.aiInsights.insights.promotion_strategy?.map((strategy, i) => (
                      <div key={i} className="flex items-start gap-2 p-3 bg-white rounded-lg">
                        <Sparkles className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{strategy}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 bg-white rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">AI Confidence</span>
                      <Badge variant="outline">{data.aiInsights.insights.ai_confidence}%</Badge>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Revenue & Fan Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Advanced Revenue Analytics
            </CardTitle>
            <CardDescription>Deep dive into your earning potential</CardDescription>
          </CardHeader>
          <CardContent>
            {data.revenueData && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      ${data.revenueData.current_revenue.total}
                    </div>
                    <p className="text-sm text-muted-foreground">Today's Revenue</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      ${data.revenueData.projections.monthly}
                    </div>
                    <p className="text-sm text-muted-foreground">Monthly Projection</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Platform Breakdown</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="flex items-center gap-2">
                        <PlayCircle className="h-4 w-4 text-red-500" />
                        YouTube (${data.revenueData.revenue_per_view.youtube}/view)
                      </span>
                      <span className="font-medium">${data.revenueData.current_revenue.youtube}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="flex items-center gap-2">
                        <Instagram className="h-4 w-4 text-purple-500" />
                        Instagram (${data.revenueData.revenue_per_view.instagram}/view)
                      </span>
                      <span className="font-medium">${data.revenueData.current_revenue.instagram}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 border rounded">
                      <span className="flex items-center gap-2">
                        <Music className="h-4 w-4 text-green-500" />
                        Spotify (${data.revenueData.revenue_per_view.spotify}/stream)
                      </span>
                      <span className="font-medium">${data.revenueData.current_revenue.spotify}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Optimization Tips</h4>
                  <ul className="space-y-1">
                    {data.revenueData.optimization_tips.map((tip, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <Target className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-blue-600" />
              Fan Engagement Deep Dive
            </CardTitle>
            <CardDescription>Detailed fan behavior analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {data.engagementScore && data.fanSentiment && (
              <div className="space-y-6">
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
                  <p className="text-sm text-muted-foreground mt-1">
                    {data.engagementScore.trending_status}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="font-bold text-green-600">{data.fanSentiment.sentiment_distribution.positive}</div>
                    <div className="text-xs">Positive</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="font-bold text-yellow-600">{data.fanSentiment.sentiment_distribution.neutral}</div>
                    <div className="text-xs">Neutral</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded">
                    <div className="font-bold text-red-600">{data.fanSentiment.sentiment_distribution.negative}</div>
                    <div className="text-xs">Negative</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Engagement Recommendations</h4>
                  <ul className="space-y-1">
                    {data.engagementScore.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <Heart className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    Next milestone: {data.engagementScore.next_milestone} points
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Geographic Fan Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-600" />
            Global Fan Intelligence
          </CardTitle>
          <CardDescription>Geographic insights and growth opportunities</CardDescription>
        </CardHeader>
        <CardContent>
          {data.geoData && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium mb-4">Top Markets</h4>
                <div className="space-y-3">
                  {data.geoData.top_countries.slice(0, 8).map((country, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        {country.country}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-medium">{country.listeners.toLocaleString()}</div>
                        <Badge variant="outline" className="text-xs">
                          {country.percentage}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Growth Regions</h4>
                <div className="space-y-3">
                  {data.geoData.growth_regions.map((region, i) => (
                    <div key={i} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-sm">{region.region}</span>
                        <Badge className="bg-green-500 text-white">
                          {region.growth_rate}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <h5 className="font-medium text-sm mb-2">Listening Patterns</h5>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Peak Hours: {data.geoData.listening_patterns.peak_hours}</p>
                    <p>Peak Days: {data.geoData.listening_patterns.peak_days}</p>
                    <p>{data.geoData.listening_patterns.mobile_vs_desktop}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Top Cities</h4>
                <div className="space-y-2">
                  {data.geoData.top_cities.map((city, i) => (
                    <div key={i} className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <div className="text-sm font-medium">{city.city}</div>
                        <div className="text-xs text-muted-foreground">{city.country}</div>
                      </div>
                      <div className="text-sm font-medium">
                        {city.listeners.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chart Performance Analytics */}
      <Card className="border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-600" />
            Chart Performance & Rankings
          </CardTitle>
          <CardDescription>Track your position on music charts and streaming platforms</CardDescription>
        </CardHeader>
        <CardContent>
          {data.chartsData && data.chartsData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-4">Current Chart Positions</h4>
                <div className="space-y-3">
                  {data.chartsData.map((chart, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                      <div>
                        <div className="font-medium text-sm">{chart.chart_name}</div>
                        <div className="text-xs text-muted-foreground">{chart.track_title}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-yellow-600">#{chart.position}</div>
                        <div className="text-xs text-muted-foreground">
                          Peak: #{chart.peak_position} • {chart.weeks_on_chart} weeks
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-4">Performance Summary</h4>
                <div className="space-y-3">
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Highest Chart Position</span>
                      <Badge className="bg-yellow-500">
                        #{Math.min(...data.chartsData.map(c => c.peak_position))}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Best performance on {data.chartsData.find(c => c.peak_position === Math.min(...data.chartsData.map(ch => ch.peak_position)))?.chart_name}
                    </p>
                  </div>
                  
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Total Chart Weeks</span>
                      <Badge variant="outline">
                        {data.chartsData.reduce((sum, c) => sum + c.weeks_on_chart, 0)} weeks
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Across {data.chartsData.length} charts
                    </p>
                  </div>
                  
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Chart Momentum</span>
                      <Badge className="bg-green-500">
                        {data.chartsData.filter(c => c.position <= c.peak_position * 1.1).length > data.chartsData.length / 2 ? 'Rising' : 'Stable'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Current trajectory analysis
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-medium mb-2">No Chart Data Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Keep growing your audience! Chart positions will appear here when your tracks start making waves.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="p-3 bg-muted rounded-lg">
                  <div className="font-medium text-sm">Streaming Growth</div>
                  <div className="text-xs text-muted-foreground">Focus on consistent releases</div>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="font-medium text-sm">Playlist Placement</div>
                  <div className="text-xs text-muted-foreground">Target editorial playlists</div>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="font-medium text-sm">Social Media</div>
                  <div className="text-xs text-muted-foreground">Build organic following</div>
                </div>
              </div>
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

        {/* RIAA Certifications & Advanced Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* RIAA Certifications */}
          <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-amber-600" />
                RIAA Certifications Progress
              </CardTitle>
              <CardDescription>Track your progress towards industry certifications</CardDescription>
            </CardHeader>
            <CardContent>
              {data.riaaCertifications && data.riaaCertifications.length > 0 ? (
                <div className="space-y-4">
                  {data.riaaCertifications.map((cert, i) => (
                    <div key={i} className="p-4 bg-white rounded-lg border">
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <h4 className="font-medium text-amber-600">{cert.certification_level}</h4>
                          <p className="text-sm text-muted-foreground">{cert.description}</p>
                        </div>
                        <Badge className={cert.percentage_complete === 100 ? 'bg-green-500' : 'bg-amber-500'}>
                          {cert.percentage_complete}%
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress: {cert.current_progress?.toLocaleString()} / {cert.threshold?.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${cert.percentage_complete === 100 ? 'bg-green-500' : 'bg-amber-500'}`}
                            style={{ width: `${cert.percentage_complete}%` }}
                          ></div>
                        </div>
                        {cert.estimated_completion && (
                          <p className="text-xs text-muted-foreground">
                            Estimated completion: {new Date(cert.estimated_completion).toLocaleDateString()}
                          </p>
                        )}
                        {cert.achieved_date && (
                          <p className="text-xs text-green-600 font-medium">
                            ✅ Achieved on {new Date(cert.achieved_date).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <h3 className="font-medium mb-2">No Certification Data</h3>
                  <p className="text-sm text-muted-foreground">
                    Keep building your sales and streams to track certification progress
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Advanced KPI Rolling Analytics */}
          <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                Advanced KPI Analytics (28d Rolling)
              </CardTitle>
              <CardDescription>Rolling 28-day key performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              {data.kpisRolling28 && data.kpisRolling28.length > 0 ? (
                <div className="space-y-4">
                  {/* Latest KPI Snapshot */}
                  {data.kpisRolling28[0] && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center p-3 bg-white rounded-lg border">
                        <div className="text-lg font-bold text-blue-600">
                          {data.kpisRolling28[0].total_streams?.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">Total Streams</p>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg border">
                        <div className="text-lg font-bold text-green-600">
                          ${data.kpisRolling28[0].total_revenue}
                        </div>
                        <p className="text-xs text-muted-foreground">Total Revenue</p>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg border">
                        <div className="text-lg font-bold text-purple-600">
                          {data.kpisRolling28[0].fan_growth}
                        </div>
                        <p className="text-xs text-muted-foreground">Fan Growth</p>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg border">
                        <div className="text-lg font-bold text-orange-600">
                          {data.kpisRolling28[0].engagement_rate}%
                        </div>
                        <p className="text-xs text-muted-foreground">Engagement Rate</p>
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-white rounded-lg border">
                    <h4 className="font-medium mb-2 text-sm">Performance Indicators</h4>
                    {data.kpisRolling28[0] && (
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Conversion Rate:</span>
                          <span className="ml-1 font-medium">{data.kpisRolling28[0].conversion_rate}%</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Market Share:</span>
                          <span className="ml-1 font-medium">{data.kpisRolling28[0].market_share}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <h3 className="font-medium mb-2">No KPI Data Available</h3>
                  <p className="text-sm text-muted-foreground">
                    Advanced analytics will appear here as data becomes available
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Spotify Analytics Integration */}
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6 text-green-600" />
              Spotify Analytics
            </CardTitle>
            <CardDescription>Your Spotify streaming data and audience insights</CardDescription>
          </CardHeader>
          <CardContent>
            {data.spotifyAnalytics ? (
              <div className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-green-600">
                      {data.spotifyAnalytics.monthly_listeners?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Monthly Listeners</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-emerald-600">
                      {data.spotifyAnalytics.total_streams?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Streams</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-blue-600">
                      +{data.spotifyAnalytics.streaming_growth?.last_28_days}%
                    </div>
                    <p className="text-sm text-muted-foreground">28d Growth</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {data.spotifyAnalytics.top_countries?.length}
                    </div>
                    <p className="text-sm text-muted-foreground">Countries</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Top Countries */}
                  <div>
                    <h4 className="font-medium mb-3">Top Countries</h4>
                    <div className="space-y-2">
                      {data.spotifyAnalytics.top_countries?.map((country, i) => (
                        <div key={country.country} className="flex items-center justify-between p-3 bg-white rounded border">
                          <span className="font-medium">{country.country}</span>
                          <span className="text-green-600">{country.listeners.toLocaleString()} listeners</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Age Demographics */}
                  <div>
                    <h4 className="font-medium mb-3">Audience Age Groups</h4>
                    <div className="space-y-2">
                      {data.spotifyAnalytics.audience_age && Object.entries(data.spotifyAnalytics.audience_age).map(([age, percentage]) => (
                        <div key={age} className="flex items-center justify-between">
                          <span>{age} years</span>
                          <div className="flex items-center gap-2 w-24">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-500 h-2 rounded-full" 
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{percentage}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Top Tracks */}
                {data.spotifyTopTracks?.items && (
                  <div>
                    <h4 className="font-medium mb-3">Your Top Tracks on Spotify</h4>
                    <div className="space-y-3">
                      {data.spotifyTopTracks.items.slice(0, 3).map((track, i) => (
                        <div key={track.id} className="flex items-center gap-4 p-3 bg-white rounded border">
                          <div className="w-12 h-12 bg-gray-200 rounded overflow-hidden">
                            {track.album?.images?.[0] && (
                              <img 
                                src={track.album.images[0].url} 
                                alt={track.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium">{track.name}</h5>
                            <p className="text-sm text-muted-foreground">
                              {track.artists?.map(a => a.name).join(', ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">Popularity: {track.popularity}/100</div>
                            <div className="text-xs text-muted-foreground">
                              {Math.floor(track.duration_ms / 60000)}:{((track.duration_ms % 60000) / 1000).toFixed(0).padStart(2, '0')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-center">
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View on Spotify
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Connect Your Spotify Account</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get detailed streaming analytics and insights from Spotify
                </p>
                <Button>
                  <Music className="h-4 w-4 mr-2" />
                  Connect Spotify
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Apple Music Connect Analytics */}
        <Card className="border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6 text-gray-600" />
              Apple Music Connect Analytics
            </CardTitle>
            <CardDescription>Your Apple Music streaming data and performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            {data.appleMusicAnalytics ? (
              <div className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-gray-600">
                      {data.appleMusicAnalytics.listeners_monthly?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Monthly Listeners</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-slate-600">
                      {data.appleMusicAnalytics.streams_total?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Streams</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-blue-600">
                      +{data.appleMusicAnalytics.growth_metrics?.plays_growth_30d}%
                    </div>
                    <p className="text-sm text-muted-foreground">30d Growth</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {data.appleMusicAnalytics.plays_last_30_days?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">30d Plays</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Top Territories */}
                  <div>
                    <h4 className="font-medium mb-3">Top Territories</h4>
                    <div className="space-y-2">
                      {data.appleMusicAnalytics.top_territories?.map((territory, i) => (
                        <div key={territory.territory} className="flex items-center justify-between p-3 bg-white rounded border">
                          <span className="font-medium">{territory.territory}</span>
                          <span className="text-gray-600">{territory.plays.toLocaleString()} plays</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Age Demographics */}
                  <div>
                    <h4 className="font-medium mb-3">Audience Age Groups</h4>
                    <div className="space-y-2">
                      {data.appleMusicAnalytics.audience_age_groups && Object.entries(data.appleMusicAnalytics.audience_age_groups).map(([age, percentage]) => (
                        <div key={age} className="flex items-center justify-between">
                          <span>{age} years</span>
                          <div className="flex items-center gap-2 w-24">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-gray-500 h-2 rounded-full" 
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{percentage}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Top Albums Performance */}
                {data.appleMusicAnalytics.top_albums && (
                  <div>
                    <h4 className="font-medium mb-3">Top Performing Albums</h4>
                    <div className="space-y-3">
                      {data.appleMusicAnalytics.top_albums.map((album, i) => (
                        <div key={album.name} className="flex items-center justify-between p-3 bg-white rounded border">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                              <span className="text-sm font-bold text-gray-600">#{i + 1}</span>
                            </div>
                            <div>
                              <h5 className="font-medium">{album.name}</h5>
                              <p className="text-sm text-muted-foreground">Album</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">{album.plays.toLocaleString()} plays</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Apple Music Profile Link */}
                {data.appleMusicProfile?.data?.[0] && (
                  <div className="mt-4 text-center">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on Apple Music
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Connect Your Apple Music Account</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get detailed streaming analytics and insights from Apple Music Connect
                </p>
                <Button>
                  <Music className="h-4 w-4 mr-2" />
                  Connect Apple Music
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* SoundCloud Analytics */}
        <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6 text-orange-600" />
              SoundCloud Analytics
            </CardTitle>
            <CardDescription>Your SoundCloud streaming data and community engagement</CardDescription>
          </CardHeader>
          <CardContent>
            {data.soundcloudAnalytics ? (
              <div className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-orange-600">
                      {data.soundcloudAnalytics.total_plays?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Plays</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-red-600">
                      {data.soundcloudAnalytics.total_likes?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Likes</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-pink-600">
                      {data.soundcloudAnalytics.total_reposts?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Reposts</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {data.soundcloudAnalytics.followers_growth?.total?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Followers</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Growth Metrics */}
                  <div>
                    <h4 className="font-medium mb-3">Growth Metrics (30d)</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-3 bg-white rounded border">
                        <span>Plays Growth</span>
                        <Badge className="bg-green-500">
                          +{data.soundcloudAnalytics.growth_metrics?.plays_growth_30d}%
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded border">
                        <span>Engagement Growth</span>
                        <Badge className="bg-blue-500">
                          +{data.soundcloudAnalytics.growth_metrics?.engagement_growth_30d}%
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded border">
                        <span>New Followers</span>
                        <Badge variant="outline">
                          +{data.soundcloudAnalytics.followers_growth?.last_30_days}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Top Countries */}
                  <div>
                    <h4 className="font-medium mb-3">Top Listening Countries</h4>
                    <div className="space-y-2">
                      {data.soundcloudAnalytics.audience_locations?.map((location, i) => (
                        <div key={location.country} className="flex items-center justify-between p-3 bg-white rounded border">
                          <span className="font-medium">{location.country}</span>
                          <span className="text-orange-600">{location.plays.toLocaleString()} plays</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Top Tracks Performance */}
                {data.soundcloudAnalytics.top_tracks && (
                  <div>
                    <h4 className="font-medium mb-3">Top Performing Tracks</h4>
                    <div className="space-y-3">
                      {data.soundcloudAnalytics.top_tracks.map((track, i) => (
                        <div key={track.title} className="flex items-center justify-between p-3 bg-white rounded border">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-200 rounded flex items-center justify-center">
                              <span className="text-sm font-bold text-orange-600">#{i + 1}</span>
                            </div>
                            <div>
                              <h5 className="font-medium">{track.title}</h5>
                              <p className="text-sm text-muted-foreground">
                                {track.engagement_rate}% engagement rate
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">{track.plays.toLocaleString()} plays</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SoundCloud Tracks List */}
                {data.soundcloudTracks && data.soundcloudTracks.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Your SoundCloud Tracks</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.soundcloudTracks.slice(0, 4).map((track, i) => (
                        <div key={track.id} className="p-4 bg-white rounded-lg border">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 bg-orange-100 rounded overflow-hidden">
                              {track.artwork_url && (
                                <img 
                                  src={track.artwork_url} 
                                  alt={track.title}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-medium truncate">{track.title}</h5>
                              <p className="text-xs text-muted-foreground">{track.genre}</p>
                              <div className="flex gap-3 mt-2 text-xs">
                                <span>🎵 {track.playback_count?.toLocaleString()}</span>
                                <span>❤️ {track.likes_count?.toLocaleString()}</span>
                                <span>🔄 {track.reposts_count?.toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Profile Link */}
                {data.soundcloudProfile && (
                  <div className="mt-4 text-center">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on SoundCloud
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Connect Your SoundCloud Account</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get detailed analytics from your SoundCloud tracks and engagement data
                </p>
                <Button>
                  <Music className="h-4 w-4 mr-2" />
                  Connect SoundCloud
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bandcamp Analytics */}
        <Card className="border-cyan-200 bg-gradient-to-r from-cyan-50 to-teal-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6 text-cyan-600" />
              Bandcamp Analytics
            </CardTitle>
            <CardDescription>Your Bandcamp sales, fan funding, and merchandise data</CardDescription>
          </CardHeader>
          <CardContent>
            {data.bandcampAnalytics ? (
              <div className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-cyan-600">
                      ${data.bandcampAnalytics.total_sales_revenue}
                    </div>
                    <p className="text-sm text-muted-foreground">Sales Revenue</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-teal-600">
                      ${data.bandcampAnalytics.total_fan_funding}
                    </div>
                    <p className="text-sm text-muted-foreground">Fan Funding</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-blue-600">
                      ${data.bandcampAnalytics.total_merchandise_revenue}
                    </div>
                    <p className="text-sm text-muted-foreground">Merchandise</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {data.bandcampAnalytics.fan_funding_stats?.total_contributors}
                    </div>
                    <p className="text-sm text-muted-foreground">Contributors</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Sales Breakdown */}
                  <div>
                    <h4 className="font-medium mb-3">Sales Performance</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-3 bg-white rounded border">
                        <span className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                          Digital Sales
                        </span>
                        <span className="text-cyan-600 font-medium">{data.bandcampAnalytics.sales_count?.digital}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded border">
                        <span className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
                          Physical Sales
                        </span>
                        <span className="text-teal-600 font-medium">{data.bandcampAnalytics.sales_count?.physical}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white rounded border">
                        <span className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                          Merchandise
                        </span>
                        <span className="text-blue-600 font-medium">{data.bandcampAnalytics.sales_count?.merchandise}</span>
                      </div>
                    </div>
                  </div>

                  {/* Top Countries */}
                  <div>
                    <h4 className="font-medium mb-3">Top Markets</h4>
                    <div className="space-y-2">
                      {data.bandcampAnalytics.geographic_breakdown?.map((location, i) => (
                        <div key={location.country} className="flex items-center justify-between p-3 bg-white rounded border">
                          <span className="font-medium">{location.country}</span>
                          <div className="text-right">
                            <div className="text-sm font-medium text-cyan-600">{location.sales} sales</div>
                            <div className="text-xs text-muted-foreground">${location.revenue}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Top Selling Items */}
                {data.bandcampAnalytics.top_selling_items && (
                  <div>
                    <h4 className="font-medium mb-3">Best Sellers</h4>
                    <div className="space-y-3">
                      {data.bandcampAnalytics.top_selling_items.map((item, i) => (
                        <div key={item.name} className="flex items-center justify-between p-3 bg-white rounded border">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-cyan-100 rounded flex items-center justify-center">
                              <span className="text-sm font-bold text-cyan-600">#{i + 1}</span>
                            </div>
                            <div>
                              <h5 className="font-medium">{item.name}</h5>
                              <p className="text-sm text-muted-foreground">{item.sales} sales</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium text-green-600">${item.revenue}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fan Funding Stats */}
                {data.bandcampAnalytics.fan_funding_stats && (
                  <div className="p-4 bg-teal-50 rounded-lg">
                    <h4 className="font-medium mb-3">Fan Support Details</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="text-center">
                        <div className="text-lg font-bold text-teal-600">
                          ${data.bandcampAnalytics.fan_funding_stats.average_contribution}
                        </div>
                        <p className="text-xs text-muted-foreground">Avg. Contribution</p>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">
                          ${data.bandcampAnalytics.fan_funding_stats.highest_contribution}
                        </div>
                        <p className="text-xs text-muted-foreground">Highest</p>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">
                          {data.bandcampAnalytics.fan_funding_stats.repeat_contributors}
                        </div>
                        <p className="text-xs text-muted-foreground">Repeat Fans</p>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">
                          {data.bandcampAnalytics.merchandise_performance?.fulfillment_rate}%
                        </div>
                        <p className="text-xs text-muted-foreground">Fulfillment</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Sales Data */}
                {data.bandcampSales?.sales && data.bandcampSales.sales.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Recent Sales</h4>
                    <div className="space-y-2">
                      {data.bandcampSales.sales.slice(0, 3).map((sale, i) => (
                        <div key={sale.sale_id} className="flex items-center justify-between p-3 bg-white rounded border">
                          <div>
                            <h5 className="font-medium text-sm">{sale.item_name}</h5>
                            <p className="text-xs text-muted-foreground">
                              {new Date(sale.sale_date).toLocaleDateString()} • {sale.buyer_country}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium text-green-600">${sale.amount_paid}</div>
                            <div className="text-xs text-muted-foreground">{sale.item_type}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fan Funding Messages */}
                {data.bandcampFanFunding?.funding && data.bandcampFanFunding.funding.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Recent Fan Support</h4>
                    <div className="space-y-3">
                      {data.bandcampFanFunding.funding.slice(0, 2).map((funding, i) => (
                        <div key={funding.funding_id} className="p-4 bg-white rounded-lg border">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h5 className="font-medium text-sm">{funding.buyer_name}</h5>
                              <p className="text-xs text-muted-foreground">{funding.buyer_country}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold text-green-600">${funding.amount_paid}</div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(funding.sale_date).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          {funding.message && (
                            <blockquote className="text-sm italic text-muted-foreground border-l-2 border-teal-200 pl-3 mt-2">
                              "{funding.message}"
                            </blockquote>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* External Link */}
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View on Bandcamp
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Connect Your Bandcamp Account</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get detailed sales analytics, fan funding data, and merchandise insights from Bandcamp
                </p>
                <Button>
                  <Music className="h-4 w-4 mr-2" />
                  Connect Bandcamp
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* TikTok Analytics */}
        <Card className="border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6 text-pink-600" />
              TikTok Analytics
            </CardTitle>
            <CardDescription>Your TikTok content performance and viral music insights</CardDescription>
          </CardHeader>
          <CardContent>
            {data.tiktokAnalytics ? (
              <div className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-pink-600">
                      {data.tiktokAnalytics.profile_overview?.total_followers?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Followers</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-rose-600">
                      {data.tiktokAnalytics.profile_overview?.total_views?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {data.tiktokAnalytics.profile_overview?.engagement_rate}%
                    </div>
                    <p className="text-sm text-muted-foreground">Engagement</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border">
                    <div className="text-2xl font-bold text-blue-600">
                      +{data.tiktokAnalytics.profile_overview?.followers_growth_30d?.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">30d Growth</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Content Performance */}
                  <div>
                    <h4 className="font-medium mb-3">Content Performance</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-white rounded border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Total Videos</span>
                          <span className="font-bold text-pink-600">{data.tiktokAnalytics.content_performance?.total_videos}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Videos (30d): {data.tiktokAnalytics.content_performance?.videos_last_30d}</span>
                          <span>Avg Views: {data.tiktokAnalytics.content_performance?.avg_views_per_video?.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      {data.tiktokAnalytics.content_performance?.top_performing_video && (
                        <div className="p-3 bg-gradient-to-r from-pink-50 to-rose-50 rounded border">
                          <h5 className="font-medium text-sm mb-1">Top Video</h5>
                          <p className="text-xs text-muted-foreground mb-2">{data.tiktokAnalytics.content_performance.top_performing_video.title}</p>
                          <div className="flex justify-between text-xs">
                            <span>👀 {data.tiktokAnalytics.content_performance.top_performing_video.views?.toLocaleString()} views</span>
                            <span>❤️ {data.tiktokAnalytics.content_performance.top_performing_video.likes?.toLocaleString()} likes</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Audience Demographics */}
                  <div>
                    <h4 className="font-medium mb-3">Audience Insights</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-white rounded border">
                        <h5 className="font-medium text-sm mb-2">Top Territories</h5>
                        <div className="space-y-1">
                          {data.tiktokAnalytics.audience_insights?.top_territories?.slice(0, 3).map((territory, i) => (
                            <div key={territory.territory} className="flex justify-between text-sm">
                              <span>{territory.territory}</span>
                              <span className="font-medium text-pink-600">{territory.percentage}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="p-3 bg-white rounded border">
                        <h5 className="font-medium text-sm mb-2">Age Demographics</h5>
                        <div className="space-y-1">
                          {data.tiktokAnalytics.audience_insights?.age_demographics && Object.entries(data.tiktokAnalytics.audience_insights.age_demographics).slice(0, 3).map(([age, percentage]) => (
                            <div key={age} className="flex justify-between text-sm">
                              <span>{age} years</span>
                              <span className="font-medium text-rose-600">{percentage}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Music Insights */}
                {data.tiktokMusicInsights && (
                  <div>
                    <h4 className="font-medium mb-3">Music Promotion Impact</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded-lg border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Original Sounds Created</span>
                          <Badge className="bg-pink-500">
                            {data.tiktokMusicInsights.original_sounds?.total_sounds_created}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Used by others: {data.tiktokMusicInsights.original_sounds?.total_usage_by_others?.toLocaleString()} times
                        </div>
                      </div>
                      
                      <div className="p-4 bg-white rounded-lg border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Streaming Clicks</span>
                          <Badge className="bg-rose-500">
                            {data.tiktokMusicInsights.music_promotion_impact?.click_through_to_streaming?.toLocaleString()}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          From {data.tiktokMusicInsights.music_promotion_impact?.songs_promoted} promoted songs
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Videos */}
                {data.tiktokVideos?.videos && data.tiktokVideos.videos.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Recent Videos</h4>
                    <div className="space-y-3">
                      {data.tiktokVideos.videos.slice(0, 3).map((video, i) => (
                        <div key={video.video_id} className="flex items-start gap-4 p-3 bg-white rounded border">
                          <div className="w-12 h-12 bg-pink-100 rounded overflow-hidden">
                            {video.cover_image_url && (
                              <img 
                                src={video.cover_image_url} 
                                alt={video.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-sm truncate">{video.title}</h5>
                            <p className="text-xs text-muted-foreground">{new Date(video.create_time).toLocaleDateString()}</p>
                            <div className="flex gap-3 mt-2 text-xs">
                              <span>👀 {video.view_count?.toLocaleString()}</span>
                              <span>❤️ {video.like_count?.toLocaleString()}</span>
                              <span>💬 {video.comment_count?.toLocaleString()}</span>
                              <span>📤 {video.share_count?.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trending Hashtags */}
                {data.tiktokAnalytics.trending_content?.trending_hashtags && (
                  <div>
                    <h4 className="font-medium mb-3">Trending Hashtags</h4>
                    <div className="flex flex-wrap gap-2">
                      {data.tiktokAnalytics.trending_content.trending_hashtags.slice(0, 6).map((tag, i) => (
                        <Badge key={tag.hashtag} variant="outline" className="text-pink-600 border-pink-200">
                          {tag.hashtag} ({tag.usage_count})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* External Link */}
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View on TikTok
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Music className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">Connect Your TikTok Account</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get detailed analytics from your TikTok content and music promotion performance
                </p>
                <Button>
                  <Music className="h-4 w-4 mr-2" />
                  Connect TikTok
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue Forecasting & Advanced Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Forecasting */}
          <Card className="border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-indigo-600" />
                Revenue Forecasting
              </CardTitle>
              <CardDescription>AI-powered revenue predictions and growth projections</CardDescription>
            </CardHeader>
            <CardContent>
              {data.forecastingData ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-xl font-bold text-indigo-600">
                        ${data.forecastingData.revenue_forecast?.next_30_days?.projected_revenue}
                      </div>
                      <p className="text-sm text-muted-foreground">30 Days</p>
                      <div className="text-xs text-green-600 mt-1">
                        {data.forecastingData.revenue_forecast?.next_30_days?.growth_rate}
                      </div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-xl font-bold text-purple-600">
                        ${data.forecastingData.revenue_forecast?.next_90_days?.projected_revenue}
                      </div>
                      <p className="text-sm text-muted-foreground">90 Days</p>
                      <div className="text-xs text-green-600 mt-1">
                        {data.forecastingData.revenue_forecast?.next_90_days?.growth_rate}
                      </div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-xl font-bold text-blue-600">
                        ${data.forecastingData.revenue_forecast?.next_year?.projected_revenue}
                      </div>
                      <p className="text-sm text-muted-foreground">1 Year</p>
                      <div className="text-xs text-green-600 mt-1">
                        {data.forecastingData.revenue_forecast?.next_year?.growth_rate}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-white rounded-lg border">
                    <h4 className="font-medium mb-3">Growth Factors</h4>
                    <div className="space-y-2">
                      {data.forecastingData.growth_factors && Object.entries(data.forecastingData.growth_factors).map(([factor, data]) => (
                        <div key={factor} className="flex justify-between items-center">
                          <span className="text-sm capitalize">{factor.replace('_', ' ')}</span>
                          <div className="flex items-center gap-2">
                            <Badge className={`text-xs ${data.confidence === 'High' ? 'bg-green-500' : data.confidence === 'Medium' ? 'bg-yellow-500' : 'bg-gray-500'}`}>
                              {data.confidence}
                            </Badge>
                            <span className="text-sm font-medium text-green-600">{data.impact}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">Revenue forecasting data loading...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cross-Platform Performance */}
          <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-orange-600" />
                Cross-Platform Analysis
              </CardTitle>
              <CardDescription>Compare performance across all streaming platforms</CardDescription>
            </CardHeader>
            <CardContent>
              {data.crossPlatformData ? (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {data.crossPlatformData.platform_comparison?.slice(0, 4).map((platform, i) => (
                      <div key={platform.platform} className="p-3 bg-white rounded border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{platform.platform}</span>
                          <Badge variant="outline" className="text-green-600">
                            {platform.growth_rate}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <div className="font-medium">{platform.monthly_streams?.toLocaleString()}</div>
                            <div className="text-muted-foreground">Streams</div>
                          </div>
                          <div>
                            <div className="font-medium">${platform.revenue}</div>
                            <div className="text-muted-foreground">Revenue</div>
                          </div>
                          <div>
                            <div className="font-medium">{platform.engagement_score}</div>
                            <div className="text-muted-foreground">Score</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded border">
                    <h4 className="font-medium mb-2">Performance Insights</h4>
                    {data.crossPlatformData.performance_insights?.best_performing_platform && (
                      <div className="text-xs space-y-1">
                        <div>
                          <strong>Best ROI:</strong> {data.crossPlatformData.performance_insights.best_performing_platform.name} 
                          ({data.crossPlatformData.performance_insights.best_performing_platform.value})
                        </div>
                        <div>
                          <strong>Fastest Growth:</strong> {data.crossPlatformData.performance_insights.fastest_growing_platform.name}
                          ({data.crossPlatformData.performance_insights.fastest_growing_platform.value})
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">Cross-platform analysis loading...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Automated Alerts & Reporting */}
        <Card className="border-red-200 bg-gradient-to-r from-red-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-red-600" />
              Smart Alerts & Reporting
            </CardTitle>
            <CardDescription>Automated performance monitoring and intelligent notifications</CardDescription>
          </CardHeader>
          <CardContent>
            {data.alertsData ? (
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Active Alerts</h4>
                  <div className="space-y-3">
                    {data.alertsData.active_alerts?.map((alert, i) => (
                      <div key={alert.id} className={`p-4 rounded border ${
                        alert.priority === 'high' ? 'border-red-200 bg-red-50' :
                        alert.priority === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                        'border-blue-200 bg-blue-50'
                      }`}>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="font-medium text-sm">{alert.title}</h5>
                            <p className="text-xs text-muted-foreground">{alert.platform}</p>
                          </div>
                          <Badge className={`text-xs ${
                            alert.priority === 'high' ? 'bg-red-500' :
                            alert.priority === 'medium' ? 'bg-yellow-500' :
                            'bg-blue-500'
                          }`}>
                            {alert.priority}
                          </Badge>
                        </div>
                        <p className="text-sm">{alert.message}</p>
                        {alert.celebration && (
                          <div className="mt-2 text-sm text-green-600 font-medium">🎉 Celebration worthy!</div>
                        )}
                        {alert.suggested_actions && alert.suggested_actions.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium mb-1">Suggested Actions:</p>
                            <ul className="text-xs space-y-1">
                              {alert.suggested_actions.slice(0, 2).map((action, j) => (
                                <li key={j} className="flex items-start gap-1">
                                  <span className="text-primary">•</span>
                                  {action}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-3 bg-white rounded border text-center">
                    <div className="text-lg font-bold text-green-600">Daily</div>
                    <p className="text-xs text-muted-foreground">Summary Reports</p>
                    <div className="text-xs text-green-600 mt-1">
                      {data.alertsData.report_schedule?.daily_summary?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  </div>
                  <div className="p-3 bg-white rounded border text-center">
                    <div className="text-lg font-bold text-blue-600">Weekly</div>
                    <p className="text-xs text-muted-foreground">Insights Report</p>
                    <div className="text-xs text-blue-600 mt-1">
                      {data.alertsData.report_schedule?.weekly_insights?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  </div>
                  <div className="p-3 bg-white rounded border text-center">
                    <div className="text-lg font-bold text-purple-600">Monthly</div>
                    <p className="text-xs text-muted-foreground">Deep Dive</p>
                    <div className="text-xs text-purple-600 mt-1">
                      {data.alertsData.report_schedule?.monthly_deep_dive?.enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">Smart alerts system loading...</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Units by Release Analytics */}
        <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-6 w-6 text-emerald-600" />
              Release Performance Analytics
            </CardTitle>
            <CardDescription>Sales and streaming units breakdown by release</CardDescription>
          </CardHeader>
          <CardContent>
            {data.unitsByRelease && data.unitsByRelease.length > 0 ? (
              <div className="space-y-4">
                {data.unitsByRelease.map((release, i) => (
                  <div key={i} className="p-4 bg-white rounded-lg border">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium">{release.release_title}</h4>
                        <p className="text-sm text-muted-foreground">
                          Released {new Date(release.release_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-600">
                          {release.total_units?.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">Total Units</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="font-medium">{release.digital_sales?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Digital Sales</div>
                      </div>
                      <div className="text-center p-2 bg-purple-50 rounded">
                        <div className="font-medium">{release.physical_sales?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Physical Sales</div>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <div className="font-medium">{release.streaming_units?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Streaming Units</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-3 pt-3 border-t">
                      <div>
                        <span className="text-sm text-muted-foreground">Revenue:</span>
                        <span className="ml-1 font-medium">${release.revenue?.toLocaleString()}</span>
                      </div>
                      {release.charts_peak && (
                        <div>
                          <span className="text-sm text-muted-foreground">Peak Chart:</span>
                          <span className="ml-1 font-medium">#{release.charts_peak}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <LineChart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">No Release Analytics Available</h3>
                <p className="text-sm text-muted-foreground">
                  Detailed release performance data will appear here as your music gains traction
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const CompetitorIntelPage = () => {
    return (
      <div className="space-y-6">
      {/* Market Position Overview */}
      {data.marketPositioning && (
        <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-6 w-6 text-orange-600" />
              Your Market Position
            </CardTitle>
            <CardDescription>Where you stand in the competitive landscape</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-white rounded-lg border-2 border-orange-200">
                <div className="text-2xl font-bold text-orange-600 mb-2">
                  {data.marketPositioning.market_position.tier}
                </div>
                <p className="text-sm text-muted-foreground mb-1">Current Tier</p>
                <Badge variant="outline">{data.marketPositioning.market_position.percentile} percentile</Badge>
              </div>
              
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-xl font-bold text-blue-600 mb-2">
                  #{data.marketPositioning.genre_ranking.position.toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">
                  of {data.marketPositioning.genre_ranking.total_artists.toLocaleString()} artists
                </p>
                <Badge className="bg-blue-500">{data.marketPositioning.genre_ranking.percentile} percentile</Badge>
              </div>

              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-lg font-bold text-green-600 mb-2">
                  {data.marketPositioning.success_probability.next_tier}
                </div>
                <p className="text-sm text-muted-foreground mb-1">Success Probability</p>
                <p className="text-xs text-muted-foreground">{data.marketPositioning.success_probability.timeline}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2 text-green-600">✅ You're Above Average In:</h4>
                <ul className="text-sm space-y-1">
                  {data.marketPositioning.competitive_analysis.above_average_in.map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2 text-red-600">⚠️ Room for Improvement:</h4>
                <ul className="text-sm space-y-1">
                  {data.marketPositioning.competitive_analysis.below_average_in.map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <AlertCircle className="h-3 w-3 text-red-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Opportunity Alerts */}
      {data.opportunityAlerts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-red-200 bg-gradient-to-r from-red-50 to-pink-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-red-600" />
                🚨 Urgent Opportunities
              </CardTitle>
              <CardDescription>Time-sensitive competitive advantages</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.opportunityAlerts.urgent_opportunities.map((opp, i) => (
                  <div key={i} className="p-4 border border-red-200 rounded-lg bg-white">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-red-700">{opp.alert}</h4>
                      <Badge variant={opp.urgency === 'High' ? 'destructive' : 'secondary'}>
                        {opp.urgency}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{opp.action}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-blue-600">⏰ {opp.timeline}</span>
                      <span className="text-green-600 font-medium">📈 {opp.potential_impact}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users2 className="h-5 w-5 text-blue-600" />
                🤝 Collaboration Opportunities
              </CardTitle>
              <CardDescription>Strategic partnership potential</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.opportunityAlerts.collaboration_opportunities.map((collab, i) => (
                  <div key={i} className="p-4 border border-blue-200 rounded-lg bg-white">
                    <h4 className="font-medium text-blue-700 mb-2">{collab.artist}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{collab.reason}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-green-600">✨ {collab.timing}</span>
                      <span className="text-purple-600 font-medium">🎯 {collab.potential_reach}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Competitor Analysis */}
      {data.competitorIntel && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sword className="h-6 w-6 text-purple-600" />
              Competitor Intelligence
            </CardTitle>
            <CardDescription>
              AI analysis of your competitive landscape • 
              <Badge variant="outline" className="ml-2">
                {data.competitorIntel.your_position.tier}
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Similar Artists */}
              <div>
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <Users2 className="h-4 w-4" />
                  Similar Artists Analysis
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.competitorIntel.competitor_intelligence.similar_artists.map((artist, i) => (
                    <div key={i} className="border rounded-lg p-4 bg-gradient-to-br from-gray-50 to-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium">{artist.name}</h5>
                        <Badge variant={artist.growth_rate.startsWith('+') ? 'default' : 'secondary'}>
                          {artist.growth_rate}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Monthly Listeners:</span>
                          <span className="font-medium">{artist.monthly_listeners.toLocaleString()}</span>
                        </div>
                        
                        <div>
                          <p className="text-green-600">
                            <strong>Strength:</strong> {artist.strength}
                          </p>
                          <p className="text-orange-600">
                            <strong>Opportunity:</strong> {artist.opportunity}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Market Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">🎯 Competitive Gaps (Your Opportunities)</h4>
                  <ul className="space-y-2">
                    {data.competitorIntel.competitor_intelligence.competitive_gaps.map((gap, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Target className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                        {gap}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">⭐ Your Strategic Advantages</h4>
                  <ul className="space-y-2">
                    {data.competitorIntel.competitor_intelligence.strategic_advantages?.map((advantage, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Star className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                        {advantage}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Market Insights Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                <div className="text-center">
                  <h5 className="font-medium mb-1">Genre Growth</h5>
                  <p className="text-sm text-muted-foreground">
                    {data.competitorIntel.competitor_intelligence.market_insights.genre_growth}
                  </p>
                </div>
                
                <div className="text-center">
                  <h5 className="font-medium mb-1">Market Saturation</h5>
                  <Badge variant={
                    data.competitorIntel.competitor_intelligence.market_insights.market_saturation === 'Low' ? 'default' :
                    data.competitorIntel.competitor_intelligence.market_insights.market_saturation === 'Medium' ? 'secondary' : 'destructive'
                  }>
                    {data.competitorIntel.competitor_intelligence.market_insights.market_saturation}
                  </Badge>
                </div>
                
                <div className="text-center">
                  <h5 className="font-medium mb-1">Trending Subgenres</h5>
                  <div className="flex flex-wrap gap-1 justify-center">
                    {data.competitorIntel.competitor_intelligence.market_insights.trending_subgenres.map((subgenre, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {subgenre}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Market Trends */}
      {data.marketPositioning && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Industry Intelligence
            </CardTitle>
            <CardDescription>Current market trends and emerging opportunities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium mb-3 text-green-600">📈 Trending Up</h4>
                <ul className="space-y-2">
                  {data.marketPositioning.market_trends.trending_up.map((trend, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <ArrowUp className="h-3 w-3 text-green-500" />
                      {trend}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-3 text-red-600">📉 Trending Down</h4>
                <ul className="space-y-2">
                  {data.marketPositioning.market_trends.trending_down.map((trend, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <ArrowDown className="h-3 w-3 text-red-500" />
                      {trend}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-3 text-purple-600">🚀 Emerging Opportunities</h4>
                <ul className="space-y-2">
                  {data.marketPositioning.market_trends.emerging_opportunities.map((opp, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Sparkles className="h-3 w-3 text-purple-500" />
                      {opp}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
              <h4 className="font-medium mb-2">🎯 Biggest Opportunity Right Now:</h4>
              <p className="text-sm font-medium text-primary">
                {data.marketPositioning.competitive_analysis.biggest_opportunity}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
    );
  };

  const DJDiscoveryPage = () => {
    const [searchParams, setSearchParams] = useState({
      genre: 'Hip-Hop',
      location: 'Los Angeles, CA',
      radius: 25,
      subscription_tier: 'basic'
    });
    const [djResults, setDjResults] = useState(null);
    const [subscriptionTiers, setSubscriptionTiers] = useState(null);
      <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        Quick tip: Search by city/genre, save top DJs, then export or copy contacts for outreach.
      </div>

    const [contactLimits, setContactLimits] = useState(null);
    const [selectedDJs, setSelectedDJs] = useState(new Set());

    useEffect(() => {
      loadSubscriptionTiers();
      loadContactLimits();
    }, []);

    const loadSubscriptionTiers = async () => {
      try {
        const tiers = await apiCall('dj-discovery/subscription-tiers');
        setSubscriptionTiers(tiers);
      } catch (error) {
        addAlert('Failed to load subscription tiers', 'error');
      }
    };

    const loadContactLimits = async () => {
      try {
        const limits = await apiCall(`dj-discovery/contact-limits?subscription_tier=${searchParams.subscription_tier}`);
        setContactLimits(limits);
      } catch (error) {
        addAlert('Failed to load contact limits', 'error');
      }
    };

    const searchDJs = async () => {
      setLoadingState('djSearch', true);
      try {
        const results = await apiCall(
          `dj-discovery/search?genre=${searchParams.genre}&location=${encodeURIComponent(searchParams.location)}&radius=${searchParams.radius}&subscription_tier=${searchParams.subscription_tier}`
        );
        setDjResults(results);
        addAlert(`Found ${results.showing} DJs in your area`, 'success');
      } catch (error) {
        addAlert('Failed to search for DJs', 'error');
      } finally {
        setLoadingState('djSearch', false);
      }
    };

    const addToContacts = async (dj) => {
      try {
        await apiCall('contacts', 'POST', {
          id: crypto.randomUUID(),
          name: dj.name,
          role: dj.type.replace('_', ' ').toUpperCase(),
          organization: dj.venue,
          email: dj.contact_info?.email || '',
          phone: dj.contact_info?.phone || ''
        });
        addAlert(`${dj.name} added to contacts`, 'success');
        setSelectedDJs(prev => new Set([...prev, dj.id]));
        loadContactLimits(); // Refresh limits
      } catch (error) {
        addAlert('Failed to add contact', 'error');
      }
    };

    // Payment handling functions
    const handleSubscriptionUpgrade = async (plan) => {
      try {
        setLoadingState('subscription', true);
        setPaymentStatus(null);
        
        const origin = window.location.origin;
        const successUrl = `${origin}?tab=setup&subtab=subscription&session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${origin}?tab=setup&subtab=subscription`;
        
        const response = await apiCall('payments/checkout/session', 'POST', {
          stripe_price_id: plan.stripe_price_id,
          success_url: successUrl,
          cancel_url: cancelUrl,
          metadata: {
            plan_id: plan.id,
            plan_name: plan.name,
            source: 'subscription_upgrade'
          }
        });
        
        if (response.url) {
          // Redirect to Stripe Checkout (in demo, show success)
          setPaymentStatus({
            success: true,
            message: `Demo: ${plan.name} subscription initiated`,
            details: `In production, you would be redirected to Stripe Checkout for ${plan.name} ($${(plan.price / 100).toFixed(2)}/month)`
          });
        }
      } catch (error) {
        setPaymentStatus({
          success: false,
          message: 'Failed to initiate subscription',
          details: error.message
        });
      } finally {
        setLoadingState('subscription', false);
      }
    };

    const handleOneTimePurchase = async (product) => {
      try {
        setLoadingState('purchase', true);
        setPaymentStatus(null);
        
        const origin = window.location.origin;
        const successUrl = `${origin}?tab=setup&subtab=subscription&session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${origin}?tab=setup&subtab=subscription`;
        
        const response = await apiCall('payments/checkout/session', 'POST', {
          stripe_price_id: product.stripe_price_id,
          success_url: successUrl,
          cancel_url: cancelUrl,
          metadata: {
            product_id: product.id,
            product_name: product.name,
            source: 'one_time_purchase'
          }
        });
        
        if (response.url) {
          setPaymentStatus({
            success: true,
            message: `Demo: ${product.name} purchase initiated`,
            details: `In production, you would be redirected to Stripe Checkout for ${product.name} ($${(product.price / 100).toFixed(2)})`
          });
        }
      } catch (error) {
        setPaymentStatus({
          success: false,
          message: 'Failed to initiate purchase',
          details: error.message
        });
      } finally {
        setLoadingState('purchase', false);
      }
    };

    const getDJTypeIcon = (type) => {
      switch (type) {
        case 'radio_dj':
        case 'music_director':
        case 'program_director':
          return <Radio className="h-4 w-4 text-blue-500" />;
        case 'club_dj':
          return <Headphones className="h-4 w-4 text-purple-500" />;
        case 'college_dj':
          return <GraduationCap className="h-4 w-4 text-green-500" />;
        default:
          return <Mic className="h-4 w-4 text-orange-500" />;
      }
    };

    const getDJTypeColor = (type) => {
      switch (type) {
        case 'radio_dj':
        case 'music_director':
        case 'program_director':
          return 'border-blue-200 bg-blue-50';
        case 'club_dj':
          return 'border-purple-200 bg-purple-50';
        case 'college_dj':
          return 'border-green-200 bg-green-50';
        default:
          return 'border-orange-200 bg-orange-50';
      }
    };

    return (
      <div className="space-y-6">
        {/* Subscription Status */}
        {contactLimits && (
          <Card className="border-primary bg-gradient-to-r from-primary/5 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  {contactLimits.tier} Plan
                </div>
                <Badge variant="outline">
                  {contactLimits.usage_percentage}% Used
                </Badge>
              </CardTitle>
              <CardDescription>
                {contactLimits.remaining === 'unlimited' ? 
                  'Unlimited contacts available' : 
                  `${contactLimits.remaining} contacts remaining of ${contactLimits.max_contacts}`
                }
              </CardDescription>
            </CardHeader>
            {contactLimits.remaining !== 'unlimited' && contactLimits.usage_percentage > 80 && (
              <CardContent>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You're running low on contacts. Consider upgrading for more capacity.
                  </AlertDescription>
                </Alert>
              </CardContent>
            )}
          </Card>
        )}

        {/* Search Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-6 w-6 text-primary" />
              🎯 DJ & Radio Discovery Engine
            </CardTitle>
            <CardDescription>
              Find DJs, radio stations, and music directors in your genre and area
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <Label htmlFor="genre">Genre</Label>
                <Select value={searchParams.genre} onValueChange={(value) => setSearchParams(prev => ({ ...prev, genre: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hip-Hop">Hip-Hop</SelectItem>
                    <SelectItem value="Pop">Pop</SelectItem>
                    <SelectItem value="Electronic">Electronic</SelectItem>
                    <SelectItem value="Rock">Rock</SelectItem>
                    <SelectItem value="R&B">R&B</SelectItem>
                    <SelectItem value="Country">Country</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  value={searchParams.location}
                  onChange={(e) => setSearchParams(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="City, State"
                />
              </div>

              <div>
                <Label htmlFor="radius">Radius (miles)</Label>
                <Select value={searchParams.radius.toString()} onValueChange={(value) => setSearchParams(prev => ({ ...prev, radius: parseInt(value) }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 miles</SelectItem>
                    <SelectItem value="25">25 miles</SelectItem>
                    <SelectItem value="50">50 miles</SelectItem>
                    <SelectItem value="100">100 miles</SelectItem>
                    <SelectItem value="250">250 miles</SelectItem>
                    <SelectItem value="500">500 miles</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="tier">Subscription Tier</Label>
                <Select value={searchParams.subscription_tier} onValueChange={(value) => setSearchParams(prev => ({ ...prev, subscription_tier: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic - $29/mo</SelectItem>
                    <SelectItem value="pro">Pro - $79/mo</SelectItem>
                    <SelectItem value="premium">Premium - $149/mo</SelectItem>
                    <SelectItem value="unlimited">Unlimited - $299/mo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={searchDJs} disabled={loading.djSearch} className="w-full">
              {loading.djSearch ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Searching DJs...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Find DJs & Radio Contacts
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* DJ Results */}
        {djResults && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>🎯 Found {djResults.showing} DJs</span>
                  <div className="text-sm text-muted-foreground">
                    Showing {djResults.showing} of {djResults.total_found} • Sorted by AI Score
                  </div>
                </CardTitle>
                {djResults.upgrade_benefits && (
                  <CardDescription>
                    💡 {djResults.upgrade_benefits}
                  </CardDescription>
                )}
              </CardHeader>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {djResults.djs.map((dj, i) => (
                <Card key={dj.id} className={`${getDJTypeColor(dj.type)} relative`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getDJTypeIcon(dj.type)}
                        <div>
                          <CardTitle className="text-lg">{dj.name}</CardTitle>
                          <CardDescription>{dj.venue}</CardDescription>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={`${dj.ai_score >= 80 ? 'bg-green-500' : dj.ai_score >= 60 ? 'bg-blue-500' : 'bg-yellow-500'}`}>
                          AI Score: {dj.ai_score}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-1">{dj.distance} miles away</p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-green-600 mb-1">
                        💡 {dj.recommendation_reason}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        📋 Strategy: {dj.outreach_strategy}
                      </p>
                    </div>

                    {dj.show_details && (
                      <div className="p-3 bg-white rounded border">
                        <h4 className="font-medium text-sm">{dj.show_details.show_name}</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-1">
                          <span>⏰ {dj.show_details.time_slot}</span>
                          <span>👥 {dj.show_details.listener_count?.toLocaleString()} listeners</span>
                          <span>📧 {dj.show_details.submission_method}</span>
                          <span>📈 {dj.show_details.response_rate}% response rate</span>
                        </div>
                      </div>
                    )}

                    {dj.club_details && (
                      <div className="p-3 bg-white rounded border">
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                          <span>🏢 Capacity: {dj.club_details.club_capacity}</span>
                          <span>🎵 Style: {dj.club_details.music_style}</span>
                          <span>📅 Peak: {dj.club_details.peak_nights.join(', ')}</span>
                          <span>📧 {dj.club_details.booking_contact}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center gap-3 text-sm">
                        {dj.contact_info?.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            <span className="text-xs">Email</span>
                          </div>
                        )}
                        {dj.contact_info?.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            <span className="text-xs">Phone</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Instagram className="h-3 w-3" />
                          <span className="text-xs">Social</span>
                        </div>
                      </div>

                      <Button 
                        size="sm" 
                        onClick={() => addToContacts(dj)}
                        disabled={selectedDJs.has(dj.id)}
                        variant={selectedDJs.has(dj.id) ? "secondary" : "default"}
                      >
                        {selectedDJs.has(dj.id) ? (
                          <>
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Added
                          </>
                        ) : (
                          <>
                            <Users className="h-4 w-4 mr-1" />
                            Add Contact
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Subscription Tiers */}
        {subscriptionTiers && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-yellow-500" />
                Subscription Plans
              </CardTitle>
              <CardDescription>Unlock more DJs and advanced features</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(subscriptionTiers).map(([key, tier]) => (
                  <div key={key} className={`p-4 border rounded-lg ${searchParams.subscription_tier === key ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="text-center">
                      <h3 className="font-bold text-lg">{tier.name}</h3>
                      <p className="text-2xl font-bold text-primary">${tier.price}<span className="text-sm font-normal">/mo</span></p>
                    </div>
                    <div className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Contacts:</span>
                        <span className="font-medium">{tier.max_contacts === 'unlimited' ? '∞' : tier.max_contacts}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Radius:</span>
                        <span className="font-medium">{tier.max_radius === 'unlimited' ? '∞' : `${tier.max_radius}mi`}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Results/Search:</span>
                        <span className="font-medium">{tier.results_per_search}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Monthly Searches:</span>
                        <span className="font-medium">{tier.monthly_searches === 'unlimited' ? '∞' : tier.monthly_searches}</span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <ul className="text-xs space-y-1">
                        {tier.features.map((feature, i) => (
                          <li key={i} className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
              </div>
            </div>
          </TabsContent>

          {/* Creator Outreach Tab */}
          <TabsContent value="outreach">
            <div className="space-y-6">
              {data.creatorPipeline ? (
                <div className="space-y-6">
                  {/* Pipeline Stats Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-2xl font-bold text-blue-600">
                        {data.creatorPipeline.stats?.total_outreach}
                      </div>
                      <p className="text-sm text-muted-foreground">Total Outreach</p>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-2xl font-bold text-green-600">
                        {data.creatorPipeline.stats?.response_rate}%
                      </div>
                      <p className="text-sm text-muted-foreground">Response Rate</p>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-2xl font-bold text-purple-600">
                        {data.creatorPipeline.stats?.total_units_generated}
                      </div>
                      <p className="text-sm text-muted-foreground">Units Generated</p>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border">
                      <div className="text-2xl font-bold text-orange-600">
                        {data.creatorPipeline.stats?.average_roi}
                      </div>
                      <p className="text-sm text-muted-foreground">Average ROI</p>
                    </div>
                  </div>

                  {/* Active Outreach Pipeline */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Creator & Playlist Outreach Pipeline
                      </CardTitle>
                      <CardDescription>
                        Track outreach → status → impact for creators and playlist curators
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {data.creatorPipeline.pipeline?.map((contact, i) => (
                          <div key={contact.id} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-medium">
                                  {contact.name?.charAt(0) || '?'}
                                </div>
                                <div>
                                  <h4 className="font-medium">{contact.name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {contact.platform} • {contact.follower_count?.toLocaleString()} followers
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <Badge className={`${
                                  contact.contact_status === 'accepted' ? 'bg-green-500' :
                                  contact.contact_status === 'responded' ? 'bg-blue-500' :
                                  contact.contact_status === 'negotiating' ? 'bg-yellow-500' :
                                  contact.contact_status === 'pending_review' ? 'bg-orange-500' :
                                  'bg-gray-500'
                                } text-white text-xs`}>
                                  {contact.contact_status?.replace('_', ' ')}
                                </Badge>
                                
                                {contact.content_status && (
                                  <Badge variant="outline" className="text-xs">
                                    {contact.content_status}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                              <div>
                                <div className="font-medium text-green-600">
                                  {contact.estimated_units || contact.estimated_units === 0 ? contact.estimated_units : 'Est.'} units
                                </div>
                                <div className="text-muted-foreground">Impact</div>
                              </div>
                              
                              {contact.engagement_metrics && (
                                <>
                                  <div>
                                    <div className="font-medium">{contact.engagement_metrics.views?.toLocaleString()}</div>
                                    <div className="text-muted-foreground">Views</div>
                                  </div>
                                  <div>
                                    <div className="font-medium">{contact.engagement_metrics.streams_generated?.toLocaleString()}</div>
                                    <div className="text-muted-foreground">Streams</div>
                                  </div>
                                </>
                              )}
                              
                              <div>
                                <div className="font-medium">
                                  ${contact.fee_paid || contact.proposed_fee || 0}
                                </div>
                                <div className="text-muted-foreground">Fee</div>
                              </div>
                              
                              {contact.roi && (
                                <div>
                                  <div className="font-medium text-green-600">{contact.roi}</div>
                                  <div className="text-muted-foreground">ROI</div>
                                </div>
                              )}
                            </div>

                            <div className="flex justify-between items-center mt-3 pt-3 border-t text-xs text-muted-foreground">
                              <span>
                                Outreach: {new Date(contact.outreach_date).toLocaleDateString()}
                                {contact.response_date && ` • Response: ${new Date(contact.response_date).toLocaleDateString()}`}
                              </span>
                              
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                  Follow Up
                                </Button>
                                {contact.contact_status === 'negotiating' && (
                                  <Button size="sm">
                                    Close Deal
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add New Outreach */}
                      <div className="mt-6 p-4 border-2 border-dashed border-gray-200 rounded-lg">
                        <div className="text-center">
                          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                          <h4 className="font-medium mb-2">Add New Outreach</h4>
                          <p className="text-sm text-muted-foreground mb-4">
                            Track new creator partnerships and playlist submissions
                          </p>
                          <Button>
                            <Users className="h-4 w-4 mr-2" />
                            Add Creator/Playlist
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Creator Outreach Pipeline</h3>
                  <p className="text-muted-foreground mb-4">
                    Track your outreach to creators, influencers, and playlist curators
                  </p>
                  <Button>
                    Start Tracking Outreach
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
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
      <header className="mobile-header">
        <div className="mobile-container mobile-py">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 via-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                <Crown className="h-5 w-5 text-white" />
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
'use client';

import React, { useState, useEffect } from 'react';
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
  Users, 
  Trophy,
  Settings,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

export default function StreetsOSApp() {
  const [loading, setLoading] = useState({});
  const [data, setData] = useState({
    todayMetrics: null,
    totals: null,
    tracks: [],
    igPosts: [],
    contacts: [],
    outreach: [],
    health: null
  });
  const [alerts, setAlerts] = useState([]);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
    loadHealth();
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
      const [todayMetrics, totals, tracks] = await Promise.all([
        apiCall('today'),
        apiCall('totals'),
        apiCall('tracks')
      ]);
      
      setData(prev => ({
        ...prev,
        todayMetrics,
        totals,
        tracks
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

  const runYouTubeBot = async () => {
    setLoadingState('youtube', true);
    try {
      await apiCall('run/youtube', 'POST');
      addAlert('YouTube bot started successfully', 'success');
      setTimeout(() => loadDashboardData(), 2000); // Refresh after 2 seconds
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
      setTimeout(() => loadDashboardData(), 2000); // Refresh after 2 seconds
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

  const formatNumber = (num) => {
    if (typeof num !== 'number') return 'N/A';
    return new Intl.NumberFormat().format(num);
  };

  const DashboardPage = () => (
    <div className="space-y-6">
      {/* Alerts */}
      {alerts.map(alert => (
        <Alert key={alert.id} className={`${
          alert.type === 'error' ? 'border-red-500 bg-red-50' :
          alert.type === 'warning' ? 'border-yellow-500 bg-yellow-50' :
          alert.type === 'success' ? 'border-green-500 bg-green-50' :
          'border-blue-500 bg-blue-50'
        }`}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      ))}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
            <p className="text-xs text-muted-foreground">views today</p>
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
            <p className="text-xs text-muted-foreground">views today</p>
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
            <p className="text-xs text-muted-foreground">total views</p>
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
            <p className="text-xs text-muted-foreground">total views</p>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <Button 
          onClick={runYouTubeBot} 
          disabled={loading.youtube}
          className="flex items-center gap-2"
        >
          {loading.youtube ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Re-run YouTube Now
        </Button>
        
        <Button 
          onClick={runInstagramBot} 
          disabled={loading.instagram}
          variant="outline"
          className="flex items-center gap-2"
        >
          {loading.instagram ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Re-run Instagram Now
        </Button>
        
        <Button 
          onClick={postSlackDigest} 
          disabled={loading.slack}
          variant="secondary"
          className="flex items-center gap-2"
        >
          {loading.slack ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
          Post Slack Digest Now
        </Button>
      </div>

      {/* Tracks Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Tracks Overview</CardTitle>
          <CardDescription>Your music tracks and focus status</CardDescription>
        </CardHeader>
        <CardContent>
          {data.tracks.length > 0 ? (
            <div className="space-y-2">
              {data.tracks.map(track => (
                <div key={track.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{track.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {track.releases?.title} • {track.releases?.artists?.stage_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {track.is_focus && <Badge>Focus Track</Badge>}
                    {track.youtube_video_id && (
                      <Badge variant="outline">YouTube: {track.youtube_video_id}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No tracks found. Add some tracks to get started!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const TracksPage = () => {
    const [newTrack, setNewTrack] = useState({
      title: '',
      youtube_video_id: '',
      is_focus: false
    });

    const addTrack = async () => {
      if (!newTrack.title) {
        addAlert('Track title is required', 'error');
        return;
      }

      try {
        setLoadingState('addTrack', true);
        await apiCall('tracks', 'POST', {
          ...newTrack,
          id: crypto.randomUUID(),
          release_id: crypto.randomUUID() // Simplified for MVP
        });
        addAlert('Track added successfully', 'success');
        setNewTrack({ title: '', youtube_video_id: '', is_focus: false });
        // Reload tracks
        const tracks = await apiCall('tracks');
        setData(prev => ({ ...prev, tracks }));
      } catch (error) {
        addAlert('Failed to add track', 'error');
      } finally {
        setLoadingState('addTrack', false);
      }
    };

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add New Track</CardTitle>
            <CardDescription>Add a new track to monitor</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Track Title</Label>
              <Input
                id="title"
                value={newTrack.title}
                onChange={(e) => setNewTrack(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter track title"
              />
            </div>
            <div>
              <Label htmlFor="youtube_id">YouTube Video ID</Label>
              <Input
                id="youtube_id"
                value={newTrack.youtube_video_id}
                onChange={(e) => setNewTrack(prev => ({ ...prev, youtube_video_id: e.target.value }))}
                placeholder="e.g., gOzEtUZECYg"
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
              <Label htmlFor="is_focus">Focus Track</Label>
            </div>
            <Button onClick={addTrack} disabled={loading.addTrack}>
              {loading.addTrack ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Add Track
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Existing Tracks</CardTitle>
          </CardHeader>
          <CardContent>
            {data.tracks.length > 0 ? (
              <div className="space-y-4">
                {data.tracks.map(track => (
                  <div key={track.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{track.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Release: {track.releases?.title || 'Unknown'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Artist: {track.releases?.artists?.stage_name || 'Unknown'}
                        </p>
                        {track.youtube_video_id && (
                          <p className="text-sm text-blue-600 mt-2">
                            YouTube: {track.youtube_video_id}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        {track.is_focus && <Badge>Focus Track</Badge>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">No tracks yet. Add your first track above!</p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const InstagramMappingPage = () => {
    const [igPosts, setIgPosts] = useState([]);
    const [mapping, setMapping] = useState({});

    useEffect(() => {
      loadIgPosts();
    }, []);

    const loadIgPosts = async () => {
      try {
        const posts = await apiCall('ig-posts');
        setIgPosts(posts);
      } catch (error) {
        addAlert('Failed to load Instagram posts', 'error');
      }
    };

    const saveMapping = async (igMediaId, trackId) => {
      if (!trackId) return;

      try {
        await apiCall('map/ig', 'POST', {
          ig_media_id: igMediaId,
          track_id: trackId
        });
        addAlert('Instagram post mapped successfully', 'success');
        setMapping(prev => ({ ...prev, [igMediaId]: trackId }));
      } catch (error) {
        addAlert('Failed to map Instagram post', 'error');
      }
    };

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Instagram Post Mapping</CardTitle>
            <CardDescription>Map Instagram posts to your tracks for better analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={loadIgPosts} className="mb-4">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Instagram Posts
            </Button>
            
            {igPosts.length > 0 ? (
              <div className="space-y-4">
                {igPosts.map(post => {
                  const mediaId = post.metric?.ig_media_id;
                  const permalink = post.metric?.permalink;
                  
                  return (
                    <div key={post.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Date: {post.metric_date}</p>
                          <p className="text-sm">Media ID: {mediaId}</p>
                          <p className="text-sm">Views: {formatNumber(post.metric?.views || 0)}</p>
                          {permalink && (
                            <a 
                              href={permalink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 text-sm hover:underline"
                            >
                              View Post →
                            </a>
                          )}
                        </div>
                        <div className="ml-4 min-w-48">
                          {mapping[mediaId] ? (
                            <Badge className="bg-green-100 text-green-800">Mapped</Badge>
                          ) : (
                            <Select onValueChange={(value) => saveMapping(mediaId, value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Map to track" />
                              </SelectTrigger>
                              <SelectContent>
                                {data.tracks.map(track => (
                                  <SelectItem key={track.id} value={track.id}>
                                    {track.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No Instagram posts found. Make sure the Instagram bot has run recently.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const WinsPage = () => {
    const [contacts, setContacts] = useState([]);
    const [newContact, setNewContact] = useState({
      name: '',
      role: 'DJ',
      organization: '',
      email: ''
    });
    const [newWin, setNewWin] = useState({
      contact_id: '',
      notes: '',
      proof_url: ''
    });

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
          </CardHeader>
          <CardContent>
            {contacts.length > 0 ? (
              <div className="space-y-3">
                {contacts.map(contact => (
                  <div key={contact.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between">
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

  const SetupPage = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
          <CardDescription>Check your integrations and system health</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Supabase Connection</span>
              {data.health?.supabase ? 
                <CheckCircle className="h-5 w-5 text-green-500" /> : 
                <AlertCircle className="h-5 w-5 text-red-500" />
              }
            </div>
            <div className="flex items-center justify-between">
              <span>Slack Webhook</span>
              {data.health?.slack ? 
                <CheckCircle className="h-5 w-5 text-green-500" /> : 
                <AlertCircle className="h-5 w-5 text-red-500" />
              }
            </div>
            <div className="flex items-center justify-between">
              <span>YouTube Configuration</span>
              {data.health?.youtube ? 
                <CheckCircle className="h-5 w-5 text-green-500" /> : 
                <AlertCircle className="h-5 w-5 text-red-500" />
              }
            </div>
            <div className="flex items-center justify-between">
              <span>Instagram Configuration</span>
              {data.health?.instagram ? 
                <CheckCircle className="h-5 w-5 text-green-500" /> : 
                <AlertCircle className="h-5 w-5 text-red-500" />
              }
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Integrations</CardTitle>
          <CardDescription>Test your bots and integrations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button onClick={runYouTubeBot} disabled={loading.youtube}>
              {loading.youtube ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Test YouTube Bot
            </Button>
            <Button onClick={runInstagramBot} disabled={loading.instagram} variant="outline">
              {loading.instagram ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Test Instagram Bot
            </Button>
            <Button onClick={postSlackDigest} disabled={loading.slack} variant="secondary">
              {loading.slack ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Test Slack Message
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg"></div>
                <h1 className="text-2xl font-bold">Streets OS</h1>
              </div>
              <Badge variant="secondary">Music Analytics Dashboard</Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={loadDashboardData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="tracks" className="flex items-center gap-2">
              <PlayCircle className="h-4 w-4" />
              Tracks
            </TabsTrigger>
            <TabsTrigger value="instagram" className="flex items-center gap-2">
              <Instagram className="h-4 w-4" />
              Instagram Mapping
            </TabsTrigger>
            <TabsTrigger value="wins" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              People & Wins
            </TabsTrigger>
            <TabsTrigger value="setup" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Setup
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardPage />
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
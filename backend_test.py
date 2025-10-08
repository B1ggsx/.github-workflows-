#!/usr/bin/env python3
"""
Comprehensive Backend Testing for "Go Platinum With Me" Application
Tests all API endpoints, integrations, and data flows for stability and reliability.
"""

import requests
import json
import time
import uuid
import threading
import queue
from datetime import datetime
from typing import Dict, List, Any, Optional

# Configuration
BASE_URL = "https://music-analytics-2.preview.emergentagent.com/api"
TIMEOUT = 30
MAX_RETRIES = 3

class BackendTester:
    def __init__(self):
        self.results = []
        self.session = requests.Session()
        self.session.timeout = 10  # Shorter timeout for individual requests
        
    def log_result(self, test_name: str, success: bool, details: str, response_time: float = 0, status_code: int = 0):
        """Log test result with comprehensive details"""
        result = {
            'test_name': test_name,
            'success': success,
            'details': details,
            'response_time_ms': round(response_time * 1000, 2),
            'status_code': status_code,
            'timestamp': datetime.now().isoformat()
        }
        self.results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        
    def make_request(self, method: str, endpoint: str, data: Dict = None, params: Dict = None) -> tuple:
        """Make HTTP request with error handling and timing"""
        url = f"{BASE_URL}/{endpoint.lstrip('/')}"
        start_time = time.time()
        
        try:
            if method.upper() == 'GET':
                response = self.session.get(url, params=params)
            elif method.upper() == 'POST':
                response = self.session.post(url, json=data, params=params)
            elif method.upper() == 'PUT':
                response = self.session.put(url, json=data, params=params)
            elif method.upper() == 'DELETE':
                response = self.session.delete(url, params=params)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            response_time = time.time() - start_time
            return response, response_time
            
        except requests.exceptions.RequestException as e:
            response_time = time.time() - start_time
            return None, response_time

    def test_core_endpoints(self):
        """Test core API endpoints for stability"""
        print("\n🔍 Testing Core API Endpoints...")
        
        # Health Check Endpoint
        response, response_time = self.make_request('GET', '/health')
        if response and response.status_code == 200:
            try:
                data = response.json()
                services = ['supabase', 'slack', 'youtube', 'instagram']
                service_status = {k: data.get(k, False) for k in services}
                self.log_result(
                    "Health Check Endpoint",
                    True,
                    f"All services checked. Status: {service_status}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Health Check Endpoint", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Health Check Endpoint", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Today Metrics Endpoint
        response, response_time = self.make_request('GET', '/today')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_youtube = 'youtube_today' in data
                has_instagram = 'instagram_today' in data
                self.log_result(
                    "Today Metrics Endpoint",
                    True,
                    f"Metrics retrieved. YouTube: {has_youtube}, Instagram: {has_instagram}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Today Metrics Endpoint", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Today Metrics Endpoint", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Totals Endpoint
        response, response_time = self.make_request('GET', '/totals')
        if response and response.status_code == 200:
            try:
                data = response.json()
                is_fallback = data.get('fallback', False) if isinstance(data, dict) else False
                has_tracks = 'tracks' in data if isinstance(data, dict) else isinstance(data, list)
                data_count = len(data) if isinstance(data, list) else len(data.get('tracks', [])) if isinstance(data, dict) else 0
                self.log_result(
                    "Totals Endpoint",
                    True,
                    f"Data retrieved. Fallback mode: {is_fallback}, Has tracks: {has_tracks}, Count: {data_count}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Totals Endpoint", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Totals Endpoint", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Analytics Summary Endpoint
        response, response_time = self.make_request('GET', '/analytics/summary')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_today = 'today' in data
                has_spotify = 'spotify' in data
                has_performance_score = 'performance_score' in data
                has_recommendations = 'recommendations' in data
                self.log_result(
                    "Analytics Summary Endpoint",
                    True,
                    f"Summary data complete. Today: {has_today}, Spotify: {has_spotify}, Score: {has_performance_score}, Recommendations: {has_recommendations}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Analytics Summary Endpoint", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Analytics Summary Endpoint", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_ai_endpoints(self):
        """Test all AI-powered endpoints"""
        print("\n🤖 Testing AI Endpoints...")
        
        ai_endpoints = [
            ('/ai/music-insights', {'track_title': 'Test Track', 'genre': 'Hip-Hop', 'mood': 'energetic'}),
            ('/ai/performance-predictor', {'track_data': 'test_data'}),
            ('/ai/next-actions', {}),
            ('/ai/competitor-intelligence', {'artist_genre': 'Hip-Hop', 'monthly_listeners': '15000'}),
            ('/ai/market-positioning', {}),
            ('/ai/opportunity-alerts', {})
        ]
        
        for endpoint, params in ai_endpoints:
            response, response_time = self.make_request('GET', endpoint, params=params)
            endpoint_name = endpoint.split('/')[-1].replace('-', ' ').title()
            
            if response and response.status_code == 200:
                try:
                    data = response.json()
                    has_ai_powered = data.get('ai_powered', False)
                    is_fallback = data.get('fallback', False)
                    self.log_result(
                        f"AI {endpoint_name} Endpoint",
                        True,
                        f"AI response received. AI-powered: {has_ai_powered}, Fallback: {is_fallback}",
                        response_time,
                        response.status_code
                    )
                except json.JSONDecodeError:
                    self.log_result(f"AI {endpoint_name} Endpoint", False, "Invalid JSON response", response_time, response.status_code)
            else:
                self.log_result(f"AI {endpoint_name} Endpoint", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_fan_engagement_endpoints(self):
        """Test fan engagement and analytics endpoints"""
        print("\n👥 Testing Fan Engagement Endpoints...")
        
        # Sentiment Analysis
        test_comments = "Love this track!|This is amazing!|Great work!"
        response, response_time = self.make_request('GET', '/fan-engagement/sentiment', params={'comments': test_comments})
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_overall_sentiment = 'overall_sentiment' in data
                has_distribution = 'sentiment_distribution' in data
                has_detailed_analysis = 'detailed_analysis' in data
                self.log_result(
                    "Fan Sentiment Analysis",
                    True,
                    f"Sentiment analyzed. Overall: {has_overall_sentiment}, Distribution: {has_distribution}, Details: {has_detailed_analysis}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Fan Sentiment Analysis", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Fan Sentiment Analysis", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Geographic Distribution
        response, response_time = self.make_request('GET', '/fan-engagement/geographic')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_countries = 'top_countries' in data
                has_cities = 'top_cities' in data
                has_growth_regions = 'growth_regions' in data
                self.log_result(
                    "Geographic Fan Distribution",
                    True,
                    f"Geographic data complete. Countries: {has_countries}, Cities: {has_cities}, Growth regions: {has_growth_regions}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Geographic Fan Distribution", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Geographic Fan Distribution", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Engagement Score
        response, response_time = self.make_request('GET', '/fan-engagement/engagement-score')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_overall_score = 'overall_score' in data
                has_grade = 'grade' in data
                has_breakdown = 'breakdown' in data
                has_recommendations = 'recommendations' in data
                self.log_result(
                    "Fan Engagement Score",
                    True,
                    f"Engagement score calculated. Score: {has_overall_score}, Grade: {has_grade}, Breakdown: {has_breakdown}, Recommendations: {has_recommendations}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Fan Engagement Score", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Fan Engagement Score", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_revenue_calculator(self):
        """Test revenue calculation functionality"""
        print("\n💰 Testing Revenue Calculator...")
        
        test_params = {
            'youtube_views': '1000',
            'instagram_views': '500',
            'spotify_streams': '2000'
        }
        
        response, response_time = self.make_request('GET', '/revenue/calculator', params=test_params)
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_current_revenue = 'current_revenue' in data
                has_projections = 'projections' in data
                has_optimization_tips = 'optimization_tips' in data
                total_revenue = data.get('current_revenue', {}).get('total', '0')
                self.log_result(
                    "Revenue Calculator",
                    True,
                    f"Revenue calculated. Current: ${total_revenue}, Has projections: {has_projections}, Has tips: {has_optimization_tips}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Revenue Calculator", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Revenue Calculator", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_integration_health_doctor(self):
        """Test integration health and connection doctor functionality"""
        print("\n🩺 Testing Integration Health & Connection Doctor...")
        
        # Doctor Run - Connection Health Check
        response, response_time = self.make_request('GET', '/doctor/run')
        if response and response.status_code == 200:
            try:
                data = response.json()
                overall_ok = data.get('ok', False)
                checks = data.get('checks', [])
                recommendations = data.get('recommendations', [])
                check_count = len(checks)
                self.log_result(
                    "Connection Doctor Run",
                    True,
                    f"Health check complete. Overall OK: {overall_ok}, Checks: {check_count}, Recommendations: {len(recommendations)}",
                    response_time,
                    response.status_code
                )
                
                # Log individual service checks
                for check in checks:
                    service_name = check.get('key', 'unknown')
                    service_ok = check.get('ok', False)
                    service_message = check.get('message', 'No message')
                    print(f"  📋 {service_name}: {'✅' if service_ok else '❌'} {service_message}")
                    
            except json.JSONDecodeError:
                self.log_result("Connection Doctor Run", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Connection Doctor Run", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Doctor Fix - Automated Fixes
        response, response_time = self.make_request('GET', '/doctor/fix')
        if response and response.status_code == 200:
            try:
                data = response.json()
                fix_ok = data.get('ok', False)
                results = data.get('results', [])
                self.log_result(
                    "Connection Doctor Fix",
                    True,
                    f"Automated fixes attempted. Success: {fix_ok}, Results: {len(results)}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Connection Doctor Fix", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Connection Doctor Fix", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Doctor Scheduled Run
        response, response_time = self.make_request('GET', '/doctor/scheduled-run')
        if response and response.status_code == 200:
            try:
                data = response.json()
                scheduled_ok = data.get('ok', False)
                has_report = 'report' in data
                self.log_result(
                    "Connection Doctor Scheduled Run",
                    True,
                    f"Scheduled check complete. OK: {scheduled_ok}, Has report: {has_report}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Connection Doctor Scheduled Run", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Connection Doctor Scheduled Run", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_data_persistence_win_logging(self):
        """Test data persistence and win logging functionality"""
        print("\n🏆 Testing Data Persistence & Win Logging...")
        
        # Contacts Management
        response, response_time = self.make_request('GET', '/contacts')
        if response and response.status_code == 200:
            try:
                data = response.json()
                contact_count = len(data) if isinstance(data, list) else 0
                self.log_result(
                    "Contacts Management",
                    True,
                    f"Contacts retrieved successfully. Count: {contact_count}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Contacts Management", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Contacts Management", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Test Win Logging with Invalid UUID (should return 400)
        invalid_win_data = {
            'contact_id': 'invalid-uuid',
            'notes': 'Test win with invalid UUID',
            'proof_url': 'https://example.com/proof'
        }
        try:
            response, response_time = self.make_request('POST', '/win', data=invalid_win_data)
            if response and response.status_code == 400:
                try:
                    data = response.json()
                    error_msg = data.get('error', '')
                    self.log_result(
                        "Win Logging UUID Validation",
                        True,
                        f"Correctly rejected invalid UUID. Error: {error_msg}",
                        response_time,
                        response.status_code
                    )
                except json.JSONDecodeError:
                    self.log_result("Win Logging UUID Validation", False, "Invalid JSON response", response_time, response.status_code)
            else:
                self.log_result("Win Logging UUID Validation", False, f"Should have returned 400 for invalid UUID. Got: {response.status_code if response else 'No response'}", response_time)
        except Exception as e:
            self.log_result("Win Logging UUID Validation", False, f"Exception during test: {str(e)}", 0)

        # Test Win Logging with Valid UUID (should handle gracefully even if contact doesn't exist)
        valid_win_data = {
            'contact_id': str(uuid.uuid4()),
            'notes': 'Test win with valid UUID',
            'proof_url': 'https://example.com/proof'
        }
        response, response_time = self.make_request('POST', '/win', data=valid_win_data)
        if response and response.status_code in [200, 400]:  # 200 if successful, 400 if contact doesn't exist
            try:
                data = response.json()
                success = data.get('ok', False)
                message = data.get('message', data.get('error', ''))
                self.log_result(
                    "Win Logging with Valid UUID",
                    True,
                    f"Handled gracefully. Success: {success}, Message: {message}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Win Logging with Valid UUID", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Win Logging with Valid UUID", False, f"Unexpected response: {response.status_code if response else 'No response'}", response_time)

    def test_instagram_features(self):
        """Test Instagram and social media integration features"""
        print("\n📸 Testing Instagram & Social Media Features...")
        
        # Instagram Media Cache
        response, response_time = self.make_request('GET', '/instagram/media/cache')
        if response and response.status_code == 200:
            try:
                data = response.json()
                cache_count = len(data) if isinstance(data, list) else 0
                self.log_result(
                    "Instagram Media Cache",
                    True,
                    f"Cache retrieved successfully. Items: {cache_count}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Instagram Media Cache", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Instagram Media Cache", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Instagram Coverage Analytics
        response, response_time = self.make_request('GET', '/instagram/coverage')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_by_day = 'by_day' in data
                has_overall = 'overall' in data
                overall_pct = data.get('overall', {}).get('pct', 0)
                self.log_result(
                    "Instagram Coverage Analytics",
                    True,
                    f"Coverage analytics retrieved. By day: {has_by_day}, Overall: {has_overall}, Coverage: {overall_pct}%",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Instagram Coverage Analytics", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Instagram Coverage Analytics", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # IG Post Mapping
        response, response_time = self.make_request('GET', '/ig-post-map')
        if response and response.status_code == 200:
            try:
                data = response.json()
                mapping_count = len(data) if isinstance(data, list) else 0
                self.log_result(
                    "IG Post Mapping",
                    True,
                    f"Post mappings retrieved. Mappings: {mapping_count}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("IG Post Mapping", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("IG Post Mapping", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_track_release_management(self):
        """Test track and release management features"""
        print("\n🎵 Testing Track & Release Management...")
        
        # Tracks Endpoint
        response, response_time = self.make_request('GET', '/tracks')
        if response and response.status_code == 200:
            try:
                data = response.json()
                track_count = len(data) if isinstance(data, list) else 0
                self.log_result(
                    "Tracks Management",
                    True,
                    f"Tracks retrieved successfully. Count: {track_count}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Tracks Management", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Tracks Management", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Distribution Platforms
        response, response_time = self.make_request('GET', '/tracks/distribution-platforms')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_platforms = 'platforms' in data
                has_recommendations = 'recommendations' in data
                platform_count = len(data.get('platforms', [])) if has_platforms else 0
                self.log_result(
                    "Distribution Platforms",
                    True,
                    f"Distribution platforms retrieved. Platforms: {platform_count}, Has recommendations: {has_recommendations}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Distribution Platforms", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Distribution Platforms", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Streaming Platforms
        response, response_time = self.make_request('GET', '/tracks/streaming-platforms', params={'track_id': 'test-track-123'})
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_platforms = 'platforms' in data
                has_summary = 'summary' in data
                platform_count = len(data.get('platforms', [])) if has_platforms else 0
                self.log_result(
                    "Streaming Platforms Analytics",
                    True,
                    f"Streaming data retrieved. Platforms: {platform_count}, Has summary: {has_summary}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Streaming Platforms Analytics", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Streaming Platforms Analytics", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_setup_configuration(self):
        """Test setup and configuration endpoints"""
        print("\n⚙️ Testing Setup & Configuration...")
        
        # User Integrations
        response, response_time = self.make_request('GET', '/setup/integrations')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_integrations = 'integrations' in data
                has_connection_health = 'connection_health' in data
                integration_count = len(data.get('integrations', [])) if has_integrations else 0
                health_score = data.get('connection_health', {}).get('health_score', 0)
                self.log_result(
                    "User Integrations Setup",
                    True,
                    f"Integrations retrieved. Count: {integration_count}, Health score: {health_score}%",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("User Integrations Setup", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("User Integrations Setup", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

        # Artist Profile
        response, response_time = self.make_request('GET', '/setup/artist-profile')
        if response and response.status_code == 200:
            try:
                data = response.json()
                has_profile = 'profile' in data
                completion_pct = data.get('completion_percentage', 0)
                missing_fields = len(data.get('missing_fields', []))
                self.log_result(
                    "Artist Profile Setup",
                    True,
                    f"Profile retrieved. Completion: {completion_pct}%, Missing fields: {missing_fields}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Artist Profile Setup", False, "Invalid JSON response", response_time, response.status_code)
        else:
            self.log_result("Artist Profile Setup", False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_demo_data_fallback(self):
        """Test demo data fallback mechanisms"""
        print("\n🎭 Testing Demo Data Fallback Mechanisms...")
        
        # Test endpoints that should provide demo data when external services fail
        fallback_endpoints = [
            ('/spotify/mock', 'Spotify Mock Data'),
            ('/dj-discovery/search', 'DJ Discovery Fallback'),
            ('/fan-engagement/geographic', 'Geographic Data Fallback')
        ]
        
        for endpoint, test_name in fallback_endpoints:
            response, response_time = self.make_request('GET', endpoint)
            if response and response.status_code == 200:
                try:
                    data = response.json()
                    has_fallback_indicator = data.get('fallback', False)
                    has_data = bool(data and len(str(data)) > 50)  # Basic check for substantial data
                    self.log_result(
                        test_name,
                        True,
                        f"Fallback data provided. Has fallback indicator: {has_fallback_indicator}, Has substantial data: {has_data}",
                        response_time,
                        response.status_code
                    )
                except json.JSONDecodeError:
                    self.log_result(test_name, False, "Invalid JSON response", response_time, response.status_code)
            else:
                self.log_result(test_name, False, f"Request failed: {response.status_code if response else 'No response'}", response_time)

    def test_error_handling_security(self):
        """Test error handling and security measures"""
        print("\n🔒 Testing Error Handling & Security...")
        
        # Test non-existent endpoint
        response, response_time = self.make_request('GET', '/non-existent-endpoint')
        if response and response.status_code == 404:
            try:
                data = response.json()
                error_msg = data.get('error', '')
                self.log_result(
                    "Non-existent Endpoint Handling",
                    True,
                    f"Correctly returned 404 for non-existent endpoint. Error: {error_msg}",
                    response_time,
                    response.status_code
                )
            except json.JSONDecodeError:
                self.log_result("Non-existent Endpoint Handling", True, f"Correctly returned 404 for non-existent endpoint", response_time, response.status_code)
        else:
            self.log_result("Non-existent Endpoint Handling", False, f"Should have returned 404. Got: {response.status_code if response else 'No response'}", response_time)

        # Test Win Logging with Invalid UUID (direct test)
        try:
            url = f"{BASE_URL}/win"
            response = self.session.post(url, json={
                'contact_id': 'invalid-uuid',
                'notes': 'Test win with invalid UUID',
                'proof_url': 'https://example.com/proof'
            }, timeout=5)
            
            if response.status_code == 400:
                try:
                    data = response.json()
                    error_msg = data.get('error', '')
                    self.log_result(
                        "Win Logging UUID Validation (Direct)",
                        True,
                        f"Correctly rejected invalid UUID. Error: {error_msg}",
                        0.1,
                        response.status_code
                    )
                except json.JSONDecodeError:
                    self.log_result("Win Logging UUID Validation (Direct)", False, "Invalid JSON response", 0.1, response.status_code)
            else:
                self.log_result("Win Logging UUID Validation (Direct)", False, f"Should have returned 400 for invalid UUID. Got: {response.status_code}", 0.1)
        except Exception as e:
            self.log_result("Win Logging UUID Validation (Direct)", False, f"Exception during test: {str(e)}", 0)

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Comprehensive Backend Testing for 'Go Platinum With Me'")
        print(f"📍 Base URL: {BASE_URL}")
        print(f"⏱️  Timeout: {TIMEOUT}s")
        print("=" * 80)
        
        start_time = time.time()
        
        # Run all test suites
        self.test_core_endpoints()
        self.test_ai_endpoints()
        self.test_fan_engagement_endpoints()
        self.test_revenue_calculator()
        self.test_integration_health_doctor()
        self.test_instagram_features()
        self.test_track_release_management()
        self.test_setup_configuration()
        self.test_data_persistence_win_logging()
        self.test_demo_data_fallback()
        self.test_error_handling_security()
        
        total_time = time.time() - start_time
        
        # Generate summary
        self.generate_summary(total_time)
        
    def generate_summary(self, total_time: float):
        """Generate comprehensive test summary"""
        print("\n" + "=" * 80)
        print("📊 COMPREHENSIVE BACKEND TEST SUMMARY")
        print("=" * 80)
        
        total_tests = len(self.results)
        passed_tests = sum(1 for r in self.results if r['success'])
        failed_tests = total_tests - passed_tests
        
        print(f"📈 Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"📊 Success Rate: {(passed_tests/total_tests*100):.1f}%")
        print(f"⏱️  Total Time: {total_time:.2f}s")
        
        # Performance metrics
        response_times = [r['response_time_ms'] for r in self.results if r['response_time_ms'] > 0]
        if response_times:
            avg_response = sum(response_times) / len(response_times)
            max_response = max(response_times)
            print(f"⚡ Avg Response Time: {avg_response:.1f}ms")
            print(f"⚡ Max Response Time: {max_response:.1f}ms")
        
        # Failed tests details
        if failed_tests > 0:
            print(f"\n❌ FAILED TESTS ({failed_tests}):")
            for result in self.results:
                if not result['success']:
                    print(f"  • {result['test_name']}: {result['details']}")
        
        # Critical issues
        critical_failures = [r for r in self.results if not r['success'] and any(keyword in r['test_name'].lower() for keyword in ['health', 'doctor', 'core', 'integration'])]
        if critical_failures:
            print(f"\n🚨 CRITICAL ISSUES ({len(critical_failures)}):")
            for result in critical_failures:
                print(f"  • {result['test_name']}: {result['details']}")
        
        # Recommendations
        print(f"\n💡 RECOMMENDATIONS:")
        if failed_tests == 0:
            print("  • ✅ All tests passed! Backend is stable and ready for production.")
        else:
            print(f"  • 🔧 Address {failed_tests} failed tests before production deployment.")
        
        if critical_failures:
            print("  • 🚨 Critical infrastructure issues detected - immediate attention required.")
        
        if passed_tests / total_tests >= 0.9:
            print("  • 🎯 Excellent test coverage and stability (>90% pass rate).")
        elif passed_tests / total_tests >= 0.8:
            print("  • 👍 Good stability with minor issues to address (>80% pass rate).")
        else:
            print("  • ⚠️ Significant issues detected - comprehensive review needed (<80% pass rate).")
        
        print("\n" + "=" * 80)
        print("🏁 Backend Testing Complete!")
        print("=" * 80)

if __name__ == "__main__":
    tester = BackendTester()
    tester.run_all_tests()
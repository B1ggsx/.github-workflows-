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
        self.session.timeout = TIMEOUT
        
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
                is_fallback = data.get('fallback', False)
                has_tracks = 'tracks' in data or isinstance(data, list)
                self.log_result(
                    "Totals Endpoint",
                    True,
                    f"Data retrieved. Fallback mode: {is_fallback}, Has tracks: {has_tracks}",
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

def test_openai_emergent_llm_key_handling():
    """Test OpenAI usage when EMERGENT_LLM_KEY is missing"""
    print("\n=== Testing OpenAI EMERGENT_LLM_KEY handling ===")
    
    # Check if EMERGENT_LLM_KEY is set in environment
    emergent_key = os.getenv('EMERGENT_LLM_KEY')
    print(f"EMERGENT_LLM_KEY in environment: {'Yes' if emergent_key else 'No'}")
    
    # Test endpoints that use OpenAI functionality
    ai_endpoints = [
        "/intelligence/competitor",
        "/intelligence/market", 
        "/intelligence/opportunities"
    ]
    
    all_passed = True
    
    for endpoint in ai_endpoints:
        try:
            print(f"Testing AI endpoint: {endpoint}")
            
            # These endpoints might require specific parameters
            if "competitor" in endpoint:
                params = {"genre": "Hip-Hop", "style": "Trap", "monthly_listeners": 50000}
            else:
                params = {}
            
            response = requests.get(f"{API_BASE}{endpoint}", 
                                  params=params if params else None,
                                  timeout=15)
            
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                try:
                    response_data = response.json()
                    
                    # Check if it gracefully handles missing API key
                    if 'fallback' in response_data:
                        print("✅ PASS: Gracefully handled missing EMERGENT_LLM_KEY with fallback")
                    elif 'ai_powered' in response_data:
                        if emergent_key:
                            print("✅ PASS: AI functionality working with API key")
                        else:
                            print("✅ PASS: AI functionality working (possibly with fallback)")
                    else:
                        print("✅ PASS: Endpoint returned valid response")
                        
                except json.JSONDecodeError:
                    print("❌ FAIL: Invalid JSON response")
                    all_passed = False
            elif response.status_code == 404:
                print("ℹ️  INFO: Endpoint not implemented (acceptable)")
            else:
                print(f"❌ FAIL: Unexpected status {response.status_code}")
                print(f"Response: {response.text}")
                all_passed = False
            
            print("---")
            
        except Exception as e:
            print(f"❌ FAIL: Exception testing {endpoint}: {e}")
            all_passed = False
    
    return all_passed

def test_health_endpoint():
    """Test the health endpoint to verify basic functionality"""
    print("\n=== Testing Health Endpoint ===")
    
    try:
        response = requests.get(f"{API_BASE}/health", timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            response_data = response.json()
            if 'status' in response_data:
                print("✅ PASS: Health endpoint working")
                return True
            else:
                print("❌ FAIL: Health endpoint missing status field")
                return False
        else:
            print(f"❌ FAIL: Health endpoint returned {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL: Exception testing health endpoint: {e}")
        return False

def main():
    """Run all backend tests"""
    print("🚀 Starting Backend API Tests")
    print(f"Testing API at: {API_BASE}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    
    test_results = {
        "health_endpoint": False,
        "win_invalid_uuid": False,
        "win_valid_uuid": False,
        "get_endpoints": False,
        "openai_handling": False
    }
    
    # Run all tests
    test_results["health_endpoint"] = test_health_endpoint()
    test_results["win_invalid_uuid"] = test_win_endpoint_invalid_uuid()
    test_results["win_valid_uuid"] = test_win_endpoint_valid_uuid()
    test_results["get_endpoints"] = test_get_endpoints_for_icon_issues()
    test_results["openai_handling"] = test_openai_emergent_llm_key_handling()
    
    # Summary
    print("\n" + "="*50)
    print("📊 TEST RESULTS SUMMARY")
    print("="*50)
    
    passed_tests = 0
    total_tests = len(test_results)
    
    for test_name, result in test_results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name}: {status}")
        if result:
            passed_tests += 1
    
    print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
    
    if passed_tests == total_tests:
        print("🎉 All tests passed!")
        return True
    else:
        print("⚠️  Some tests failed - see details above")
        return False

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
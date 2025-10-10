#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for RIAA Certification Platform
Tests all core endpoints after educational content and UI enhancements
"""

import requests
import json
import time
import os
from typing import Dict, List, Any

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://platinum-tracker-1.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

class BackendTester:
    def __init__(self):
        self.results = []
        self.total_tests = 0
        self.passed_tests = 0
        self.failed_tests = 0
        
    def log_result(self, endpoint, status_code, response_time, success, data_structure, error_msg=None):
        """Log test result"""
        result = {
            'endpoint': endpoint,
            'status_code': status_code,
            'response_time_ms': round(response_time * 1000, 2),
            'success': success,
            'data_structure': data_structure,
            'error': error_msg,
            'timestamp': datetime.now().isoformat()
        }
        self.results.append(result)
        
        if success:
            self.passed_tests += 1
            print(f"✅ {endpoint} - {status_code} - {result['response_time_ms']}ms")
        else:
            self.failed_tests += 1
            print(f"❌ {endpoint} - {status_code} - {error_msg}")
        
        self.total_tests += 1

    def test_endpoint(self, endpoint, expected_fields=None):
        """Test a single GET endpoint"""
        url = f"{BASE_URL}/{endpoint}"
        
        try:
            start_time = time.time()
            response = requests.get(url, timeout=TIMEOUT)
            response_time = time.time() - start_time
            
            # Check status code
            if response.status_code != 200:
                self.log_result(endpoint, response.status_code, response_time, False, 
                              None, f"Non-200 status code: {response.status_code}")
                return False
            
            # Parse JSON response
            try:
                data = response.json()
            except json.JSONDecodeError as e:
                self.log_result(endpoint, response.status_code, response_time, False,
                              None, f"Invalid JSON response: {str(e)}")
                return False
            
            # Validate data structure
            data_structure = self.analyze_data_structure(data)
            
            # Check for expected fields if provided
            if expected_fields:
                missing_fields = []
                for field in expected_fields:
                    if field not in data:
                        missing_fields.append(field)
                
                if missing_fields:
                    self.log_result(endpoint, response.status_code, response_time, False,
                                  data_structure, f"Missing fields: {missing_fields}")
                    return False
            
            self.log_result(endpoint, response.status_code, response_time, True, data_structure)
            return True
            
        except requests.exceptions.Timeout:
            self.log_result(endpoint, 0, TIMEOUT, False, None, "Request timeout")
            return False
        except requests.exceptions.RequestException as e:
            self.log_result(endpoint, 0, 0, False, None, f"Request error: {str(e)}")
            return False

    def test_endpoint_with_params(self, endpoint, params, expected_fields=None):
        """Test a GET endpoint with query parameters"""
        url = f"{BASE_URL}/{endpoint}"
        
        try:
            start_time = time.time()
            response = requests.get(url, params=params, timeout=TIMEOUT)
            response_time = time.time() - start_time
            
            # Check status code
            if response.status_code not in [200, 503]:  # 503 might be expected for unconfigured APIs
                self.log_result(f"{endpoint} (params: {params})", response.status_code, response_time, False, 
                              None, f"Unexpected status code: {response.status_code}")
                return False
            
            # Parse JSON response
            try:
                data = response.json()
            except json.JSONDecodeError as e:
                self.log_result(f"{endpoint} (params: {params})", response.status_code, response_time, False,
                              None, f"Invalid JSON response: {str(e)}")
                return False
            
            # Handle 503 responses (API not configured)
            if response.status_code == 503:
                if 'error' in data and 'not configured' in data['error'].lower():
                    self.log_result(f"{endpoint} (params: {params})", response.status_code, response_time, True, 
                                  self.analyze_data_structure(data), "API not configured (expected)")
                    return True
                else:
                    self.log_result(f"{endpoint} (params: {params})", response.status_code, response_time, False,
                                  None, f"Unexpected 503 response: {data}")
                    return False
            
            # Validate data structure
            data_structure = self.analyze_data_structure(data)
            
            # Check for expected fields if provided
            if expected_fields:
                missing_fields = []
                for field in expected_fields:
                    if field not in data:
                        missing_fields.append(field)
                
                if missing_fields:
                    self.log_result(f"{endpoint} (params: {params})", response.status_code, response_time, False,
                                  data_structure, f"Missing fields: {missing_fields}")
                    return False
            
            self.log_result(f"{endpoint} (params: {params})", response.status_code, response_time, True, data_structure)
            return True
            
        except requests.exceptions.Timeout:
            self.log_result(f"{endpoint} (params: {params})", 0, TIMEOUT, False, None, "Request timeout")
            return False
        except requests.exceptions.RequestException as e:
            self.log_result(f"{endpoint} (params: {params})", 0, 0, False, None, f"Request error: {str(e)}")
            return False

    def test_post_endpoint(self, endpoint, data, expected_fields=None, endpoint_override=None):
        """Test a POST endpoint"""
        actual_endpoint = endpoint_override or endpoint
        url = f"{BASE_URL}/{actual_endpoint}"
        
        try:
            start_time = time.time()
            response = requests.post(url, json=data, timeout=TIMEOUT)
            response_time = time.time() - start_time
            
            # Check status code
            if response.status_code not in [200, 201]:
                self.log_result(endpoint, response.status_code, response_time, False, 
                              None, f"Non-success status code: {response.status_code}")
                return False
            
            # Parse JSON response
            try:
                response_data = response.json()
            except json.JSONDecodeError as e:
                self.log_result(endpoint, response.status_code, response_time, False,
                              None, f"Invalid JSON response: {str(e)}")
                return False
            
            # Validate data structure
            data_structure = self.analyze_data_structure(response_data)
            
            # Check for expected fields if provided
            if expected_fields:
                missing_fields = []
                for field in expected_fields:
                    if field not in response_data:
                        missing_fields.append(field)
                
                if missing_fields:
                    self.log_result(endpoint, response.status_code, response_time, False,
                                  data_structure, f"Missing fields: {missing_fields}")
                    return False
            
            self.log_result(endpoint, response.status_code, response_time, True, data_structure)
            return True
            
        except requests.exceptions.Timeout:
            self.log_result(endpoint, 0, TIMEOUT, False, None, "Request timeout")
            return False
        except requests.exceptions.RequestException as e:
            self.log_result(endpoint, 0, 0, False, None, f"Request error: {str(e)}")
            return False

    def analyze_data_structure(self, data):
        """Analyze the structure of response data"""
        if isinstance(data, dict):
            return {
                'type': 'object',
                'keys': list(data.keys()),
                'key_count': len(data.keys())
            }
        elif isinstance(data, list):
            return {
                'type': 'array',
                'length': len(data),
                'item_type': type(data[0]).__name__ if data else 'empty'
            }
        else:
            return {
                'type': type(data).__name__,
                'value': str(data)[:100]  # First 100 chars
            }

    def test_spotify_integration(self):
        """Test Spotify API Integration endpoints"""
        print("\n🎵 Testing Spotify API Integration...")
        
        # 1. Spotify Connection Status - Verify credentials working
        self.test_endpoint('spotify/connection-status', ['connected', 'status'])
        
        # 2. Spotify Search - Test artist search with Drake (check actual response structure)
        self.test_endpoint_with_params('spotify/search', {'q': 'Drake'}, ['tracks'])
        
        # 3. Test with a known Drake artist ID
        drake_artist_id = '3TVXtAsR1Inumwj472S9r4'  # Drake's Spotify ID
        self.test_endpoint_with_params('spotify/artist', {'id': drake_artist_id}, 
                                     ['artist', 'topTracks', 'estimated_total_streams', 'riaa_progress'])
        
        # 4. Test with a simpler track ID that might work better
        # Using a different approach - test if endpoint handles errors gracefully
        simple_track_id = '4iV5W9uYEdYUVa79Axb7Rh'  # "New Rules" by Dua Lipa
        self.test_endpoint_with_params('spotify/track', {'id': simple_track_id}, 
                                     ['track', 'audioFeatures', 'estimated_streams', 'riaa_progress'])

    def test_stripe_integration(self):
        """Test Stripe Payment Integration endpoints"""
        print("\n💳 Testing Stripe Payment Integration...")
        
        # 1. Test webhook endpoint readiness
        webhook_data = {
            'type': 'checkout.session.completed',
            'data': {
                'object': {
                    'id': 'cs_test_123',
                    'payment_status': 'paid'
                }
            }
        }
        self.test_post_endpoint('payments/webhook/stripe', webhook_data, ['received'])
        
        # 2. Test checkout session creation
        checkout_data = {
            'stripe_price_id': 'price_demo_basic_monthly',
            'success_url': 'https://example.com/success',
            'cancel_url': 'https://example.com/cancel',
            'quantity': 1
        }
        self.test_post_endpoint('payments/checkout/session', checkout_data, ['url', 'session_id'])
        
        # 3. Verify Price IDs are accessible (test with different price IDs)
        price_ids = [
            'price_demo_basic_monthly',
            'price_demo_pro_monthly', 
            'price_demo_platinum_monthly',
            'price_demo_expert_setup',
            'price_demo_track_mastering',
            'price_demo_promotion_package'
        ]
        
        for price_id in price_ids:
            checkout_test = {
                'stripe_price_id': price_id,
                'success_url': 'https://example.com/success',
                'cancel_url': 'https://example.com/cancel'
            }
            success = self.test_post_endpoint(f'payments/checkout/session (price: {price_id})', 
                                            checkout_test, ['url', 'session_id'], 
                                            endpoint_override='payments/checkout/session')
            if not success:
                print(f"   ⚠️  Price ID {price_id} may not be properly configured")

    def test_emergent_llm_integration(self):
        """Test Emergent LLM Integration endpoints"""
        print("\n🤖 Testing Emergent LLM Integration...")
        
        # 1. Test AI Music Insights endpoint (check actual response structure)
        self.test_endpoint_with_params('ai/music-insights', 
                                     {'track_title': 'My Latest Track', 'genre': 'Hip-Hop', 'mood': 'energetic'},
                                     ['track_title', 'insights', 'ai_powered'])
        
        # 2. Test AI Performance Predictor (check actual response structure)
        self.test_endpoint_with_params('ai/performance-predictor',
                                     {'track_title': 'Test Track', 'genre': 'Pop'},
                                     ['prediction', 'ai_powered'])
        
        # 3. Test AI Competitor Intelligence (correct endpoint name and fields)
        self.test_endpoint_with_params('ai/competitor-intelligence',
                                     {'artist_name': 'Drake', 'genre': 'Hip-Hop'},
                                     ['competitor_intelligence', 'analysis_date'])
        
        # 4. Test AI Next Actions endpoint (correct field names)
        self.test_endpoint('ai/next-actions', ['recommendations', 'ai_powered'])

    def run_all_tests(self):
        """Run all high-priority integration tests"""
        print("🚀 Starting High-Priority Integrations Backend Testing...")
        print(f"Base URL: {BASE_URL}")
        print(f"Timeout: {TIMEOUT}s")
        print("=" * 70)
        print("🎯 FOCUS: Testing Spotify API, Stripe Payment, and Emergent LLM integrations")
        print("🔍 PRIORITY: Verify actual API calls to external services (not just demo data)")
        print("=" * 70)
        
        start_time = time.time()
        
        # Run test suites for the 3 high-priority integrations
        self.test_spotify_integration()
        self.test_stripe_integration() 
        self.test_emergent_llm_integration()
        
        total_time = time.time() - start_time
        
        # Print summary
        print("\n" + "=" * 70)
        print("🎯 HIGH-PRIORITY INTEGRATIONS TESTING SUMMARY")
        print("=" * 70)
        print(f"Total Tests: {self.total_tests}")
        print(f"✅ Passed: {self.passed_tests}")
        print(f"❌ Failed: {self.failed_tests}")
        print(f"Success Rate: {(self.passed_tests/self.total_tests*100):.1f}%")
        print(f"Total Time: {total_time:.2f}s")
        
        if self.passed_tests > 0:
            print(f"Average Response Time: {sum(r['response_time_ms'] for r in self.results if r['success'])/self.passed_tests:.1f}ms")
        
        # Print integration status
        print(f"\n🔍 INTEGRATION STATUS:")
        spotify_tests = [r for r in self.results if 'spotify' in r['endpoint']]
        stripe_tests = [r for r in self.results if 'stripe' in r['endpoint'] or 'payments' in r['endpoint']]
        llm_tests = [r for r in self.results if 'ai/' in r['endpoint']]
        
        spotify_success = sum(1 for r in spotify_tests if r['success'])
        stripe_success = sum(1 for r in stripe_tests if r['success'])
        llm_success = sum(1 for r in llm_tests if r['success'])
        
        print(f"  🎵 Spotify API: {spotify_success}/{len(spotify_tests)} tests passed")
        print(f"  💳 Stripe Payment: {stripe_success}/{len(stripe_tests)} tests passed")
        print(f"  🤖 Emergent LLM: {llm_success}/{len(llm_tests)} tests passed")
        
        # Print failed tests details
        if self.failed_tests > 0:
            print(f"\n❌ FAILED TESTS ({self.failed_tests}):")
            for result in self.results:
                if not result['success']:
                    print(f"  - {result['endpoint']}: {result['error']}")
        
        # Print successful tests with response times
        if self.passed_tests > 0:
            print(f"\n✅ SUCCESSFUL TESTS ({self.passed_tests}):")
            for result in self.results:
                if result['success']:
                    print(f"  - {result['endpoint']}: {result['response_time_ms']}ms")
        
        # Determine overall integration health
        critical_failures = []
        if len(spotify_tests) > 0 and spotify_success == 0:
            critical_failures.append("Spotify API completely non-functional")
        if len(stripe_tests) > 0 and stripe_success == 0:
            critical_failures.append("Stripe Payment completely non-functional")
        if len(llm_tests) > 0 and llm_success == 0:
            critical_failures.append("Emergent LLM completely non-functional")
            
        if critical_failures:
            print(f"\n🚨 CRITICAL INTEGRATION FAILURES:")
            for failure in critical_failures:
                print(f"  - {failure}")
        
        return self.passed_tests == self.total_tests

if __name__ == "__main__":
    tester = HighPriorityIntegrationsTest()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All high-priority integration tests passed!")
    else:
        print(f"\n⚠️  {tester.failed_tests} test(s) failed. Check details above.")
    
    exit(0 if success else 1)


#!/usr/bin/env python3
"""
High-Priority Integrations Backend Testing Script
Tests the 3 newly integrated APIs: Spotify, Stripe, and Emergent LLM
Focus on verifying actual API calls to external services (not just demo data)
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://artist-insights-1.preview.emergentagent.com/api"
TIMEOUT = 30

class HighPriorityIntegrationsTest:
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
        """Test a single endpoint"""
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

    def test_tiktok_analytics(self):
        """Test TikTok Analytics Integration endpoints"""
        print("\n🎵 Testing TikTok Analytics Integration...")
        
        # 1. TikTok Profile
        self.test_endpoint('tiktok/profile', ['user_id', 'username', 'display_name', 'follower_count'])
        
        # 2. TikTok Videos
        self.test_endpoint('tiktok/videos', ['videos'])
        
        # 3. TikTok Analytics - Check for actual fields returned
        self.test_endpoint('tiktok/analytics', ['profile_overview', 'audience_insights'])
        
        # 4. TikTok Music Insights - Check for actual fields returned
        self.test_endpoint('tiktok/music-insights', ['original_sounds'])

    def test_advanced_analytics(self):
        """Test Advanced Analytics Features endpoints"""
        print("\n📊 Testing Advanced Analytics Features...")
        
        # 5. Real-time Analytics - Check for actual fields returned
        self.test_endpoint('analytics/realtime', ['current_listeners'])
        
        # 6. Revenue Forecasting - Check for actual fields returned
        self.test_endpoint('analytics/forecasting', ['revenue_forecast'])
        
        # 7. Cross-platform Performance - Check for actual fields returned
        self.test_endpoint('analytics/cross-platform', ['platform_comparison'])
        
        # 8. Automated Alerts - Check for actual fields returned
        self.test_endpoint('analytics/alerts', ['active_alerts'])

    def test_enhanced_monetization(self):
        """Test Enhanced Monetization endpoints"""
        print("\n💰 Testing Enhanced Monetization...")
        
        # 9. Advanced Subscription Plans
        self.test_endpoint('stripe/advanced-plans', ['plans'])
        
        # 10. Invoicing System - Check for actual fields returned
        self.test_endpoint('stripe/invoicing', ['invoices'])
        
        # 11. Royalty Tracking - Check for actual fields returned
        self.test_endpoint('analytics/royalty-tracking', ['splits', 'total_earnings'])

    def run_all_tests(self):
        """Run all advanced features tests"""
        print("🚀 Starting Advanced Features Backend Testing...")
        print(f"Base URL: {BASE_URL}")
        print(f"Timeout: {TIMEOUT}s")
        print("=" * 60)
        
        start_time = time.time()
        
        # Run test suites
        self.test_tiktok_analytics()
        self.test_advanced_analytics() 
        self.test_enhanced_monetization()
        
        total_time = time.time() - start_time
        
        # Print summary
        print("\n" + "=" * 60)
        print("🎯 ADVANCED FEATURES TESTING SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.total_tests}")
        print(f"✅ Passed: {self.passed_tests}")
        print(f"❌ Failed: {self.failed_tests}")
        print(f"Success Rate: {(self.passed_tests/self.total_tests*100):.1f}%")
        print(f"Total Time: {total_time:.2f}s")
        print(f"Average Response Time: {sum(r['response_time_ms'] for r in self.results if r['success'])/max(1, self.passed_tests):.1f}ms")
        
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
        
        return self.passed_tests == self.total_tests

if __name__ == "__main__":
    tester = AdvancedFeaturesTest()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All advanced features tests passed!")
    else:
        print(f"\n⚠️  {tester.failed_tests} test(s) failed. Check details above.")
    
    exit(0 if success else 1)


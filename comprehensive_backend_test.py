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
        
    def test_endpoint(self, endpoint: str, method: str = 'GET', data: Dict = None, 
                     expected_status: int = 200, description: str = "") -> Dict[str, Any]:
        """Test a single endpoint and return results"""
        self.total_tests += 1
        start_time = time.time()
        
        try:
            url = f"{API_BASE}/{endpoint}"
            
            if method == 'GET':
                response = requests.get(url, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            response_time = round((time.time() - start_time) * 1000, 2)
            
            # Check status code
            status_ok = response.status_code == expected_status
            
            # Try to parse JSON
            try:
                json_data = response.json()
                json_valid = True
            except:
                json_data = None
                json_valid = False
                
            # Determine if test passed
            test_passed = status_ok and json_valid
            
            if test_passed:
                self.passed_tests += 1
            else:
                self.failed_tests += 1
                
            result = {
                'endpoint': endpoint,
                'method': method,
                'description': description,
                'status_code': response.status_code,
                'expected_status': expected_status,
                'status_ok': status_ok,
                'json_valid': json_valid,
                'response_time_ms': response_time,
                'test_passed': test_passed,
                'data_sample': str(json_data)[:200] + '...' if json_data else None,
                'error': None
            }
            
            print(f"{'✅' if test_passed else '❌'} {endpoint} - {response.status_code} - {response_time}ms")
            if not test_passed:
                print(f"   Error: Status {response.status_code}, JSON Valid: {json_valid}")
                
        except Exception as e:
            self.failed_tests += 1
            result = {
                'endpoint': endpoint,
                'method': method,
                'description': description,
                'status_code': None,
                'expected_status': expected_status,
                'status_ok': False,
                'json_valid': False,
                'response_time_ms': None,
                'test_passed': False,
                'data_sample': None,
                'error': str(e)
            }
            print(f"❌ {endpoint} - ERROR: {str(e)}")
            
        self.results.append(result)
        return result

    def run_comprehensive_tests(self):
        """Run all comprehensive backend tests"""
        print("🚀 Starting Comprehensive Backend API Testing")
        print("=" * 60)
        
        # 1. Core Endpoints
        print("\n📊 Testing Core Endpoints...")
        self.test_endpoint('health', description="Health check endpoint")
        self.test_endpoint('today', description="Today's metrics")
        self.test_endpoint('totals', description="28-day rolling totals")
        
        # 2. RIAA Endpoints
        print("\n🏆 Testing RIAA Endpoints...")
        self.test_endpoint('riaa/units-calculator', description="RIAA units calculator")
        self.test_endpoint('riaa/export-pack', description="RIAA export pack")
        self.test_endpoint('analytics/riaa-certifications', description="RIAA certifications analytics")
        
        # 3. Integration Endpoints - Spotify
        print("\n🎵 Testing Spotify Integration...")
        self.test_endpoint('spotify/search?q=Drake', description="Spotify search functionality")
        self.test_endpoint('spotify/connection-status', description="Spotify connection status")
        self.test_endpoint('spotify/artist?id=3TVXtAsR1Inumwj472S9r4', description="Spotify artist details")
        
        # 4. Integration Endpoints - Bandcamp
        print("\n🎸 Testing Bandcamp Integration...")
        self.test_endpoint('bandcamp/sales', description="Bandcamp sales data")
        self.test_endpoint('bandcamp/fan-funding', description="Bandcamp fan funding")
        self.test_endpoint('bandcamp/analytics', description="Bandcamp analytics overview")
        
        # 5. Integration Endpoints - TikTok
        print("\n📱 Testing TikTok Integration...")
        self.test_endpoint('tiktok/profile', description="TikTok profile analytics")
        self.test_endpoint('tiktok/videos', description="TikTok videos analytics")
        self.test_endpoint('tiktok/analytics', description="TikTok comprehensive analytics")
        self.test_endpoint('tiktok/music-insights', description="TikTok music insights")
        
        # 6. Setup Endpoints
        print("\n⚙️ Testing Setup Endpoints...")
        self.test_endpoint('setup/integrations', description="User integrations setup")
        self.test_endpoint('setup/artist-profile', description="Artist profile setup")
        self.test_endpoint('setup/subscription-status', description="Subscription status")
        self.test_endpoint('setup/onboarding-status', description="Onboarding status")
        
        # 7. AI Endpoints
        print("\n🤖 Testing AI Endpoints...")
        self.test_endpoint('ai/next-actions', description="AI next actions recommendations")
        self.test_endpoint('ai/music-insights?track_title=Test Track&genre=Hip-Hop', description="AI music insights")
        self.test_endpoint('ai/performance-predictor', description="AI performance predictor")
        self.test_endpoint('ai/competitor-intelligence?artist_genre=Hip-Hop&monthly_listeners=15000', description="AI competitor intelligence")
        
        # 8. Analytics Endpoints
        print("\n📈 Testing Analytics Endpoints...")
        self.test_endpoint('analytics/forecasting', description="Revenue forecasting analytics")
        self.test_endpoint('analytics/realtime', description="Real-time analytics")
        self.test_endpoint('analytics/cross-platform', description="Cross-platform analytics")
        self.test_endpoint('analytics/alerts', description="Automated alerts system")
        self.test_endpoint('analytics/royalty-tracking', description="Royalty tracking and splits")
        
        # 9. Additional Core Analytics
        print("\n📊 Testing Additional Analytics...")
        self.test_endpoint('analytics/summary', description="Analytics summary")
        self.test_endpoint('analytics/streams', description="Stream analytics")
        self.test_endpoint('analytics/sales', description="Sales analytics")
        self.test_endpoint('analytics/kpis-rolling-28', description="28-day KPIs")
        
        # 10. Music Management Endpoints
        print("\n🎼 Testing Music Management...")
        self.test_endpoint('music-management/releases', description="Music releases management")
        self.test_endpoint('music-management/pitches', description="Music pitches management")
        self.test_endpoint('tracks/distribution-platforms', description="Distribution platforms")
        self.test_endpoint('tracks/streaming-platforms', description="Streaming platforms")
        
        # 11. DJ Discovery
        print("\n🎧 Testing DJ Discovery...")
        self.test_endpoint('dj-discovery/search?genre=Hip-Hop', description="DJ discovery search")
        self.test_endpoint('dj-discovery/subscription-tiers', description="DJ subscription tiers")
        
        # 12. Stripe Payment Integration
        print("\n💳 Testing Stripe Integration...")
        self.test_endpoint('stripe/advanced-plans', description="Stripe advanced plans")
        self.test_endpoint('stripe/invoicing', description="Stripe invoicing system")
        
        # 13. System Endpoints
        print("\n🔧 Testing System Endpoints...")
        self.test_endpoint('system/notes-documents', description="Notes and documents")
        self.test_endpoint('doctor/run', description="Connection doctor")
        
        # 14. Instagram Integration
        print("\n📸 Testing Instagram Integration...")
        self.test_endpoint('instagram/coverage', description="Instagram coverage analytics")
        
        print("\n" + "=" * 60)
        print("🏁 Testing Complete!")
        
    def generate_report(self):
        """Generate comprehensive test report"""
        print(f"\n📋 TEST SUMMARY")
        print(f"Total Tests: {self.total_tests}")
        print(f"✅ Passed: {self.passed_tests}")
        print(f"❌ Failed: {self.failed_tests}")
        print(f"Success Rate: {round((self.passed_tests / self.total_tests) * 100, 1)}%")
        
        if self.failed_tests > 0:
            print(f"\n❌ FAILED TESTS:")
            for result in self.results:
                if not result['test_passed']:
                    print(f"  • {result['endpoint']} - {result.get('error', 'Status/JSON issue')}")
        
        # Calculate average response time for successful tests
        successful_times = [r['response_time_ms'] for r in self.results if r['test_passed'] and r['response_time_ms']]
        if successful_times:
            avg_response_time = round(sum(successful_times) / len(successful_times), 2)
            print(f"\n⚡ Average Response Time: {avg_response_time}ms")
        
        # Group results by category
        categories = {
            'Core': ['health', 'today', 'totals'],
            'RIAA': ['riaa/', 'analytics/riaa-certifications'],
            'Spotify': ['spotify/'],
            'Bandcamp': ['bandcamp/'],
            'TikTok': ['tiktok/'],
            'AI': ['ai/'],
            'Analytics': ['analytics/'],
            'Setup': ['setup/'],
            'Music Management': ['music-management/', 'tracks/'],
            'System': ['system/', 'doctor/']
        }
        
        print(f"\n📊 RESULTS BY CATEGORY:")
        for category, prefixes in categories.items():
            category_results = [r for r in self.results if any(r['endpoint'].startswith(p) for p in prefixes)]
            if category_results:
                passed = sum(1 for r in category_results if r['test_passed'])
                total = len(category_results)
                success_rate = round((passed / total) * 100, 1) if total > 0 else 0
                print(f"  {category}: {passed}/{total} ({success_rate}%)")
        
        return {
            'total_tests': self.total_tests,
            'passed_tests': self.passed_tests,
            'failed_tests': self.failed_tests,
            'success_rate': round((self.passed_tests / self.total_tests) * 100, 1),
            'results': self.results
        }

def main():
    """Main test execution"""
    print("🎵 Go Platinum With Me - Backend API Testing")
    print(f"Testing against: {API_BASE}")
    print("=" * 60)
    
    tester = BackendTester()
    tester.run_comprehensive_tests()
    report = tester.generate_report()
    
    # Save detailed results to file
    with open('/app/test_results_detailed.json', 'w') as f:
        json.dump(report, f, indent=2)
    
    print(f"\n💾 Detailed results saved to: /app/test_results_detailed.json")
    
    return report

if __name__ == "__main__":
    main()
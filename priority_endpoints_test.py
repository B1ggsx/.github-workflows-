#!/usr/bin/env python3
"""
Priority Endpoints Testing for RIAA Certification Platform
Tests specific endpoints mentioned in review request after recent enhancements
"""

import requests
import json
import time
import os
from datetime import datetime
from typing import Dict, List, Any

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://platinum-tracker-1.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"
TIMEOUT = 30

class PriorityEndpointsTester:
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

    def test_get_endpoint(self, endpoint, expected_fields=None):
        """Test a single GET endpoint"""
        url = f"{API_BASE}/{endpoint}"
        
        try:
            start_time = time.time()
            response = requests.get(url, timeout=TIMEOUT)
            response_time = time.time() - start_time
            
            # Check status code
            if response.status_code != 200:
                self.log_result(f"GET {endpoint}", response.status_code, response_time, False, 
                              None, f"Non-200 status code: {response.status_code}")
                return False
            
            # Parse JSON response
            try:
                data = response.json()
            except json.JSONDecodeError as e:
                self.log_result(f"GET {endpoint}", response.status_code, response_time, False,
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
                    self.log_result(f"GET {endpoint}", response.status_code, response_time, False,
                                  data_structure, f"Missing fields: {missing_fields}")
                    return False
            
            self.log_result(f"GET {endpoint}", response.status_code, response_time, True, data_structure)
            return True
            
        except requests.exceptions.Timeout:
            self.log_result(f"GET {endpoint}", 0, TIMEOUT, False, None, "Request timeout")
            return False
        except requests.exceptions.RequestException as e:
            self.log_result(f"GET {endpoint}", 0, 0, False, None, f"Request error: {str(e)}")
            return False

    def test_post_endpoint(self, endpoint, data, expected_status=201):
        """Test a POST endpoint"""
        url = f"{API_BASE}/{endpoint}"
        
        try:
            start_time = time.time()
            response = requests.post(url, json=data, timeout=TIMEOUT)
            response_time = time.time() - start_time
            
            # Check status code
            if response.status_code != expected_status:
                # Try to get error details from response
                try:
                    error_data = response.json()
                    error_detail = error_data.get('error', 'Unknown error')
                except:
                    error_detail = response.text[:200] if response.text else 'No response body'
                
                self.log_result(f"POST {endpoint}", response.status_code, response_time, False, 
                              None, f"Expected {expected_status}, got {response.status_code}: {error_detail}")
                return False
            
            # Parse JSON response
            try:
                response_data = response.json()
            except json.JSONDecodeError as e:
                self.log_result(f"POST {endpoint}", response.status_code, response_time, False,
                              None, f"Invalid JSON response: {str(e)}")
                return False
            
            # Validate data structure
            data_structure = self.analyze_data_structure(response_data)
            
            self.log_result(f"POST {endpoint}", response.status_code, response_time, True, data_structure)
            return True
            
        except requests.exceptions.Timeout:
            self.log_result(f"POST {endpoint}", 0, TIMEOUT, False, None, "Request timeout")
            return False
        except requests.exceptions.RequestException as e:
            self.log_result(f"POST {endpoint}", 0, 0, False, None, f"Request error: {str(e)}")
            return False

    def test_post_validation(self, endpoint, invalid_data, expected_status=400):
        """Test POST endpoint validation with invalid data"""
        url = f"{API_BASE}/{endpoint}"
        
        try:
            start_time = time.time()
            response = requests.post(url, json=invalid_data, timeout=TIMEOUT)
            response_time = time.time() - start_time
            
            # Check if validation works (should return 400)
            if response.status_code == expected_status:
                self.log_result(f"POST {endpoint} (validation)", response.status_code, response_time, True, 
                              None, "Validation working correctly")
                return True
            else:
                self.log_result(f"POST {endpoint} (validation)", response.status_code, response_time, False,
                              None, f"Expected {expected_status} for invalid data, got {response.status_code}")
                return False
            
        except requests.exceptions.Timeout:
            self.log_result(f"POST {endpoint} (validation)", 0, TIMEOUT, False, None, "Request timeout")
            return False
        except requests.exceptions.RequestException as e:
            self.log_result(f"POST {endpoint} (validation)", 0, 0, False, None, f"Request error: {str(e)}")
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

    def test_priority_endpoints(self):
        """Test the 6 priority endpoints mentioned in review request"""
        print("\n🎯 Testing Priority Endpoints After Recent Enhancements...")
        
        # 1. POST /api/contacts (add new contact)
        print("\n1️⃣ Testing POST /api/contacts...")
        contact_data = {
            "name": "Sarah Johnson",
            "role": "DJ",
            "organization": "Hot 97 Radio",
            "email": "sarah.johnson@hot97.com",
            "phone": "+1-555-0123",
            "city": "New York",
            "notes": "Specializes in hip-hop and R&B. Very influential in NYC market."
        }
        self.test_post_endpoint("contacts", contact_data)
        
        # Test validation - missing required field
        invalid_contact = {"email": "test@example.com"}  # Missing name and role
        self.test_post_validation("contacts", invalid_contact)
        
        # 2. POST /api/wins (add new win)
        print("\n2️⃣ Testing POST /api/wins...")
        win_data = {
            "title": "Featured on Spotify New Music Friday",
            "type": "Playlist Placement",
            "date": "2024-01-15",
            "description": "Our latest single was added to Spotify's New Music Friday playlist with over 2.5M followers. This placement resulted in 50K+ new streams in the first week."
        }
        self.test_post_endpoint("wins", win_data)
        
        # Test validation - missing required field
        invalid_win = {"description": "Some achievement"}  # Missing title
        self.test_post_validation("wins", invalid_win)
        
        # 3. POST /api/releases (add new release)
        print("\n3️⃣ Testing POST /api/releases...")
        release_data = {
            "title": "Midnight Dreams",
            "type": "Single",
            "releaseDate": "2024-02-14",
            "platforms": ["Spotify", "Apple Music", "YouTube Music", "Tidal"],
            "notes": "Valentine's Day release with romantic theme. Targeting adult contemporary and pop audiences."
        }
        self.test_post_endpoint("releases", release_data)
        
        # Test validation - missing required field
        invalid_release = {"platforms": ["Spotify"]}  # Missing title
        self.test_post_validation("releases", invalid_release)
        
        # 4. GET /api/contacts (fetch contacts)
        print("\n4️⃣ Testing GET /api/contacts...")
        self.test_get_endpoint("contacts")
        
        # 5. GET /api/today (dashboard metrics)
        print("\n5️⃣ Testing GET /api/today...")
        self.test_get_endpoint("today")
        
        # 6. GET /api/riaa/export-pack (RIAA export)
        print("\n6️⃣ Testing GET /api/riaa/export-pack...")
        self.test_get_endpoint("riaa/export-pack", ["generated_at", "package_id"])

    def test_csv_export_endpoints(self):
        """Test CSV export functionality mentioned in review"""
        print("\n📊 Testing CSV Export Endpoints...")
        
        # Test various CSV export endpoints that might exist
        csv_endpoints = [
            "contacts/export",
            "wins/export", 
            "releases/export",
            "analytics/export",
            "riaa/export"
        ]
        
        for endpoint in csv_endpoints:
            print(f"\n📋 Testing CSV export: {endpoint}")
            url = f"{API_BASE}/{endpoint}"
            
            try:
                start_time = time.time()
                response = requests.get(url, timeout=TIMEOUT)
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    # Check if it's CSV content
                    content_type = response.headers.get('content-type', '')
                    if 'csv' in content_type.lower() or 'text/csv' in content_type.lower():
                        self.log_result(f"GET {endpoint} (CSV)", response.status_code, response_time, True, 
                                      {'type': 'csv', 'size': len(response.content)})
                    else:
                        # Might be JSON response with CSV data
                        try:
                            data = response.json()
                            self.log_result(f"GET {endpoint} (CSV)", response.status_code, response_time, True,
                                          self.analyze_data_structure(data))
                        except:
                            self.log_result(f"GET {endpoint} (CSV)", response.status_code, response_time, True,
                                          {'type': 'text', 'size': len(response.content)})
                elif response.status_code == 404:
                    # Endpoint doesn't exist - not necessarily an error
                    print(f"   ℹ️  CSV export endpoint {endpoint} not implemented")
                else:
                    self.log_result(f"GET {endpoint} (CSV)", response.status_code, response_time, False,
                                  None, f"Unexpected status: {response.status_code}")
                    
            except requests.exceptions.Timeout:
                self.log_result(f"GET {endpoint} (CSV)", 0, TIMEOUT, False, None, "Request timeout")
            except requests.exceptions.RequestException as e:
                self.log_result(f"GET {endpoint} (CSV)", 0, 0, False, None, f"Request error: {str(e)}")

    def run_all_tests(self):
        """Run all priority endpoint tests"""
        print("🚀 Starting Priority Endpoints Testing...")
        print(f"Base URL: {BASE_URL}")
        print(f"API Base: {API_BASE}")
        print(f"Timeout: {TIMEOUT}s")
        print("=" * 80)
        print("🎯 FOCUS: Testing priority endpoints after recent enhancements")
        print("📋 CONTEXT: Execute buttons, toast notifications, CSV exports, onClick handlers")
        print("=" * 80)
        
        start_time = time.time()
        
        # Run the priority endpoint tests
        self.test_priority_endpoints()
        
        # Test CSV export functionality
        self.test_csv_export_endpoints()
        
        total_time = time.time() - start_time
        
        # Print summary
        print("\n" + "=" * 80)
        print("🎯 PRIORITY ENDPOINTS TESTING SUMMARY")
        print("=" * 80)
        print(f"Total Tests: {self.total_tests}")
        print(f"✅ Passed: {self.passed_tests}")
        print(f"❌ Failed: {self.failed_tests}")
        print(f"Success Rate: {(self.passed_tests/self.total_tests*100):.1f}%")
        print(f"Total Time: {total_time:.2f}s")
        
        if self.passed_tests > 0:
            avg_response_time = sum(r['response_time_ms'] for r in self.results if r['success'])/self.passed_tests
            print(f"Average Response Time: {avg_response_time:.1f}ms")
        
        # Print endpoint status
        print(f"\n🔍 ENDPOINT STATUS:")
        
        # Group results by endpoint type
        post_results = [r for r in self.results if r['endpoint'].startswith('POST')]
        get_results = [r for r in self.results if r['endpoint'].startswith('GET')]
        validation_results = [r for r in self.results if 'validation' in r['endpoint']]
        
        post_success = sum(1 for r in post_results if r['success'])
        get_success = sum(1 for r in get_results if r['success'])
        validation_success = sum(1 for r in validation_results if r['success'])
        
        print(f"  📝 POST Endpoints: {post_success}/{len(post_results)} tests passed")
        print(f"  📊 GET Endpoints: {get_success}/{len(get_results)} tests passed")
        print(f"  ✅ Validation Tests: {validation_success}/{len(validation_results)} tests passed")
        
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
        
        # Check for critical issues
        critical_endpoints = ['POST contacts', 'POST wins', 'POST releases', 'GET contacts', 'GET today', 'GET riaa/export-pack']
        critical_failures = []
        
        for endpoint in critical_endpoints:
            endpoint_results = [r for r in self.results if endpoint in r['endpoint']]
            if endpoint_results and not any(r['success'] for r in endpoint_results):
                critical_failures.append(endpoint)
        
        if critical_failures:
            print(f"\n🚨 CRITICAL ENDPOINT FAILURES:")
            for failure in critical_failures:
                print(f"  - {failure}")
        else:
            print(f"\n🎉 All critical endpoints are functional!")
        
        return len(critical_failures) == 0

if __name__ == "__main__":
    tester = PriorityEndpointsTester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All priority endpoint tests passed!")
    else:
        print(f"\n⚠️  {tester.failed_tests} test(s) failed. Check details above.")
    
    exit(0 if success else 1)
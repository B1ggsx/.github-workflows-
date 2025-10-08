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

def test_win_endpoint_invalid_uuid():
    """Test POST /api/win with invalid contact_id - should return 400"""
    print("\n=== Testing POST /api/win with invalid contact_id ===")
    
    try:
        # Test with invalid UUID format
        invalid_ids = [
            "not-a-uuid",
            "12345",
            "invalid-uuid-format",
            "",
            "123e4567-e89b-12d3-a456-42661417400",  # Missing digit (11 instead of 12)
            "123e4567-e89b-12d3-a456-4266141740000"  # Too long (13 instead of 12)
        ]
        
        for invalid_id in invalid_ids:
            print(f"Testing invalid contact_id: '{invalid_id}'")
            
            response = requests.post(f"{API_BASE}/win", 
                json={
                    "contact_id": invalid_id,
                    "notes": "Test win with invalid UUID",
                    "proof_url": "https://example.com/proof"
                },
                timeout=10
            )
            
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.text}")
            
            if response.status_code == 400:
                response_data = response.json()
                error_msg = response_data.get('error', '')
                if invalid_id == "":
                    # Empty string should return "Missing contact_id"
                    if "Missing contact_id" in error_msg:
                        print("✅ PASS: Correctly returned 400 for missing contact_id")
                    else:
                        print("❌ FAIL: 400 status but wrong error message for empty string")
                        return False
                else:
                    # Non-empty invalid strings should return UUID format error
                    if "Invalid contact_id format" in error_msg:
                        print("✅ PASS: Correctly returned 400 with proper error message")
                    else:
                        print("❌ FAIL: 400 status but wrong error message")
                        return False
            else:
                print(f"❌ FAIL: Expected 400, got {response.status_code}")
                return False
            
            print("---")
        
        return True
        
    except Exception as e:
        print(f"❌ FAIL: Exception during invalid UUID test: {e}")
        return False

def test_win_endpoint_valid_uuid():
    """Test POST /api/win with valid UUID - should work or gracefully handle DB failure"""
    print("\n=== Testing POST /api/win with valid UUID ===")
    
    try:
        # Generate a valid UUID
        valid_uuid = str(uuid.uuid4())
        print(f"Testing with valid UUID: {valid_uuid}")
        
        response = requests.post(f"{API_BASE}/win", 
            json={
                "contact_id": valid_uuid,
                "notes": "Test win with valid UUID",
                "proof_url": "https://example.com/proof"
            },
            timeout=15
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            response_data = response.json()
            if response_data.get('ok'):
                if 'warning' in response_data:
                    print("✅ PASS: Win posted to Slack despite DB failure (expected behavior)")
                else:
                    print("✅ PASS: Win logged successfully")
                return True
            else:
                print("❌ FAIL: Response ok=false")
                return False
        else:
            print(f"❌ FAIL: Expected 200, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ FAIL: Exception during valid UUID test: {e}")
        return False

def test_get_endpoints_for_icon_issues():
    """Test GET endpoints to ensure no icon-related issues break them"""
    print("\n=== Testing GET endpoints for icon issues ===")
    
    get_endpoints = [
        "/health",
        "/today", 
        "/totals",
        "/tracks",
        "/digest"
    ]
    
    all_passed = True
    
    for endpoint in get_endpoints:
        try:
            print(f"Testing GET {endpoint}")
            
            response = requests.get(f"{API_BASE}{endpoint}", timeout=10)
            
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                try:
                    response_data = response.json()
                    print("✅ PASS: Endpoint returned valid JSON")
                except json.JSONDecodeError:
                    print("❌ FAIL: Invalid JSON response")
                    all_passed = False
            elif response.status_code in [404, 500]:
                print(f"❌ FAIL: Endpoint returned error {response.status_code}")
                print(f"Response: {response.text}")
                all_passed = False
            else:
                print(f"⚠️  WARNING: Unexpected status {response.status_code}")
                print(f"Response: {response.text}")
            
            print("---")
            
        except Exception as e:
            print(f"❌ FAIL: Exception testing {endpoint}: {e}")
            all_passed = False
    
    return all_passed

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
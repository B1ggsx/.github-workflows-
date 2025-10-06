#!/usr/bin/env python3
"""
Backend API Testing for Streets OS
Tests the specific areas mentioned in the review request:
1. POST /api/win UUID validation and Slack fallback
2. GET endpoints for icon issues
3. OpenAI EMERGENT_LLM_KEY handling
"""

import requests
import json
import uuid
import time
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://music-metrics-hub.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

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
            "123e4567-e89b-12d3-a456-42661417400",  # Missing digit
            "123e4567-e89b-12d3-a456-426614174000"  # Too long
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
                if "Invalid contact_id format" in response_data.get('error', ''):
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

def test_supabase_endpoints():
    """Test Supabase integration endpoints"""
    print("\n=== Testing Supabase Integration Endpoints ===")
    results = {}
    
    # Test /api/today
    print("\n--- Testing /api/today ---")
    try:
        response = requests.get(f"{API_BASE}/today", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['today'] = True
            print("✅ Today endpoint working")
        else:
            print(f"❌ Today endpoint failed: {response.text}")
            results['today'] = False
            
    except Exception as e:
        print(f"❌ Today endpoint error: {str(e)}")
        results['today'] = False
    
    # Test /api/totals
    print("\n--- Testing /api/totals ---")
    try:
        response = requests.get(f"{API_BASE}/totals", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['totals'] = True
            print("✅ Totals endpoint working")
        else:
            print(f"❌ Totals endpoint failed: {response.text}")
            results['totals'] = False
            
    except Exception as e:
        print(f"❌ Totals endpoint error: {str(e)}")
        results['totals'] = False
    
    # Test /api/tracks
    print("\n--- Testing /api/tracks ---")
    try:
        response = requests.get(f"{API_BASE}/tracks", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['tracks'] = True
            print("✅ Tracks endpoint working")
        else:
            print(f"❌ Tracks endpoint failed: {response.text}")
            results['tracks'] = False
            
    except Exception as e:
        print(f"❌ Tracks endpoint error: {str(e)}")
        results['tracks'] = False
    
    # Test /api/digest
    print("\n--- Testing /api/digest ---")
    try:
        response = requests.get(f"{API_BASE}/digest", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['digest'] = True
            print("✅ Digest endpoint working")
        else:
            print(f"❌ Digest endpoint failed: {response.text}")
            results['digest'] = False
            
    except Exception as e:
        print(f"❌ Digest endpoint error: {str(e)}")
        results['digest'] = False
    
    return results

def test_bot_trigger_endpoints():
    """Test bot trigger endpoints"""
    print("\n=== Testing Bot Trigger Endpoints ===")
    results = {}
    
    # Test YouTube metrics trigger
    print("\n--- Testing POST /api/run/youtube ---")
    try:
        response = requests.post(f"{API_BASE}/run/youtube", json={}, timeout=30)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['youtube_trigger'] = True
            print("✅ YouTube trigger working")
        else:
            print(f"❌ YouTube trigger failed: {response.text}")
            results['youtube_trigger'] = False
            
    except Exception as e:
        print(f"❌ YouTube trigger error: {str(e)}")
        results['youtube_trigger'] = False
    
    # Test Instagram metrics trigger
    print("\n--- Testing POST /api/run/instagram ---")
    try:
        response = requests.post(f"{API_BASE}/run/instagram", json={}, timeout=30)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['instagram_trigger'] = True
            print("✅ Instagram trigger working")
        else:
            print(f"❌ Instagram trigger failed: {response.text}")
            results['instagram_trigger'] = False
            
    except Exception as e:
        print(f"❌ Instagram trigger error: {str(e)}")
        results['instagram_trigger'] = False
    
    return results

def test_slack_integration():
    """Test Slack integration endpoints"""
    print("\n=== Testing Slack Integration ===")
    results = {}
    
    # Test Slack digest posting
    print("\n--- Testing POST /api/slack/digest ---")
    try:
        response = requests.post(f"{API_BASE}/slack/digest", json={}, timeout=15)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['slack_digest'] = True
            print("✅ Slack digest posting working")
        else:
            print(f"❌ Slack digest failed: {response.text}")
            results['slack_digest'] = False
            
    except Exception as e:
        print(f"❌ Slack digest error: {str(e)}")
        results['slack_digest'] = False
    
    return results

def test_data_management_endpoints():
    """Test data management endpoints"""
    print("\n=== Testing Data Management Endpoints ===")
    results = {}
    
    # Test creating a track
    print("\n--- Testing POST /api/tracks ---")
    try:
        test_track = {
            "title": "Test Track for API Testing",
            "artist": "Test Artist",
            "release_date": "2024-01-15",
            "genre": "Hip Hop"
        }
        
        response = requests.post(f"{API_BASE}/tracks", json=test_track, timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['create_track'] = True
            print("✅ Track creation working")
        else:
            print(f"❌ Track creation failed: {response.text}")
            results['create_track'] = False
            
    except Exception as e:
        print(f"❌ Track creation error: {str(e)}")
        results['create_track'] = False
    
    # Test creating a contact
    print("\n--- Testing POST /api/contacts ---")
    try:
        test_contact = {
            "name": "Test Contact",
            "email": "test@example.com",
            "role": "Playlist Curator",
            "platform": "Spotify"
        }
        
        response = requests.post(f"{API_BASE}/contacts", json=test_contact, timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['create_contact'] = True
            print("✅ Contact creation working")
        else:
            print(f"❌ Contact creation failed: {response.text}")
            results['create_contact'] = False
            
    except Exception as e:
        print(f"❌ Contact creation error: {str(e)}")
        results['create_contact'] = False
    
    # Test Instagram media mapping
    print("\n--- Testing POST /api/map/ig ---")
    try:
        test_mapping = {
            "ig_media_id": "test_media_123",
            "track_id": "test_track_456"
        }
        
        response = requests.post(f"{API_BASE}/map/ig", json=test_mapping, timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['ig_mapping'] = True
            print("✅ Instagram mapping working")
        else:
            print(f"❌ Instagram mapping failed: {response.text}")
            results['ig_mapping'] = False
            
    except Exception as e:
        print(f"❌ Instagram mapping error: {str(e)}")
        results['ig_mapping'] = False
    
    # Test win logging
    print("\n--- Testing POST /api/win ---")
    try:
        test_win = {
            "contact_id": "test_contact_789",
            "notes": "Successfully got playlist placement",
            "proof_url": "https://example.com/proof"
        }
        
        response = requests.post(f"{API_BASE}/win", json=test_win, timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            results['win_logging'] = True
            print("✅ Win logging working")
        else:
            print(f"❌ Win logging failed: {response.text}")
            results['win_logging'] = False
            
    except Exception as e:
        print(f"❌ Win logging error: {str(e)}")
        results['win_logging'] = False
    
    return results

def run_all_tests():
    """Run all backend tests"""
    print("🚀 Starting Streets OS Backend API Tests")
    print(f"Testing against: {API_BASE}")
    print("=" * 60)
    
    all_results = {}
    
    # Run all test suites
    all_results['health'] = test_health_endpoint()
    all_results['supabase'] = test_supabase_endpoints()
    all_results['bot_triggers'] = test_bot_trigger_endpoints()
    all_results['slack'] = test_slack_integration()
    all_results['data_management'] = test_data_management_endpoints()
    
    # Summary
    print("\n" + "=" * 60)
    print("🏁 TEST SUMMARY")
    print("=" * 60)
    
    total_tests = 0
    passed_tests = 0
    
    for category, results in all_results.items():
        if isinstance(results, bool):
            total_tests += 1
            if results:
                passed_tests += 1
                print(f"✅ {category}: PASSED")
            else:
                print(f"❌ {category}: FAILED")
        elif isinstance(results, dict):
            for test_name, result in results.items():
                total_tests += 1
                if result:
                    passed_tests += 1
                    print(f"✅ {category}.{test_name}: PASSED")
                else:
                    print(f"❌ {category}.{test_name}: FAILED")
    
    print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
    
    if passed_tests == total_tests:
        print("🎉 All tests passed!")
    elif passed_tests > total_tests * 0.7:
        print("⚠️ Most tests passed - some issues need attention")
    else:
        print("🚨 Many tests failed - significant issues detected")
    
    return all_results

if __name__ == "__main__":
    run_all_tests()
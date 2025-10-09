#!/usr/bin/env python3
"""
Music Management Endpoints Verification Test
Testing the fixed endpoints after duplicate case statement resolution
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://artist-analytics-2.preview.emergentagent.com/api"

# Test endpoints as requested
ENDPOINTS_TO_TEST = [
    "music-management/releases",
    "music-management/pitches", 
    "analytics/riaa-certifications",
    "analytics/kpis-rolling-28",
    "system/notes-documents"
]

def test_endpoint(endpoint):
    """Test a single endpoint and return results"""
    url = f"{BASE_URL}/{endpoint}"
    
    try:
        print(f"\n🔍 Testing: GET {endpoint}")
        start_time = time.time()
        response = requests.get(url, timeout=10)
        response_time = time.time() - start_time
        
        # Check status code
        if response.status_code == 200:
            print(f"✅ Status: {response.status_code} OK")
            
            # Check if response is valid JSON
            try:
                data = response.json()
                print(f"✅ Valid JSON response")
                
                # Check if data is not empty
                if data:
                    print(f"✅ Data returned: {len(data) if isinstance(data, list) else 'Object'} items")
                    
                    # Show sample of data structure
                    if isinstance(data, list) and len(data) > 0:
                        print(f"📋 Sample item keys: {list(data[0].keys()) if isinstance(data[0], dict) else 'Non-dict item'}")
                    elif isinstance(data, dict):
                        print(f"📋 Response keys: {list(data.keys())}")
                else:
                    print(f"⚠️  Empty response (but valid)")
                
                return {
                    'endpoint': endpoint,
                    'status': 'PASS',
                    'status_code': response.status_code,
                    'data_count': len(data) if isinstance(data, list) else 1,
                    'response_time': response_time
                }
                
            except json.JSONDecodeError as e:
                print(f"❌ Invalid JSON response: {e}")
                print(f"📄 Response content: {response.text[:200]}...")
                return {
                    'endpoint': endpoint,
                    'status': 'FAIL',
                    'error': 'Invalid JSON response',
                    'status_code': response.status_code
                }
        else:
            print(f"❌ Status: {response.status_code}")
            print(f"📄 Response: {response.text[:200]}...")
            return {
                'endpoint': endpoint,
                'status': 'FAIL',
                'error': f'HTTP {response.status_code}',
                'status_code': response.status_code
            }
            
    except requests.exceptions.Timeout:
        print(f"❌ Timeout after 10 seconds")
        return {
            'endpoint': endpoint,
            'status': 'FAIL',
            'error': 'Timeout'
        }
    except requests.exceptions.RequestException as e:
        print(f"❌ Request error: {e}")
        return {
            'endpoint': endpoint,
            'status': 'FAIL',
            'error': str(e)
        }

def main():
    """Run all endpoint tests"""
    print("🎵 Music Management Endpoints Verification Test")
    print("=" * 60)
    print(f"Base URL: {BASE_URL}")
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)
    
    results = []
    
    for endpoint in ENDPOINTS_TO_TEST:
        result = test_endpoint(endpoint)
        results.append(result)
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST SUMMARY")
    print("=" * 60)
    
    passed = [r for r in results if r['status'] == 'PASS']
    failed = [r for r in results if r['status'] == 'FAIL']
    
    print(f"✅ PASSED: {len(passed)}/{len(results)} endpoints")
    print(f"❌ FAILED: {len(failed)}/{len(results)} endpoints")
    
    if passed:
        print(f"\n✅ WORKING ENDPOINTS:")
        for result in passed:
            response_time = result.get('response_time', 0)
            data_count = result.get('data_count', 0)
            print(f"   • {result['endpoint']} - {data_count} items - {response_time:.2f}s")
    
    if failed:
        print(f"\n❌ FAILED ENDPOINTS:")
        for result in failed:
            error = result.get('error', 'Unknown error')
            status_code = result.get('status_code', 'N/A')
            print(f"   • {result['endpoint']} - {error} (Status: {status_code})")
    
    # Overall result
    success_rate = (len(passed) / len(results)) * 100
    print(f"\n🎯 SUCCESS RATE: {success_rate:.1f}%")
    
    if success_rate == 100:
        print("🎉 ALL ENDPOINTS WORKING CORRECTLY!")
        return 0
    elif success_rate >= 80:
        print("⚠️  MOSTLY WORKING - Minor issues detected")
        return 1
    else:
        print("🚨 CRITICAL ISSUES - Multiple endpoints failing")
        return 2

if __name__ == "__main__":
    exit_code = main()
    exit(exit_code)


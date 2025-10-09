#!/usr/bin/env python3
"""
Bandcamp Integration Endpoints Test
Testing the Bandcamp integration endpoints for sales, fan-funding, and analytics
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://artist-analytics-2.preview.emergentagent.com/api"

# Bandcamp endpoints to test as requested
BANDCAMP_ENDPOINTS = [
    "bandcamp/sales",
    "bandcamp/fan-funding", 
    "bandcamp/analytics"
]

def test_bandcamp_endpoint(endpoint):
    """Test a Bandcamp endpoint and validate specific data structure"""
    url = f"{BASE_URL}/{endpoint}"
    
    try:
        print(f"\n🔍 Testing: GET {endpoint}")
        start_time = time.time()
        response = requests.get(url, timeout=10)
        response_time = time.time() - start_time
        
        # Check status code
        if response.status_code == 200:
            print(f"✅ Status: {response.status_code} OK")
            print(f"⏱️  Response time: {response_time:.3f}s")
            
            # Check if response is valid JSON
            try:
                data = response.json()
                print(f"✅ Valid JSON response")
                
                # Validate specific endpoint data structures
                validation_result = validate_bandcamp_data(endpoint, data)
                
                if validation_result['valid']:
                    print(f"✅ Data structure validation: PASSED")
                    for detail in validation_result['details']:
                        print(f"   • {detail}")
                    
                    return {
                        'endpoint': endpoint,
                        'status': 'PASS',
                        'status_code': response.status_code,
                        'response_time': response_time,
                        'validation': validation_result
                    }
                else:
                    print(f"❌ Data structure validation: FAILED")
                    for error in validation_result['errors']:
                        print(f"   • {error}")
                    
                    return {
                        'endpoint': endpoint,
                        'status': 'FAIL',
                        'error': 'Data structure validation failed',
                        'status_code': response.status_code,
                        'validation_errors': validation_result['errors']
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

def validate_bandcamp_data(endpoint, data):
    """Validate the data structure for each Bandcamp endpoint"""
    
    if endpoint == "bandcamp/sales":
        # Expected structure: { total: number, sales: array }
        if not isinstance(data, dict):
            return {'valid': False, 'errors': ['Response should be an object']}
        
        if 'total' not in data or 'sales' not in data:
            return {'valid': False, 'errors': ['Missing required fields: total, sales']}
        
        if not isinstance(data['sales'], list):
            return {'valid': False, 'errors': ['Sales field should be an array']}
        
        # Check sales item structure
        required_sale_fields = ['sale_id', 'sale_date', 'item_name', 'item_type', 'amount_paid', 'buyer_name', 'buyer_country']
        details = [f"Total sales: {data['total']}", f"Sales items: {len(data['sales'])}"]
        
        if len(data['sales']) > 0:
            sale_item = data['sales'][0]
            missing_fields = [field for field in required_sale_fields if field not in sale_item]
            if missing_fields:
                return {'valid': False, 'errors': [f'Missing fields in sales items: {missing_fields}']}
            details.append(f"Sample sale: {sale_item['item_name']} - ${sale_item['amount_paid']}")
        
        return {'valid': True, 'details': details, 'errors': []}
    
    elif endpoint == "bandcamp/fan-funding":
        # Expected structure: { total: number, funding: array }
        if not isinstance(data, dict):
            return {'valid': False, 'errors': ['Response should be an object']}
        
        if 'total' not in data or 'funding' not in data:
            return {'valid': False, 'errors': ['Missing required fields: total, funding']}
        
        if not isinstance(data['funding'], list):
            return {'valid': False, 'errors': ['Funding field should be an array']}
        
        # Check funding item structure
        required_funding_fields = ['funding_id', 'sale_date', 'amount_paid', 'buyer_name', 'buyer_country', 'message']
        details = [f"Total funding entries: {data['total']}", f"Funding items: {len(data['funding'])}"]
        
        if len(data['funding']) > 0:
            funding_item = data['funding'][0]
            missing_fields = [field for field in required_funding_fields if field not in funding_item]
            if missing_fields:
                return {'valid': False, 'errors': [f'Missing fields in funding items: {missing_fields}']}
            details.append(f"Sample funding: ${funding_item['amount_paid']} from {funding_item['buyer_name']}")
        
        return {'valid': True, 'details': details, 'errors': []}
    
    elif endpoint == "bandcamp/analytics":
        # Expected structure: analytics overview object
        if not isinstance(data, dict):
            return {'valid': False, 'errors': ['Response should be an object']}
        
        required_analytics_fields = ['total_sales_revenue', 'total_fan_funding', 'sales_count', 'top_selling_items', 'geographic_breakdown']
        missing_fields = [field for field in required_analytics_fields if field not in data]
        
        if missing_fields:
            return {'valid': False, 'errors': [f'Missing required analytics fields: {missing_fields}']}
        
        details = [
            f"Total sales revenue: ${data['total_sales_revenue']}",
            f"Total fan funding: ${data['total_fan_funding']}",
            f"Digital sales: {data['sales_count'].get('digital', 0)}",
            f"Physical sales: {data['sales_count'].get('physical', 0)}",
            f"Top selling items: {len(data['top_selling_items'])}",
            f"Geographic regions: {len(data['geographic_breakdown'])}"
        ]
        
        return {'valid': True, 'details': details, 'errors': []}
    
    else:
        return {'valid': False, 'errors': [f'Unknown endpoint: {endpoint}']}

def main():
    """Run Bandcamp endpoint tests"""
    print("🎵 Bandcamp Integration Endpoints Test")
    print("=" * 60)
    print(f"Base URL: {BASE_URL}")
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("Testing Bandcamp endpoints: sales, fan-funding, analytics")
    print("=" * 60)
    
    results = []
    
    for endpoint in BANDCAMP_ENDPOINTS:
        result = test_bandcamp_endpoint(endpoint)
        results.append(result)
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 BANDCAMP TEST SUMMARY")
    print("=" * 60)
    
    passed = [r for r in results if r['status'] == 'PASS']
    failed = [r for r in results if r['status'] == 'FAIL']
    
    print(f"✅ PASSED: {len(passed)}/{len(results)} endpoints")
    print(f"❌ FAILED: {len(failed)}/{len(results)} endpoints")
    
    if passed:
        print(f"\n✅ WORKING ENDPOINTS:")
        for result in passed:
            response_time = result.get('response_time', 0)
            print(f"   • {result['endpoint']} - {response_time:.3f}s")
            if 'validation' in result and result['validation']['details']:
                for detail in result['validation']['details']:
                    print(f"     - {detail}")
    
    if failed:
        print(f"\n❌ FAILED ENDPOINTS:")
        for result in failed:
            error = result.get('error', 'Unknown error')
            status_code = result.get('status_code', 'N/A')
            print(f"   • {result['endpoint']} - {error} (Status: {status_code})")
            if 'validation_errors' in result:
                for validation_error in result['validation_errors']:
                    print(f"     - {validation_error}")
    
    # Performance analysis
    if passed:
        avg_response_time = sum(r.get('response_time', 0) for r in passed) / len(passed)
        print(f"\n⏱️  PERFORMANCE:")
        print(f"   • Average response time: {avg_response_time:.3f}s")
        print(f"   • All responses under 2s: {'✅' if all(r.get('response_time', 0) < 2.0 for r in passed) else '❌'}")
    
    # Overall result
    success_rate = (len(passed) / len(results)) * 100
    print(f"\n🎯 SUCCESS RATE: {success_rate:.1f}%")
    
    if success_rate == 100:
        print("🎉 ALL BANDCAMP ENDPOINTS WORKING CORRECTLY!")
        print("✅ Ready for frontend integration")
        return 0
    elif success_rate >= 66:  # 2/3 endpoints working
        print("⚠️  MOSTLY WORKING - Some issues detected")
        return 1
    else:
        print("🚨 CRITICAL ISSUES - Multiple endpoints failing")
        return 2

if __name__ == "__main__":
    exit_code = main()
    exit(exit_code)


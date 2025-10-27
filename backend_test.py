#!/usr/bin/env python3
"""
Backend API Testing for Component Template Management System
Tests all CRUD operations for component templates with comprehensive scenarios
"""

import requests
import json
import uuid
import os
from datetime import datetime
import sys

# Backend URL from environment
BACKEND_URL = os.environ.get('BACKEND_URL', 'http://localhost:8001/api')

class ComponentTemplateAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.created_template_ids = []
        self.test_results = []
        
    def log_test(self, test_name, success, message="", response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        self.test_results.append({
            "test": test_name,
            "success": success,
            "message": message,
            "response_data": response_data
        })
        
    def test_create_template_quick_create(self):
        """Test 1: Create Template (Quick Create) - POST /api/component-templates"""
        print("\n=== Test 1: Create Template (Quick Create) ===")
        
        # Test with minimal data for different categories
        test_cases = [
            {
                "name": "Modern Kitchen Cabinet",
                "description": "A sleek modern cabinet design",
                "category": "Cabinet",
                "parts": [],
                "hardware_list": [],
                "production_hours": 0,
                "assembly_hours": 0
            },
            {
                "name": "Shaker Style Door",
                "description": "Classic shaker door template",
                "category": "Door", 
                "parts": [],
                "hardware_list": [],
                "production_hours": 0,
                "assembly_hours": 0
            },
            {
                "name": "Soft Close Drawer",
                "description": "Drawer with soft close mechanism",
                "category": "Drawer",
                "parts": [],
                "hardware_list": [],
                "production_hours": 0,
                "assembly_hours": 0
            },
            {
                "name": "Custom Shelf Unit",
                "description": "Adjustable shelf system",
                "category": "Other",
                "parts": [],
                "hardware_list": [],
                "production_hours": 0,
                "assembly_hours": 0
            }
        ]
        
        for i, template_data in enumerate(test_cases):
            try:
                response = requests.post(
                    f"{self.base_url}/component-templates",
                    json=template_data,
                    headers={"Content-Type": "application/json"}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    # Verify UUID id is generated
                    if 'id' in data and len(data['id']) == 36:  # UUID length
                        self.created_template_ids.append(data['id'])
                        self.log_test(
                            f"Create Template {i+1} ({template_data['category']})",
                            True,
                            f"Created with ID: {data['id'][:8]}...",
                            data
                        )
                    else:
                        self.log_test(
                            f"Create Template {i+1} ({template_data['category']})",
                            False,
                            "No valid UUID id in response"
                        )
                else:
                    self.log_test(
                        f"Create Template {i+1} ({template_data['category']})",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    f"Create Template {i+1} ({template_data['category']})",
                    False,
                    f"Exception: {str(e)}"
                )
    
    def test_get_all_templates(self):
        """Test 2: Get All Templates - GET /api/component-templates"""
        print("\n=== Test 2: Get All Templates ===")
        
        try:
            response = requests.get(f"{self.base_url}/component-templates")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Check if our created templates are in the list
                    found_templates = 0
                    for template in data:
                        if template.get('id') in self.created_template_ids:
                            found_templates += 1
                            
                        # Verify required fields are present
                        required_fields = ['id', 'name', 'category', 'parts', 'hardware_list', 'production_hours', 'assembly_hours', 'created_at']
                        missing_fields = [field for field in required_fields if field not in template]
                        
                        if missing_fields:
                            self.log_test(
                                "Get All Templates - Field Validation",
                                False,
                                f"Missing fields in template {template.get('id', 'unknown')}: {missing_fields}"
                            )
                            return
                    
                    self.log_test(
                        "Get All Templates",
                        True,
                        f"Retrieved {len(data)} templates, found {found_templates} of our created templates",
                        {"total_count": len(data), "found_created": found_templates}
                    )
                else:
                    self.log_test(
                        "Get All Templates",
                        False,
                        "Response is not a list"
                    )
            else:
                self.log_test(
                    "Get All Templates",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Get All Templates",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_get_single_template(self):
        """Test 3: Get Single Template - GET /api/component-templates/{id}"""
        print("\n=== Test 3: Get Single Template ===")
        
        if not self.created_template_ids:
            self.log_test(
                "Get Single Template",
                False,
                "No template IDs available for testing"
            )
            return
            
        # Test with existing template
        template_id = self.created_template_ids[0]
        try:
            response = requests.get(f"{self.base_url}/component-templates/{template_id}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get('id') == template_id:
                    self.log_test(
                        "Get Single Template - Valid ID",
                        True,
                        f"Retrieved template: {data.get('name', 'Unknown')}",
                        data
                    )
                else:
                    self.log_test(
                        "Get Single Template - Valid ID",
                        False,
                        "Returned template ID doesn't match requested ID"
                    )
            else:
                self.log_test(
                    "Get Single Template - Valid ID",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Get Single Template - Valid ID",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test with non-existent ID (should return 404)
        fake_id = str(uuid.uuid4())
        try:
            response = requests.get(f"{self.base_url}/component-templates/{fake_id}")
            
            if response.status_code == 404:
                self.log_test(
                    "Get Single Template - Non-existent ID",
                    True,
                    "Correctly returned 404 for non-existent template"
                )
            else:
                self.log_test(
                    "Get Single Template - Non-existent ID",
                    False,
                    f"Expected 404, got HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Get Single Template - Non-existent ID",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_update_template_full_edit(self):
        """Test 4: Update Template (Full Edit) - PUT /api/component-templates/{id}"""
        print("\n=== Test 4: Update Template (Full Edit) ===")
        
        if not self.created_template_ids:
            self.log_test(
                "Update Template",
                False,
                "No template IDs available for testing"
            )
            return
            
        template_id = self.created_template_ids[0]
        
        # Create comprehensive update data with parts containing different scenarios
        update_data = {
            "name": "Updated Modern Kitchen Cabinet",
            "description": "Updated description with full details",
            "category": "Cabinet",
            "parts": [
                {
                    "part_category": "box",
                    "dimensions": {
                        "height": 36.0,
                        "width": 24.0,
                        "depth": 12.0
                    },
                    "has_paint": True,
                    "paint_material_id": "paint-mat-1",
                    "paint_material_name": "White Paint",
                    "paint_sqft": 15.5,
                    "has_pvc_edge": True,
                    "pvc_edge_length": 8.0,
                    "pvc_material_id": "pvc-mat-1",
                    "pvc_material_name": "White PVC Edge",
                    "sub_parts": [
                        {
                            "name": "side",
                            "quantity": 2,
                            "sqft": 6.0,
                            "material_id": "mat-1",
                            "material_name": "MDF AGT"
                        },
                        {
                            "name": "back",
                            "quantity": 1,
                            "sqft": 4.0,
                            "material_id": "mat-1", 
                            "material_name": "MDF AGT"
                        }
                    ]
                },
                {
                    "part_category": "door",
                    "dimensions": {
                        "height": 30.0,
                        "width": 18.0,
                        "depth": 0.75
                    },
                    "has_paint": False,
                    "paint_sqft": 0,
                    "has_pvc_edge": False,
                    "pvc_edge_length": 0,
                    "sub_parts": [
                        {
                            "name": "door_panel",
                            "quantity": 1,
                            "sqft": 3.75,
                            "material_id": "mat-2",
                            "material_name": "Melamin Egger"
                        }
                    ]
                }
            ],
            "hardware_list": [
                {
                    "hardware_id": "hw-1",
                    "hardware_name": "Soft Close Hinge",
                    "quantity_per_unit": 2,
                    "multiplier_field": "doors"
                },
                {
                    "hardware_id": "hw-2", 
                    "hardware_name": "Cabinet Handle",
                    "quantity_per_unit": 1,
                    "multiplier_field": "doors"
                }
            ],
            "production_hours": 4.5,
            "assembly_hours": 2.0
        }
        
        try:
            response = requests.put(
                f"{self.base_url}/component-templates/{template_id}",
                json=update_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify the update was successful
                success = True
                errors = []
                
                if data.get('name') != update_data['name']:
                    success = False
                    errors.append(f"Name mismatch: expected '{update_data['name']}', got '{data.get('name')}'")
                
                if len(data.get('parts', [])) != len(update_data['parts']):
                    success = False
                    errors.append(f"Parts count mismatch: expected {len(update_data['parts'])}, got {len(data.get('parts', []))}")
                
                if len(data.get('hardware_list', [])) != len(update_data['hardware_list']):
                    success = False
                    errors.append(f"Hardware count mismatch: expected {len(update_data['hardware_list'])}, got {len(data.get('hardware_list', []))}")
                
                if data.get('production_hours') != update_data['production_hours']:
                    success = False
                    errors.append(f"Production hours mismatch: expected {update_data['production_hours']}, got {data.get('production_hours')}")
                
                # Check parts structure
                for i, part in enumerate(data.get('parts', [])):
                    if i < len(update_data['parts']):
                        expected_part = update_data['parts'][i]
                        if part.get('part_category') != expected_part['part_category']:
                            success = False
                            errors.append(f"Part {i} category mismatch")
                        
                        if part.get('dimensions') != expected_part['dimensions']:
                            success = False
                            errors.append(f"Part {i} dimensions mismatch")
                
                if success:
                    self.log_test(
                        "Update Template - Full Edit",
                        True,
                        "Template updated successfully with all fields",
                        data
                    )
                else:
                    self.log_test(
                        "Update Template - Full Edit",
                        False,
                        f"Update validation failed: {'; '.join(errors)}"
                    )
            else:
                self.log_test(
                    "Update Template - Full Edit",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Update Template - Full Edit",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test updating non-existent template (upsert should create it)
        new_template_id = str(uuid.uuid4())
        upsert_data = {
            "name": "Upserted Template",
            "description": "Created via upsert",
            "category": "Other",
            "parts": [],
            "hardware_list": [],
            "production_hours": 1.0,
            "assembly_hours": 0.5
        }
        
        try:
            response = requests.put(
                f"{self.base_url}/component-templates/{new_template_id}",
                json=upsert_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('id') == new_template_id:
                    self.created_template_ids.append(new_template_id)
                    self.log_test(
                        "Update Template - Upsert New",
                        True,
                        f"Successfully created new template via upsert: {new_template_id[:8]}..."
                    )
                else:
                    self.log_test(
                        "Update Template - Upsert New",
                        False,
                        "Upsert didn't return expected template ID"
                    )
            else:
                self.log_test(
                    "Update Template - Upsert New",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Update Template - Upsert New",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_delete_template(self):
        """Test 5: Delete Template - DELETE /api/component-templates/{id}"""
        print("\n=== Test 5: Delete Template ===")
        
        if not self.created_template_ids:
            self.log_test(
                "Delete Template",
                False,
                "No template IDs available for testing"
            )
            return
        
        # Test deleting existing template
        template_id = self.created_template_ids[-1]  # Use last created template
        
        try:
            response = requests.delete(f"{self.base_url}/component-templates/{template_id}")
            
            if response.status_code == 200:
                # Verify template is actually deleted
                verify_response = requests.get(f"{self.base_url}/component-templates/{template_id}")
                if verify_response.status_code == 404:
                    self.created_template_ids.remove(template_id)
                    self.log_test(
                        "Delete Template - Valid ID",
                        True,
                        f"Template {template_id[:8]}... deleted successfully"
                    )
                else:
                    self.log_test(
                        "Delete Template - Valid ID",
                        False,
                        "Template still exists after deletion"
                    )
            else:
                self.log_test(
                    "Delete Template - Valid ID",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Delete Template - Valid ID",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test deleting non-existent template (should return 404)
        fake_id = str(uuid.uuid4())
        try:
            response = requests.delete(f"{self.base_url}/component-templates/{fake_id}")
            
            if response.status_code == 404:
                self.log_test(
                    "Delete Template - Non-existent ID",
                    True,
                    "Correctly returned 404 for non-existent template"
                )
            else:
                self.log_test(
                    "Delete Template - Non-existent ID",
                    False,
                    f"Expected 404, got HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Delete Template - Non-existent ID",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_edge_cases(self):
        """Test 6: Edge Cases"""
        print("\n=== Test 6: Edge Cases ===")
        
        # Test very long name
        long_name_data = {
            "name": "A" * 500,  # Very long name
            "description": "Testing field limits",
            "category": "Cabinet",
            "parts": [],
            "hardware_list": [],
            "production_hours": 0,
            "assembly_hours": 0
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/component-templates",
                json=long_name_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.created_template_ids.append(data['id'])
                self.log_test(
                    "Edge Case - Very Long Name",
                    True,
                    f"Accepted long name ({len(long_name_data['name'])} chars)"
                )
            else:
                self.log_test(
                    "Edge Case - Very Long Name",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Edge Case - Very Long Name",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test special characters in name
        special_char_data = {
            "name": "Template with Special Chars: !@#$%^&*()_+-=[]{}|;':\",./<>?",
            "description": "Testing special character handling",
            "category": "Door",
            "parts": [],
            "hardware_list": [],
            "production_hours": 0,
            "assembly_hours": 0
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/component-templates",
                json=special_char_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.created_template_ids.append(data['id'])
                self.log_test(
                    "Edge Case - Special Characters",
                    True,
                    "Accepted name with special characters"
                )
            else:
                self.log_test(
                    "Edge Case - Special Characters",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Edge Case - Special Characters",
                False,
                f"Exception: {str(e)}"
            )
    
    def cleanup_test_data(self):
        """Clean up created test data"""
        print("\n=== Cleanup Test Data ===")
        
        for template_id in self.created_template_ids[:]:
            try:
                response = requests.delete(f"{self.base_url}/component-templates/{template_id}")
                if response.status_code == 200:
                    self.created_template_ids.remove(template_id)
                    print(f"✅ Cleaned up template: {template_id[:8]}...")
                else:
                    print(f"❌ Failed to cleanup template: {template_id[:8]}...")
            except Exception as e:
                print(f"❌ Exception during cleanup of {template_id[:8]}...: {str(e)}")
    
    def run_all_tests(self):
        """Run all tests in sequence"""
        print(f"🚀 Starting Component Template API Tests")
        print(f"Backend URL: {self.base_url}")
        print("=" * 80)
        
        # Run tests in order
        self.test_create_template_quick_create()
        self.test_get_all_templates()
        self.test_get_single_template()
        self.test_update_template_full_edit()
        self.test_delete_template()
        self.test_edge_cases()
        
        # Summary
        print("\n" + "=" * 80)
        print("📊 TEST SUMMARY")
        print("=" * 80)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total*100):.1f}%")
        
        # Show failed tests
        failed_tests = [result for result in self.test_results if not result['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  • {test['test']}: {test['message']}")
        
        # Cleanup
        if self.created_template_ids:
            self.cleanup_test_data()
        
        return passed == total

if __name__ == "__main__":
    tester = ComponentTemplateAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)
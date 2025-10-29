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
BACKEND_URL = os.environ.get('BACKEND_URL', 'https://kitchenworks.preview.emergentagent.com/api')

class ComponentTemplateAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.created_template_ids = []
        self.created_supplier_ids = []
        self.created_gc_ids = []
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
    
    def test_copy_component_template(self):
        """Test 7: Copy Component Template - POST /api/component-templates/{template_id}/copy"""
        print("\n=== Test 7: Copy Component Template ===")
        
        if not self.created_template_ids:
            self.log_test(
                "Copy Component Template",
                False,
                "No template IDs available for testing"
            )
            return
        
        # First, create a template with complex data to copy
        complex_template_data = {
            "name": "Complex Kitchen Cabinet Template",
            "description": "A comprehensive cabinet template for copying tests",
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
                    "sub_parts": [
                        {
                            "name": "side",
                            "quantity": 2,
                            "sqft": 6.0,
                            "material_id": "mat-1",
                            "material_name": "MDF AGT",
                            "covering_id": "cov-1",
                            "covering_name": "White Melamine",
                            "covering_sqft": 12.0,
                            "finish_id": "fin-1",
                            "finish_name": "Satin Finish",
                            "finish_sqft": 12.0
                        },
                        {
                            "name": "back",
                            "quantity": 1,
                            "sqft": 4.0,
                            "material_id": "mat-1",
                            "material_name": "MDF AGT"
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
        
        # Create the complex template
        try:
            response = requests.post(
                f"{self.base_url}/component-templates",
                json=complex_template_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code != 200:
                self.log_test(
                    "Copy Template - Setup",
                    False,
                    f"Failed to create template for copying: HTTP {response.status_code}"
                )
                return
                
            original_template = response.json()
            original_id = original_template['id']
            self.created_template_ids.append(original_id)
            
        except Exception as e:
            self.log_test(
                "Copy Template - Setup",
                False,
                f"Exception creating template: {str(e)}"
            )
            return
        
        # Test copying the template
        try:
            copy_response = requests.post(f"{self.base_url}/component-templates/{original_id}/copy")
            
            if copy_response.status_code == 200:
                copied_template = copy_response.json()
                
                # Verify copy was successful
                success = True
                errors = []
                
                # Check new UUID was generated
                if copied_template.get('id') == original_id:
                    success = False
                    errors.append("Copied template has same ID as original")
                elif not copied_template.get('id') or len(copied_template.get('id', '')) != 36:
                    success = False
                    errors.append("Copied template doesn't have valid UUID")
                else:
                    self.created_template_ids.append(copied_template['id'])
                
                # Check "- Kopya" suffix was added
                expected_name = f"{original_template['name']} - Kopya"
                if copied_template.get('name') != expected_name:
                    success = False
                    errors.append(f"Name suffix incorrect: expected '{expected_name}', got '{copied_template.get('name')}'")
                
                # Check all other fields are preserved
                fields_to_check = ['description', 'parts', 'hardware_list', 'production_hours', 'assembly_hours']
                for field in fields_to_check:
                    if copied_template.get(field) != original_template.get(field):
                        success = False
                        errors.append(f"Field '{field}' not preserved in copy")
                
                # Check sub_parts are deeply copied
                if len(copied_template.get('parts', [])) > 0 and len(original_template.get('parts', [])) > 0:
                    copied_sub_parts = copied_template['parts'][0].get('sub_parts', [])
                    original_sub_parts = original_template['parts'][0].get('sub_parts', [])
                    
                    if len(copied_sub_parts) != len(original_sub_parts):
                        success = False
                        errors.append("Sub_parts count mismatch in copied template")
                    else:
                        for i, (copied_sub, original_sub) in enumerate(zip(copied_sub_parts, original_sub_parts)):
                            if copied_sub != original_sub:
                                success = False
                                errors.append(f"Sub_part {i} not properly copied")
                                break
                
                if success:
                    self.log_test(
                        "Copy Component Template - Success",
                        True,
                        f"Template copied successfully. New ID: {copied_template['id'][:8]}...",
                        copied_template
                    )
                else:
                    self.log_test(
                        "Copy Component Template - Success",
                        False,
                        f"Copy validation failed: {'; '.join(errors)}"
                    )
                    
            else:
                self.log_test(
                    "Copy Component Template - Success",
                    False,
                    f"HTTP {copy_response.status_code}: {copy_response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Copy Component Template - Success",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test copying non-existent template (should return 404)
        fake_id = str(uuid.uuid4())
        try:
            response = requests.post(f"{self.base_url}/component-templates/{fake_id}/copy")
            
            if response.status_code == 404:
                self.log_test(
                    "Copy Component Template - Non-existent ID",
                    True,
                    "Correctly returned 404 for non-existent template"
                )
            else:
                self.log_test(
                    "Copy Component Template - Non-existent ID",
                    False,
                    f"Expected 404, got HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Copy Component Template - Non-existent ID",
                False,
                f"Exception: {str(e)}"
            )
    
    def test_copy_component_and_part(self):
        """Test 8 & 9: Copy Component and Copy Part within Project"""
        print("\n=== Test 8 & 9: Copy Component and Copy Part ===")
        
        # First create a project with work items and components
        project_data = {
            "name": "Test Project for Copy Operations",
            "description": "Project created for testing copy functionality"
        }
        
        try:
            # Create project
            project_response = requests.post(
                f"{self.base_url}/projects",
                json=project_data,
                headers={"Content-Type": "application/json"}
            )
            
            if project_response.status_code != 200:
                self.log_test(
                    "Copy Component/Part - Project Setup",
                    False,
                    f"Failed to create project: HTTP {project_response.status_code}"
                )
                return
                
            project = project_response.json()
            project_id = project['id']
            
            # Add work item and component to project
            work_item = {
                "id": str(uuid.uuid4()),
                "name": "Test Work Item",
                "quantity": 2,
                "components": [
                    {
                        "id": str(uuid.uuid4()),
                        "name": "Test Component for Copying",
                        "parts": [
                            {
                                "part_category": "box",
                                "dimensions": {
                                    "height": 30.0,
                                    "width": 20.0,
                                    "depth": 10.0
                                },
                                "has_paint": True,
                                "paint_material_id": "paint-1",
                                "paint_material_name": "Blue Paint",
                                "paint_sqft": 10.0,
                                "sub_parts": [
                                    {
                                        "name": "front",
                                        "quantity": 1,
                                        "sqft": 4.17,
                                        "material_id": "mat-1",
                                        "material_name": "MDF AGT",
                                        "covering_id": "cov-1",
                                        "covering_name": "White Melamine",
                                        "covering_sqft": 8.34,
                                        "covering_edge_length_feet": 5.0
                                    },
                                    {
                                        "name": "side",
                                        "quantity": 2,
                                        "sqft": 2.08,
                                        "material_id": "mat-1",
                                        "material_name": "MDF AGT"
                                    }
                                ]
                            },
                            {
                                "part_category": "door",
                                "dimensions": {
                                    "height": 28.0,
                                    "width": 18.0,
                                    "depth": 0.75
                                },
                                "has_paint": False,
                                "paint_sqft": 0,
                                "sub_parts": [
                                    {
                                        "name": "door_panel",
                                        "quantity": 1,
                                        "sqft": 3.5,
                                        "material_id": "mat-2",
                                        "material_name": "Melamin Egger",
                                        "finish_id": "fin-1",
                                        "finish_name": "Gloss Finish",
                                        "finish_sqft": 7.0
                                    }
                                ]
                            }
                        ],
                        "hardware_list": [
                            {
                                "hardware_id": "hw-1",
                                "hardware_name": "Door Hinge",
                                "quantity_per_unit": 3,
                                "multiplier_field": "doors"
                            }
                        ],
                        "production_hours": 3.0,
                        "assembly_hours": 1.5,
                        "created_at": datetime.now().isoformat()
                    }
                ],
                "created_at": datetime.now().isoformat()
            }
            
            project['work_items'] = [work_item]
            
            # Update project with work item and component
            update_response = requests.put(
                f"{self.base_url}/projects/{project_id}",
                json=project,
                headers={"Content-Type": "application/json"}
            )
            
            if update_response.status_code != 200:
                self.log_test(
                    "Copy Component/Part - Project Update",
                    False,
                    f"Failed to update project: HTTP {update_response.status_code}"
                )
                return
            
            work_item_id = work_item['id']
            component_id = work_item['components'][0]['id']
            original_component_name = work_item['components'][0]['name']
            
            # Test 8: Copy Component
            try:
                copy_component_response = requests.post(
                    f"{self.base_url}/components/{component_id}/copy?project_id={project_id}&work_item_id={work_item_id}"
                )
                
                if copy_component_response.status_code == 200:
                    copy_result = copy_component_response.json()
                    
                    # Verify the component was copied
                    verify_project_response = requests.get(f"{self.base_url}/projects/{project_id}")
                    if verify_project_response.status_code == 200:
                        updated_project = verify_project_response.json()
                        work_item_components = updated_project['work_items'][0]['components']
                        
                        if len(work_item_components) == 2:  # Original + copied
                            copied_component = None
                            for comp in work_item_components:
                                if comp['id'] != component_id:
                                    copied_component = comp
                                    break
                            
                            if copied_component:
                                success = True
                                errors = []
                                
                                # Check new UUID was generated
                                if copied_component['id'] == component_id:
                                    success = False
                                    errors.append("Copied component has same ID as original")
                                
                                # Check "- Kopya" suffix was added
                                expected_name = f"{original_component_name} - Kopya"
                                if copied_component['name'] != expected_name:
                                    success = False
                                    errors.append(f"Component name suffix incorrect: expected '{expected_name}', got '{copied_component['name']}'")
                                
                                # Check parts and hardware are preserved
                                original_component = work_item['components'][0]
                                if len(copied_component['parts']) != len(original_component['parts']):
                                    success = False
                                    errors.append("Parts count mismatch in copied component")
                                
                                if len(copied_component['hardware_list']) != len(original_component['hardware_list']):
                                    success = False
                                    errors.append("Hardware list count mismatch in copied component")
                                
                                if success:
                                    self.log_test(
                                        "Copy Component - Success",
                                        True,
                                        f"Component copied successfully. New ID: {copied_component['id'][:8]}...",
                                        copy_result
                                    )
                                else:
                                    self.log_test(
                                        "Copy Component - Success",
                                        False,
                                        f"Component copy validation failed: {'; '.join(errors)}"
                                    )
                            else:
                                self.log_test(
                                    "Copy Component - Success",
                                    False,
                                    "Could not find copied component in project"
                                )
                        else:
                            self.log_test(
                                "Copy Component - Success",
                                False,
                                f"Expected 2 components after copy, found {len(work_item_components)}"
                            )
                    else:
                        self.log_test(
                            "Copy Component - Success",
                            False,
                            "Failed to verify copied component"
                        )
                else:
                    self.log_test(
                        "Copy Component - Success",
                        False,
                        f"HTTP {copy_component_response.status_code}: {copy_component_response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Copy Component - Success",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Test 9: Copy Part
            try:
                part_index = 0  # Copy first part
                copy_part_response = requests.post(
                    f"{self.base_url}/components/{component_id}/parts/{part_index}/copy?project_id={project_id}&work_item_id={work_item_id}"
                )
                
                if copy_part_response.status_code == 200:
                    copy_part_result = copy_part_response.json()
                    
                    # Verify the part was copied
                    verify_project_response = requests.get(f"{self.base_url}/projects/{project_id}")
                    if verify_project_response.status_code == 200:
                        updated_project = verify_project_response.json()
                        original_component = None
                        
                        # Find the original component
                        for comp in updated_project['work_items'][0]['components']:
                            if comp['id'] == component_id:
                                original_component = comp
                                break
                        
                        if original_component and len(original_component['parts']) == 3:  # Original 2 + copied 1
                            copied_part = original_component['parts'][2]  # Last part should be the copy
                            original_part = original_component['parts'][0]  # First part was copied
                            
                            success = True
                            errors = []
                            
                            # Check part data is preserved (deep copy of sub_parts)
                            if copied_part['part_category'] != original_part['part_category']:
                                success = False
                                errors.append("Part category not preserved in copy")
                            
                            if copied_part['dimensions'] != original_part['dimensions']:
                                success = False
                                errors.append("Part dimensions not preserved in copy")
                            
                            if len(copied_part['sub_parts']) != len(original_part['sub_parts']):
                                success = False
                                errors.append("Sub_parts count mismatch in copied part")
                            else:
                                # Check sub_parts are deeply copied
                                for i, (copied_sub, original_sub) in enumerate(zip(copied_part['sub_parts'], original_part['sub_parts'])):
                                    if copied_sub != original_sub:
                                        success = False
                                        errors.append(f"Sub_part {i} not properly copied")
                                        break
                            
                            if success:
                                self.log_test(
                                    "Copy Part - Success",
                                    True,
                                    f"Part copied successfully. New part index: {copy_part_result.get('new_part_index')}",
                                    copy_part_result
                                )
                            else:
                                self.log_test(
                                    "Copy Part - Success",
                                    False,
                                    f"Part copy validation failed: {'; '.join(errors)}"
                                )
                        else:
                            parts_count = len(original_component['parts']) if original_component else 0
                            self.log_test(
                                "Copy Part - Success",
                                False,
                                f"Expected 3 parts after copy, found {parts_count}"
                            )
                    else:
                        self.log_test(
                            "Copy Part - Success",
                            False,
                            "Failed to verify copied part"
                        )
                else:
                    self.log_test(
                        "Copy Part - Success",
                        False,
                        f"HTTP {copy_part_response.status_code}: {copy_part_response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Copy Part - Success",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Test error cases
            # Test copying component with non-existent IDs
            fake_component_id = str(uuid.uuid4())
            try:
                response = requests.post(
                    f"{self.base_url}/components/{fake_component_id}/copy?project_id={project_id}&work_item_id={work_item_id}"
                )
                
                if response.status_code == 404:
                    self.log_test(
                        "Copy Component - Non-existent Component ID",
                        True,
                        "Correctly returned 404 for non-existent component"
                    )
                else:
                    self.log_test(
                        "Copy Component - Non-existent Component ID",
                        False,
                        f"Expected 404, got HTTP {response.status_code}"
                    )
            except Exception as e:
                self.log_test(
                    "Copy Component - Non-existent Component ID",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Test copying part with invalid part index
            try:
                response = requests.post(
                    f"{self.base_url}/components/{component_id}/parts/999/copy?project_id={project_id}&work_item_id={work_item_id}"
                )
                
                if response.status_code == 404:
                    self.log_test(
                        "Copy Part - Invalid Part Index",
                        True,
                        "Correctly returned 404 for invalid part index"
                    )
                else:
                    self.log_test(
                        "Copy Part - Invalid Part Index",
                        False,
                        f"Expected 404, got HTTP {response.status_code}"
                    )
            except Exception as e:
                self.log_test(
                    "Copy Part - Invalid Part Index",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Cleanup project
            try:
                requests.delete(f"{self.base_url}/projects/{project_id}")
            except:
                pass
                
        except Exception as e:
            self.log_test(
                "Copy Component/Part - Setup",
                False,
                f"Exception during setup: {str(e)}"
            )

    def test_supplier_crud_operations(self):
        """Test 10: Comprehensive Supplier CRUD Operations"""
        print("\n=== Test 10: Supplier CRUD Operations ===")
        
        # Test 10.1: Create Supplier with all fields
        print("\n--- Test 10.1: Create Supplier (All Fields) ---")
        
        full_supplier_data = {
            "name": "Premium Kitchen Supplies Inc.",
            "categories": ["Materials", "Hardware", "Coverings"],
            "contacts": [
                {
                    "name": "John Smith",
                    "phone": "+1-555-0123",
                    "email": "john.smith@premiumkitchen.com"
                },
                {
                    "name": "Sarah Johnson", 
                    "phone": "+1-555-0124",
                    "email": "sarah.johnson@premiumkitchen.com"
                }
            ],
            "address": "1234 Industrial Blvd, Manufacturing District, NY 10001",
            "notes": "Reliable supplier with excellent quality materials. Offers bulk discounts for orders over $5000."
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/suppliers",
                json=full_supplier_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify UUID id is generated
                if 'id' in data and len(data['id']) == 36:  # UUID length
                    self.created_supplier_ids.append(data['id'])
                    
                    # Verify all fields are preserved
                    success = True
                    errors = []
                    
                    if data.get('name') != full_supplier_data['name']:
                        success = False
                        errors.append(f"Name mismatch: expected '{full_supplier_data['name']}', got '{data.get('name')}'")
                    
                    if data.get('categories') != full_supplier_data['categories']:
                        success = False
                        errors.append("Categories mismatch")
                    
                    if len(data.get('contacts', [])) != len(full_supplier_data['contacts']):
                        success = False
                        errors.append("Contacts count mismatch")
                    
                    if data.get('address') != full_supplier_data['address']:
                        success = False
                        errors.append("Address mismatch")
                    
                    if data.get('notes') != full_supplier_data['notes']:
                        success = False
                        errors.append("Notes mismatch")
                    
                    # Verify created_at datetime is present
                    if 'created_at' not in data:
                        success = False
                        errors.append("Missing created_at field")
                    
                    if success:
                        self.log_test(
                            "Create Supplier - All Fields",
                            True,
                            f"Created with ID: {data['id'][:8]}..., all fields preserved",
                            data
                        )
                    else:
                        self.log_test(
                            "Create Supplier - All Fields",
                            False,
                            f"Field validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Create Supplier - All Fields",
                        False,
                        "No valid UUID id in response"
                    )
            else:
                self.log_test(
                    "Create Supplier - All Fields",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Create Supplier - All Fields",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.2: Create Supplier with minimal fields (just name)
        print("\n--- Test 10.2: Create Supplier (Minimal Fields) ---")
        
        minimal_supplier_data = {
            "name": "Basic Supplier Co."
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/suppliers",
                json=minimal_supplier_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if 'id' in data and len(data['id']) == 36:
                    self.created_supplier_ids.append(data['id'])
                    
                    # Verify minimal fields and defaults
                    success = True
                    errors = []
                    
                    if data.get('name') != minimal_supplier_data['name']:
                        success = False
                        errors.append("Name mismatch")
                    
                    # Check default values
                    if data.get('categories') != []:
                        success = False
                        errors.append("Categories should default to empty array")
                    
                    if data.get('contacts') != []:
                        success = False
                        errors.append("Contacts should default to empty array")
                    
                    if data.get('address') != "":
                        success = False
                        errors.append("Address should default to empty string")
                    
                    if data.get('notes') != "":
                        success = False
                        errors.append("Notes should default to empty string")
                    
                    if success:
                        self.log_test(
                            "Create Supplier - Minimal Fields",
                            True,
                            f"Created with ID: {data['id'][:8]}..., defaults applied correctly",
                            data
                        )
                    else:
                        self.log_test(
                            "Create Supplier - Minimal Fields",
                            False,
                            f"Default validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Create Supplier - Minimal Fields",
                        False,
                        "No valid UUID id in response"
                    )
            else:
                self.log_test(
                    "Create Supplier - Minimal Fields",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Create Supplier - Minimal Fields",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.3: Create Supplier with multiple categories
        print("\n--- Test 10.3: Create Supplier (Multiple Categories) ---")
        
        multi_category_data = {
            "name": "Complete Solutions Ltd.",
            "categories": ["Materials", "Hardware", "Coverings", "Finishes"],
            "address": "789 Supply Chain Ave, Industrial Park, CA 90210"
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/suppliers",
                json=multi_category_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if 'id' in data and len(data['id']) == 36:
                    self.created_supplier_ids.append(data['id'])
                    
                    if data.get('categories') == multi_category_data['categories']:
                        self.log_test(
                            "Create Supplier - Multiple Categories",
                            True,
                            f"Created with all 4 categories: {data['categories']}",
                            data
                        )
                    else:
                        self.log_test(
                            "Create Supplier - Multiple Categories",
                            False,
                            f"Categories mismatch: expected {multi_category_data['categories']}, got {data.get('categories')}"
                        )
                else:
                    self.log_test(
                        "Create Supplier - Multiple Categories",
                        False,
                        "No valid UUID id in response"
                    )
            else:
                self.log_test(
                    "Create Supplier - Multiple Categories",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Create Supplier - Multiple Categories",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.4: Create Supplier with multiple contacts
        print("\n--- Test 10.4: Create Supplier (Multiple Contacts) ---")
        
        multi_contact_data = {
            "name": "Global Hardware Network",
            "categories": ["Hardware"],
            "contacts": [
                {
                    "name": "Mike Chen",
                    "phone": "+1-555-1001",
                    "email": "mike.chen@globalhardware.com"
                },
                {
                    "name": "Lisa Rodriguez",
                    "phone": "+1-555-1002", 
                    "email": "lisa.rodriguez@globalhardware.com"
                },
                {
                    "name": "David Kim",
                    "phone": "+1-555-1003",
                    "email": "david.kim@globalhardware.com"
                }
            ]
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/suppliers",
                json=multi_contact_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if 'id' in data and len(data['id']) == 36:
                    self.created_supplier_ids.append(data['id'])
                    
                    # Verify all contacts are preserved
                    success = True
                    errors = []
                    
                    if len(data.get('contacts', [])) != 3:
                        success = False
                        errors.append(f"Expected 3 contacts, got {len(data.get('contacts', []))}")
                    else:
                        for i, contact in enumerate(data['contacts']):
                            expected_contact = multi_contact_data['contacts'][i]
                            if (contact.get('name') != expected_contact['name'] or
                                contact.get('phone') != expected_contact['phone'] or
                                contact.get('email') != expected_contact['email']):
                                success = False
                                errors.append(f"Contact {i} data mismatch")
                    
                    if success:
                        self.log_test(
                            "Create Supplier - Multiple Contacts",
                            True,
                            f"Created with 3 contacts preserved correctly",
                            data
                        )
                    else:
                        self.log_test(
                            "Create Supplier - Multiple Contacts",
                            False,
                            f"Contact validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Create Supplier - Multiple Contacts",
                        False,
                        "No valid UUID id in response"
                    )
            else:
                self.log_test(
                    "Create Supplier - Multiple Contacts",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Create Supplier - Multiple Contacts",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.5: Get All Suppliers
        print("\n--- Test 10.5: Get All Suppliers ---")
        
        try:
            response = requests.get(f"{self.base_url}/suppliers")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Check if our created suppliers are in the list
                    found_suppliers = 0
                    for supplier in data:
                        if supplier.get('id') in self.created_supplier_ids:
                            found_suppliers += 1
                            
                        # Verify required fields are present
                        required_fields = ['id', 'name', 'categories', 'contacts', 'address', 'notes', 'created_at']
                        missing_fields = [field for field in required_fields if field not in supplier]
                        
                        if missing_fields:
                            self.log_test(
                                "Get All Suppliers - Field Validation",
                                False,
                                f"Missing fields in supplier {supplier.get('id', 'unknown')}: {missing_fields}"
                            )
                            return
                    
                    self.log_test(
                        "Get All Suppliers",
                        True,
                        f"Retrieved {len(data)} suppliers, found {found_suppliers} of our created suppliers",
                        {"total_count": len(data), "found_created": found_suppliers}
                    )
                else:
                    self.log_test(
                        "Get All Suppliers",
                        False,
                        "Response is not a list"
                    )
            else:
                self.log_test(
                    "Get All Suppliers",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Get All Suppliers",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.6: Get Single Supplier
        print("\n--- Test 10.6: Get Single Supplier ---")
        
        if not self.created_supplier_ids:
            self.log_test(
                "Get Single Supplier",
                False,
                "No supplier IDs available for testing"
            )
        else:
            # Test with existing supplier
            supplier_id = self.created_supplier_ids[0]
            try:
                response = requests.get(f"{self.base_url}/suppliers/{supplier_id}")
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('id') == supplier_id:
                        self.log_test(
                            "Get Single Supplier - Valid ID",
                            True,
                            f"Retrieved supplier: {data.get('name', 'Unknown')}",
                            data
                        )
                    else:
                        self.log_test(
                            "Get Single Supplier - Valid ID",
                            False,
                            "Returned supplier ID doesn't match requested ID"
                        )
                else:
                    self.log_test(
                        "Get Single Supplier - Valid ID",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Get Single Supplier - Valid ID",
                    False,
                    f"Exception: {str(e)}"
                )
        
        # Test with non-existent ID (should return 404)
        fake_id = str(uuid.uuid4())
        try:
            response = requests.get(f"{self.base_url}/suppliers/{fake_id}")
            
            if response.status_code == 404:
                self.log_test(
                    "Get Single Supplier - Non-existent ID",
                    True,
                    "Correctly returned 404 for non-existent supplier"
                )
            else:
                self.log_test(
                    "Get Single Supplier - Non-existent ID",
                    False,
                    f"Expected 404, got HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Get Single Supplier - Non-existent ID",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.7: Update Supplier (PUT)
        print("\n--- Test 10.7: Update Supplier ---")
        
        if not self.created_supplier_ids:
            self.log_test(
                "Update Supplier",
                False,
                "No supplier IDs available for testing"
            )
        else:
            supplier_id = self.created_supplier_ids[0]
            
            # Update data
            update_data = {
                "name": "Updated Premium Kitchen Supplies Inc.",
                "categories": ["Materials", "Hardware", "Coverings", "Finishes"],
                "contacts": [
                    {
                        "name": "John Smith Sr.",
                        "phone": "+1-555-0123",
                        "email": "john.smith.sr@premiumkitchen.com"
                    },
                    {
                        "name": "Sarah Johnson",
                        "phone": "+1-555-0124", 
                        "email": "sarah.johnson@premiumkitchen.com"
                    },
                    {
                        "name": "New Contact Person",
                        "phone": "+1-555-0125",
                        "email": "new.contact@premiumkitchen.com"
                    }
                ],
                "address": "Updated Address: 5678 New Industrial Blvd, Manufacturing District, NY 10002",
                "notes": "Updated notes: Now offering express delivery and extended warranty options."
            }
            
            try:
                response = requests.put(
                    f"{self.base_url}/suppliers/{supplier_id}",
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
                        errors.append(f"Name not updated: expected '{update_data['name']}', got '{data.get('name')}'")
                    
                    if data.get('categories') != update_data['categories']:
                        success = False
                        errors.append("Categories not updated correctly")
                    
                    if len(data.get('contacts', [])) != len(update_data['contacts']):
                        success = False
                        errors.append(f"Contacts count mismatch: expected {len(update_data['contacts'])}, got {len(data.get('contacts', []))}")
                    
                    if data.get('address') != update_data['address']:
                        success = False
                        errors.append("Address not updated")
                    
                    if data.get('notes') != update_data['notes']:
                        success = False
                        errors.append("Notes not updated")
                    
                    if success:
                        self.log_test(
                            "Update Supplier - Existing",
                            True,
                            "Supplier updated successfully with all fields",
                            data
                        )
                    else:
                        self.log_test(
                            "Update Supplier - Existing",
                            False,
                            f"Update validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Update Supplier - Existing",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Update Supplier - Existing",
                    False,
                    f"Exception: {str(e)}"
                )
        
        # Test updating non-existent supplier (upsert should create it)
        new_supplier_id = str(uuid.uuid4())
        upsert_data = {
            "name": "Upserted Supplier Co.",
            "categories": ["Materials"],
            "contacts": [
                {
                    "name": "Upsert Contact",
                    "phone": "+1-555-9999",
                    "email": "upsert@supplier.com"
                }
            ],
            "address": "Upsert Address",
            "notes": "Created via upsert operation"
        }
        
        try:
            response = requests.put(
                f"{self.base_url}/suppliers/{new_supplier_id}",
                json=upsert_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('id') == new_supplier_id:
                    self.created_supplier_ids.append(new_supplier_id)
                    self.log_test(
                        "Update Supplier - Upsert New",
                        True,
                        f"Successfully created new supplier via upsert: {new_supplier_id[:8]}..."
                    )
                else:
                    self.log_test(
                        "Update Supplier - Upsert New",
                        False,
                        "Upsert didn't return expected supplier ID"
                    )
            else:
                self.log_test(
                    "Update Supplier - Upsert New",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Update Supplier - Upsert New",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 10.8: Delete Supplier
        print("\n--- Test 10.8: Delete Supplier ---")
        
        if not self.created_supplier_ids:
            self.log_test(
                "Delete Supplier",
                False,
                "No supplier IDs available for testing"
            )
        else:
            # Test deleting existing supplier
            supplier_id = self.created_supplier_ids[-1]  # Use last created supplier
            
            try:
                response = requests.delete(f"{self.base_url}/suppliers/{supplier_id}")
                
                if response.status_code == 200:
                    # Verify supplier is actually deleted
                    verify_response = requests.get(f"{self.base_url}/suppliers/{supplier_id}")
                    if verify_response.status_code == 404:
                        self.created_supplier_ids.remove(supplier_id)
                        self.log_test(
                            "Delete Supplier - Valid ID",
                            True,
                            f"Supplier {supplier_id[:8]}... deleted successfully"
                        )
                    else:
                        self.log_test(
                            "Delete Supplier - Valid ID",
                            False,
                            "Supplier still exists after deletion"
                        )
                else:
                    self.log_test(
                        "Delete Supplier - Valid ID",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Delete Supplier - Valid ID",
                    False,
                    f"Exception: {str(e)}"
                )
        
        # Test deleting non-existent supplier (should return 404)
        fake_id = str(uuid.uuid4())
        try:
            response = requests.delete(f"{self.base_url}/suppliers/{fake_id}")
            
            if response.status_code == 404:
                self.log_test(
                    "Delete Supplier - Non-existent ID",
                    True,
                    "Correctly returned 404 for non-existent supplier"
                )
            else:
                self.log_test(
                    "Delete Supplier - Non-existent ID",
                    False,
                    f"Expected 404, got HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Delete Supplier - Non-existent ID",
                False,
                f"Exception: {str(e)}"
            )

    def cleanup_test_data(self):
        """Clean up created test data"""
        print("\n=== Cleanup Test Data ===")
        
        # Cleanup templates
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
        
        # Cleanup suppliers
        for supplier_id in self.created_supplier_ids[:]:
            try:
                response = requests.delete(f"{self.base_url}/suppliers/{supplier_id}")
                if response.status_code == 200:
                    self.created_supplier_ids.remove(supplier_id)
                    print(f"✅ Cleaned up supplier: {supplier_id[:8]}...")
                else:
                    print(f"❌ Failed to cleanup supplier: {supplier_id[:8]}...")
            except Exception as e:
                print(f"❌ Exception during cleanup of {supplier_id[:8]}...: {str(e)}")
        
        # Cleanup general contractors
        for gc_id in self.created_gc_ids[:]:
            try:
                response = requests.delete(f"{self.base_url}/general-contractors/{gc_id}")
                if response.status_code == 200:
                    self.created_gc_ids.remove(gc_id)
                    print(f"✅ Cleaned up GC: {gc_id[:8]}...")
                else:
                    print(f"❌ Failed to cleanup GC: {gc_id[:8]}...")
            except Exception as e:
                print(f"❌ Exception during cleanup of {gc_id[:8]}...: {str(e)}")

    def test_gc_crud_operations(self):
        """Test General Contractor CRUD Operations"""
        print("\n=== GC CRUD Operations Tests ===")
        
        # Test 1: Create GC with all fields
        print("\n--- Test 1: Create GC (All Fields) ---")
        
        full_gc_data = {
            "name": "Elite Construction Group",
            "contacts": [
                {
                    "name": "Robert Johnson",
                    "phone": "+1-555-2001",
                    "email": "robert.johnson@eliteconstruction.com",
                    "notes": "Primary contact for large projects"
                },
                {
                    "name": "Maria Garcia", 
                    "phone": "+1-555-2002",
                    "email": "maria.garcia@eliteconstruction.com",
                    "notes": "Handles scheduling and logistics"
                }
            ],
            "address": "5678 Construction Blvd, Builder's District, TX 75001",
            "notes": "Specializes in commercial kitchen installations. Excellent track record with 15+ years experience."
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/general-contractors",
                json=full_gc_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify UUID id is generated
                if 'id' in data and len(data['id']) == 36:  # UUID length
                    self.created_gc_ids.append(data['id'])
                    
                    # Verify all fields are preserved
                    success = True
                    errors = []
                    
                    if data.get('name') != full_gc_data['name']:
                        success = False
                        errors.append(f"Name mismatch: expected '{full_gc_data['name']}', got '{data.get('name')}'")
                    
                    if len(data.get('contacts', [])) != len(full_gc_data['contacts']):
                        success = False
                        errors.append("Contacts count mismatch")
                    else:
                        # Verify contact details
                        for i, contact in enumerate(data['contacts']):
                            expected_contact = full_gc_data['contacts'][i]
                            if (contact.get('name') != expected_contact['name'] or
                                contact.get('phone') != expected_contact['phone'] or
                                contact.get('email') != expected_contact['email'] or
                                contact.get('notes') != expected_contact['notes']):
                                success = False
                                errors.append(f"Contact {i} data mismatch")
                    
                    if data.get('address') != full_gc_data['address']:
                        success = False
                        errors.append("Address mismatch")
                    
                    if data.get('notes') != full_gc_data['notes']:
                        success = False
                        errors.append("Notes mismatch")
                    
                    # Verify created_at datetime is present
                    if 'created_at' not in data:
                        success = False
                        errors.append("Missing created_at field")
                    
                    if success:
                        self.log_test(
                            "Create GC - All Fields",
                            True,
                            f"Created with ID: {data['id'][:8]}..., all fields preserved",
                            data
                        )
                    else:
                        self.log_test(
                            "Create GC - All Fields",
                            False,
                            f"Field validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Create GC - All Fields",
                        False,
                        "No valid UUID id in response"
                    )
            else:
                self.log_test(
                    "Create GC - All Fields",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Create GC - All Fields",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 2: Create GC with minimal fields (just name)
        print("\n--- Test 2: Create GC (Minimal Fields) ---")
        
        minimal_gc_data = {
            "name": "Quick Build LLC"
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/general-contractors",
                json=minimal_gc_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if 'id' in data and len(data['id']) == 36:
                    self.created_gc_ids.append(data['id'])
                    
                    # Verify minimal fields and defaults
                    success = True
                    errors = []
                    
                    if data.get('name') != minimal_gc_data['name']:
                        success = False
                        errors.append("Name mismatch")
                    
                    # Check default values
                    if data.get('contacts') != []:
                        success = False
                        errors.append("Contacts should default to empty array")
                    
                    if data.get('address') != "":
                        success = False
                        errors.append("Address should default to empty string")
                    
                    if data.get('notes') != "":
                        success = False
                        errors.append("Notes should default to empty string")
                    
                    if success:
                        self.log_test(
                            "Create GC - Minimal Fields",
                            True,
                            f"Created with ID: {data['id'][:8]}..., defaults applied correctly",
                            data
                        )
                    else:
                        self.log_test(
                            "Create GC - Minimal Fields",
                            False,
                            f"Default validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Create GC - Minimal Fields",
                        False,
                        "No valid UUID id in response"
                    )
            else:
                self.log_test(
                    "Create GC - Minimal Fields",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Create GC - Minimal Fields",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 3: Get All GCs (with alphabetical sorting)
        print("\n--- Test 3: Get All GCs (Alphabetical Sorting) ---")
        
        try:
            response = requests.get(f"{self.base_url}/general-contractors")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Check if our created GCs are in the list
                    found_gcs = 0
                    for gc in data:
                        if gc.get('id') in self.created_gc_ids:
                            found_gcs += 1
                            
                        # Verify required fields are present
                        required_fields = ['id', 'name', 'contacts', 'address', 'notes', 'created_at']
                        missing_fields = [field for field in required_fields if field not in gc]
                        
                        if missing_fields:
                            self.log_test(
                                "Get All GCs - Field Validation",
                                False,
                                f"Missing fields in GC {gc.get('id', 'unknown')}: {missing_fields}"
                            )
                            return
                    
                    # Check alphabetical sorting
                    names = [gc['name'].lower() for gc in data]
                    is_sorted = names == sorted(names)
                    
                    if is_sorted:
                        self.log_test(
                            "Get All GCs - Alphabetical Sorting",
                            True,
                            f"Retrieved {len(data)} GCs, found {found_gcs} of our created GCs, correctly sorted alphabetically",
                            {"total_count": len(data), "found_created": found_gcs, "sorted": True}
                        )
                    else:
                        self.log_test(
                            "Get All GCs - Alphabetical Sorting",
                            False,
                            f"GCs not sorted alphabetically. Names: {names[:5]}..."
                        )
                else:
                    self.log_test(
                        "Get All GCs",
                        False,
                        "Response is not a list"
                    )
            else:
                self.log_test(
                    "Get All GCs",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Get All GCs",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 4: Get Single GC by ID
        print("\n--- Test 4: Get Single GC by ID ---")
        
        if not self.created_gc_ids:
            self.log_test(
                "Get Single GC",
                False,
                "No GC IDs available for testing"
            )
        else:
            # Test with existing GC
            gc_id = self.created_gc_ids[0]
            try:
                response = requests.get(f"{self.base_url}/general-contractors/{gc_id}")
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('id') == gc_id:
                        self.log_test(
                            "Get Single GC - Valid ID",
                            True,
                            f"Retrieved GC: {data.get('name', 'Unknown')}",
                            data
                        )
                    else:
                        self.log_test(
                            "Get Single GC - Valid ID",
                            False,
                            "Returned GC ID doesn't match requested ID"
                        )
                else:
                    self.log_test(
                        "Get Single GC - Valid ID",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Get Single GC - Valid ID",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Test with non-existent ID (should return 404)
            fake_id = str(uuid.uuid4())
            try:
                response = requests.get(f"{self.base_url}/general-contractors/{fake_id}")
                
                if response.status_code == 404:
                    self.log_test(
                        "Get Single GC - Non-existent ID",
                        True,
                        "Correctly returned 404 for non-existent GC"
                    )
                else:
                    self.log_test(
                        "Get Single GC - Non-existent ID",
                        False,
                        f"Expected 404, got HTTP {response.status_code}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Get Single GC - Non-existent ID",
                    False,
                    f"Exception: {str(e)}"
                )
        
        # Test 5: Update GC
        print("\n--- Test 5: Update GC ---")
        
        if not self.created_gc_ids:
            self.log_test(
                "Update GC",
                False,
                "No GC IDs available for testing"
            )
        else:
            gc_id = self.created_gc_ids[0]
            
            # Update data
            update_data = {
                "name": "Elite Construction Group - Updated",
                "contacts": [
                    {
                        "name": "Robert Johnson",
                        "phone": "+1-555-2001",
                        "email": "robert.johnson@eliteconstruction.com",
                        "notes": "Primary contact for large projects - Updated"
                    },
                    {
                        "name": "Maria Garcia", 
                        "phone": "+1-555-2002",
                        "email": "maria.garcia@eliteconstruction.com",
                        "notes": "Handles scheduling and logistics"
                    },
                    {
                        "name": "New Contact Person",
                        "phone": "+1-555-2003",
                        "email": "new.contact@eliteconstruction.com",
                        "notes": "Additional project manager"
                    }
                ],
                "address": "5678 Construction Blvd, Builder's District, TX 75001 - Updated",
                "notes": "Specializes in commercial kitchen installations. Excellent track record with 15+ years experience. Recently expanded team."
            }
            
            try:
                response = requests.put(
                    f"{self.base_url}/general-contractors/{gc_id}",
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
                    
                    if len(data.get('contacts', [])) != len(update_data['contacts']):
                        success = False
                        errors.append(f"Contacts count mismatch: expected {len(update_data['contacts'])}, got {len(data.get('contacts', []))}")
                    
                    if data.get('address') != update_data['address']:
                        success = False
                        errors.append("Address mismatch")
                    
                    if data.get('notes') != update_data['notes']:
                        success = False
                        errors.append("Notes mismatch")
                    
                    if success:
                        self.log_test(
                            "Update GC - Existing",
                            True,
                            "GC updated successfully with all fields",
                            data
                        )
                    else:
                        self.log_test(
                            "Update GC - Existing",
                            False,
                            f"Update validation failed: {'; '.join(errors)}"
                        )
                else:
                    self.log_test(
                        "Update GC - Existing",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Update GC - Existing",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Test upsert functionality (updating non-existent GC should create it)
            new_gc_id = str(uuid.uuid4())
            upsert_data = {
                "name": "Upserted GC Company",
                "contacts": [
                    {
                        "name": "Upsert Contact",
                        "phone": "+1-555-9999",
                        "email": "upsert@example.com",
                        "notes": "Created via upsert"
                    }
                ],
                "address": "123 Upsert Street",
                "notes": "Created via upsert functionality"
            }
            
            try:
                response = requests.put(
                    f"{self.base_url}/general-contractors/{new_gc_id}",
                    json=upsert_data,
                    headers={"Content-Type": "application/json"}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('id') == new_gc_id:
                        self.created_gc_ids.append(new_gc_id)
                        self.log_test(
                            "Update GC - Upsert New",
                            True,
                            f"Successfully created new GC via upsert: {new_gc_id[:8]}..."
                        )
                    else:
                        self.log_test(
                            "Update GC - Upsert New",
                            False,
                            "Upsert didn't return expected GC ID"
                        )
                else:
                    self.log_test(
                        "Update GC - Upsert New",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Update GC - Upsert New",
                    False,
                    f"Exception: {str(e)}"
                )
        
        # Test 6: Delete GC
        print("\n--- Test 6: Delete GC ---")
        
        if not self.created_gc_ids:
            self.log_test(
                "Delete GC",
                False,
                "No GC IDs available for testing"
            )
        else:
            # Test deleting existing GC
            gc_id = self.created_gc_ids[-1]  # Use last created GC
            
            try:
                response = requests.delete(f"{self.base_url}/general-contractors/{gc_id}")
                
                if response.status_code == 200:
                    # Verify GC is actually deleted
                    verify_response = requests.get(f"{self.base_url}/general-contractors/{gc_id}")
                    if verify_response.status_code == 404:
                        self.created_gc_ids.remove(gc_id)
                        self.log_test(
                            "Delete GC - Valid ID",
                            True,
                            f"GC {gc_id[:8]}... deleted successfully"
                        )
                    else:
                        self.log_test(
                            "Delete GC - Valid ID",
                            False,
                            "GC still exists after deletion"
                        )
                else:
                    self.log_test(
                        "Delete GC - Valid ID",
                        False,
                        f"HTTP {response.status_code}: {response.text}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Delete GC - Valid ID",
                    False,
                    f"Exception: {str(e)}"
                )
            
            # Test deleting non-existent GC (should return 404)
            fake_id = str(uuid.uuid4())
            try:
                response = requests.delete(f"{self.base_url}/general-contractors/{fake_id}")
                
                if response.status_code == 404:
                    self.log_test(
                        "Delete GC - Non-existent ID",
                        True,
                        "Correctly returned 404 for non-existent GC"
                    )
                else:
                    self.log_test(
                        "Delete GC - Non-existent ID",
                        False,
                        f"Expected 404, got HTTP {response.status_code}"
                    )
                    
            except Exception as e:
                self.log_test(
                    "Delete GC - Non-existent ID",
                    False,
                    f"Exception: {str(e)}"
                )

    def test_gc_excel_import(self):
        """Test GC Excel Import Functionality"""
        print("\n=== GC Excel Import Tests ===")
        
        # Test 1: Successful import with multiple GCs and multiple contacts
        print("\n--- Test 1: Excel Import - Multiple GCs with Multiple Contacts ---")
        
        try:
            from openpyxl import Workbook
            from io import BytesIO
            
            # Create Excel file with test data
            wb = Workbook()
            ws = wb.active
            
            # Headers
            headers = ['name', 'contact_names', 'contact_phones', 'contact_emails', 'contact_notes', 'address', 'notes']
            for col, header in enumerate(headers, 1):
                ws.cell(row=1, column=col, value=header)
            
            # Test data with multiple contacts (semicolon-separated)
            test_data = [
                [
                    'Alpha Construction LLC',
                    'John Doe;Jane Smith;Bob Wilson',
                    '+1-555-1001;+1-555-1002;+1-555-1003',
                    'john.doe@alpha.com;jane.smith@alpha.com;bob.wilson@alpha.com',
                    'Project Manager;Site Supervisor;Quality Control',
                    '123 Alpha Street, Construction City, CA 90210',
                    'Specializes in commercial construction with 20+ years experience'
                ],
                [
                    'Beta Builders Inc',
                    'Sarah Johnson;Mike Chen',
                    '+1-555-2001;+1-555-2002',
                    'sarah.j@beta.com;mike.c@beta.com',
                    'Lead Contractor;Assistant Manager',
                    '456 Beta Avenue, Builder Town, TX 75001',
                    'Focus on residential and small commercial projects'
                ],
                [
                    'Gamma Construction Group',
                    'Lisa Rodriguez',
                    '+1-555-3001',
                    'lisa.r@gamma.com',
                    'General Manager',
                    '789 Gamma Boulevard, Construction District, NY 10001',
                    'Large scale commercial and industrial projects'
                ]
            ]
            
            # Add test data to Excel
            for row_idx, row_data in enumerate(test_data, 2):
                for col_idx, value in enumerate(row_data, 1):
                    ws.cell(row=row_idx, column=col_idx, value=value)
            
            # Save to BytesIO
            excel_buffer = BytesIO()
            wb.save(excel_buffer)
            excel_buffer.seek(0)
            
            # Upload the Excel file
            files = {
                'file': ('test_gcs.xlsx', excel_buffer.getvalue(), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            }
            
            response = requests.post(
                f"{self.base_url}/general-contractors/import-excel",
                files=files
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Verify import results
                success = True
                errors = []
                
                expected_added = 3  # All 3 GCs should be new
                if result.get('added', 0) != expected_added:
                    success = False
                    errors.append(f"Expected {expected_added} added, got {result.get('added', 0)}")
                
                if result.get('updated', 0) != 0:
                    success = False
                    errors.append(f"Expected 0 updated, got {result.get('updated', 0)}")
                
                if result.get('errors', []):
                    success = False
                    errors.append(f"Unexpected errors: {result.get('errors')}")
                
                if success:
                    self.log_test(
                        "Excel Import - Multiple GCs Success",
                        True,
                        f"Successfully imported {result.get('added')} GCs with multiple contacts",
                        result
                    )
                    
                    # Verify the imported GCs exist and have correct contact structure
                    verify_response = requests.get(f"{self.base_url}/general-contractors")
                    if verify_response.status_code == 200:
                        all_gcs = verify_response.json()
                        
                        # Find our imported GCs
                        imported_gc_names = ['Alpha Construction LLC', 'Beta Builders Inc', 'Gamma Construction Group']
                        found_gcs = []
                        
                        for gc in all_gcs:
                            if gc['name'] in imported_gc_names:
                                found_gcs.append(gc)
                                self.created_gc_ids.append(gc['id'])  # Track for cleanup
                        
                        if len(found_gcs) == 3:
                            # Verify contact parsing
                            alpha_gc = next((gc for gc in found_gcs if gc['name'] == 'Alpha Construction LLC'), None)
                            if alpha_gc and len(alpha_gc.get('contacts', [])) == 3:
                                first_contact = alpha_gc['contacts'][0]
                                if (first_contact.get('name') == 'John Doe' and
                                    first_contact.get('phone') == '+1-555-1001' and
                                    first_contact.get('email') == 'john.doe@alpha.com' and
                                    first_contact.get('notes') == 'Project Manager'):
                                    self.log_test(
                                        "Excel Import - Contact Parsing",
                                        True,
                                        "Multiple contacts parsed correctly from semicolon-separated format"
                                    )
                                else:
                                    self.log_test(
                                        "Excel Import - Contact Parsing",
                                        False,
                                        f"Contact parsing failed. First contact: {first_contact}"
                                    )
                            else:
                                self.log_test(
                                    "Excel Import - Contact Parsing",
                                    False,
                                    f"Alpha GC contact count: {len(alpha_gc.get('contacts', [])) if alpha_gc else 'GC not found'}"
                                )
                        else:
                            self.log_test(
                                "Excel Import - Verification",
                                False,
                                f"Expected 3 imported GCs, found {len(found_gcs)}"
                            )
                else:
                    self.log_test(
                        "Excel Import - Multiple GCs Success",
                        False,
                        f"Import validation failed: {'; '.join(errors)}"
                    )
            else:
                self.log_test(
                    "Excel Import - Multiple GCs Success",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Excel Import - Multiple GCs Success",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 2: Update existing GC via import
        print("\n--- Test 2: Excel Import - Update Existing GC ---")
        
        try:
            # Create Excel with existing GC name but updated data
            wb = Workbook()
            ws = wb.active
            
            # Headers
            headers = ['name', 'contact_names', 'contact_phones', 'contact_emails', 'contact_notes', 'address', 'notes']
            for col, header in enumerate(headers, 1):
                ws.cell(row=1, column=col, value=header)
            
            # Update Alpha Construction LLC with new data
            update_data = [
                [
                    'Alpha Construction LLC',  # Same name - should update existing
                    'John Doe Updated;New Contact Person',
                    '+1-555-1001;+1-555-1004',
                    'john.doe.updated@alpha.com;new.contact@alpha.com',
                    'Senior Project Manager;Junior Manager',
                    '123 Alpha Street Updated, Construction City, CA 90210',
                    'Updated: Specializes in commercial construction with 25+ years experience'
                ]
            ]
            
            # Add update data to Excel
            for row_idx, row_data in enumerate(update_data, 2):
                for col_idx, value in enumerate(row_data, 1):
                    ws.cell(row=row_idx, column=col_idx, value=value)
            
            # Save to BytesIO
            excel_buffer = BytesIO()
            wb.save(excel_buffer)
            excel_buffer.seek(0)
            
            # Upload the Excel file
            files = {
                'file': ('update_gcs.xlsx', excel_buffer.getvalue(), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            }
            
            response = requests.post(
                f"{self.base_url}/general-contractors/import-excel",
                files=files
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Verify update results
                success = True
                errors = []
                
                if result.get('added', 0) != 0:
                    success = False
                    errors.append(f"Expected 0 added, got {result.get('added', 0)}")
                
                if result.get('updated', 0) != 1:
                    success = False
                    errors.append(f"Expected 1 updated, got {result.get('updated', 0)}")
                
                if result.get('errors', []):
                    success = False
                    errors.append(f"Unexpected errors: {result.get('errors')}")
                
                if success:
                    self.log_test(
                        "Excel Import - Update Logic",
                        True,
                        f"Successfully updated existing GC: {result.get('updated')} updated",
                        result
                    )
                    
                    # Verify the update was applied
                    verify_response = requests.get(f"{self.base_url}/general-contractors")
                    if verify_response.status_code == 200:
                        all_gcs = verify_response.json()
                        alpha_gc = next((gc for gc in all_gcs if gc['name'] == 'Alpha Construction LLC'), None)
                        
                        if alpha_gc:
                            if (alpha_gc.get('address') == '123 Alpha Street Updated, Construction City, CA 90210' and
                                'Updated:' in alpha_gc.get('notes', '') and
                                len(alpha_gc.get('contacts', [])) == 2):
                                self.log_test(
                                    "Excel Import - Update Verification",
                                    True,
                                    "GC data successfully updated via import"
                                )
                            else:
                                self.log_test(
                                    "Excel Import - Update Verification",
                                    False,
                                    f"Update not applied correctly. Address: {alpha_gc.get('address')}, Contacts: {len(alpha_gc.get('contacts', []))}"
                                )
                        else:
                            self.log_test(
                                "Excel Import - Update Verification",
                                False,
                                "Alpha Construction LLC not found after update"
                            )
                else:
                    self.log_test(
                        "Excel Import - Update Logic",
                        False,
                        f"Update validation failed: {'; '.join(errors)}"
                    )
            else:
                self.log_test(
                    "Excel Import - Update Logic",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Excel Import - Update Logic",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 3: Error handling for missing required fields
        print("\n--- Test 3: Excel Import - Error Handling ---")
        
        try:
            # Create Excel with missing required field (name)
            wb = Workbook()
            ws = wb.active
            
            # Headers
            headers = ['name', 'contact_names', 'contact_phones', 'contact_emails', 'contact_notes', 'address', 'notes']
            for col, header in enumerate(headers, 1):
                ws.cell(row=1, column=col, value=header)
            
            # Test data with missing name (should cause error)
            error_data = [
                [
                    '',  # Empty name - should cause error
                    'Contact Name',
                    '+1-555-0000',
                    'contact@example.com',
                    'Test contact',
                    '123 Test Street',
                    'Test notes'
                ],
                [
                    'Valid GC Name',  # This should succeed
                    'Valid Contact',
                    '+1-555-0001',
                    'valid@example.com',
                    'Valid contact',
                    '456 Valid Street',
                    'Valid notes'
                ]
            ]
            
            # Add test data to Excel
            for row_idx, row_data in enumerate(error_data, 2):
                for col_idx, value in enumerate(row_data, 1):
                    ws.cell(row=row_idx, column=col_idx, value=value)
            
            # Save to BytesIO
            excel_buffer = BytesIO()
            wb.save(excel_buffer)
            excel_buffer.seek(0)
            
            # Upload the Excel file
            files = {
                'file': ('error_test_gcs.xlsx', excel_buffer.getvalue(), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            }
            
            response = requests.post(
                f"{self.base_url}/general-contractors/import-excel",
                files=files
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Verify error handling
                success = True
                errors = []
                
                if result.get('added', 0) != 1:  # Only valid GC should be added
                    success = False
                    errors.append(f"Expected 1 added, got {result.get('added', 0)}")
                
                if not result.get('errors', []):  # Should have errors for missing name
                    success = False
                    errors.append("Expected errors for missing name, but got none")
                elif len(result.get('errors', [])) != 1:
                    success = False
                    errors.append(f"Expected 1 error, got {len(result.get('errors', []))}")
                
                if success:
                    self.log_test(
                        "Excel Import - Error Handling",
                        True,
                        f"Correctly handled errors: {result.get('errors')}",
                        result
                    )
                    
                    # Track the successfully created GC for cleanup
                    verify_response = requests.get(f"{self.base_url}/general-contractors")
                    if verify_response.status_code == 200:
                        all_gcs = verify_response.json()
                        valid_gc = next((gc for gc in all_gcs if gc['name'] == 'Valid GC Name'), None)
                        if valid_gc:
                            self.created_gc_ids.append(valid_gc['id'])
                else:
                    self.log_test(
                        "Excel Import - Error Handling",
                        False,
                        f"Error handling validation failed: {'; '.join(errors)}"
                    )
            else:
                self.log_test(
                    "Excel Import - Error Handling",
                    False,
                    f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Excel Import - Error Handling",
                False,
                f"Exception: {str(e)}"
            )
        
        # Test 4: Invalid file format
        print("\n--- Test 4: Excel Import - Invalid File Format ---")
        
        try:
            # Try to upload a non-Excel file
            files = {
                'file': ('test.txt', b'This is not an Excel file', 'text/plain')
            }
            
            response = requests.post(
                f"{self.base_url}/general-contractors/import-excel",
                files=files
            )
            
            if response.status_code == 400:
                self.log_test(
                    "Excel Import - Invalid File Format",
                    True,
                    "Correctly rejected non-Excel file with 400 error"
                )
            else:
                self.log_test(
                    "Excel Import - Invalid File Format",
                    False,
                    f"Expected 400 for invalid file, got HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Excel Import - Invalid File Format",
                False,
                f"Exception: {str(e)}"
            )
    
    def run_all_tests(self):
        """Run all tests in sequence"""
        print(f"🚀 Starting Backend API Tests (Templates, Suppliers, General Contractors)")
        print(f"Backend URL: {self.base_url}")
        print("=" * 80)
        
        # Run tests in order
        self.test_create_template_quick_create()
        self.test_get_all_templates()
        self.test_get_single_template()
        self.test_update_template_full_edit()
        self.test_delete_template()
        self.test_edge_cases()
        self.test_copy_component_template()
        self.test_copy_component_and_part()
        self.test_supplier_crud_operations()
        self.test_gc_crud_operations()
        self.test_gc_excel_import()
        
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
        if self.created_template_ids or self.created_supplier_ids or self.created_gc_ids:
            self.cleanup_test_data()
        
        return passed == total

if __name__ == "__main__":
    tester = ComponentTemplateAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)
#!/usr/bin/env python3
"""
GC (General Contractor) Backend API Testing
Tests all CRUD operations and Excel import functionality for General Contractors
"""

import requests
import json
import uuid
import os
from datetime import datetime
import sys

# Backend URL from environment
BACKEND_URL = os.environ.get('BACKEND_URL', 'https://kitchenworks.preview.emergentagent.com/api')

class GCAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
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

    def cleanup_test_data(self):
        """Clean up test data"""
        print("\n🧹 Cleaning up test data...")
        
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

    def run_all_tests(self):
        """Run all GC tests in sequence"""
        print(f"🚀 Starting GC (General Contractor) API Tests")
        print(f"Backend URL: {self.base_url}")
        print("=" * 80)
        
        # Run tests in order
        self.test_gc_crud_operations()
        self.test_gc_excel_import()
        
        # Summary
        print("\n" + "=" * 80)
        print("📊 GC TEST SUMMARY")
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
        if self.created_gc_ids:
            self.cleanup_test_data()
        
        return passed, total, failed_tests

def main():
    """Main function to run GC tests"""
    tester = GCAPITester()
    passed, total, failed_tests = tester.run_all_tests()
    
    # Exit with appropriate code
    if failed_tests:
        print(f"\n❌ {len(failed_tests)} tests failed")
        sys.exit(1)
    else:
        print(f"\n✅ All {total} tests passed!")
        sys.exit(0)

if __name__ == "__main__":
    main()
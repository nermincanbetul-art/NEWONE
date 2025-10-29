from fastapi import FastAPI, APIRouter, HTTPException, File, UploadFile
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import csv
import io
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors as reportlab_colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class Material(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    colors: List[str] = []  # Renk seçenekleri (örn: ["Beyaz", "Siyah", "Gri"])
    brand: str
    supplier: str
    unit_price: float
    unit_type: str  # sqft, sheet, metre, feet
    sheet_size: Optional[float] = None  # sqft per sheet (e.g., 4'x8' = 32 sqft)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MaterialCreate(BaseModel):
    name: str
    colors: List[str] = []
    brand: str
    supplier: str
    unit_price: float
    unit_type: str
    sheet_size: Optional[float] = None
    unit_type: str

class Hardware(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    colors: List[str] = []  # Renk seçenekleri
    brand: str
    unit_type: str  # adet, set
    unit_price: float
    supplier: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HardwareCreate(BaseModel):
    name: str
    colors: List[str] = []
    brand: str
    unit_type: str
    unit_price: float
    supplier: str

class Covering(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    colors: List[str] = []
    brand: str
    supplier: str
    unit_price: float
    unit_type: str  # sqft, metre, feet
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CoveringCreate(BaseModel):
    name: str
    colors: List[str] = []
    brand: str
    supplier: str
    unit_price: float
    unit_type: str

class Finish(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    colors: List[str] = []
    brand: str
    supplier: str
    unit_price: float
    unit_type: str  # sqft, litre
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FinishCreate(BaseModel):
    name: str
    colors: List[str] = []
    brand: str
    supplier: str
    unit_price: float
    unit_type: str

# Supplier Management
class SupplierContact(BaseModel):
    name: str = ""
    phone: str = ""
    email: str = ""
    notes: str = ""  # Kişiye özel notlar

class Supplier(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    categories: List[str] = []  # Materials, Hardware, Coverings, Finishes
    contacts: List[SupplierContact] = []
    address: str = ""
    notes: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SupplierCreate(BaseModel):
    name: str
    categories: List[str] = []
    contacts: List[SupplierContact] = []
    address: str = ""
    notes: str = ""

class GCContact(BaseModel):
    name: str
    phone: str = ""
    email: str = ""
    notes: str = ""

class GeneralContractor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    contacts: List[GCContact] = []
    address: str = ""
    notes: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GeneralContractorCreate(BaseModel):
    name: str
    contacts: List[GCContact] = []
    address: str = ""
    notes: str = ""

class SubPart(BaseModel):
    name: str  # side, back, bottom, front, etc.
    quantity: int
    sqft: float
    material_id: str
    material_name: str
    covering_id: Optional[str] = None  # Optional covering
    covering_name: Optional[str] = None
    covering_sqft: float = 0  # sqft × 2 if covering selected
    covering_edge_length_feet: float = 0  # Only for PVC Edge type
    finish_id: Optional[str] = None  # Optional finish
    finish_name: Optional[str] = None
    finish_sqft: float = 0  # sqft × 2 if finish selected

class SelectedCovering(BaseModel):
    covering_id: str
    covering_name: str
    sqft: float  # Always material sqft × 2
    edge_length_feet: float = 0  # Only for PVC Edge type coverings

class SelectedFinish(BaseModel):
    finish_id: str
    finish_name: str
    sqft: float  # Always material sqft × 2

class ComponentPart(BaseModel):
    part_category: str  # box, door, drawer, shelf, countertop
    dimensions: Dict[str, float]  # height, width, depth
    has_paint: bool = False
    paint_material_id: Optional[str] = None
    paint_material_name: Optional[str] = None
    paint_sqft: float = 0
    sub_parts: List[SubPart] = []

class ComponentHardware(BaseModel):
    hardware_id: str
    hardware_name: str
    quantity_per_unit: int  # per door/drawer
    multiplier_field: str  # 'doors', 'shelves'

class Component(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    parts: List[ComponentPart]
    hardware_list: List[ComponentHardware]
    production_hours: float
    assembly_hours: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Component Template (reusable component library)
class ComponentTemplate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str = ""
    parts: List[ComponentPart]
    hardware_list: List[ComponentHardware]
    production_hours: float
    assembly_hours: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ComponentTemplateCreate(BaseModel):
    name: str
    description: str = ""
    parts: List[ComponentPart]
    hardware_list: List[ComponentHardware]
    production_hours: float
    assembly_hours: float

class WorkItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    quantity: int  # adet sayısı
    components: List[Component]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    work_items: List[WorkItem]
    production_hourly_rate: float = 0  # Üretim saatlik ücreti ($/saat)
    assembly_hourly_rate: float = 0  # Montaj saatlik ücreti ($/saat)
    closing_date: Optional[str] = None  # İhale kapanış tarihi
    bidders: Optional[str] = None  # Teklif veren firmalar
    architect: Optional[str] = None  # Mimar
    location: Optional[str] = None  # Konum
    bid_percentages: Dict[str, float] = {
        'escalation_overhead': 2.0,
        'logistics_management': 13.0,
        'warranty': 2.0,
        'markup_profit': 20.0
    }
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProjectCreate(BaseModel):
    name: str
    description: str
    closing_date: Optional[str] = None
    bidders: Optional[str] = None
    architect: Optional[str] = None
    location: Optional[str] = None

class CustomLabourItem(BaseModel):
    name: str
    time: float = 0
    unit: str = 'Hrs'  # Hrs, Month, Days
    rate: float = 0

class BidReport(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    revision_number: int  # R1, R2, R3...
    
    # Calculated costs from project
    material_cost: float
    coverings_cost: float
    finishes_cost: float
    hardware_cost: float
    shop_labour_time: float
    shop_labour_cost: float
    installation_labour_time: float
    installation_labour_cost: float
    
    # Custom labour items
    custom_labour_items: List[CustomLabourItem] = []
    
    # Percentages (editable)
    escalation_overhead_percent: float = 2.0
    logistics_management_percent: float = 13.0
    warranty_percent: float = 2.0
    markup_profit_percent: float = 20.0
    
    # Calculated totals
    subtotal: float  # Material + Labour
    escalation_overhead: float
    logistics_management: float
    warranty: float
    project_cost: float  # After adding percentages
    total: float  # After markup
    profit: float
    
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BidReportCreate(BaseModel):
    project_id: str
    material_cost: float
    coverings_cost: float
    finishes_cost: float
    hardware_cost: float
    shop_labour_time: float
    shop_labour_cost: float
    installation_labour_time: float
    installation_labour_cost: float
    custom_labour_items: List[CustomLabourItem] = []
    escalation_overhead_percent: float = 2.0
    logistics_management_percent: float = 13.0
    warranty_percent: float = 2.0
    markup_profit_percent: float = 20.0

# Time Calculation System Models
class TimeCalculationCoefficients(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    
    # Fabrication (Production) coefficients
    fab_length_coef: float = 0.5  # hours per foot
    fab_width_coef: float = 0.3
    fab_height_coef: float = 0.2
    fab_base_time: float = 0.5  # base setup time
    
    # Fabrication complexity multipliers by part category
    fab_complexity: Dict[str, float] = {
        "box": 1.0,
        "door": 0.8,
        "drawer": 1.2,
        "shelf": 0.6,
        "countertop": 1.5
    }
    
    # Material type multipliers (heavy materials take longer)
    fab_material_multiplier: Dict[str, float] = {}  # material_id: multiplier
    
    # Installation (Assembly) coefficients
    inst_length_coef: float = 0.3
    inst_width_coef: float = 0.2
    inst_height_coef: float = 0.25
    inst_base_time: float = 0.3
    
    # Installation complexity multipliers by part category
    inst_complexity: Dict[str, float] = {
        "box": 1.0,
        "door": 0.7,
        "drawer": 1.1,
        "shelf": 0.5,
        "countertop": 1.3
    }
    
    # Site condition multipliers
    site_conditions: Dict[str, float] = {
        "normal": 1.0,
        "difficult": 1.5,
        "complex": 2.0
    }
    
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TimeCalculationCoefficientsUpdate(BaseModel):
    fab_length_coef: Optional[float] = None
    fab_width_coef: Optional[float] = None
    fab_height_coef: Optional[float] = None
    fab_base_time: Optional[float] = None
    fab_complexity: Optional[Dict[str, float]] = None
    fab_material_multiplier: Optional[Dict[str, float]] = None
    inst_length_coef: Optional[float] = None
    inst_width_coef: Optional[float] = None
    inst_height_coef: Optional[float] = None
    inst_base_time: Optional[float] = None
    inst_complexity: Optional[Dict[str, float]] = None
    site_conditions: Optional[Dict[str, float]] = None

# Material endpoints
@api_router.post("/materials", response_model=Material)
async def create_material(material: MaterialCreate):
    mat_obj = Material(**material.model_dump())
    doc = mat_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.materials.insert_one(doc)
    return mat_obj

@api_router.get("/materials", response_model=List[Material])
async def get_materials():
    materials = await db.materials.find({}, {"_id": 0}).to_list(1000)
    for mat in materials:
        if isinstance(mat['created_at'], str):
            mat['created_at'] = datetime.fromisoformat(mat['created_at'])
    return materials

@api_router.put("/materials/{material_id}", response_model=Material)
async def update_material(material_id: str, material: MaterialCreate):
    mat_obj = Material(id=material_id, **material.model_dump())
    doc = mat_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.materials.replace_one({"id": material_id}, doc, upsert=True)
    return mat_obj

@api_router.delete("/materials/{material_id}")
async def delete_material(material_id: str):
    result = await db.materials.delete_one({"id": material_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Material not found")
    return {"message": "Material deleted"}

@api_router.post("/materials/csv-import")
async def import_materials_csv(file: UploadFile = File(...)):
    if not file.filename.endswith(('.csv', '.xlsx')):
        raise HTTPException(status_code=400, detail="File must be CSV or XLSX")
    
    content = await file.read()
    
    added = 0
    updated = 0
    errors = []
    
    try:
        if file.filename.endswith('.xlsx'):
            # Excel import
            from openpyxl import load_workbook
            wb = load_workbook(filename=BytesIO(content))
            ws = wb.active
            
            # Get headers from first row
            headers = [cell.value for cell in ws[1]]
            
            for row_num, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
                try:
                    row_data = dict(zip(headers, row))
                    
                    name = str(row_data.get('name', '')).strip()
                    brand = str(row_data.get('brand', '')).strip()
                    supplier = str(row_data.get('supplier', '')).strip()
                    
                    if not name or not brand or not supplier:
                        errors.append(f"Row {row_num}: Missing required fields")
                        continue
                    
                    existing = await db.materials.find_one({
                        "name": name,
                        "brand": brand,
                        "supplier": supplier
                    })
                    
                    colors_str = str(row_data.get('colors', '')).strip()
                    colors = [c.strip() for c in colors_str.split(',') if c.strip()] if colors_str else []
                    
                    material_data = {
                        "name": name,
                        "brand": brand,
                        "supplier": supplier,
                        "unit_price": float(row_data.get('unit_price', 0)),
                        "unit_type": str(row_data.get('unit_type', 'sqft')).strip(),
                        "colors": colors,
                        "sheet_size": str(row_data.get('sheet_size', '')).strip()
                    }
                    
                    if existing:
                        await db.materials.update_one(
                            {"id": existing['id']},
                            {"$set": material_data}
                        )
                        updated += 1
                    else:
                        material_data['id'] = str(uuid.uuid4())
                        material_data['created_at'] = datetime.now(timezone.utc).isoformat()
                        await db.materials.insert_one(material_data)
                        added += 1
                        
                except Exception as e:
                    errors.append(f"Row {row_num}: {str(e)}")
        else:
            # CSV import
            decoded = content.decode('utf-8-sig')
            csv_reader = csv.DictReader(io.StringIO(decoded))
            
            for row_num, row in enumerate(csv_reader, start=2):
                try:
                    name = row.get('name', '').strip()
                    brand = row.get('brand', '').strip()
                    supplier = row.get('supplier', '').strip()
                    
                    if not name or not brand or not supplier:
                        errors.append(f"Row {row_num}: Missing required fields")
                        continue
                    
                    existing = await db.materials.find_one({
                        "name": name,
                        "brand": brand,
                        "supplier": supplier
                    })
                    
                    colors_str = row.get('colors', '').strip()
                    colors = [c.strip() for c in colors_str.split(',') if c.strip()] if colors_str else []
                    
                    material_data = {
                        "name": name,
                        "brand": brand,
                        "supplier": supplier,
                        "unit_price": float(row.get('unit_price', 0)),
                        "unit_type": row.get('unit_type', 'sqft').strip(),
                        "colors": colors,
                        "sheet_size": row.get('sheet_size', '').strip()
                    }
                    
                    if existing:
                        await db.materials.update_one(
                            {"id": existing['id']},
                            {"$set": material_data}
                        )
                        updated += 1
                    else:
                        material_data['id'] = str(uuid.uuid4())
                        material_data['created_at'] = datetime.now(timezone.utc).isoformat()
                        await db.materials.insert_one(material_data)
                        added += 1
                        
                except Exception as e:
                    errors.append(f"Row {row_num}: {str(e)}")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File processing error: {str(e)}")
    
    return {
        "added": added,
        "updated": updated,
        "errors": errors,
        "total_processed": added + updated
    }

# Hardware endpoints
@api_router.post("/hardware", response_model=Hardware)
async def create_hardware(hardware: HardwareCreate):
    hw_obj = Hardware(**hardware.model_dump())
    doc = hw_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.hardware.insert_one(doc)
    return hw_obj

@api_router.get("/hardware", response_model=List[Hardware])
async def get_hardware():
    hardware = await db.hardware.find({}, {"_id": 0}).to_list(1000)
    for hw in hardware:
        if isinstance(hw['created_at'], str):
            hw['created_at'] = datetime.fromisoformat(hw['created_at'])
    return hardware

@api_router.put("/hardware/{hardware_id}", response_model=Hardware)
async def update_hardware(hardware_id: str, hardware: HardwareCreate):
    hw_obj = Hardware(id=hardware_id, **hardware.model_dump())
    doc = hw_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.hardware.replace_one({"id": hardware_id}, doc, upsert=True)
    return hw_obj

@api_router.delete("/hardware/{hardware_id}")
async def delete_hardware(hardware_id: str):
    result = await db.hardware.delete_one({"id": hardware_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Hardware not found")
    return {"message": "Hardware deleted"}

@api_router.post("/hardware/csv-import")
async def import_hardware_csv(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be CSV")
    
    content = await file.read()
    decoded = content.decode('utf-8-sig')
    csv_reader = csv.DictReader(io.StringIO(decoded))
    
    added = 0
    updated = 0
    errors = []
    
    for row_num, row in enumerate(csv_reader, start=2):
        try:
            name = row.get('name', '').strip()
            brand = row.get('brand', '').strip()
            supplier = row.get('supplier', '').strip()
            
            if not name or not brand or not supplier:
                errors.append(f"Row {row_num}: Missing required fields")
                continue
            
            existing = await db.hardware.find_one({
                "name": name,
                "brand": brand,
                "supplier": supplier
            })
            
            colors_str = row.get('colors', '').strip()
            colors = [c.strip() for c in colors_str.split(',') if c.strip()] if colors_str else []
            
            hardware_data = {
                "name": name,
                "brand": brand,
                "supplier": supplier,
                "unit_price": float(row.get('unit_price', 0)),
                "unit_type": row.get('unit_type', 'adet').strip(),
                "colors": colors
            }
            
            if existing:
                await db.hardware.update_one(
                    {"id": existing['id']},
                    {"$set": hardware_data}
                )
                updated += 1
            else:
                hardware_data['id'] = str(uuid.uuid4())
                hardware_data['created_at'] = datetime.now(timezone.utc).isoformat()
                await db.hardware.insert_one(hardware_data)
                added += 1
                
        except Exception as e:
            errors.append(f"Row {row_num}: {str(e)}")
    
    return {
        "added": added,
        "updated": updated,
        "errors": errors,
        "total_processed": added + updated
    }

# Covering endpoints
@api_router.post("/coverings", response_model=Covering)
async def create_covering(covering: CoveringCreate):
    cov_obj = Covering(**covering.model_dump())
    doc = cov_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.coverings.insert_one(doc)
    return cov_obj

@api_router.get("/coverings", response_model=List[Covering])
async def get_coverings():
    coverings = await db.coverings.find({}, {"_id": 0}).to_list(1000)
    for covering in coverings:
        if isinstance(covering['created_at'], str):
            covering['created_at'] = datetime.fromisoformat(covering['created_at'])
    return coverings

@api_router.get("/coverings/{covering_id}", response_model=Covering)
async def get_covering(covering_id: str):
    covering = await db.coverings.find_one({"id": covering_id}, {"_id": 0})
    if not covering:
        raise HTTPException(status_code=404, detail="Covering not found")
    if isinstance(covering['created_at'], str):
        covering['created_at'] = datetime.fromisoformat(covering['created_at'])
    return covering

@api_router.put("/coverings/{covering_id}", response_model=Covering)
async def update_covering(covering_id: str, covering: CoveringCreate):
    cov_obj = Covering(id=covering_id, **covering.model_dump())
    doc = cov_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.coverings.replace_one({"id": covering_id}, doc, upsert=True)
    return cov_obj

@api_router.delete("/coverings/{covering_id}")
async def delete_covering(covering_id: str):
    result = await db.coverings.delete_one({"id": covering_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Covering not found")
    return {"message": "Covering deleted"}

@api_router.post("/coverings/csv-import")
async def import_coverings_csv(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be CSV")
    
    content = await file.read()
    decoded = content.decode('utf-8-sig')
    csv_reader = csv.DictReader(io.StringIO(decoded))
    
    added = 0
    updated = 0
    errors = []
    
    for row_num, row in enumerate(csv_reader, start=2):
        try:
            name = row.get('name', '').strip()
            brand = row.get('brand', '').strip()
            supplier = row.get('supplier', '').strip()
            
            if not name or not brand or not supplier:
                errors.append(f"Row {row_num}: Missing required fields")
                continue
            
            existing = await db.coverings.find_one({
                "name": name,
                "brand": brand,
                "supplier": supplier
            })
            
            colors_str = row.get('colors', '').strip()
            colors = [c.strip() for c in colors_str.split(',') if c.strip()] if colors_str else []
            
            covering_data = {
                "name": name,
                "brand": brand,
                "supplier": supplier,
                "unit_price": float(row.get('unit_price', 0)),
                "unit_type": row.get('unit_type', 'sqft').strip(),
                "colors": colors
            }
            
            if existing:
                await db.coverings.update_one(
                    {"id": existing['id']},
                    {"$set": covering_data}
                )
                updated += 1
            else:
                covering_data['id'] = str(uuid.uuid4())
                covering_data['created_at'] = datetime.now(timezone.utc).isoformat()
                await db.coverings.insert_one(covering_data)
                added += 1
                
        except Exception as e:
            errors.append(f"Row {row_num}: {str(e)}")
    
    return {
        "added": added,
        "updated": updated,
        "errors": errors,
        "total_processed": added + updated
    }

# Finish endpoints
@api_router.post("/finishes", response_model=Finish)
async def create_finish(finish: FinishCreate):
    fin_obj = Finish(**finish.model_dump())
    doc = fin_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.finishes.insert_one(doc)
    return fin_obj

@api_router.get("/finishes", response_model=List[Finish])
async def get_finishes():
    finishes = await db.finishes.find({}, {"_id": 0}).to_list(1000)
    for finish in finishes:
        if isinstance(finish['created_at'], str):
            finish['created_at'] = datetime.fromisoformat(finish['created_at'])
    return finishes

@api_router.get("/finishes/{finish_id}", response_model=Finish)
async def get_finish(finish_id: str):
    finish = await db.finishes.find_one({"id": finish_id}, {"_id": 0})
    if not finish:
        raise HTTPException(status_code=404, detail="Finish not found")
    if isinstance(finish['created_at'], str):
        finish['created_at'] = datetime.fromisoformat(finish['created_at'])
    return finish

@api_router.put("/finishes/{finish_id}", response_model=Finish)
async def update_finish(finish_id: str, finish: FinishCreate):
    fin_obj = Finish(id=finish_id, **finish.model_dump())
    doc = fin_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.finishes.replace_one({"id": finish_id}, doc, upsert=True)
    return fin_obj

@api_router.delete("/finishes/{finish_id}")
async def delete_finish(finish_id: str):
    result = await db.finishes.delete_one({"id": finish_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Finish not found")
    return {"message": "Finish deleted"}

@api_router.post("/finishes/csv-import")
async def import_finishes_csv(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be CSV")
    
    content = await file.read()
    decoded = content.decode('utf-8-sig')
    csv_reader = csv.DictReader(io.StringIO(decoded))
    
    added = 0
    updated = 0
    errors = []
    
    for row_num, row in enumerate(csv_reader, start=2):
        try:
            name = row.get('name', '').strip()
            brand = row.get('brand', '').strip()
            supplier = row.get('supplier', '').strip()
            
            if not name or not brand or not supplier:
                errors.append(f"Row {row_num}: Missing required fields")
                continue
            
            existing = await db.finishes.find_one({
                "name": name,
                "brand": brand,
                "supplier": supplier
            })
            
            colors_str = row.get('colors', '').strip()
            colors = [c.strip() for c in colors_str.split(',') if c.strip()] if colors_str else []
            
            finish_data = {
                "name": name,
                "brand": brand,
                "supplier": supplier,
                "unit_price": float(row.get('unit_price', 0)),
                "unit_type": row.get('unit_type', 'sqft').strip(),
                "colors": colors
            }
            
            if existing:
                await db.finishes.update_one(
                    {"id": existing['id']},
                    {"$set": finish_data}
                )
                updated += 1
            else:
                finish_data['id'] = str(uuid.uuid4())
                finish_data['created_at'] = datetime.now(timezone.utc).isoformat()
                await db.finishes.insert_one(finish_data)
                added += 1
                
        except Exception as e:
            errors.append(f"Row {row_num}: {str(e)}")
    
    return {
        "added": added,
        "updated": updated,
        "errors": errors,
        "total_processed": added + updated
    }

# Supplier endpoints
@api_router.post("/suppliers", response_model=Supplier)
async def create_supplier(supplier: SupplierCreate):
    supplier_obj = Supplier(**supplier.model_dump())
    doc = supplier_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.suppliers.insert_one(doc)
    return supplier_obj

@api_router.get("/suppliers", response_model=List[Supplier])
async def get_suppliers():
    suppliers = await db.suppliers.find({}, {"_id": 0}).to_list(1000)
    for supplier in suppliers:
        if isinstance(supplier['created_at'], str):
            supplier['created_at'] = datetime.fromisoformat(supplier['created_at'])
    return suppliers

@api_router.get("/suppliers/{supplier_id}", response_model=Supplier)
async def get_supplier(supplier_id: str):
    supplier = await db.suppliers.find_one({"id": supplier_id}, {"_id": 0})
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    if isinstance(supplier['created_at'], str):
        supplier['created_at'] = datetime.fromisoformat(supplier['created_at'])
    return supplier

@api_router.put("/suppliers/{supplier_id}", response_model=Supplier)
async def update_supplier(supplier_id: str, supplier: SupplierCreate):
    supplier_obj = Supplier(id=supplier_id, **supplier.model_dump())
    doc = supplier_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.suppliers.replace_one({"id": supplier_id}, doc, upsert=True)
    return supplier_obj

@api_router.delete("/suppliers/{supplier_id}")
async def delete_supplier(supplier_id: str):
    result = await db.suppliers.delete_one({"id": supplier_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return {"message": "Supplier deleted"}

# General Contractors endpoints
@api_router.post("/general-contractors", response_model=GeneralContractor)
async def create_general_contractor(gc: GeneralContractorCreate):
    gc_obj = GeneralContractor(**gc.model_dump())
    doc = gc_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.general_contractors.insert_one(doc)
    return gc_obj

@api_router.get("/general-contractors", response_model=List[GeneralContractor])
async def get_general_contractors():
    gcs = await db.general_contractors.find({}, {"_id": 0}).to_list(1000)
    for gc in gcs:
        if isinstance(gc['created_at'], str):
            gc['created_at'] = datetime.fromisoformat(gc['created_at'])
    # Sort alphabetically by name
    gcs.sort(key=lambda x: x['name'].lower())
    return gcs

@api_router.get("/general-contractors/{gc_id}", response_model=GeneralContractor)
async def get_general_contractor(gc_id: str):
    gc = await db.general_contractors.find_one({"id": gc_id}, {"_id": 0})
    if not gc:
        raise HTTPException(status_code=404, detail="General Contractor not found")
    if isinstance(gc['created_at'], str):
        gc['created_at'] = datetime.fromisoformat(gc['created_at'])
    return gc

@api_router.put("/general-contractors/{gc_id}", response_model=GeneralContractor)
async def update_general_contractor(gc_id: str, gc: GeneralContractorCreate):
    gc_obj = GeneralContractor(id=gc_id, **gc.model_dump())
    doc = gc_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.general_contractors.replace_one({"id": gc_id}, doc, upsert=True)
    return gc_obj

@api_router.delete("/general-contractors/{gc_id}")
async def delete_general_contractor(gc_id: str):
    result = await db.general_contractors.delete_one({"id": gc_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="General Contractor not found")
    return {"message": "General Contractor deleted"}

# General Contractors Excel Import/Export
@api_router.post("/general-contractors/import-excel")
async def import_general_contractors_excel(file: UploadFile = File(...)):
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="File must be Excel format (.xlsx or .xls)")
    
    content = await file.read()
    added = 0
    updated = 0
    errors = []
    
    try:
        from openpyxl import load_workbook
        wb = load_workbook(filename=BytesIO(content))
        ws = wb.active
        
        headers = [cell.value for cell in ws[1]]
        
        for row_num, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
            try:
                row_data = dict(zip(headers, row))
                
                name = str(row_data.get('name', '')).strip()
                if not name:
                    errors.append(f"Row {row_num}: Missing name")
                    continue
                
                # Check if GC already exists by name
                existing = await db.general_contractors.find_one({"name": name})
                
                # Parse contacts
                contacts = []
                contact_names = str(row_data.get('contact_names', '')).strip()
                contact_phones = str(row_data.get('contact_phones', '')).strip()
                contact_emails = str(row_data.get('contact_emails', '')).strip()
                contact_notes = str(row_data.get('contact_notes', '')).strip()
                
                if contact_names:
                    names_list = [n.strip() for n in contact_names.split(';') if n.strip()]
                    phones_list = [p.strip() for p in contact_phones.split(';')] if contact_phones else []
                    emails_list = [e.strip() for e in contact_emails.split(';')] if contact_emails else []
                    notes_list = [n.strip() for n in contact_notes.split(';')] if contact_notes else []
                    
                    for i, contact_name in enumerate(names_list):
                        contacts.append({
                            "name": contact_name,
                            "phone": phones_list[i] if i < len(phones_list) else "",
                            "email": emails_list[i] if i < len(emails_list) else "",
                            "notes": notes_list[i] if i < len(notes_list) else ""
                        })
                
                gc_data = {
                    "name": name,
                    "contacts": contacts,
                    "address": str(row_data.get('address', '')).strip(),
                    "notes": str(row_data.get('notes', '')).strip()
                }
                
                if existing:
                    await db.general_contractors.update_one(
                        {"id": existing['id']},
                        {"$set": gc_data}
                    )
                    updated += 1
                else:
                    gc_data['id'] = str(uuid.uuid4())
                    gc_data['created_at'] = datetime.now(timezone.utc).isoformat()
                    await db.general_contractors.insert_one(gc_data)
                    added += 1
                    
            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")
                
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")
    
    return {
        "added": added,
        "updated": updated,
        "errors": errors
    }

# Bid Report endpoints
@api_router.post("/bid-reports", response_model=BidReport)
async def create_bid_report(report: BidReportCreate):
    # Get latest revision number for this project
    existing_reports = await db.bid_reports.find({"project_id": report.project_id}, {"_id": 0}).to_list(1000)
    revision_number = len(existing_reports) + 1
    
    # Calculate totals
    material_total = report.material_cost + report.coverings_cost + report.finishes_cost + report.hardware_cost
    labour_total = report.shop_labour_cost + report.installation_labour_cost
    
    # Add custom labour costs
    for item in report.custom_labour_items:
        labour_total += item.time * item.rate
    
    subtotal = material_total + labour_total
    
    # Calculate percentages
    escalation_overhead = subtotal * (report.escalation_overhead_percent / 100)
    logistics_management = subtotal * (report.logistics_management_percent / 100)
    warranty = subtotal * (report.warranty_percent / 100)
    
    project_cost = subtotal + escalation_overhead + logistics_management + warranty
    total = project_cost * (1 + report.markup_profit_percent / 100)
    profit = total - project_cost
    
    report_obj = BidReport(
        project_id=report.project_id,
        revision_number=revision_number,
        material_cost=report.material_cost,
        coverings_cost=report.coverings_cost,
        finishes_cost=report.finishes_cost,
        hardware_cost=report.hardware_cost,
        shop_labour_time=report.shop_labour_time,
        shop_labour_cost=report.shop_labour_cost,
        installation_labour_time=report.installation_labour_time,
        installation_labour_cost=report.installation_labour_cost,
        custom_labour_items=report.custom_labour_items,
        escalation_overhead_percent=report.escalation_overhead_percent,
        logistics_management_percent=report.logistics_management_percent,
        warranty_percent=report.warranty_percent,
        markup_profit_percent=report.markup_profit_percent,
        subtotal=subtotal,
        escalation_overhead=escalation_overhead,
        logistics_management=logistics_management,
        warranty=warranty,
        project_cost=project_cost,
        total=total,
        profit=profit
    )
    
    doc = report_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.bid_reports.insert_one(doc)
    return report_obj

@api_router.get("/bid-reports/project/{project_id}", response_model=List[BidReport])
async def get_bid_reports_by_project(project_id: str):
    reports = await db.bid_reports.find({"project_id": project_id}, {"_id": 0}).sort("revision_number", -1).to_list(1000)
    for report in reports:
        if isinstance(report['created_at'], str):
            report['created_at'] = datetime.fromisoformat(report['created_at'])
    return reports

@api_router.get("/bid-reports/{report_id}", response_model=BidReport)
async def get_bid_report(report_id: str):
    report = await db.bid_reports.find_one({"id": report_id}, {"_id": 0})
    if not report:
        raise HTTPException(status_code=404, detail="Bid report not found")
    if isinstance(report['created_at'], str):
        report['created_at'] = datetime.fromisoformat(report['created_at'])
    return report

@api_router.put("/bid-reports/{report_id}", response_model=BidReport)
async def update_bid_report(report_id: str, report: BidReportCreate):
    # Get existing report to preserve revision_number and created_at
    existing = await db.bid_reports.find_one({"id": report_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Bid report not found")
    
    # Calculate totals
    material_total = report.material_cost + report.coverings_cost + report.finishes_cost + report.hardware_cost
    labour_total = report.shop_labour_cost + report.installation_labour_cost
    
    # Add custom labour costs
    for item in report.custom_labour_items:
        labour_total += item.time * item.rate
    
    subtotal = material_total + labour_total
    
    # Calculate percentages
    escalation_overhead = subtotal * (report.escalation_overhead_percent / 100)
    logistics_management = subtotal * (report.logistics_management_percent / 100)
    warranty = subtotal * (report.warranty_percent / 100)
    
    project_cost = subtotal + escalation_overhead + logistics_management + warranty
    total = project_cost * (1 + report.markup_profit_percent / 100)
    profit = total - project_cost
    
    report_obj = BidReport(
        id=report_id,
        project_id=report.project_id,
        revision_number=existing['revision_number'],  # Keep same revision
        material_cost=report.material_cost,
        coverings_cost=report.coverings_cost,
        finishes_cost=report.finishes_cost,
        hardware_cost=report.hardware_cost,
        shop_labour_time=report.shop_labour_time,
        shop_labour_cost=report.shop_labour_cost,
        installation_labour_time=report.installation_labour_time,
        installation_labour_cost=report.installation_labour_cost,
        custom_labour_items=report.custom_labour_items,
        escalation_overhead_percent=report.escalation_overhead_percent,
        logistics_management_percent=report.logistics_management_percent,
        warranty_percent=report.warranty_percent,
        markup_profit_percent=report.markup_profit_percent,
        subtotal=subtotal,
        escalation_overhead=escalation_overhead,
        logistics_management=logistics_management,
        warranty=warranty,
        project_cost=project_cost,
        total=total,
        profit=profit,
        created_at=datetime.fromisoformat(existing['created_at']) if isinstance(existing['created_at'], str) else existing['created_at']
    )
    
    doc = report_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.bid_reports.replace_one({"id": report_id}, doc)
    return report_obj

# Time Calculation Endpoints
@api_router.get("/time-coefficients", response_model=TimeCalculationCoefficients)
async def get_time_coefficients():
    """Get current time calculation coefficients"""
    coeffs = await db.time_coefficients.find_one({}, {"_id": 0})
    if not coeffs:
        # Create default coefficients if none exist
        default_coeffs = TimeCalculationCoefficients()
        doc = default_coeffs.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.time_coefficients.insert_one(doc)
        return default_coeffs
    
    if isinstance(coeffs['updated_at'], str):
        coeffs['updated_at'] = datetime.fromisoformat(coeffs['updated_at'])
    return TimeCalculationCoefficients(**coeffs)

@api_router.put("/time-coefficients", response_model=TimeCalculationCoefficients)
async def update_time_coefficients(update: TimeCalculationCoefficientsUpdate):
    """Update time calculation coefficients"""
    # Get existing coefficients
    existing = await db.time_coefficients.find_one({}, {"_id": 0})
    if not existing:
        # Create default if none exist
        existing = TimeCalculationCoefficients().model_dump()
    
    # Update only provided fields
    update_dict = update.model_dump(exclude_none=True)
    for key, value in update_dict.items():
        existing[key] = value
    
    existing['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    # Replace or insert
    await db.time_coefficients.delete_many({})  # Keep only one coefficient document
    await db.time_coefficients.insert_one(existing)
    
    existing['updated_at'] = datetime.fromisoformat(existing['updated_at'])
    return TimeCalculationCoefficients(**existing)

@api_router.post("/calculate-time")
async def calculate_time_for_part(part_data: dict):
    """
    Calculate production and installation time for a part
    Input: {
        "part_category": "box",
        "dimensions": {"height": 36, "width": 24, "depth": 12},
        "site_condition": "normal"  # optional
    }
    Output: {
        "production_time": 2.5,
        "installation_time": 1.8
    }
    """
    # Get coefficients
    coeffs = await db.time_coefficients.find_one({}, {"_id": 0})
    if not coeffs:
        coeffs = TimeCalculationCoefficients().model_dump()
    
    part_category = part_data.get('part_category', 'box')
    dimensions = part_data.get('dimensions', {})
    site_condition = part_data.get('site_condition', 'normal')
    
    # Convert inches to feet for calculation
    length_ft = dimensions.get('width', 0) / 12
    width_ft = dimensions.get('height', 0) / 12
    depth_ft = dimensions.get('depth', 0) / 12
    
    # Calculate production time
    prod_time = (
        coeffs['fab_length_coef'] * length_ft +
        coeffs['fab_width_coef'] * width_ft +
        coeffs['fab_height_coef'] * depth_ft +
        coeffs['fab_base_time']
    )
    
    # Apply complexity multiplier
    complexity = coeffs['fab_complexity'].get(part_category, 1.0)
    prod_time *= complexity
    
    # Calculate installation time
    inst_time = (
        coeffs['inst_length_coef'] * length_ft +
        coeffs['inst_width_coef'] * width_ft +
        coeffs['inst_height_coef'] * depth_ft +
        coeffs['inst_base_time']
    )
    
    # Apply complexity multiplier
    inst_complexity = coeffs['inst_complexity'].get(part_category, 1.0)
    inst_time *= inst_complexity
    
    # Apply site condition multiplier
    site_multiplier = coeffs['site_conditions'].get(site_condition, 1.0)
    inst_time *= site_multiplier
    
    return {
        "production_time": round(prod_time, 2),
        "installation_time": round(inst_time, 2)
    }

# Component Template endpoints
@api_router.post("/component-templates", response_model=ComponentTemplate)
async def create_component_template(template: ComponentTemplateCreate):
    template_obj = ComponentTemplate(**template.model_dump())
    doc = template_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.component_templates.insert_one(doc)
    return template_obj

@api_router.get("/component-templates", response_model=List[ComponentTemplate])
async def get_component_templates():
    templates = await db.component_templates.find({}, {"_id": 0}).to_list(1000)
    for template in templates:
        if isinstance(template['created_at'], str):
            template['created_at'] = datetime.fromisoformat(template['created_at'])
    return templates

@api_router.get("/component-templates/{template_id}", response_model=ComponentTemplate)
async def get_component_template(template_id: str):
    template = await db.component_templates.find_one({"id": template_id}, {"_id": 0})
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    if isinstance(template['created_at'], str):
        template['created_at'] = datetime.fromisoformat(template['created_at'])
    return template

@api_router.put("/component-templates/{template_id}", response_model=ComponentTemplate)
async def update_component_template(template_id: str, template: ComponentTemplateCreate):
    template_obj = ComponentTemplate(id=template_id, **template.model_dump())
    doc = template_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.component_templates.replace_one({"id": template_id}, doc, upsert=True)
    return template_obj

@api_router.delete("/component-templates/{template_id}")
async def delete_component_template(template_id: str):
    result = await db.component_templates.delete_one({"id": template_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Template not found")
    return {"message": "Template deleted"}

@api_router.post("/component-templates/{template_id}/copy", response_model=ComponentTemplate)
async def copy_component_template(template_id: str):
    # Get original template
    template = await db.component_templates.find_one({"id": template_id}, {"_id": 0})
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    # Parse datetime if needed
    if isinstance(template['created_at'], str):
        template['created_at'] = datetime.fromisoformat(template['created_at'])
    
    # Create new template with copied data
    new_template = ComponentTemplate(**template)
    new_template.id = str(uuid.uuid4())  # Generate new ID
    new_template.name = f"{template['name']} - Kopya"
    new_template.created_at = datetime.now(timezone.utc)
    
    # Insert into database
    doc = new_template.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.component_templates.insert_one(doc)
    
    return new_template

@api_router.post("/components/{component_id}/copy")
async def copy_component(component_id: str, project_id: str, work_item_id: str):
    # Get the project
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Parse datetime
    if isinstance(project['created_at'], str):
        project['created_at'] = datetime.fromisoformat(project['created_at'])
    
    project_obj = Project(**project)
    
    # Find the work item and component
    work_item_found = None
    component_found = None
    for wi in project_obj.work_items:
        if wi.id == work_item_id:
            work_item_found = wi
            for comp in wi.components:
                if comp.id == component_id:
                    component_found = comp
                    break
            break
    
    if not work_item_found:
        raise HTTPException(status_code=404, detail="Work item not found")
    if not component_found:
        raise HTTPException(status_code=404, detail="Component not found")
    
    # Create copy of component
    new_component = Component(**component_found.model_dump())
    new_component.id = str(uuid.uuid4())
    new_component.name = f"{component_found.name} - Kopya"
    new_component.created_at = datetime.now(timezone.utc)
    
    # Add to work item
    work_item_found.components.append(new_component)
    
    # Update project in database
    doc = project_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.projects.replace_one({"id": project_id}, doc)
    
    return {"message": "Component copied", "new_component_id": new_component.id}

@api_router.post("/components/{component_id}/parts/{part_index}/copy")
async def copy_component_part(component_id: str, part_index: int, project_id: str, work_item_id: str):
    # Get the project
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Parse datetime
    if isinstance(project['created_at'], str):
        project['created_at'] = datetime.fromisoformat(project['created_at'])
    
    project_obj = Project(**project)
    
    # Find the work item and component
    component_found = None
    for wi in project_obj.work_items:
        if wi.id == work_item_id:
            for comp in wi.components:
                if comp.id == component_id:
                    component_found = comp
                    break
            break
    
    if not component_found:
        raise HTTPException(status_code=404, detail="Component not found")
    
    if part_index >= len(component_found.parts):
        raise HTTPException(status_code=404, detail="Part not found")
    
    # Get the part to copy
    part_to_copy = component_found.parts[part_index]
    
    # Create copy of part (deep copy sub_parts)
    new_part = ComponentPart(**part_to_copy.model_dump())
    
    # Add to component
    component_found.parts.append(new_part)
    
    # Update project in database
    doc = project_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.projects.replace_one({"id": project_id}, doc)
    
    return {"message": "Part copied", "new_part_index": len(component_found.parts) - 1}

# Project endpoints
@api_router.post("/projects", response_model=Project)
async def create_project(project: ProjectCreate):
    proj_obj = Project(**project.model_dump(), work_items=[])
    doc = proj_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.projects.insert_one(doc)
    return proj_obj

@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    projects = await db.projects.find({}, {"_id": 0}).to_list(1000)
    for proj in projects:
        if isinstance(proj['created_at'], str):
            proj['created_at'] = datetime.fromisoformat(proj['created_at'])
    return projects

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if isinstance(project['created_at'], str):
        project['created_at'] = datetime.fromisoformat(project['created_at'])
    return project

@api_router.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, project: Project):
    doc = project.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    result = await db.projects.replace_one({"id": project_id}, doc)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted"}

# Calculation helper
def calculate_project_totals(project: Project):
    total_cost = 0
    total_production_hours = 0
    total_assembly_hours = 0
    total_sqft = 0
    
    for work_item in project.work_items:
        for component in work_item.components:
            # Calculate sqft and material costs
            for part in component.parts:
                sqft = (part.width * part.height) / 144.0 * part.quantity
                total_sqft += sqft * work_item.quantity
                # Material costs calculated on frontend
            
            # Time calculations
            total_production_hours += component.production_hours * work_item.quantity
            total_assembly_hours += component.assembly_hours * work_item.quantity
    
    return {
        "total_sqft": round(total_sqft, 2),
        "total_production_hours": round(total_production_hours, 2),
        "total_assembly_hours": round(total_assembly_hours, 2),
        "total_hours": round(total_production_hours + total_assembly_hours, 2)
    }

@api_router.get("/projects/{project_id}/summary")
async def get_project_summary(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if isinstance(project['created_at'], str):
        project['created_at'] = datetime.fromisoformat(project['created_at'])
    
    project_obj = Project(**project)
    totals = calculate_project_totals(project_obj)
    
    return {
        "project": project_obj,
        "totals": totals
    }

# Export PDF
@api_router.get("/projects/{project_id}/export/pdf")
async def export_project_pdf(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    story = []
    styles = getSampleStyleSheet()
    
    # Title
    title = Paragraph(f"<b>Proje Raporu: {project['name']}</b>", styles['Title'])
    story.append(title)
    story.append(Spacer(1, 0.2 * inch))
    
    # Description
    desc = Paragraph(f"Açıklama: {project['description']}", styles['Normal'])
    story.append(desc)
    story.append(Spacer(1, 0.3 * inch))
    
    # Work items summary
    for work_item in project['work_items']:
        wi_title = Paragraph(f"<b>İş Kalemi: {work_item['name']} (Adet: {work_item['quantity']})</b>", styles['Heading2'])
        story.append(wi_title)
        story.append(Spacer(1, 0.1 * inch))
        
        for component in work_item['components']:
            comp_title = Paragraph(f"Bileşen: {component['name']}", styles['Heading3'])
            story.append(comp_title)
            
            # Parts table
            data = [['Parça', 'Adet', 'Genişlik', 'Yükseklik', 'Sqft']]
            for part in component['parts']:
                sqft = (part['width'] * part['height']) / 144.0 * part['quantity']
                data.append([
                    part['part_type'],
                    str(part['quantity']),
                    f"{part['width']}\"",
                    f"{part['height']}\"",
                    f"{sqft:.2f}"
                ])
            
            table = Table(data)
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            story.append(table)
            story.append(Spacer(1, 0.2 * inch))
    
    doc.build(story)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=project_{project['name']}.pdf"}
    )

# Export Excel
@api_router.get("/projects/{project_id}/export/excel")
async def export_project_excel(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    wb = Workbook()
    ws = wb.active
    ws.title = "Proje Özeti"
    
    # Header
    ws['A1'] = 'Proje Adı:'
    ws['B1'] = project['name']
    ws['A2'] = 'Açıklama:'
    ws['B2'] = project['description']
    
    row = 4
    for work_item in project['work_items']:
        ws[f'A{row}'] = f"İş Kalemi: {work_item['name']} (Adet: {work_item['quantity']})"
        ws[f'A{row}'].font = Font(bold=True, size=12)
        row += 1
        
        for component in work_item['components']:
            ws[f'A{row}'] = f"Bileşen: {component['name']}"
            ws[f'A{row}'].font = Font(bold=True)
            row += 1
            
            # Headers
            headers = ['Parça Türü', 'Adet', 'Genişlik (in)', 'Yükseklik (in)', 'Sqft']
            for col, header in enumerate(headers, start=1):
                cell = ws.cell(row=row, column=col, value=header)
                cell.font = Font(bold=True)
                cell.fill = PatternFill(start_color='CCCCCC', end_color='CCCCCC', fill_type='solid')
            row += 1
            
            # Parts
            for part in component['parts']:
                sqft = (part['width'] * part['height']) / 144.0 * part['quantity']
                ws.cell(row=row, column=1, value=part['part_type'])
                ws.cell(row=row, column=2, value=part['quantity'])
                ws.cell(row=row, column=3, value=part['width'])
                ws.cell(row=row, column=4, value=part['height'])
                ws.cell(row=row, column=5, value=round(sqft, 2))
                row += 1
            
            row += 1
    
    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=project_{project['name']}.xlsx"}
    )

# Initialize sample data
@api_router.post("/init-sample-data")
async def init_sample_data():
    # Check if data already exists
    existing_materials = await db.materials.count_documents({})
    if existing_materials > 0:
        return {"message": "Sample data already exists"}
    
    # Sample materials
    sample_materials = [
        {"id": "mat-1", "name": "MDF AGT", "type": "MDF", "brand": "AGT", "supplier": "Tedarikçi A", "unit_price": 2.8, "unit_type": "sqft", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": "mat-2", "name": "Melamin Egger", "type": "Melamin", "brand": "Egger", "supplier": "Tedarikçi B", "unit_price": 1.2, "unit_type": "sqft", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": "mat-3", "name": "PVC Edge", "type": "PVC", "brand": "Generic", "supplier": "Tedarikçi C", "unit_price": 0.3, "unit_type": "feet", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.materials.insert_many(sample_materials)
    
    # Sample hardware
    sample_hardware = [
        {"id": "hw-1", "name": "Menteşe", "brand": "Blum", "unit_type": "adet", "unit_price": 0.8, "supplier": "Tedarikçi D", "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": "hw-2", "name": "Kulp", "brand": "Generic", "unit_type": "adet", "unit_price": 3.0, "supplier": "Tedarikçi E", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.hardware.insert_many(sample_hardware)
    
    return {"message": "Sample data initialized"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
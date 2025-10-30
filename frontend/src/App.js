import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import * as XLSX from 'xlsx';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Trash2, Home as HomeIcon, Package, Wrench, FolderOpen, Download, Calculator, Boxes, Layers, Sparkles, FileText, Settings, Copy, Building2, X, ChevronDown } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Layout Component
const Layout = ({ children }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-neutral-800 text-white p-6 flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-amber-500">Kitchen Millwork</h1>
          <p className="text-sm text-neutral-400 mt-1">Yönetim Sistemi</p>
        </div>

        <nav className="space-y-2 flex-1">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <HomeIcon size={20} />
            <span>Ana Sayfa</span>
          </Link>
          <Link to="/projeler" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <FolderOpen size={20} />
            <span>Projeler</span>
          </Link>
          <Link to="/raporlar" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <FileText size={20} />
            <span>Raporlar</span>
          </Link>
          <Link to="/bilesenler" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Boxes size={20} />
            <span>Bileşenler</span>
          </Link>
          <Link to="/malzemeler" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Package size={20} />
            <span>Malzemeler</span>
          </Link>
          <Link to="/coverings" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Layers size={20} />
            <span>Coverings</span>
          </Link>
          <Link to="/finishes" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Sparkles size={20} />
            <span>Finishes</span>
          </Link>
          <Link to="/donanim" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Wrench size={20} />
            <span>Donanımlar</span>
          </Link>
          <Link to="/tedarikciler" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Building2 size={20} />
            <span>Tedarikçiler</span>
          </Link>
          <Link to="/gc-listesi" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <FileText size={20} />
            <span>GC Listesi</span>
          </Link>
        </nav>
        
        {/* Settings at bottom */}
        <div className="border-t border-neutral-700 pt-4">
          <Link to="/ayarlar" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-700 transition">
            <Settings size={20} />
            <span>Ayarlar</span>
          </Link>
        </div>

        <div className="text-xs text-neutral-500 mt-auto">
          <p>v1.0.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-neutral-50 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

// Dashboard
const Dashboard = () => {
  const [stats, setStats] = useState({ projects: 0, materials: 0, hardware: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [projects, materials, hardware, templates, coverings, finishes] = await Promise.all([
        axios.get(`${API}/projects`),
        axios.get(`${API}/materials`),
        axios.get(`${API}/hardware`),
        axios.get(`${API}/component-templates`),
        axios.get(`${API}/coverings`),
        axios.get(`${API}/finishes`)
      ]);
      setStats({
        projects: projects.data.length,
        materials: materials.data.length,
        hardware: hardware.data.length,
        templates: templates.data.length,
        coverings: coverings.data.length,
        finishes: finishes.data.length
      });
    } catch (error) {
      console.error('Stats yüklenemedi:', error);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-neutral-800">Hoş Geldiniz</h1>
        <p className="text-neutral-600 mt-2">Kitchen Millwork Yönetim ve Hesaplama Sistemi</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-amber-200 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/projeler')} data-testid="dashboard-projects-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <FolderOpen size={24} />
              Projeler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-neutral-800">{stats.projects}</p>
            <p className="text-sm text-neutral-600 mt-2">Toplam proje sayısı</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/bilesenler')} data-testid="dashboard-templates-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-700">
              <Boxes size={24} />
              Bileşenler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-neutral-800">{stats.templates || 0}</p>
            <p className="text-sm text-neutral-600 mt-2">Bileşen şablonu</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/malzemeler')} data-testid="dashboard-materials-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <Package size={24} />
              Malzemeler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-neutral-800">{stats.materials}</p>
            <p className="text-sm text-neutral-600 mt-2">Kayıtlı malzeme</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 hover:shadow-lg transition cursor-pointer" onClick={() => navigate('/donanim')} data-testid="dashboard-hardware-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <Wrench size={24} />
              Donanımlar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-neutral-800">{stats.hardware}</p>
            <p className="text-sm text-neutral-600 mt-2">Kayıtlı donanım</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Hızlı İşlemler</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <Button onClick={() => navigate('/projeler')} className="bg-amber-600 hover:bg-amber-700" data-testid="quick-new-project-btn">
            <Plus size={16} className="mr-2" />
            Yeni Proje Oluştur
          </Button>
          <Button onClick={() => navigate('/malzemeler')} variant="outline" data-testid="quick-add-material-btn">
            <Plus size={16} className="mr-2" />
            Malzeme Ekle
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

// Materials Page
const MaterialsPage = () => {
  const [materials, setMaterials] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', colors: [], brand: '', supplier: '', unit_price: '', unit_type: 'sqft', sheet_size: ''
  });
  const [colorInput, setColorInput] = useState('');
  const [quickSupplierOpen, setQuickSupplierOpen] = useState(false);
  const [quickSupplierName, setQuickSupplierName] = useState('');
  
  // Filters
  const [filterSupplier, setFilterSupplier] = useState('all');
  const [filterName, setFilterName] = useState('all');
  const [filterColor, setFilterColor] = useState('all');

  useEffect(() => {
    loadMaterials();
    loadSuppliers();
  }, []);

  const loadMaterials = async () => {
    try {
      const response = await axios.get(`${API}/materials`);
      setMaterials(response.data);
    } catch (error) {
      toast.error('Malzemeler yüklenemedi');
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      console.error('Suppliers load error');
    }
  };

  const handleQuickSupplierCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/suppliers`, {
        name: quickSupplierName,
        categories: ['Materials'],
        contacts: [],
        address: '',
        notes: ''
      });
      toast.success('Tedarikçi eklendi');
      setQuickSupplierOpen(false);
      setQuickSupplierName('');
      await loadSuppliers();
      setFormData({ ...formData, supplier: response.data.name });
    } catch (error) {
      toast.error('Tedarikçi eklenemedi');
    }
  };
  
  // Get unique values for filters
  const uniqueSuppliers = [...new Set(materials.map(m => m.supplier).filter(s => s && s.trim() !== ''))];
  const uniqueNames = [...new Set(materials.map(m => m.name).filter(n => n && n.trim() !== ''))];
  const uniqueColors = [...new Set(materials.flatMap(m => m.colors || []).filter(c => c && c.trim() !== ''))];
  
  // Filter materials
  const filteredMaterials = materials.filter(material => {
    if (filterSupplier && filterSupplier !== 'all' && material.supplier !== filterSupplier) return false;
    if (filterName && filterName !== 'all' && material.name !== filterName) return false;
    if (filterColor && filterColor !== 'all' && !(material.colors || []).includes(filterColor)) return false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing
        await axios.put(`${API}/materials/${editingId}`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price),
          sheet_size: formData.sheet_size ? parseFloat(formData.sheet_size) : null
        });
        toast.success('Malzeme güncellendi');
      } else {
        // Create new
        await axios.post(`${API}/materials`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price),
          sheet_size: formData.sheet_size ? parseFloat(formData.sheet_size) : null
        });
        toast.success('Malzeme eklendi');
      }
      setOpen(false);
      setEditingId(null);
      setFormData({ name: '', colors: [], brand: '', supplier: '', unit_price: '', unit_type: 'sqft', sheet_size: '' });
      setColorInput('');
      loadMaterials();
    } catch (error) {
      toast.error(editingId ? 'Malzeme güncellenemedi' : 'Malzeme eklenemedi');
    }
  };

  const handleEdit = (material) => {
    setEditingId(material.id);
    setFormData({
      name: material.name,
      colors: material.colors || [],
      brand: material.brand,
      supplier: material.supplier,
      unit_price: material.unit_price.toString(),
      unit_type: material.unit_type,
      sheet_size: material.sheet_size ? material.sheet_size.toString() : ''
    });
    setOpen(true);
  };

  const addColor = () => {
    if (colorInput.trim()) {
      setFormData({...formData, colors: [...formData.colors, colorInput.trim()]});
      setColorInput('');
    }
  };

  const removeColor = (index) => {
    setFormData({...formData, colors: formData.colors.filter((_, i) => i !== index)});
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/materials/${id}`);
      toast.success('Malzeme silindi');
      loadMaterials();
    } catch (error) {
      toast.error('Malzeme silinemedi');
    }
  };

  // Excel Export
  const exportExcel = () => {
    const exportData = materials.map(m => ({
      'name': m.name,
      'brand': m.brand,
      'supplier': m.supplier,
      'unit_price': m.unit_price,
      'unit_type': m.unit_type,
      'colors': (m.colors || []).join(','),
      'sheet_size': m.sheet_size || ''
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Malzemeler');
    XLSX.writeFile(wb, `Malzemeler_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Excel indirildi');
  };

  // Download Template Excel
  const downloadTemplate = () => {
    const template = [{
      'name': 'MDF AGT',
      'brand': 'AGT',
      'supplier': 'Tedarikçi A',
      'unit_price': 45.50,
      'unit_type': 'sqft',
      'colors': 'Beyaz,Siyah',
      'sheet_size': '2440x1220'
    }];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Malzemeler');
    XLSX.writeFile(wb, 'Malzemeler_Ornek.xlsx');
    toast.success('Örnek Excel indirildi');
  };

  // Excel Import
  const [importResult, setImportResult] = useState(null);
  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post(`${API}/materials/csv-import`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportResult(response.data);
      loadMaterials();
      toast.success('Excel yüklendi!');
    } catch (error) {
      toast.error('Excel yüklenemedi: ' + (error.response?.data?.detail || error.message));
    }
    e.target.value = ''; // Reset input
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Malzemeler</h1>
          <p className="text-neutral-600 mt-1">Malzeme kütüphanesini yönetin</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700" data-testid="add-material-btn">
              <Plus size={16} className="mr-2" />
              Yeni Malzeme
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Malzeme Düzenle' : 'Yeni Malzeme Ekle'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Malzeme Adı</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required data-testid="material-name-input" />
              </div>
              <div>
                <Label>Renkler</Label>
                <div className="flex gap-2">
                  <Input 
                    value={colorInput} 
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                    placeholder="Renk adı girin (örn: Beyaz)" 
                    data-testid="material-color-input"
                  />
                  <Button type="button" onClick={addColor} size="sm" data-testid="add-color-btn">
                    <Plus size={14} />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.colors.map((color, idx) => (
                    <div key={idx} className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm flex items-center gap-2" data-testid={`color-tag-${idx}`}>
                      <span>{color}</span>
                      <button type="button" onClick={() => removeColor(idx)} className="hover:text-red-600" data-testid={`remove-color-${idx}`}>
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Marka</Label>
                <Input value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} required data-testid="material-brand-input" />
              </div>
              <div>
                <Label>Tedarikçi</Label>
                <div className="flex gap-2">
                  <Select 
                    value={formData.supplier || undefined} 
                    onValueChange={(val) => {
                      if (val === '__create_new__') {
                        setQuickSupplierOpen(true);
                      } else {
                        setFormData({...formData, supplier: val});
                      }
                    }}
                  >
                    <SelectTrigger data-testid="material-supplier-select" className="flex-1">
                      <SelectValue placeholder="Tedarikçi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__create_new__" className="text-green-600 font-semibold">
                        + Yeni Tedarikçi Ekle
                      </SelectItem>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.name}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Birim Fiyat ($)</Label>
                <Input type="number" step="0.01" value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: e.target.value})} required data-testid="material-price-input" />
              </div>
              <div>
                <Label>Birim Tipi</Label>
                <Select value={formData.unit_type} onValueChange={(val) => setFormData({...formData, unit_type: val})}>
                  <SelectTrigger data-testid="material-unit-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sqft">sqft</SelectItem>
                    <SelectItem value="feet">feet</SelectItem>
                    <SelectItem value="sheet">sheet</SelectItem>
                    <SelectItem value="metre">metre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {formData.unit_type === 'sheet' && (
                <div>
                  <Label>Sheet Boyutu (sqft) - örn: 4'x8' = 32 sqft</Label>
                  <Input 
                    type="number" 
                    step="0.01" 
                    value={formData.sheet_size} 
                    onChange={(e) => setFormData({...formData, sheet_size: e.target.value})} 
                    placeholder="32" 
                  />
                  <p className="text-xs text-neutral-500 mt-1">Bir sheet'in kaç sqft olduğunu girin</p>
                </div>
              )}
              <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700" data-testid="material-submit-btn">
                {editingId ? 'Güncelle' : 'Kaydet'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Quick Supplier Create Dialog */}
        <Dialog open={quickSupplierOpen} onOpenChange={setQuickSupplierOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hızlı Tedarikçi Ekle</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleQuickSupplierCreate} className="space-y-4">
              <div>
                <Label>Tedarikçi Adı</Label>
                <Input
                  value={quickSupplierName}
                  onChange={(e) => setQuickSupplierName(e.target.value)}
                  placeholder="Firma adı"
                  required
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setQuickSupplierOpen(false)} className="flex-1">
                  İptal
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                  Ekle
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Excel Import/Export Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base">📁 Excel İçe/Dışa Aktarma</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={exportExcel} className="bg-white">
              <Download size={16} className="mr-2" />
              Excel İndir
            </Button>
            <Button variant="outline" onClick={downloadTemplate} className="bg-white">
              <FileText size={16} className="mr-2" />
              Örnek Excel İndir
            </Button>
            <label htmlFor="excel-import-materials" className="cursor-pointer">
              <Button variant="outline" className="bg-white" type="button" onClick={() => document.getElementById('excel-import-materials').click()}>
                <Plus size={16} className="mr-2" />
                Excel Yükle
              </Button>
              <input
                id="excel-import-materials"
                type="file"
                accept=".xlsx,.csv"
                onChange={handleExcelImport}
                className="hidden"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Import Result Dialog */}
      {importResult && (
        <Dialog open={!!importResult} onOpenChange={() => setImportResult(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Excel Yükleme Sonucu</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-green-600 font-semibold">✅ {importResult.added} kayıt eklendi</p>
              <p className="text-blue-600 font-semibold">🔄 {importResult.updated} kayıt güncellendi</p>
              <p className="text-neutral-600">📊 Toplam: {importResult.total_processed} işlem</p>
              {importResult.errors.length > 0 && (
                <div className="mt-4">
                  <p className="text-red-600 font-semibold">❌ {importResult.errors.length} hata:</p>
                  <div className="max-h-40 overflow-y-auto bg-red-50 p-2 rounded mt-2">
                    {importResult.errors.map((err, idx) => (
                      <p key={idx} className="text-sm text-red-700">{err}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Button onClick={() => setImportResult(null)}>Tamam</Button>
          </DialogContent>
        </Dialog>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Tedarikçi</Label>
              <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm tedarikçiler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm tedarikçiler</SelectItem>
                  {uniqueSuppliers.map(supplier => (
                    <SelectItem key={supplier} value={supplier}>{supplier}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Malzeme Adı</Label>
              <Select value={filterName} onValueChange={setFilterName}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm malzemeler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm malzemeler</SelectItem>
                  {uniqueNames.map(name => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Renk</Label>
              <Select value={filterColor} onValueChange={setFilterColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm renkler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm renkler</SelectItem>
                  {uniqueColors.map(color => (
                    <SelectItem key={color} value={color}>{color}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMaterials.map((material) => (
          <Card key={material.id} data-testid={`material-card-${material.id}`}>
            <CardHeader>
              <CardTitle className="text-lg">{material.name}</CardTitle>
              <CardDescription>{material.brand}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {material.colors && material.colors.length > 0 && (
                  <div>
                    <span className="font-semibold">Renkler:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {material.colors.map((color, idx) => (
                        <span key={idx} className="bg-neutral-200 px-2 py-0.5 rounded text-xs">{color}</span>
                      ))}
                    </div>
                  </div>
                )}
                <p><span className="font-semibold">Tedarikçi:</span> {material.supplier}</p>
                <p><span className="font-semibold">Fiyat:</span> ${material.unit_price} / {material.unit_type}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(material)} data-testid={`edit-material-${material.id}`}>
                  Düzenle
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(material.id)} data-testid={`delete-material-${material.id}`}>
                  <Trash2 size={14} className="mr-1" /> Sil
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Coverings Page
const CoveringsPage = () => {
  const [coverings, setCoverings] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', colors: [], brand: '', supplier: '', unit_price: '', unit_type: 'sqft'
  });
  const [colorInput, setColorInput] = useState('');
  const [quickSupplierOpen, setQuickSupplierOpen] = useState(false);
  const [quickSupplierName, setQuickSupplierName] = useState('');
  
  // Filters
  const [filterSupplier, setFilterSupplier] = useState('all');
  const [filterName, setFilterName] = useState('all');
  const [filterColor, setFilterColor] = useState('all');

  useEffect(() => {
    loadCoverings();
    loadSuppliers();
  }, []);

  const loadCoverings = async () => {
    try {
      const response = await axios.get(`${API}/coverings`);
      setCoverings(response.data);
    } catch (error) {
      toast.error('Coverings yüklenemedi');
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      console.error('Suppliers load error');
    }
  };

  const handleQuickSupplierCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/suppliers`, {
        name: quickSupplierName,
        categories: ['Coverings'],
        contacts: [],
        address: '',
        notes: ''
      });
      toast.success('Tedarikçi eklendi');
      setQuickSupplierOpen(false);
      setQuickSupplierName('');
      await loadSuppliers();
      setFormData({ ...formData, supplier: response.data.name });
    } catch (error) {
      toast.error('Tedarikçi eklenemedi');
    }
  };
  
  // Get unique values for filters
  const uniqueSuppliers = [...new Set(coverings.map(c => c.supplier).filter(s => s && s.trim() !== ''))];
  const uniqueNames = [...new Set(coverings.map(c => c.name).filter(n => n && n.trim() !== ''))];
  const uniqueColors = [...new Set(coverings.flatMap(c => c.colors || []).filter(col => col && col.trim() !== ''))];
  
  // Filter coverings
  const filteredCoverings = coverings.filter(covering => {
    if (filterSupplier && filterSupplier !== 'all' && covering.supplier !== filterSupplier) return false;
    if (filterName && filterName !== 'all' && covering.name !== filterName) return false;
    if (filterColor && filterColor !== 'all' && !(covering.colors || []).includes(filterColor)) return false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API}/coverings/${editingId}`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price)
        });
        toast.success('Covering güncellendi');
      } else {
        await axios.post(`${API}/coverings`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price)
        });
        toast.success('Covering eklendi');
      }
      setOpen(false);
      setEditingId(null);
      setFormData({ name: '', colors: [], brand: '', supplier: '', unit_price: '', unit_type: 'sqft' });
      setColorInput('');
      loadCoverings();
    } catch (error) {
      toast.error(editingId ? 'Covering güncellenemedi' : 'Covering eklenemedi');
    }
  };

  const handleEdit = (covering) => {
    setEditingId(covering.id);
    setFormData({
      name: covering.name,
      colors: covering.colors || [],
      brand: covering.brand,
      supplier: covering.supplier,
      unit_price: covering.unit_price.toString(),
      unit_type: covering.unit_type
    });
    setOpen(true);
  };

  const addColor = () => {
    if (colorInput.trim()) {
      setFormData({...formData, colors: [...formData.colors, colorInput.trim()]});
      setColorInput('');
    }
  };

  const removeColor = (index) => {
    setFormData({...formData, colors: formData.colors.filter((_, i) => i !== index)});
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/coverings/${id}`);
      toast.success('Covering silindi');
      loadCoverings();
    } catch (error) {
      toast.error('Covering silinemedi');
    }
  };

  const exportExcel = () => {
    const exportData = coverings.map(c => ({
      'name': c.name,
      'brand': c.brand,
      'supplier': c.supplier,
      'unit_price': c.unit_price,
      'unit_type': c.unit_type,
      'colors': (c.colors || []).join(',')
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Coverings');
    XLSX.writeFile(wb, `Coverings_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Excel indirildi');
  };

  const downloadTemplate = () => {
    const template = [{
      'name': 'PVC Edge',
      'brand': 'XYZ',
      'supplier': 'Tedarikçi A',
      'unit_price': 15.00,
      'unit_type': 'sqft',
      'colors': 'Beyaz,Siyah'
    }];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Coverings');
    XLSX.writeFile(wb, 'Coverings_Ornek.xlsx');
    toast.success('Örnek Excel indirildi');
  };

  const [importResult, setImportResult] = useState(null);
  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post(`${API}/coverings/csv-import`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportResult(response.data);
      loadCoverings();
      toast.success('Excel yüklendi!');
    } catch (error) {
      toast.error('Excel yüklenemedi: ' + (error.response?.data?.detail || error.message));
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Coverings</h1>
          <p className="text-neutral-600 mt-1">Covering kütüphanesini yönetin (PVC Edge, Laminat, vb.)</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-teal-600 hover:bg-teal-700">
              <Plus size={16} className="mr-2" />
              Yeni Covering
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Covering Düzenle' : 'Yeni Covering Ekle'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Covering Adı</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="örn: PVC Edge, Laminat" />
              </div>
              <div>
                <Label>Renkler</Label>
                <div className="flex gap-2">
                  <Input 
                    value={colorInput} 
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                    placeholder="Renk adı girin" 
                  />
                  <Button type="button" onClick={addColor} size="sm">
                    <Plus size={14} />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.colors.map((color, idx) => (
                    <div key={idx} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                      <span>{color}</span>
                      <button type="button" onClick={() => removeColor(idx)} className="hover:text-red-600">×</button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Marka</Label>
                <Input value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} required />
              </div>
              <div>
                <Label>Tedarikçi</Label>
                <div className="flex gap-2">
                  <Select 
                    value={formData.supplier || undefined} 
                    onValueChange={(val) => {
                      if (val === '__create_new__') {
                        setQuickSupplierOpen(true);
                      } else {
                        setFormData({...formData, supplier: val});
                      }
                    }}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Tedarikçi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__create_new__" className="text-green-600 font-semibold">
                        + Yeni Tedarikçi Ekle
                      </SelectItem>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.name}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Birim Fiyat ($)</Label>
                <Input type="number" step="0.01" value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: e.target.value})} required />
              </div>
              <div>
                <Label>Birim Tipi</Label>
                <Select value={formData.unit_type} onValueChange={(val) => setFormData({...formData, unit_type: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sqft">sqft</SelectItem>
                    <SelectItem value="feet">feet</SelectItem>
                    <SelectItem value="metre">metre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700">
                {editingId ? 'Güncelle' : 'Kaydet'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Quick Supplier Create Dialog */}
        <Dialog open={quickSupplierOpen} onOpenChange={setQuickSupplierOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hızlı Tedarikçi Ekle</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleQuickSupplierCreate} className="space-y-4">
              <div>
                <Label>Tedarikçi Adı</Label>
                <Input
                  value={quickSupplierName}
                  onChange={(e) => setQuickSupplierName(e.target.value)}
                  placeholder="Firma adı"
                  required
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setQuickSupplierOpen(false)} className="flex-1">
                  İptal
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                  Ekle
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {/* Excel Import/Export Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base">📁 Excel İçe/Dışa Aktarma</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={exportExcel} className="bg-white">
              <Download size={16} className="mr-2" />
              Excel İndir
            </Button>
            <Button variant="outline" onClick={downloadTemplate} className="bg-white">
              <FileText size={16} className="mr-2" />
              Örnek Excel İndir
            </Button>
            <label htmlFor="excel-import-coverings">
              <Button variant="outline" className="bg-white" type="button" onClick={() => document.getElementById('excel-import-coverings').click()}>
                <Plus size={16} className="mr-2" />
                Excel Yükle
              </Button>
              <input
                id="excel-import-coverings"
                type="file"
                accept=".xlsx,.csv"
                onChange={handleExcelImport}
                className="hidden"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      {importResult && (
        <Dialog open={!!importResult} onOpenChange={() => setImportResult(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Excel Yükleme Sonucu</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-green-600 font-semibold">✅ {importResult.added} kayıt eklendi</p>
              <p className="text-blue-600 font-semibold">🔄 {importResult.updated} kayıt güncellendi</p>
              <p className="text-neutral-600">📊 Toplam: {importResult.total_processed} işlem</p>
              {importResult.errors.length > 0 && (
                <div className="mt-4">
                  <p className="text-red-600 font-semibold">❌ {importResult.errors.length} hata:</p>
                  <div className="max-h-40 overflow-y-auto bg-red-50 p-2 rounded mt-2">
                    {importResult.errors.map((err, idx) => (
                      <p key={idx} className="text-sm text-red-700">{err}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Button onClick={() => setImportResult(null)}>Tamam</Button>
          </DialogContent>
        </Dialog>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Tedarikçi</Label>
              <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm tedarikçiler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm tedarikçiler</SelectItem>
                  {uniqueSuppliers.map(supplier => (
                    <SelectItem key={supplier} value={supplier}>{supplier}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Covering Adı</Label>
              <Select value={filterName} onValueChange={setFilterName}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm coverings" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm coverings</SelectItem>
                  {uniqueNames.map(name => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Renk</Label>
              <Select value={filterColor} onValueChange={setFilterColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm renkler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm renkler</SelectItem>
                  {uniqueColors.map(color => (
                    <SelectItem key={color} value={color}>{color}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCoverings.map((covering) => (
          <Card key={covering.id}>
            <CardHeader>
              <CardTitle className="text-lg">{covering.name}</CardTitle>
              <CardDescription>{covering.brand}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {covering.colors && covering.colors.length > 0 && (
                  <div>
                    <span className="font-semibold">Renkler:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {covering.colors.map((color, idx) => (
                        <span key={idx} className="bg-neutral-200 px-2 py-0.5 rounded text-xs">{color}</span>
                      ))}
                    </div>
                  </div>
                )}
                <p><span className="font-semibold">Tedarikçi:</span> {covering.supplier}</p>
                <p><span className="font-semibold">Fiyat:</span> ${covering.unit_price} / {covering.unit_type}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(covering)}>Düzenle</Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(covering.id)}>
                  <Trash2 size={14} className="mr-1" /> Sil
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Finishes Page
const FinishesPage = () => {
  const [finishes, setFinishes] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', colors: [], brand: '', supplier: '', unit_price: '', unit_type: 'sqft'
  });
  const [colorInput, setColorInput] = useState('');
  const [quickSupplierOpen, setQuickSupplierOpen] = useState(false);
  const [quickSupplierName, setQuickSupplierName] = useState('');
  
  // Filters
  const [filterSupplier, setFilterSupplier] = useState('all');
  const [filterName, setFilterName] = useState('all');
  const [filterColor, setFilterColor] = useState('all');

  useEffect(() => {
    loadFinishes();
    loadSuppliers();
  }, []);

  const loadFinishes = async () => {
    try {
      const response = await axios.get(`${API}/finishes`);
      setFinishes(response.data);
    } catch (error) {
      toast.error('Finishes yüklenemedi');
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      console.error('Suppliers load error');
    }
  };

  const handleQuickSupplierCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/suppliers`, {
        name: quickSupplierName,
        categories: ['Finishes'],
        contacts: [],
        address: '',
        notes: ''
      });
      toast.success('Tedarikçi eklendi');
      setQuickSupplierOpen(false);
      setQuickSupplierName('');
      await loadSuppliers();
      setFormData({ ...formData, supplier: response.data.name });
    } catch (error) {
      toast.error('Tedarikçi eklenemedi');
    }
  };
  
  // Get unique values for filters
  const uniqueSuppliers = [...new Set(finishes.map(f => f.supplier).filter(s => s && s.trim() !== ''))];
  const uniqueNames = [...new Set(finishes.map(f => f.name).filter(n => n && n.trim() !== ''))];
  const uniqueColors = [...new Set(finishes.flatMap(f => f.colors || []).filter(c => c && c.trim() !== ''))];
  
  // Filter finishes
  const filteredFinishes = finishes.filter(finish => {
    if (filterSupplier && filterSupplier !== 'all' && finish.supplier !== filterSupplier) return false;
    if (filterName && filterName !== 'all' && finish.name !== filterName) return false;
    if (filterColor && filterColor !== 'all' && !(finish.colors || []).includes(filterColor)) return false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API}/finishes/${editingId}`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price)
        });
        toast.success('Finish güncellendi');
      } else {
        await axios.post(`${API}/finishes`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price)
        });
        toast.success('Finish eklendi');
      }
      setOpen(false);
      setEditingId(null);
      setFormData({ name: '', colors: [], brand: '', supplier: '', unit_price: '', unit_type: 'sqft' });
      setColorInput('');
      loadFinishes();
    } catch (error) {
      toast.error(editingId ? 'Finish güncellenemedi' : 'Finish eklenemedi');
    }
  };

  const handleEdit = (finish) => {
    setEditingId(finish.id);
    setFormData({
      name: finish.name,
      colors: finish.colors || [],
      brand: finish.brand,
      supplier: finish.supplier,
      unit_price: finish.unit_price.toString(),
      unit_type: finish.unit_type
    });
    setOpen(true);
  };

  const addColor = () => {
    if (colorInput.trim()) {
      setFormData({...formData, colors: [...formData.colors, colorInput.trim()]});
      setColorInput('');
    }
  };

  const removeColor = (index) => {
    setFormData({...formData, colors: formData.colors.filter((_, i) => i !== index)});
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/finishes/${id}`);
      toast.success('Finish silindi');
      loadFinishes();
    } catch (error) {
      toast.error('Finish silinemedi');
    }
  };

  const exportExcel = () => {
    const exportData = finishes.map(f => ({
      'name': f.name,
      'brand': f.brand,
      'supplier': f.supplier,
      'unit_price': f.unit_price,
      'unit_type': f.unit_type,
      'colors': (f.colors || []).join(',')
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Finishes');
    XLSX.writeFile(wb, `Finishes_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Excel indirildi');
  };

  const downloadTemplate = () => {
    const template = [{
      'name': 'Vernik Mat',
      'brand': 'ABC',
      'supplier': 'Tedarikçi A',
      'unit_price': 25.00,
      'unit_type': 'litre',
      'colors': 'Şeffaf'
    }];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Finishes');
    XLSX.writeFile(wb, 'Finishes_Ornek.xlsx');
    toast.success('Örnek Excel indirildi');
  };

  const [importResult, setImportResult] = useState(null);
  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post(`${API}/finishes/csv-import`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportResult(response.data);
      loadFinishes();
      toast.success('Excel yüklendi!');
    } catch (error) {
      toast.error('Excel yüklenemedi: ' + (error.response?.data?.detail || error.message));
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Finishes</h1>
          <p className="text-neutral-600 mt-1">Finish kütüphanesini yönetin (Vernik, Boya, vb.)</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <Plus size={16} className="mr-2" />
              Yeni Finish
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Finish Düzenle' : 'Yeni Finish Ekle'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Finish Adı</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="örn: Mat Vernik, Boya" />
              </div>
              <div>
                <Label>Renkler</Label>
                <div className="flex gap-2">
                  <Input 
                    value={colorInput} 
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                    placeholder="Renk adı girin" 
                  />
                  <Button type="button" onClick={addColor} size="sm">
                    <Plus size={14} />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.colors.map((color, idx) => (
                    <div key={idx} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                      <span>{color}</span>
                      <button type="button" onClick={() => removeColor(idx)} className="hover:text-red-600">×</button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Marka</Label>
                <Input value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} required />
              </div>
              <div>
                <Label>Tedarikçi</Label>
                <div className="flex gap-2">
                  <Select 
                    value={formData.supplier || undefined} 
                    onValueChange={(val) => {
                      if (val === '__create_new__') {
                        setQuickSupplierOpen(true);
                      } else {
                        setFormData({...formData, supplier: val});
                      }
                    }}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Tedarikçi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__create_new__" className="text-green-600 font-semibold">
                        + Yeni Tedarikçi Ekle
                      </SelectItem>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.name}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Birim Fiyat ($)</Label>
                <Input type="number" step="0.01" value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: e.target.value})} required />
              </div>
              <div>
                <Label>Birim Tipi</Label>
                <Select value={formData.unit_type} onValueChange={(val) => setFormData({...formData, unit_type: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sqft">sqft</SelectItem>
                    <SelectItem value="litre">litre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
                {editingId ? 'Güncelle' : 'Kaydet'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Quick Supplier Create Dialog */}
        <Dialog open={quickSupplierOpen} onOpenChange={setQuickSupplierOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hızlı Tedarikçi Ekle</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleQuickSupplierCreate} className="space-y-4">
              <div>
                <Label>Tedarikçi Adı</Label>
                <Input
                  value={quickSupplierName}
                  onChange={(e) => setQuickSupplierName(e.target.value)}
                  placeholder="Firma adı"
                  required
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setQuickSupplierOpen(false)} className="flex-1">
                  İptal
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                  Ekle
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Excel Import/Export Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base">📁 Excel İçe/Dışa Aktarma</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={exportExcel} className="bg-white">
              <Download size={16} className="mr-2" />
              Excel İndir
            </Button>
            <Button variant="outline" onClick={downloadTemplate} className="bg-white">
              <FileText size={16} className="mr-2" />
              Örnek Excel İndir
            </Button>
            <label htmlFor="excel-import-finishes">
              <Button variant="outline" className="bg-white" type="button" onClick={() => document.getElementById('excel-import-finishes').click()}>
                <Plus size={16} className="mr-2" />
                Excel Yükle
              </Button>
              <input
                id="excel-import-finishes"
                type="file"
                accept=".xlsx,.csv"
                onChange={handleExcelImport}
                className="hidden"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      {importResult && (
        <Dialog open={!!importResult} onOpenChange={() => setImportResult(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Excel Yükleme Sonucu</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-green-600 font-semibold">✅ {importResult.added} kayıt eklendi</p>
              <p className="text-blue-600 font-semibold">🔄 {importResult.updated} kayıt güncellendi</p>
              <p className="text-neutral-600">📊 Toplam: {importResult.total_processed} işlem</p>
              {importResult.errors.length > 0 && (
                <div className="mt-4">
                  <p className="text-red-600 font-semibold">❌ {importResult.errors.length} hata:</p>
                  <div className="max-h-40 overflow-y-auto bg-red-50 p-2 rounded mt-2">
                    {importResult.errors.map((err, idx) => (
                      <p key={idx} className="text-sm text-red-700">{err}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Button onClick={() => setImportResult(null)}>Tamam</Button>
          </DialogContent>
        </Dialog>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Tedarikçi</Label>
              <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm tedarikçiler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm tedarikçiler</SelectItem>
                  {uniqueSuppliers.map(supplier => (
                    <SelectItem key={supplier} value={supplier}>{supplier}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Finish Adı</Label>
              <Select value={filterName} onValueChange={setFilterName}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm finishes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm finishes</SelectItem>
                  {uniqueNames.map(name => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Renk</Label>
              <Select value={filterColor} onValueChange={setFilterColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm renkler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm renkler</SelectItem>
                  {uniqueColors.map(color => (
                    <SelectItem key={color} value={color}>{color}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFinishes.map((finish) => (
          <Card key={finish.id}>
            <CardHeader>
              <CardTitle className="text-lg">{finish.name}</CardTitle>
              <CardDescription>{finish.brand}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {finish.colors && finish.colors.length > 0 && (
                  <div>
                    <span className="font-semibold">Renkler:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {finish.colors.map((color, idx) => (
                        <span key={idx} className="bg-neutral-200 px-2 py-0.5 rounded text-xs">{color}</span>
                      ))}
                    </div>
                  </div>
                )}
                <p><span className="font-semibold">Tedarikçi:</span> {finish.supplier}</p>
                <p><span className="font-semibold">Fiyat:</span> ${finish.unit_price} / {finish.unit_type}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(finish)}>Düzenle</Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(finish.id)}>
                  <Trash2 size={14} className="mr-1" /> Sil
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Hardware Page
const HardwarePage = () => {
  const [hardware, setHardware] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', colors: [], brand: '', unit_type: 'adet', unit_price: '', supplier: ''
  });
  const [colorInput, setColorInput] = useState('');
  const [quickSupplierOpen, setQuickSupplierOpen] = useState(false);
  const [quickSupplierName, setQuickSupplierName] = useState('');
  
  // Filters
  const [filterSupplier, setFilterSupplier] = useState('all');
  const [filterName, setFilterName] = useState('all');
  const [filterColor, setFilterColor] = useState('all');

  useEffect(() => {
    loadHardware();
    loadSuppliers();
  }, []);

  const loadHardware = async () => {
    try {
      const response = await axios.get(`${API}/hardware`);
      setHardware(response.data);
    } catch (error) {
      toast.error('Donanımlar yüklenemedi');
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      console.error('Suppliers load error');
    }
  };

  const handleQuickSupplierCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/suppliers`, {
        name: quickSupplierName,
        categories: ['Hardware'],
        contacts: [],
        address: '',
        notes: ''
      });
      toast.success('Tedarikçi eklendi');
      setQuickSupplierOpen(false);
      setQuickSupplierName('');
      await loadSuppliers();
      setFormData({ ...formData, supplier: response.data.name });
    } catch (error) {
      toast.error('Tedarikçi eklenemedi');
    }
  };
  
  // Get unique values for filters
  const uniqueSuppliers = [...new Set(hardware.map(h => h.supplier).filter(s => s && s.trim() !== ''))];
  const uniqueNames = [...new Set(hardware.map(h => h.name).filter(n => n && n.trim() !== ''))];
  const uniqueColors = [...new Set(hardware.flatMap(h => h.colors || []).filter(c => c && c.trim() !== ''))];
  
  // Filter hardware
  const filteredHardware = hardware.filter(hw => {
    if (filterSupplier && filterSupplier !== 'all' && hw.supplier !== filterSupplier) return false;
    if (filterName && filterName !== 'all' && hw.name !== filterName) return false;
    if (filterColor && filterColor !== 'all' && !(hw.colors || []).includes(filterColor)) return false;
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing
        await axios.put(`${API}/hardware/${editingId}`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price)
        });
        toast.success('Donanım güncellendi');
      } else {
        // Create new
        await axios.post(`${API}/hardware`, {
          ...formData,
          unit_price: parseFloat(formData.unit_price)
        });
        toast.success('Donanım eklendi');
      }
      setOpen(false);
      setEditingId(null);
      setFormData({ name: '', colors: [], brand: '', unit_type: 'adet', unit_price: '', supplier: '' });
      setColorInput('');
      loadHardware();
    } catch (error) {
      toast.error(editingId ? 'Donanım güncellenemedi' : 'Donanım eklenemedi');
    }
  };

  const handleEdit = (hw) => {
    setEditingId(hw.id);
    setFormData({
      name: hw.name,
      colors: hw.colors || [],
      brand: hw.brand,
      unit_type: hw.unit_type,
      unit_price: hw.unit_price.toString(),
      supplier: hw.supplier
    });
    setOpen(true);
  };

  const addColor = () => {
    if (colorInput.trim()) {
      setFormData({...formData, colors: [...formData.colors, colorInput.trim()]});
      setColorInput('');
    }
  };

  const removeColor = (index) => {
    setFormData({...formData, colors: formData.colors.filter((_, i) => i !== index)});
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/hardware/${id}`);
      toast.success('Donanım silindi');
      loadHardware();
    } catch (error) {
      toast.error('Donanım silinemedi');
    }
  };

  // Excel Export
  const exportExcel = () => {
    const exportData = hardware.map(h => ({
      'name': h.name,
      'brand': h.brand,
      'supplier': h.supplier,
      'unit_price': h.unit_price,
      'unit_type': h.unit_type,
      'colors': (h.colors || []).join(',')
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Donanımlar');
    XLSX.writeFile(wb, `Donanımlar_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Excel indirildi');
  };

  const downloadTemplate = () => {
    const template = [{
      'name': 'Menteşe XYZ',
      'brand': 'ABC',
      'supplier': 'Tedarikçi A',
      'unit_price': 2.50,
      'unit_type': 'adet',
      'colors': 'Gümüş,Siyah'
    }];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Donanımlar');
    XLSX.writeFile(wb, 'Donanımlar_Ornek.xlsx');
    toast.success('Örnek Excel indirildi');
  };

  const [importResult, setImportResult] = useState(null);
  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post(`${API}/hardware/csv-import`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportResult(response.data);
      loadHardware();
      toast.success('Excel yüklendi!');
    } catch (error) {
      toast.error('Excel yüklenemedi: ' + (error.response?.data?.detail || error.message));
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Donanımlar</h1>
          <p className="text-neutral-600 mt-1">Donanım kütüphanesini yönetin</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700" data-testid="add-hardware-btn">
              <Plus size={16} className="mr-2" />
              Yeni Donanım
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Donanım Düzenle' : 'Yeni Donanım Ekle'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Donanım Adı</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required data-testid="hardware-name-input" />
              </div>
              <div>
                <Label>Renkler</Label>
                <div className="flex gap-2">
                  <Input 
                    value={colorInput} 
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                    placeholder="Renk adı girin" 
                    data-testid="hardware-color-input"
                  />
                  <Button type="button" onClick={addColor} size="sm" data-testid="add-hardware-color-btn">
                    <Plus size={14} />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.colors.map((color, idx) => (
                    <div key={idx} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-2" data-testid={`hardware-color-tag-${idx}`}>
                      <span>{color}</span>
                      <button type="button" onClick={() => removeColor(idx)} className="hover:text-red-600" data-testid={`remove-hardware-color-${idx}`}>
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Marka</Label>
                <Input value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} required data-testid="hardware-brand-input" />
              </div>
              <div>
                <Label>Birim Tipi</Label>
                <Select value={formData.unit_type} onValueChange={(val) => setFormData({...formData, unit_type: val})}>
                  <SelectTrigger data-testid="hardware-unit-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="adet">adet</SelectItem>
                    <SelectItem value="set">set</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Birim Fiyat ($)</Label>
                <Input type="number" step="0.01" value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: e.target.value})} required data-testid="hardware-price-input" />
              </div>
              <div>
                <Label>Tedarikçi</Label>
                <div className="flex gap-2">
                  <Select 
                    value={formData.supplier || undefined} 
                    onValueChange={(val) => {
                      if (val === '__create_new__') {
                        setQuickSupplierOpen(true);
                      } else {
                        setFormData({...formData, supplier: val});
                      }
                    }}
                  >
                    <SelectTrigger data-testid="hardware-supplier-select" className="flex-1">
                      <SelectValue placeholder="Tedarikçi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__create_new__" className="text-green-600 font-semibold">
                        + Yeni Tedarikçi Ekle
                      </SelectItem>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.name}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700" data-testid="hardware-submit-btn">
                {editingId ? 'Güncelle' : 'Kaydet'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Quick Supplier Create Dialog */}
        <Dialog open={quickSupplierOpen} onOpenChange={setQuickSupplierOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hızlı Tedarikçi Ekle</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleQuickSupplierCreate} className="space-y-4">
              <div>
                <Label>Tedarikçi Adı</Label>
                <Input
                  value={quickSupplierName}
                  onChange={(e) => setQuickSupplierName(e.target.value)}
                  placeholder="Firma adı"
                  required
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setQuickSupplierOpen(false)} className="flex-1">
                  İptal
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                  Ekle
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Excel Import/Export Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base">📁 Excel İçe/Dışa Aktarma</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={exportExcel} className="bg-white">
              <Download size={16} className="mr-2" />
              Excel İndir
            </Button>
            <Button variant="outline" onClick={downloadTemplate} className="bg-white">
              <FileText size={16} className="mr-2" />
              Örnek Excel İndir
            </Button>
            <label htmlFor="excel-import-hardware">
              <Button variant="outline" className="bg-white" type="button" onClick={() => document.getElementById('excel-import-hardware').click()}>
                <Plus size={16} className="mr-2" />
                Excel Yükle
              </Button>
              <input
                id="excel-import-hardware"
                type="file"
                accept=".xlsx,.csv"
                onChange={handleExcelImport}
                className="hidden"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      {importResult && (
        <Dialog open={!!importResult} onOpenChange={() => setImportResult(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Excel Yükleme Sonucu</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-green-600 font-semibold">✅ {importResult.added} kayıt eklendi</p>
              <p className="text-blue-600 font-semibold">🔄 {importResult.updated} kayıt güncellendi</p>
              <p className="text-neutral-600">📊 Toplam: {importResult.total_processed} işlem</p>
              {importResult.errors.length > 0 && (
                <div className="mt-4">
                  <p className="text-red-600 font-semibold">❌ {importResult.errors.length} hata:</p>
                  <div className="max-h-40 overflow-y-auto bg-red-50 p-2 rounded mt-2">
                    {importResult.errors.map((err, idx) => (
                      <p key={idx} className="text-sm text-red-700">{err}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Button onClick={() => setImportResult(null)}>Tamam</Button>
          </DialogContent>
        </Dialog>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Tedarikçi</Label>
              <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm tedarikçiler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm tedarikçiler</SelectItem>
                  {uniqueSuppliers.map(supplier => (
                    <SelectItem key={supplier} value={supplier}>{supplier}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Donanım Adı</Label>
              <Select value={filterName} onValueChange={setFilterName}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm donanımlar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm donanımlar</SelectItem>
                  {uniqueNames.map(name => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Renk</Label>
              <Select value={filterColor} onValueChange={setFilterColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm renkler" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm renkler</SelectItem>
                  {uniqueColors.map(color => (
                    <SelectItem key={color} value={color}>{color}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHardware.map((hw) => (
          <Card key={hw.id} data-testid={`hardware-card-${hw.id}`}>
            <CardHeader>
              <CardTitle className="text-lg">{hw.name}</CardTitle>
              <CardDescription>{hw.brand}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {hw.colors && hw.colors.length > 0 && (
                  <div>
                    <span className="font-semibold">Renkler:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {hw.colors.map((color, idx) => (
                        <span key={idx} className="bg-neutral-200 px-2 py-0.5 rounded text-xs">{color}</span>
                      ))}
                    </div>
                  </div>
                )}
                <p><span className="font-semibold">Tedarikçi:</span> {hw.supplier}</p>
                <p><span className="font-semibold">Fiyat:</span> ${hw.unit_price} / {hw.unit_type}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(hw)} data-testid={`edit-hardware-${hw.id}`}>
                  Düzenle
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(hw.id)} data-testid={`delete-hardware-${hw.id}`}>
                  <Trash2 size={14} className="mr-1" /> Sil
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Projects List Page
const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [gcs, setGCs] = useState([]);
  const [open, setOpen] = useState(false);
  const [gcDialogOpen, setGCDialogOpen] = useState(false);
  const [newGCData, setNewGCData] = useState({ name: '', phone: '', email: '' });
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    closing_date: '', 
    bidders: '', 
    architect: '', 
    location: '' 
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadProjects();
    loadGCs();
    initSampleData();
  }, []);

  const loadGCs = async () => {
    try {
      const response = await axios.get(`${API}/general-contractors`);
      setGCs(response.data);
    } catch (error) {
      console.error('GC listesi yüklenemedi');
    }
  };

  const handleQuickAddGC = async (e) => {
    e.preventDefault();
    if (!newGCData.name) {
      toast.error('GC adı gerekli');
      return;
    }

    try {
      const gcData = {
        name: newGCData.name,
        contacts: newGCData.phone || newGCData.email ? [{
          name: '',
          phone: newGCData.phone || '',
          email: newGCData.email || '',
          notes: ''
        }] : [],
        address: '',
        notes: ''
      };

      const response = await axios.post(`${API}/general-contractors`, gcData);
      toast.success('GC eklendi');
      setGCDialogOpen(false);
      setNewGCData({ name: '', phone: '', email: '' });
      loadGCs();
      
      // Otomatik olarak yeni eklenen GC'yi seç
      setFormData({ ...formData, bidders: response.data.name });
    } catch (error) {
      toast.error('GC eklenemedi');
    }
  };

  const initSampleData = async () => {
    try {
      await axios.post(`${API}/init-sample-data`);
    } catch (error) {
      console.log('Sample data init:', error);
    }
  };

  const loadProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      toast.error('Projeler yüklenemedi');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/projects`, formData);
      toast.success('Proje oluşturuldu');
      setOpen(false);
      setFormData({ name: '', description: '', closing_date: '', bidders: '', architect: '', location: '' });
      navigate(`/projeler/${response.data.id}`);
    } catch (error) {
      toast.error('Proje oluşturulamadı');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/projects/${id}`);
      toast.success('Proje silindi');
      loadProjects();
    } catch (error) {
      toast.error('Proje silinemedi');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Projeler</h1>
          <p className="text-neutral-600 mt-1">Tüm projelerinizi görüntüleyin ve yönetin</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700" data-testid="create-project-btn">
              <Plus size={16} className="mr-2" />
              Yeni Proje
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Proje Oluştur</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Proje Adı</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required data-testid="project-name-input" />
              </div>
              <div>
                <Label>Açıklama</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} data-testid="project-description-input" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Kapanış Tarihi</Label>
                  <Input type="date" value={formData.closing_date} onChange={(e) => setFormData({...formData, closing_date: e.target.value})} />
                </div>
                <div>
                  <Label>Konum</Label>
                  <Input value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                </div>
              </div>
              <div>
                <Label>Mimar</Label>
                <Input value={formData.architect} onChange={(e) => setFormData({...formData, architect: e.target.value})} />
              </div>
              <div>
                <Label>Teklif Verenler (Bidders)</Label>
                <div className="flex gap-2">
                  <Select value={formData.bidders || undefined} onValueChange={(value) => setFormData({...formData, bidders: value})}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="GC Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {gcs.map((gc) => (
                        <SelectItem key={gc.id} value={gc.name}>
                          {gc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button type="button" size="sm" variant="outline" onClick={() => setGCDialogOpen(true)}>
                    <Plus size={14} className="mr-1" />
                    Yeni GC
                  </Button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700" data-testid="project-submit-btn">Oluştur</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Add GC Dialog */}
      <Dialog open={gcDialogOpen} onOpenChange={setGCDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Hızlı GC Ekle</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleQuickAddGC} className="space-y-4">
            <div>
              <Label>GC Adı *</Label>
              <Input
                value={newGCData.name}
                onChange={(e) => setNewGCData({...newGCData, name: e.target.value})}
                placeholder="Firma adı"
                required
              />
            </div>
            <div>
              <Label>Telefon</Label>
              <Input
                value={newGCData.phone}
                onChange={(e) => setNewGCData({...newGCData, phone: e.target.value})}
                placeholder="İsteğe bağlı"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={newGCData.email}
                onChange={(e) => setNewGCData({...newGCData, email: e.target.value})}
                placeholder="İsteğe bağlı"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => { setGCDialogOpen(false); setNewGCData({ name: '', phone: '', email: '' }); }}>
                İptal
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                Ekle
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <Card key={project.id} className="hover:shadow-lg transition cursor-pointer" onClick={() => navigate(`/projeler/${project.id}`)} data-testid={`project-card-${project.id}`}>
            <CardHeader>
              <CardTitle>{project.name}</CardTitle>
              <CardDescription>{project.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-neutral-600">{project.work_items?.length || 0} İş Kalemi</p>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/projeler/${project.id}`); }} data-testid={`view-project-${project.id}`}>Görüntüle</Button>
                <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }} data-testid={`delete-project-${project.id}`}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Raporlar (Bid Calculation) Page
const RaporlarPage = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [coverings, setCoverings] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [hardware, setHardware] = useState([]);
  const [bidReports, setBidReports] = useState([]);
  const [selectedRevision, setSelectedRevision] = useState(null);
  
  // Editable bid data
  const [bidData, setBidData] = useState({
    materialCost: 0,
    coveringsCost: 0,
    finishesCost: 0,
    hardwareCost: 0,
    shopLabourTime: 0,
    shopLabourCost: 0,
    installationLabourTime: 0,
    installationLabourCost: 0,
    customLabourItems: [],
    escalationPercent: 2.0,
    logisticsPercent: 13.0,
    warrantyPercent: 2.0,
    markupPercent: 20.0
  });
  
  useEffect(() => {
    loadProjects();
    loadMaterials();
    loadCoverings();
    loadFinishes();
    loadHardware();
  }, []);
  
  useEffect(() => {
    if (selectedProjectId) {
      loadProjectDetails();
      loadBidReports();
    }
  }, [selectedProjectId]);
  
  const loadProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      toast.error('Projeler yüklenemedi');
    }
  };
  
  const loadMaterials = async () => {
    try {
      const response = await axios.get(`${API}/materials`);
      setMaterials(response.data);
    } catch (error) {
      console.error('Materials load error');
    }
  };
  
  const loadCoverings = async () => {
    try {
      const response = await axios.get(`${API}/coverings`);
      setCoverings(response.data);
    } catch (error) {
      console.error('Coverings load error');
    }
  };
  
  const loadFinishes = async () => {
    try {
      const response = await axios.get(`${API}/finishes`);
      setFinishes(response.data);
    } catch (error) {
      console.error('Finishes load error');
    }
  };
  
  const loadHardware = async () => {
    try {
      const response = await axios.get(`${API}/hardware`);
      setHardware(response.data);
    } catch (error) {
      console.error('Hardware load error');
    }
  };
  
  const loadProjectDetails = async () => {
    try {
      const response = await axios.get(`${API}/projects/${selectedProjectId}`);
      setSelectedProject(response.data);
      calculateCostsFromProject(response.data);
    } catch (error) {
      toast.error('Proje detayları yüklenemedi');
    }
  };
  
  const loadBidReports = async () => {
    try {
      const response = await axios.get(`${API}/bid-reports/project/${selectedProjectId}`);
      setBidReports(response.data);
    } catch (error) {
      console.error('Bid reports load error');
    }
  };
  
  const calculateCostsFromProject = (project) => {
    let materialCost = 0, coveringsCost = 0, finishesCost = 0, hardwareCost = 0;
    let shopLabourTime = 0, installationLabourTime = 0;
    
    project.work_items?.forEach(workItem => {
      workItem.components?.forEach(component => {
        component.parts?.forEach(part => {
          part.sub_parts?.forEach(subPart => {
            const material = materials.find(m => m.id === subPart.material_id);
            if (material) {
              materialCost += subPart.sqft * material.unit_price * workItem.quantity;
            }
            
            if (subPart.covering_id) {
              const covering = coverings.find(c => c.id === subPart.covering_id);
              if (covering) {
                coveringsCost += subPart.covering_sqft * covering.unit_price * workItem.quantity;
                if (subPart.covering_edge_length_feet > 0 && covering.unit_type === 'feet') {
                  coveringsCost += subPart.covering_edge_length_feet * covering.unit_price * workItem.quantity;
                }
              }
            }
            
            if (subPart.finish_id) {
              const finish = finishes.find(f => f.id === subPart.finish_id);
              if (finish) {
                finishesCost += subPart.finish_sqft * finish.unit_price * workItem.quantity;
              }
            }
          });
          
          if (part.has_paint && part.paint_material_id) {
            const paintMat = materials.find(m => m.id === part.paint_material_id);
            if (paintMat) {
              finishesCost += part.paint_sqft * paintMat.unit_price * workItem.quantity;
            }
          }
        });
        
        component.hardware_list?.forEach(hw => {
          const hardwareItem = hardware.find(h => h.id === hw.hardware_id);
          if (hardwareItem) {
            const multiplier = component.parts?.filter(p => p.part_category === hw.multiplier_field).length || 1;
            hardwareCost += hardwareItem.unit_price * hw.quantity_per_unit * multiplier * workItem.quantity;
          }
        });
        
        shopLabourTime += component.production_hours * workItem.quantity;
        installationLabourTime += component.assembly_hours * workItem.quantity;
      });
    });
    
    setBidData({
      ...bidData,
      materialCost,
      coveringsCost,
      finishesCost,
      hardwareCost,
      shopLabourTime,
      shopLabourCost: shopLabourTime * (project.production_hourly_rate || 0),
      installationLabourTime,
      installationLabourCost: installationLabourTime * (project.assembly_hourly_rate || 0),
      escalationPercent: project.bid_percentages?.escalation_overhead || 2.0,
      logisticsPercent: project.bid_percentages?.logistics_management || 13.0,
      warrantyPercent: project.bid_percentages?.warranty || 2.0,
      markupPercent: project.bid_percentages?.markup_profit || 20.0
    });
  };
  
  const addCustomLabourItem = () => {
    setBidData({
      ...bidData,
      customLabourItems: [...bidData.customLabourItems, { name: '', time: 0, unit: 'Hrs', rate: 0 }]
    });
  };
  
  const updateCustomLabourItem = (index, field, value) => {
    const updated = [...bidData.customLabourItems];
    updated[index][field] = value;
    setBidData({ ...bidData, customLabourItems: updated });
  };
  
  const removeCustomLabourItem = (index) => {
    setBidData({
      ...bidData,
      customLabourItems: bidData.customLabourItems.filter((_, i) => i !== index)
    });
  };
  
  const calculateTotals = () => {
    const materialTotal = bidData.materialCost + bidData.coveringsCost + bidData.finishesCost + bidData.hardwareCost;
    const labourTotal = bidData.shopLabourCost + bidData.installationLabourCost + 
      bidData.customLabourItems.reduce((sum, item) => sum + (item.time * item.rate), 0);
    const subtotal = materialTotal + labourTotal;
    
    const escalation = subtotal * (bidData.escalationPercent / 100);
    const logistics = subtotal * (bidData.logisticsPercent / 100);
    const warranty = subtotal * (bidData.warrantyPercent / 100);
    
    const projectCost = subtotal + escalation + logistics + warranty;
    const total = projectCost * (1 + bidData.markupPercent / 100);
    const profit = total - projectCost;
    
    return { materialTotal, labourTotal, subtotal, escalation, logistics, warranty, projectCost, total, profit };
  };
  
  const saveBidReport = async () => {
    if (!selectedProjectId) {
      toast.error('Lütfen proje seçin');
      return;
    }
    
    if (!selectedRevision) {
      toast.error('Lütfen önce bir revizyon seçin veya yeni revizyon oluşturun');
      return;
    }
    
    try {
      await axios.put(`${API}/bid-reports/${selectedRevision.id}`, {
        project_id: selectedProjectId,
        material_cost: bidData.materialCost,
        coverings_cost: bidData.coveringsCost,
        finishes_cost: bidData.finishesCost,
        hardware_cost: bidData.hardwareCost,
        shop_labour_time: bidData.shopLabourTime,
        shop_labour_cost: bidData.shopLabourCost,
        installation_labour_time: bidData.installationLabourTime,
        installation_labour_cost: bidData.installationLabourCost,
        custom_labour_items: bidData.customLabourItems,
        escalation_overhead_percent: bidData.escalationPercent,
        logistics_management_percent: bidData.logisticsPercent,
        warranty_percent: bidData.warrantyPercent,
        markup_profit_percent: bidData.markupPercent
      });
      toast.success('Revizyon güncellendi!');
      loadBidReports();
    } catch (error) {
      toast.error('Güncelleme başarısız');
    }
  };
  
  const saveAsNewRevision = async () => {
    if (!selectedProjectId) {
      toast.error('Lütfen proje seçin');
      return;
    }
    
    try {
      await axios.post(`${API}/bid-reports`, {
        project_id: selectedProjectId,
        material_cost: bidData.materialCost,
        coverings_cost: bidData.coveringsCost,
        finishes_cost: bidData.finishesCost,
        hardware_cost: bidData.hardwareCost,
        shop_labour_time: bidData.shopLabourTime,
        shop_labour_cost: bidData.shopLabourCost,
        installation_labour_time: bidData.installationLabourTime,
        installation_labour_cost: bidData.installationLabourCost,
        custom_labour_items: bidData.customLabourItems,
        escalation_overhead_percent: bidData.escalationPercent,
        logistics_management_percent: bidData.logisticsPercent,
        warranty_percent: bidData.warrantyPercent,
        markup_profit_percent: bidData.markupPercent
      });
      toast.success('Yeni revizyon oluşturuldu!');
      loadBidReports();
      setSelectedRevision(null); // Clear selection after creating new
    } catch (error) {
      toast.error('Yeni revizyon oluşturulamadı');
    }
  };
  
  const loadRevision = (report) => {
    setSelectedRevision(report);
    setBidData({
      materialCost: report.material_cost,
      coveringsCost: report.coverings_cost,
      finishesCost: report.finishes_cost,
      hardwareCost: report.hardware_cost,
      shopLabourTime: report.shop_labour_time,
      shopLabourCost: report.shop_labour_cost,
      installationLabourTime: report.installation_labour_time,
      installationLabourCost: report.installation_labour_cost,
      customLabourItems: report.custom_labour_items || [],
      escalationPercent: report.escalation_overhead_percent,
      logisticsPercent: report.logistics_management_percent,
      warrantyPercent: report.warranty_percent,
      markupPercent: report.markup_profit_percent
    });
  };
  
  const totals = calculateTotals();
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Bid Calculation Raporları</h1>
          <p className="text-neutral-600 mt-1">Proje bazlı maliyet raporları oluşturun ve revizyon geçmişini görüntüleyin</p>
        </div>
      </div>
      
      {/* Project Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Proje Seçin</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger>
              <SelectValue placeholder="Proje seçin" />
            </SelectTrigger>
            <SelectContent>
              {projects.map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      
      {selectedProject && (
        <>
          {/* Project Info Header */}
          <Card className="bg-blue-50">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="font-semibold">Proje:</p>
                  <p>{selectedProject.name}</p>
                </div>
                <div>
                  <p className="font-semibold">Mimar:</p>
                  <p>{selectedProject.architect || '-'}</p>
                </div>
                <div>
                  <p className="font-semibold">Kapanış Tarihi:</p>
                  <p>{selectedProject.closing_date || '-'}</p>
                </div>
                <div>
                  <p className="font-semibold">Konum:</p>
                  <p>{selectedProject.location || '-'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Revisions */}
          {bidReports.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Revizyon Geçmişi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {bidReports.map(report => (
                    <Button 
                      key={report.id} 
                      variant={selectedRevision?.id === report.id ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => loadRevision(report)}
                    >
                      R{report.revision_number}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Bid Calculation Form */}
          <Card>
            <CardHeader>
              <CardTitle>Bid Calculation - {selectedRevision ? `R${selectedRevision.revision_number}` : 'Yeni'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-blue-100">
                    <tr>
                      <th className="p-2 text-left font-bold text-blue-900" colSpan="2">BID CALCULATION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Material Cost Section */}
                    <tr className="bg-neutral-100">
                      <td className="p-2 font-semibold" colSpan="2">Material cost</td>
                    </tr>
                    <tr>
                      <td className="p-2">Substrate Cost</td>
                      <td className="p-2 text-right">${bidData.materialCost.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Coverings Cost</td>
                      <td className="p-2 text-right">${bidData.coveringsCost.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Finishes Cost</td>
                      <td className="p-2 text-right">${bidData.finishesCost.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Hardware Cost</td>
                      <td className="p-2 text-right">${bidData.hardwareCost.toFixed(2)}</td>
                    </tr>
                    <tr className="bg-neutral-100 font-semibold">
                      <td className="p-2">TOTAL COST</td>
                      <td className="p-2 text-right">${totals.materialTotal.toFixed(2)}</td>
                    </tr>
                    
                    {/* Labour Section */}
                    <tr className="bg-blue-900 text-white">
                      <td className="p-2 font-bold" colSpan="2">LABOUR</td>
                    </tr>
                    <tr className="bg-neutral-100">
                      <td className="p-2">Description</td>
                      <td className="p-2 text-right">Cost</td>
                    </tr>
                    <tr>
                      <td className="p-2">Shop Labour ({bidData.shopLabourTime.toFixed(1)} Hrs)</td>
                      <td className="p-2 text-right">${bidData.shopLabourCost.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Installation Labour ({bidData.installationLabourTime.toFixed(1)} Hrs)</td>
                      <td className="p-2 text-right">${bidData.installationLabourCost.toFixed(2)}</td>
                    </tr>
                    
                    {/* Custom Labour Items */}
                    {bidData.customLabourItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-2">{item.name} ({item.time} {item.unit})</td>
                        <td className="p-2 text-right">${(item.time * item.rate).toFixed(2)}</td>
                      </tr>
                    ))}
                    
                    <tr className="bg-neutral-100 font-semibold">
                      <td className="p-2">SUBTOTAL</td>
                      <td className="p-2 text-right">${totals.subtotal.toFixed(2)}</td>
                    </tr>
                    
                    {/* Markup Section */}
                    <tr className="bg-neutral-100">
                      <td className="p-2 font-semibold" colSpan="2">MARKUP</td>
                    </tr>
                    <tr>
                      <td className="p-2">Escalation+Overhead ({bidData.escalationPercent}%)</td>
                      <td className="p-2 text-right">${totals.escalation.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Logistic / Management ({bidData.logisticsPercent}%)</td>
                      <td className="p-2 text-right">${totals.logistics.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">2years of warranty mandatory ({bidData.warrantyPercent}%)</td>
                      <td className="p-2 text-right">${totals.warranty.toFixed(2)}</td>
                    </tr>
                    <tr className="bg-blue-100 font-bold">
                      <td className="p-2">PROJECT COST</td>
                      <td className="p-2 text-right">${totals.projectCost.toFixed(2)}</td>
                    </tr>
                    
                    {/* Final Total */}
                    <tr className="bg-amber-100 font-bold">
                      <td className="p-2">MARKUP ({bidData.markupPercent}%)</td>
                      <td className="p-2 text-right">TOTAL: ${totals.total.toFixed(2)}</td>
                    </tr>
                    <tr className="bg-green-100 font-bold">
                      <td className="p-2">PROFIT</td>
                      <td className="p-2 text-right">${totals.profit.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              {/* Edit Controls */}
              <div className="mt-6 space-y-4">
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Yüzdeleri Düzenle</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label className="text-xs">Escalation+Overhead (%)</Label>
                      <Input 
                        type="number" 
                        step="0.1"
                        value={bidData.escalationPercent}
                        onChange={(e) => setBidData({...bidData, escalationPercent: parseFloat(e.target.value) || 0})}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Logistics/Management (%)</Label>
                      <Input 
                        type="number" 
                        step="0.1"
                        value={bidData.logisticsPercent}
                        onChange={(e) => setBidData({...bidData, logisticsPercent: parseFloat(e.target.value) || 0})}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Warranty (%)</Label>
                      <Input 
                        type="number" 
                        step="0.1"
                        value={bidData.warrantyPercent}
                        onChange={(e) => setBidData({...bidData, warrantyPercent: parseFloat(e.target.value) || 0})}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Markup/Profit (%)</Label>
                      <Input 
                        type="number" 
                        step="0.1"
                        value={bidData.markupPercent}
                        onChange={(e) => setBidData({...bidData, markupPercent: parseFloat(e.target.value) || 0})}
                        className="h-8"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold">Ek İşçilik Kalemleri</h3>
                    <Button size="sm" onClick={addCustomLabourItem}>
                      <Plus size={14} className="mr-1" /> Ekle
                    </Button>
                  </div>
                  
                  {bidData.customLabourItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-5 gap-2 mb-2">
                      <Input 
                        placeholder="İsim"
                        value={item.name}
                        onChange={(e) => updateCustomLabourItem(idx, 'name', e.target.value)}
                        className="h-8"
                      />
                      <Input 
                        type="number"
                        placeholder="Süre"
                        value={item.time}
                        onChange={(e) => updateCustomLabourItem(idx, 'time', parseFloat(e.target.value) || 0)}
                        className="h-8"
                      />
                      <Select value={item.unit} onValueChange={(val) => updateCustomLabourItem(idx, 'unit', val)}>
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Hrs">Hrs</SelectItem>
                          <SelectItem value="Days">Days</SelectItem>
                          <SelectItem value="Month">Month</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input 
                        type="number"
                        placeholder="Rate ($)"
                        value={item.rate}
                        onChange={(e) => updateCustomLabourItem(idx, 'rate', parseFloat(e.target.value) || 0)}
                        className="h-8"
                      />
                      <Button variant="destructive" size="sm" onClick={() => removeCustomLabourItem(idx)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-end gap-3 pt-4 border-t">
                  {selectedRevision && (
                    <Button onClick={saveBidReport} className="bg-blue-600 hover:bg-blue-700">
                      💾 Kaydet
                    </Button>
                  )}
                  <Button onClick={saveAsNewRevision} className="bg-green-600 hover:bg-green-700">
                    ➕ Revizyon Olarak Kaydet
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

// Suppliers Page (Tedarikçiler)
const SuppliersPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [hardware, setHardware] = useState([]);
  const [coverings, setCoverings] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    categories: [],
    contacts: [{ name: '', phone: '', email: '', notes: '' }],
    address: '',
    notes: ''
  });

  useEffect(() => {
    loadSuppliers();
    loadProducts();
  }, []);

  const loadSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      toast.error('Tedarikçiler yüklenemedi');
    }
  };

  const loadProducts = async () => {
    try {
      const [materialsRes, hardwareRes, coveringsRes, finishesRes] = await Promise.all([
        axios.get(`${API}/materials`),
        axios.get(`${API}/hardware`),
        axios.get(`${API}/coverings`),
        axios.get(`${API}/finishes`)
      ]);
      setMaterials(materialsRes.data);
      setHardware(hardwareRes.data);
      setCoverings(coveringsRes.data);
      setFinishes(finishesRes.data);
    } catch (error) {
      console.error('Products load error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSupplier) {
        await axios.put(`${API}/suppliers/${editingSupplier.id}`, formData);
        toast.success('Tedarikçi güncellendi');
      } else {
        await axios.post(`${API}/suppliers`, formData);
        toast.success('Tedarikçi eklendi');
      }
      setDialogOpen(false);
      resetForm();
      loadSuppliers();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      categories: supplier.categories || [],
      contacts: supplier.contacts.length > 0 
        ? supplier.contacts.map(c => ({...c, notes: c.notes || ''}))
        : [{ name: '', phone: '', email: '', notes: '' }],
      address: supplier.address || '',
      notes: supplier.notes || ''
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu tedarikçiyi silmek istediğinizden emin misiniz?')) return;
    try {
      await axios.delete(`${API}/suppliers/${id}`);
      toast.success('Tedarikçi silindi');
      loadSuppliers();
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      categories: [],
      contacts: [{ name: '', phone: '', email: '', notes: '' }],
      address: '',
      notes: ''
    });
    setEditingSupplier(null);
  };

  const addContact = () => {
    setFormData({
      ...formData,
      contacts: [...formData.contacts, { name: '', phone: '', email: '', notes: '' }]
    });
  };

  const removeContact = (index) => {
    setFormData({
      ...formData,
      contacts: formData.contacts.filter((_, i) => i !== index)
    });
  };

  const updateContact = (index, field, value) => {
    const newContacts = [...formData.contacts];
    newContacts[index][field] = value;
    setFormData({ ...formData, contacts: newContacts });
  };

  const toggleCategory = (category) => {
    const cats = formData.categories.includes(category)
      ? formData.categories.filter(c => c !== category)
      : [...formData.categories, category];
    setFormData({ ...formData, categories: cats });
  };

  const getProductsBySupplier = (supplierName, category) => {
    if (!supplierName) return [];
    
    switch(category) {
      case 'Materials':
        return materials.filter(m => m.supplier === supplierName);
      case 'Hardware':
        return hardware.filter(h => h.supplier === supplierName);
      case 'Coverings':
        return coverings.filter(c => c.supplier === supplierName);
      case 'Finishes':
        return finishes.filter(f => f.supplier === supplierName);
      default:
        return [];
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Tedarikçiler</h1>
          <p className="text-neutral-600 mt-1">Tedarikçi firmalarınızı ve iletişim bilgilerini yönetin</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => { resetForm(); setDialogOpen(true); }}>
          <Plus size={16} className="mr-2" />
          Yeni Tedarikçi
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((supplier) => (
          <Card key={supplier.id} className="hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="text-lg">{supplier.name}</CardTitle>
              <CardDescription>
                {supplier.categories?.length > 0 ? supplier.categories.join(', ') : 'Kategori yok'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                {supplier.contacts?.length > 0 && (
                  <div>
                    <p className="font-semibold mb-1">İletişim:</p>
                    {supplier.contacts.map((contact, idx) => (
                      <div key={idx} className="text-xs text-neutral-600 ml-2 mb-2">
                        {contact.name && <p>• {contact.name}</p>}
                        {contact.phone && <p className="ml-3">{contact.phone}</p>}
                        {contact.email && <p className="ml-3">{contact.email}</p>}
                        {contact.notes && <p className="ml-3 text-neutral-500 italic">{contact.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
                {supplier.address && (
                  <div>
                    <p className="font-semibold">Adres:</p>
                    <p className="text-neutral-600">{supplier.address}</p>
                  </div>
                )}
                {supplier.notes && (
                  <div>
                    <p className="font-semibold">Notlar:</p>
                    <p className="text-neutral-600">{supplier.notes}</p>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(supplier)}>
                  Düzenle
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(supplier.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSupplier ? 'Tedarikçi Düzenle' : 'Yeni Tedarikçi Ekle'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Tedarikçi Adı</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Firma adı"
                required
              />
            </div>

            <div>
              <Label>Kategoriler</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {['Materials', 'Hardware', 'Coverings', 'Finishes'].map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    size="sm"
                    variant={formData.categories.includes(cat) ? 'default' : 'outline'}
                    onClick={() => toggleCategory(cat)}
                  >
                    {cat}
                  </Button>
                ))}
              </div>
              
              {/* Products by Category - Directly under category buttons */}
              {editingSupplier && formData.categories.length > 0 && (
                <Card className="mt-4 bg-amber-50 border-amber-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      📦 Bu Tedarikçinin Ürünleri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="multiple" className="w-full">
                      {formData.categories.map((category) => {
                        const products = getProductsBySupplier(editingSupplier.name, category);
                        
                        return (
                          <AccordionItem key={category} value={category} className="border-amber-300">
                            <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3">
                              <div className="flex items-center gap-2">
                                <span className="bg-amber-600 text-white px-3 py-1 rounded text-xs">
                                  {category}
                                </span>
                                <span className="text-neutral-600">
                                  {products.length} ürün
                                </span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              {products.length > 0 ? (
                                <div className="space-y-2 pl-4 pt-2">
                                  {products.map((product) => (
                                    <div key={product.id} className="text-sm text-neutral-700 py-2 px-3 bg-white rounded border border-amber-200">
                                      <div className="flex justify-between items-center">
                                        <div>
                                          <span className="font-medium">{product.name}</span>
                                          {product.brand && <span className="text-neutral-500 ml-2">- {product.brand}</span>}
                                        </div>
                                        <span className="text-green-600 font-semibold">
                                          ${product.unit_price?.toFixed(2)}/{product.unit_type}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-neutral-500 italic pl-4">Bu kategoride ürün bulunamadı</p>
                              )}
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </CardContent>
                </Card>
              )}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label>İletişim Kişileri</Label>
                <Button type="button" size="sm" variant="outline" onClick={addContact}>
                  <Plus size={14} className="mr-1" /> Kişi Ekle
                </Button>
              </div>
              {formData.contacts.map((contact, idx) => (
                <Card key={idx} className="p-3 mb-3">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm">Kişi {idx + 1}</Label>
                      {formData.contacts.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeContact(idx)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      )}
                    </div>
                    <Input
                      placeholder="İsim"
                      value={contact.name}
                      onChange={(e) => updateContact(idx, 'name', e.target.value)}
                    />
                    <Input
                      placeholder="Telefon"
                      value={contact.phone}
                      onChange={(e) => updateContact(idx, 'phone', e.target.value)}
                    />
                    <Input
                      type="email"
                      placeholder="Email"
                      value={contact.email}
                      onChange={(e) => updateContact(idx, 'email', e.target.value)}
                    />
                    <Textarea
                      placeholder="Kişiye özel notlar"
                      value={contact.notes || ''}
                      onChange={(e) => updateContact(idx, 'notes', e.target.value)}
                      rows={2}
                    />
                  </div>
                </Card>
              ))}
            </div>

            <div>
              <Label>Adres</Label>
              <Textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Tam adres"
                rows={3}
              />
            </div>

            <div>
              <Label>Notlar</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Ek notlar"
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                İptal
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                {editingSupplier ? 'Güncelle' : 'Kaydet'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// GC List Page (General Contractors)
const GCListPage = () => {
  const [gcs, setGCs] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGC, setEditingGC] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contacts: [{ name: '', phone: '', email: '', notes: '' }],
    address: '',
    notes: ''
  });

  useEffect(() => {
    loadGCs();
  }, []);

  const loadGCs = async () => {
    try {
      const response = await axios.get(`${API}/general-contractors`);
      setGCs(response.data);
    } catch (error) {
      toast.error('GC listesi yüklenemedi');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGC) {
        await axios.put(`${API}/general-contractors/${editingGC.id}`, formData);
        toast.success('GC güncellendi');
      } else {
        await axios.post(`${API}/general-contractors`, formData);
        toast.success('GC eklendi');
      }
      setDialogOpen(false);
      resetForm();
      loadGCs();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const handleEdit = (gc) => {
    setEditingGC(gc);
    setFormData({
      name: gc.name,
      contacts: gc.contacts.length > 0 
        ? gc.contacts.map(c => ({...c, notes: c.notes || ''}))
        : [{ name: '', phone: '', email: '', notes: '' }],
      address: gc.address || '',
      notes: gc.notes || ''
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu GC\'yi silmek istediğinizden emin misiniz?')) return;
    try {
      await axios.delete(`${API}/general-contractors/${id}`);
      toast.success('GC silindi');
      loadGCs();
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      contacts: [{ name: '', phone: '', email: '', notes: '' }],
      address: '',
      notes: ''
    });
    setEditingGC(null);
  };

  const addContact = () => {
    setFormData({
      ...formData,
      contacts: [...formData.contacts, { name: '', phone: '', email: '', notes: '' }]
    });
  };

  const removeContact = (index) => {
    setFormData({
      ...formData,
      contacts: formData.contacts.filter((_, i) => i !== index)
    });
  };

  const updateContact = (index, field, value) => {
    const newContacts = [...formData.contacts];
    newContacts[index][field] = value;
    setFormData({ ...formData, contacts: newContacts });
  };

  // Excel Export
  const exportToExcel = () => {
    const exportData = gcs.map(gc => {
      const contactNames = gc.contacts.map(c => c.name).join('; ');
      const contactPhones = gc.contacts.map(c => c.phone || '').join('; ');
      const contactEmails = gc.contacts.map(c => c.email || '').join('; ');
      const contactNotes = gc.contacts.map(c => c.notes || '').join('; ');
      
      return {
        name: gc.name,
        contact_names: contactNames,
        contact_phones: contactPhones,
        contact_emails: contactEmails,
        contact_notes: contactNotes,
        address: gc.address || '',
        notes: gc.notes || ''
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'GC List');
    XLSX.writeFile(wb, 'gc-listesi.xlsx');
    toast.success('Excel dosyası indirildi');
  };

  // Download Template
  const downloadTemplate = () => {
    const template = [{
      name: 'Örnek GC Adı',
      contact_names: 'Ali Veli; Ayşe Yılmaz',
      contact_phones: '555-1234; 555-5678',
      contact_emails: 'ali@example.com; ayse@example.com',
      contact_notes: 'Proje yöneticisi; Satış temsilcisi',
      address: '123 Örnek Cad. No:45 İstanbul',
      notes: 'Önemli notlar'
    }];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'gc-listesi-template.xlsx');
    toast.success('Şablon dosyası indirildi');
  };

  // Excel Import
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API}/general-contractors/import-excel`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success(`İçe aktarma tamamlandı: ${response.data.added} eklendi, ${response.data.updated} güncellendi`);
      if (response.data.errors.length > 0) {
        console.error('Import errors:', response.data.errors);
        toast.warning(`${response.data.errors.length} satırda hata oluştu`);
      }
      loadGCs();
    } catch (error) {
      toast.error('İçe aktarma başarısız');
    }
    
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">GC Listesi</h1>
          <p className="text-neutral-600 mt-1">General Contractor listesini yönetin</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => { resetForm(); setDialogOpen(true); }}>
          <Plus size={16} className="mr-2" />
          Yeni GC Ekle
        </Button>
      </div>

      {/* Excel Import/Export Card */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText size={20} className="text-green-600" />
            Excel İçe/Dışa Aktarma
          </CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button onClick={exportToExcel} variant="outline" className="border-green-600 text-green-700 hover:bg-green-50">
            <Download size={16} className="mr-2" />
            Excel İndir
          </Button>
          <Button onClick={downloadTemplate} variant="outline" className="border-blue-600 text-blue-700 hover:bg-blue-50">
            <FileText size={16} className="mr-2" />
            Örnek Excel İndir
          </Button>
          <label>
            <Button variant="outline" className="border-amber-600 text-amber-700 hover:bg-amber-50" asChild>
              <span>
                <Plus size={16} className="mr-2" />
                Excel Yükle
              </span>
            </Button>
            <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
          </label>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gcs.map((gc) => (
          <Card key={gc.id} className="hover:shadow-lg transition">
            <CardHeader>
              <CardTitle className="text-lg">{gc.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                {gc.contacts?.length > 0 && (
                  <div>
                    <p className="font-semibold mb-1">İletişim:</p>
                    {gc.contacts.map((contact, idx) => (
                      <div key={idx} className="text-xs text-neutral-600 ml-2 mb-2">
                        {contact.name && <p>• {contact.name}</p>}
                        {contact.phone && <p className="ml-3">{contact.phone}</p>}
                        {contact.email && <p className="ml-3">{contact.email}</p>}
                        {contact.notes && <p className="ml-3 text-neutral-500 italic">{contact.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
                {gc.address && (
                  <div>
                    <p className="font-semibold">Adres:</p>
                    <p className="text-neutral-600">{gc.address}</p>
                  </div>
                )}
                {gc.notes && (
                  <div>
                    <p className="font-semibold">Notlar:</p>
                    <p className="text-neutral-600">{gc.notes}</p>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(gc)}>
                  Düzenle
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(gc.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingGC ? 'GC Düzenle' : 'Yeni GC Ekle'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>GC Adı</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Firma adı"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label>İletişim Kişileri</Label>
                <Button type="button" size="sm" variant="outline" onClick={addContact}>
                  <Plus size={14} className="mr-1" /> Kişi Ekle
                </Button>
              </div>
              {formData.contacts.map((contact, idx) => (
                <Card key={idx} className="p-3 mb-3">
                  <div className="flex justify-between items-start mb-2">
                    <Label className="text-sm font-semibold">İletişim {idx + 1}</Label>
                    {formData.contacts.length > 1 && (
                      <Button type="button" size="sm" variant="ghost" onClick={() => removeContact(idx)}>
                        <Trash2 size={12} />
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Input
                      value={contact.name}
                      onChange={(e) => updateContact(idx, 'name', e.target.value)}
                      placeholder="İsim"
                    />
                    <Input
                      value={contact.phone}
                      onChange={(e) => updateContact(idx, 'phone', e.target.value)}
                      placeholder="Telefon"
                    />
                    <Input
                      value={contact.email}
                      onChange={(e) => updateContact(idx, 'email', e.target.value)}
                      placeholder="Email"
                      type="email"
                    />
                    <Textarea
                      value={contact.notes}
                      onChange={(e) => updateContact(idx, 'notes', e.target.value)}
                      placeholder="Kişi hakkında notlar"
                      rows={2}
                    />
                  </div>
                </Card>
              ))}
            </div>

            <div>
              <Label>Adres</Label>
              <Textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Firma adresi"
                rows={2}
              />
            </div>

            <div>
              <Label>Notlar</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Genel notlar"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                İptal
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                {editingGC ? 'Güncelle' : 'Ekle'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Ayarlar (Settings) Page - Time Calculation Coefficients
const AyarlarPage = () => {
  const [coefficients, setCoefficients] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCoefficients();
  }, []);

  const loadCoefficients = async () => {
    try {
      const response = await axios.get(`${API}/time-coefficients`);
      setCoefficients(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Katsayılar yüklenemedi');
      setLoading(false);
    }
  };

  const updateCoefficient = (field, value) => {
    setCoefficients({ ...coefficients, [field]: value });
  };

  const updateComplexity = (category, type, value) => {
    const field = type === 'fab' ? 'fab_complexity' : 'inst_complexity';
    setCoefficients({
      ...coefficients,
      [field]: { ...coefficients[field], [category]: parseFloat(value) }
    });
  };

  const updateSiteCondition = (condition, value) => {
    setCoefficients({
      ...coefficients,
      site_conditions: { ...coefficients.site_conditions, [condition]: parseFloat(value) }
    });
  };

  const handleSave = async () => {
    try {
      await axios.put(`${API}/time-coefficients`, coefficients);
      toast.success('Katsayılar kaydedildi!');
    } catch (error) {
      toast.error('Kaydetme hatası');
    }
  };

  if (loading) return <div>Yükleniyor...</div>;
  if (!coefficients) return <div>Katsayılar yüklenemedi</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-neutral-800">Zaman Hesaplama Ayarları</h1>
        <p className="text-neutral-600 mt-1">Otomatik üretim ve montaj zamanı hesaplama katsayıları</p>
      </div>

      {/* Fabrication Coefficients */}
      <Card>
        <CardHeader>
          <CardTitle className="text-blue-900">Üretim (Fabrication) Katsayıları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label>Uzunluk Katsayısı (saat/feet)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={coefficients.fab_length_coef}
                  onChange={(e) => updateCoefficient('fab_length_coef', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Genişlik Katsayısı (saat/feet)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={coefficients.fab_width_coef}
                  onChange={(e) => updateCoefficient('fab_width_coef', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Yükseklik Katsayısı (saat/feet)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={coefficients.fab_height_coef}
                  onChange={(e) => updateCoefficient('fab_height_coef', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Temel Hazırlık Süresi (saat)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={coefficients.fab_base_time}
                  onChange={(e) => updateCoefficient('fab_base_time', parseFloat(e.target.value))}
                />
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Parça Karmaşıklık Çarpanları</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {Object.entries(coefficients.fab_complexity).map(([category, value]) => (
                  <div key={category}>
                    <Label className="text-xs capitalize">{category}</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={value}
                      onChange={(e) => updateComplexity(category, 'fab', e.target.value)}
                      className="h-8"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Installation Coefficients */}
      <Card>
        <CardHeader>
          <CardTitle className="text-green-900">Montaj (Installation) Katsayıları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label>Uzunluk Katsayısı (saat/feet)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={coefficients.inst_length_coef}
                  onChange={(e) => updateCoefficient('inst_length_coef', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Genişlik Katsayısı (saat/feet)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={coefficients.inst_width_coef}
                  onChange={(e) => updateCoefficient('inst_width_coef', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Yükseklik Katsayısı (saat/feet)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={coefficients.inst_height_coef}
                  onChange={(e) => updateCoefficient('inst_height_coef', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Temel Hazırlık Süresi (saat)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={coefficients.inst_base_time}
                  onChange={(e) => updateCoefficient('inst_base_time', parseFloat(e.target.value))}
                />
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Parça Karmaşıklık Çarpanları</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {Object.entries(coefficients.inst_complexity).map(([category, value]) => (
                  <div key={category}>
                    <Label className="text-xs capitalize">{category}</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={value}
                      onChange={(e) => updateComplexity(category, 'inst', e.target.value)}
                      className="h-8"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Saha Koşulu Çarpanları</h3>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(coefficients.site_conditions).map(([condition, value]) => (
                  <div key={condition}>
                    <Label className="text-xs capitalize">{condition}</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={value}
                      onChange={(e) => updateSiteCondition(condition, e.target.value)}
                      className="h-8"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-2">📋 Nasıl Çalışır?</h3>
          <div className="text-sm space-y-2 text-neutral-700">
            <p><strong>Üretim Zamanı:</strong> (Uzunluk×Katsayı + Genişlik×Katsayı + Yükseklik×Katsayı + Temel Süre) × Karmaşıklık Çarpanı</p>
            <p><strong>Montaj Zamanı:</strong> (Uzunluk×Katsayı + Genişlik×Katsayı + Yükseklik×Katsayı + Temel Süre) × Karmaşıklık Çarpanı × Saha Koşulu</p>
            <p className="text-xs italic">Örnek: 24" W × 36" H × 12" D Box → Üretim: 2.6 saat, Montaj: 1.75 saat</p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700" size="lg">
          💾 Katsayıları Kaydet
        </Button>
      </div>
    </div>
  );
};

// Project Detail Page
const ProjectDetailPage = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [gcs, setGCs] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [hardware, setHardware] = useState([]);
  const [coverings, setCoverings] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [editingWorkItem, setEditingWorkItem] = useState(null);
  const [editingComponent, setEditingComponent] = useState(null);
  const [gcDialogOpen, setGCDialogOpen] = useState(false);
  const [gcDropdownOpen, setGCDropdownOpen] = useState(false);
  const [newGCData, setNewGCData] = useState({ name: '', phone: '', email: '' });
  const [selectedGCs, setSelectedGCs] = useState([]);

  useEffect(() => {
    loadProject();
    loadGCs();
    loadMaterials();
    loadHardware();
    loadCoverings();
    loadFinishes();
  }, [id]);

  useEffect(() => {
    // Sync selectedGCs with project.bidders
    if (project?.bidders) {
      const gcNames = project.bidders.split(',').map(s => s.trim()).filter(Boolean);
      setSelectedGCs(gcNames);
    } else {
      setSelectedGCs([]);
    }
  }, [project?.bidders]);

  const loadGCs = async () => {
    try {
      const response = await axios.get(`${API}/general-contractors`);
      setGCs(response.data);
    } catch (error) {
      console.error('GC listesi yüklenemedi');
    }
  };

  const handleQuickAddGC = async (e) => {
    e.preventDefault();
    if (!newGCData.name) {
      toast.error('GC adı gerekli');
      return;
    }

    try {
      const gcData = {
        name: newGCData.name,
        contacts: newGCData.phone || newGCData.email ? [{
          name: '',
          phone: newGCData.phone || '',
          email: newGCData.email || '',
          notes: ''
        }] : [],
        address: '',
        notes: ''
      };

      const response = await axios.post(`${API}/general-contractors`, gcData);
      toast.success('GC eklendi');
      setGCDialogOpen(false);
      setNewGCData({ name: '', phone: '', email: '' });
      loadGCs();
      
      // Otomatik olarak yeni eklenen GC'yi seç
      const newSelectedGCs = [...selectedGCs, response.data.name];
      setSelectedGCs(newSelectedGCs);
      const updated = { ...project, bidders: newSelectedGCs.join(', ') };
      setProject(updated);
      saveProject(updated);
    } catch (error) {
      toast.error('GC eklenemedi');
    }
  };

  const toggleGCSelection = (gcName) => {
    let newSelectedGCs;
    if (selectedGCs.includes(gcName)) {
      // GC zaten seçili - kaldır
      newSelectedGCs = selectedGCs.filter(name => name !== gcName);
    } else {
      // GC seçili değil - ekle
      newSelectedGCs = [...selectedGCs, gcName];
    }
    setSelectedGCs(newSelectedGCs);
    const updated = { ...project, bidders: newSelectedGCs.join(', ') };
    setProject(updated);
    saveProject(updated);
  };

  const removeGC = (gcName) => {
    const newSelectedGCs = selectedGCs.filter(name => name !== gcName);
    setSelectedGCs(newSelectedGCs);
    const updated = { ...project, bidders: newSelectedGCs.join(', ') };
    setProject(updated);
    saveProject(updated);
  };

  const loadProject = async () => {
    try {
      const response = await axios.get(`${API}/projects/${id}`);
      setProject(response.data);
    } catch (error) {
      toast.error('Proje yüklenemedi');
    }
  };

  const loadMaterials = async () => {
    try {
      const response = await axios.get(`${API}/materials`);
      setMaterials(response.data);
    } catch (error) {
      console.error('Materials load error');
    }
  };

  const loadHardware = async () => {
    try {
      const response = await axios.get(`${API}/hardware`);
      setHardware(response.data);
    } catch (error) {
      console.error('Hardware load error');
    }
  };

  const loadCoverings = async () => {
    try {
      const response = await axios.get(`${API}/coverings`);
      setCoverings(response.data);
    } catch (error) {
      console.error('Coverings load error');
    }
  };

  const loadFinishes = async () => {
    try {
      const response = await axios.get(`${API}/finishes`);
      setFinishes(response.data);
    } catch (error) {
      console.error('Finishes load error');
    }
  };

  const saveProject = async (updatedProject) => {
    try {
      await axios.put(`${API}/projects/${id}`, updatedProject);
      setProject(updatedProject);
      toast.success('Kaydedildi');
    } catch (error) {
      toast.error('Kaydetme hatası');
    }
  };

  const addWorkItem = () => {
    const newWorkItem = {
      id: `wi-${Date.now()}`,
      name: 'Yeni İş Kalemi',
      quantity: 1,
      components: [],
      created_at: new Date().toISOString()
    };
    const updated = { ...project, work_items: [...project.work_items, newWorkItem] };
    saveProject(updated);
  };

  const deleteWorkItem = (workItemId) => {
    const updated = {
      ...project,
      work_items: project.work_items.filter(wi => wi.id !== workItemId)
    };
    saveProject(updated);
  };

  const updateWorkItem = (workItemId, updates) => {
    const updated = {
      ...project,
      work_items: project.work_items.map(wi => wi.id === workItemId ? { ...wi, ...updates } : wi)
    };
    saveProject(updated);
  };

  const addComponent = (workItemId) => {
    const newComponent = {
      id: `comp-${Date.now()}`,
      name: 'Yeni Bileşen',
      parts: [],
      hardware_list: [],
      production_hours: 0,
      assembly_hours: 0,
      created_at: new Date().toISOString()
    };
    const updated = {
      ...project,
      work_items: project.work_items.map(wi => 
        wi.id === workItemId 
          ? { ...wi, components: [...wi.components, newComponent] }
          : wi
      )
    };
    saveProject(updated);
  };

  const deleteComponent = (workItemId, componentId) => {
    const updated = {
      ...project,
      work_items: project.work_items.map(wi =>
        wi.id === workItemId
          ? { ...wi, components: wi.components.filter(c => c.id !== componentId) }
          : wi
      )
    };
    saveProject(updated);
  };

  const copyComponent = async (workItemId, componentId) => {
    try {
      const response = await axios.post(`${API}/components/${componentId}/copy`, null, {
        params: { project_id: id, work_item_id: workItemId }
      });
      toast.success('Bileşen kopyalandı');
      loadProject();
    } catch (error) {
      toast.error('Bileşen kopyalanamadı');
    }
  };

  const updateComponent = (workItemId, componentId, updates) => {
    const updated = {
      ...project,
      work_items: project.work_items.map(wi =>
        wi.id === workItemId
          ? { ...wi, components: wi.components.map(c => c.id === componentId ? { ...c, ...updates } : c) }
          : wi
      )
    };
    saveProject(updated);
  };

  const calculateTotals = () => {
    let totalCost = 0;
    let totalSqft = 0;
    let totalProductionHours = 0;
    let totalAssemblyHours = 0;

    project?.work_items?.forEach(workItem => {
      workItem.components.forEach(component => {
        component.parts?.forEach(part => {
          // Calculate sub parts total sqft and cost
          part.sub_parts?.forEach(subPart => {
            totalSqft += subPart.sqft * workItem.quantity;
            const material = materials.find(m => m.id === subPart.material_id);
            if (material) {
              totalCost += subPart.sqft * material.unit_price * workItem.quantity;
            }
            
            // Covering cost
            if (subPart.covering_id) {
              const covering = coverings.find(c => c.id === subPart.covering_id);
              if (covering) {
                totalCost += subPart.covering_sqft * covering.unit_price * workItem.quantity;
                if (subPart.covering_edge_length_feet > 0 && covering.unit_type === 'feet') {
                  totalCost += subPart.covering_edge_length_feet * covering.unit_price * workItem.quantity;
                }
              }
            }
            
            // Finish cost
            if (subPart.finish_id) {
              const finish = finishes.find(f => f.id === subPart.finish_id);
              if (finish) {
                totalCost += subPart.finish_sqft * finish.unit_price * workItem.quantity;
              }
            }
          });

          // Paint cost
          if (part.has_paint && part.paint_material_id) {
            const paintMat = materials.find(m => m.id === part.paint_material_id);
            if (paintMat) {
              totalCost += part.paint_sqft * paintMat.unit_price * workItem.quantity;
            }
          }
        });

        component.hardware_list?.forEach(hw => {
          const hardwareItem = hardware.find(h => h.id === hw.hardware_id);
          if (hardwareItem) {
            const multiplier = component.parts?.filter(p => p.part_category === hw.multiplier_field).length || 1;
            totalCost += hardwareItem.unit_price * hw.quantity_per_unit * multiplier * workItem.quantity;
          }
        });

        totalProductionHours += component.production_hours * workItem.quantity;
        totalAssemblyHours += component.assembly_hours * workItem.quantity;
      });
    });

    return {
      totalCost: totalCost.toFixed(2),
      totalSqft: totalSqft.toFixed(2),
      totalProductionHours: totalProductionHours.toFixed(2),
      totalAssemblyHours: totalAssemblyHours.toFixed(2),
      totalHours: (totalProductionHours + totalAssemblyHours).toFixed(2)
    };
  };

  // Detailed breakdown for each work item
  const calculateWorkItemBreakdown = () => {
    const breakdown = [];
    
    project?.work_items?.forEach(workItem => {
      let materialCost = 0;
      let coveringsCost = 0;
      let finishesCost = 0;
      let hardwareCost = 0;
      let productionTime = 0;
      let assemblyTime = 0;
      
      workItem.components.forEach(component => {
        component.parts?.forEach(part => {
          part.sub_parts?.forEach(subPart => {
            // Material cost
            const material = materials.find(m => m.id === subPart.material_id);
            if (material) {
              materialCost += subPart.sqft * material.unit_price * workItem.quantity;
            }
            
            // Covering cost
            if (subPart.covering_id) {
              const covering = coverings.find(c => c.id === subPart.covering_id);
              if (covering) {
                coveringsCost += subPart.covering_sqft * covering.unit_price * workItem.quantity;
                if (subPart.covering_edge_length_feet > 0 && covering.unit_type === 'feet') {
                  coveringsCost += subPart.covering_edge_length_feet * covering.unit_price * workItem.quantity;
                }
              }
            }
            
            // Finish cost
            if (subPart.finish_id) {
              const finish = finishes.find(f => f.id === subPart.finish_id);
              if (finish) {
                finishesCost += subPart.finish_sqft * finish.unit_price * workItem.quantity;
              }
            }
          });

          // Paint cost (add to finishes)
          if (part.has_paint && part.paint_material_id) {
            const paintMat = materials.find(m => m.id === part.paint_material_id);
            if (paintMat) {
              finishesCost += part.paint_sqft * paintMat.unit_price * workItem.quantity;
            }
          }
        });

        component.hardware_list?.forEach(hw => {
          const hardwareItem = hardware.find(h => h.id === hw.hardware_id);
          if (hardwareItem) {
            const multiplier = component.parts?.filter(p => p.part_category === hw.multiplier_field).length || 1;
            hardwareCost += hardwareItem.unit_price * hw.quantity_per_unit * multiplier * workItem.quantity;
          }
        });

        productionTime += component.production_hours * workItem.quantity;
        assemblyTime += component.assembly_hours * workItem.quantity;
      });
      
      const productionCost = productionTime * (project.production_hourly_rate || 0);
      const assemblyCost = assemblyTime * (project.assembly_hourly_rate || 0);
      
      breakdown.push({
        name: workItem.name,
        quantity: workItem.quantity,
        materialCost,
        coveringsCost,
        finishesCost,
        hardwareCost,
        productionTime,
        productionCost,
        assemblyTime,
        assemblyCost
      });
    });
    
    return breakdown;
  };

  const exportPDF = async () => {
    try {
      const response = await axios.get(`${API}/projects/${id}/export/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${project.name}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF indirildi');
    } catch (error) {
      toast.error('PDF oluşturulamadı');
    }
  };

  const exportExcel = async () => {
    try {
      const response = await axios.get(`${API}/projects/${id}/export/excel`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${project.name}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Excel indirildi');
    } catch (error) {
      toast.error('Excel oluşturulamadı');
    }
  };

  if (!project) return <div>Yükleniyor...</div>;

  // Calculate material usage summary with waste and sheet calculation
  const calculateMaterialUsage = () => {
    const substrates = {}; // material_id: { name, unit, total, sheet_size }
    const coveringsUsage = {}; // covering_id: { name, unit, sqft, feet }
    const finishesUsage = {}; // finish_id: { name, unit, total }
    const hardwareUsage = {}; // hardware_id: { name, unit, total }
    
    project?.work_items?.forEach(workItem => {
      workItem.components?.forEach(component => {
        component.parts?.forEach(part => {
          // Substrates (Materials)
          part.sub_parts?.forEach(subPart => {
            const material = materials.find(m => m.id === subPart.material_id);
            if (material) {
              if (!substrates[material.id]) {
                substrates[material.id] = { 
                  name: material.name, 
                  unit: material.unit_type, 
                  total: 0,
                  sheet_size: material.sheet_size || null
                };
              }
              substrates[material.id].total += subPart.sqft * workItem.quantity;
            }
            
            // Coverings
            if (subPart.covering_id) {
              const covering = coverings.find(c => c.id === subPart.covering_id);
              if (covering) {
                if (!coveringsUsage[covering.id]) {
                  coveringsUsage[covering.id] = { name: covering.name, unit: covering.unit_type, sqft: 0, feet: 0 };
                }
                coveringsUsage[covering.id].sqft += subPart.covering_sqft * workItem.quantity;
                if (subPart.covering_edge_length_feet > 0) {
                  coveringsUsage[covering.id].feet += subPart.covering_edge_length_feet * workItem.quantity;
                }
              }
            }
            
            // Finishes
            if (subPart.finish_id) {
              const finish = finishes.find(f => f.id === subPart.finish_id);
              if (finish) {
                if (!finishesUsage[finish.id]) {
                  finishesUsage[finish.id] = { name: finish.name, unit: finish.unit_type, total: 0 };
                }
                finishesUsage[finish.id].total += subPart.finish_sqft * workItem.quantity;
              }
            }
          });
          
          // Paint (add to finishes)
          if (part.has_paint && part.paint_material_id) {
            const paintMat = materials.find(m => m.id === part.paint_material_id);
            if (paintMat) {
              if (!finishesUsage[paintMat.id]) {
                finishesUsage[paintMat.id] = { name: paintMat.name + ' (Paint)', unit: paintMat.unit_type, total: 0 };
              }
              finishesUsage[paintMat.id].total += part.paint_sqft * workItem.quantity;
            }
          }
        });
        
        // Hardware
        component.hardware_list?.forEach(hw => {
          const hardwareItem = hardware.find(h => h.id === hw.hardware_id);
          if (hardwareItem) {
            const multiplier = component.parts?.filter(p => p.part_category === hw.multiplier_field).length || 1;
            const total = hw.quantity_per_unit * multiplier * workItem.quantity;
            
            if (!hardwareUsage[hardwareItem.id]) {
              hardwareUsage[hardwareItem.id] = { name: hardwareItem.name, unit: hardwareItem.unit_type, total: 0 };
            }
            hardwareUsage[hardwareItem.id].total += total;
          }
        });
      });
    });
    
    // Add 10% waste to substrates and calculate sheets
    Object.keys(substrates).forEach(id => {
      const item = substrates[id];
      item.totalWithWaste = item.total * 1.1; // %10 fire
      
      if (item.unit === 'sheet' && item.sheet_size) {
        item.sheetsNeeded = Math.ceil(item.totalWithWaste / item.sheet_size);
      }
    });
    
    return { substrates, coveringsUsage, finishesUsage, hardwareUsage };
  };

  const totals = calculateTotals();
  const breakdown = calculateWorkItemBreakdown();
  const materialUsage = calculateMaterialUsage();
  
  // Calculate labor costs
  const productionLaborCost = (parseFloat(totals.totalProductionHours) * (project.production_hourly_rate || 0)).toFixed(2);
  const assemblyLaborCost = (parseFloat(totals.totalAssemblyHours) * (project.assembly_hourly_rate || 0)).toFixed(2);
  const totalLaborCost = (parseFloat(productionLaborCost) + parseFloat(assemblyLaborCost)).toFixed(2);
  const grandTotalCost = (parseFloat(totals.totalCost) + parseFloat(totalLaborCost)).toFixed(2);

  // Calculate totals from breakdown
  const totalMaterialCost = breakdown.reduce((sum, item) => sum + item.materialCost, 0);
  const totalCoveringsCost = breakdown.reduce((sum, item) => sum + item.coveringsCost, 0);
  const totalFinishesCost = breakdown.reduce((sum, item) => sum + item.finishesCost, 0);
  const totalHardwareCost = breakdown.reduce((sum, item) => sum + item.hardwareCost, 0);
  const totalProductionTime = breakdown.reduce((sum, item) => sum + item.productionTime, 0);
  const totalProductionCost = breakdown.reduce((sum, item) => sum + item.productionCost, 0);
  const totalAssemblyTime = breakdown.reduce((sum, item) => sum + item.assemblyTime, 0);
  const totalAssemblyCost = breakdown.reduce((sum, item) => sum + item.assemblyCost, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-neutral-800">{project.name}</h1>
        <p className="text-neutral-600 mt-1">{project.description}</p>
      </div>

      {/* Project Info Card - Editable */}
      <Card className="bg-neutral-50">
        <CardHeader>
          <CardTitle className="text-neutral-800">Proje Bilgileri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Kapanış Tarihi</Label>
              <Input
                type="date"
                value={project.closing_date || ''}
                onChange={(e) => {
                  const updated = { ...project, closing_date: e.target.value };
                  setProject(updated);
                  saveProject(updated);
                }}
              />
            </div>
            <div>
              <Label>Konum</Label>
              <Input
                value={project.location || ''}
                onChange={(e) => {
                  const updated = { ...project, location: e.target.value };
                  setProject(updated);
                  saveProject(updated);
                }}
                placeholder="Proje konumu"
              />
            </div>
            <div>
              <Label>Mimar</Label>
              <Input
                value={project.architect || ''}
                onChange={(e) => {
                  const updated = { ...project, architect: e.target.value };
                  setProject(updated);
                  saveProject(updated);
                }}
                placeholder="Mimar adı"
              />
            </div>
            <div>
              <Label>Teklif Verenler (Bidders)</Label>
              <div className="space-y-3">
                {/* Seçilen GC'leri göster (Badges) */}
                {selectedGCs.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 bg-amber-50 border border-amber-200 rounded">
                    {selectedGCs.map((gcName, idx) => (
                      <Badge key={idx} variant="secondary" className="pl-3 pr-1 py-1 text-sm bg-indigo-100 hover:bg-indigo-200">
                        {gcName}
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="ml-1 h-4 w-4 p-0 hover:bg-indigo-300"
                          onClick={() => removeGC(gcName)}
                        >
                          <X size={12} />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}

                {/* GC Seçim Dropdown */}
                <Popover open={gcDropdownOpen} onOpenChange={setGCDropdownOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between"
                    >
                      <span className="text-neutral-500">GC Seç...</span>
                      <ChevronDown size={16} className="ml-2" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput placeholder="GC ara..." />
                      <CommandList>
                        <CommandEmpty>GC bulunamadı</CommandEmpty>
                        <CommandGroup>
                          {/* Mevcut GC'ler */}
                          {gcs
                            .filter(gc => !selectedGCs.includes(gc.name)) // Zaten seçili olanları gösterme
                            .map((gc) => (
                              <CommandItem
                                key={gc.id}
                                value={gc.name}
                                onSelect={() => {
                                  toggleGCSelection(gc.name);
                                  setGCDropdownOpen(false);
                                }}
                              >
                                {gc.name}
                              </CommandItem>
                            ))}
                          
                          {/* Yeni GC Ekle Seçeneği */}
                          <CommandItem
                            className="border-t mt-2 pt-2 text-green-700 font-semibold"
                            onSelect={() => {
                              setGCDropdownOpen(false);
                              setGCDialogOpen(true);
                            }}
                          >
                            <Plus size={16} className="mr-2" />
                            Yeni GC Ekle
                          </CommandItem>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Add GC Dialog */}
      <Dialog open={gcDialogOpen} onOpenChange={setGCDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Hızlı GC Ekle</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleQuickAddGC} className="space-y-4">
            <div>
              <Label>GC Adı *</Label>
              <Input
                value={newGCData.name}
                onChange={(e) => setNewGCData({...newGCData, name: e.target.value})}
                placeholder="Firma adı"
                required
              />
            </div>
            <div>
              <Label>Telefon</Label>
              <Input
                value={newGCData.phone}
                onChange={(e) => setNewGCData({...newGCData, phone: e.target.value})}
                placeholder="İsteğe bağlı"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={newGCData.email}
                onChange={(e) => setNewGCData({...newGCData, email: e.target.value})}
                placeholder="İsteğe bağlı"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => { setGCDialogOpen(false); setNewGCData({ name: '', phone: '', email: '' }); }}>
                İptal
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                Ekle
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Hourly Rates Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">Saatlik İşçilik Ücretleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Üretim Saatlik Ücreti ($/saat)</Label>
              <Input
                type="number"
                step="0.01"
                value={project.production_hourly_rate || 0}
                onChange={(e) => {
                  const updated = { ...project, production_hourly_rate: parseFloat(e.target.value) || 0 };
                  saveProject(updated);
                }}
                data-testid="production-hourly-rate"
              />
            </div>
            <div>
              <Label>Montaj Saatlik Ücreti ($/saat)</Label>
              <Input
                type="number"
                step="0.01"
                value={project.assembly_hourly_rate || 0}
                onChange={(e) => {
                  const updated = { ...project, assembly_hourly_rate: parseFloat(e.target.value) || 0 };
                  saveProject(updated);
                }}
                data-testid="assembly-hourly-rate"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Material Usage Summary */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-neutral-800">Malzeme Kullanımı</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Substrates */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-blue-900">Substrate (Malzemeler)</h3>
              <div className="space-y-2">
                {Object.values(materialUsage.substrates).map((item, idx) => (
                  <div key={idx} className="p-3 bg-blue-50 rounded">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-neutral-700 font-semibold">
                        {item.unit === 'sheet' && item.sheet_size 
                          ? `${item.sheetsNeeded} sheets`
                          : `${item.totalWithWaste.toFixed(2)} ${item.unit}`
                        }
                      </span>
                    </div>
                    <div className="text-xs text-neutral-600 mt-1">
                      <span>Firesiz: {item.total.toFixed(2)} {item.unit === 'sheet' ? 'sqft' : item.unit}</span>
                      <span className="mx-2">→</span>
                      <span>%10 Fire ile: {item.totalWithWaste.toFixed(2)} {item.unit === 'sheet' ? 'sqft' : item.unit}</span>
                      {item.unit === 'sheet' && item.sheet_size && (
                        <>
                          <span className="mx-2">→</span>
                          <span className="font-semibold">{item.sheetsNeeded} sheet gerekli (her sheet {item.sheet_size} sqft)</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {Object.keys(materialUsage.substrates).length === 0 && (
                  <p className="text-neutral-500 text-sm">Henüz malzeme eklenmemiş</p>
                )}
              </div>
            </div>
            
            {/* Coverings */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-teal-900">Coverings</h3>
              <div className="space-y-2">
                {Object.values(materialUsage.coveringsUsage).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 bg-teal-50 rounded">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-neutral-700">
                      {item.sqft > 0 && `${item.sqft.toFixed(2)} sqft`}
                      {item.sqft > 0 && item.feet > 0 && ' + '}
                      {item.feet > 0 && `${item.feet.toFixed(2)} feet`}
                    </span>
                  </div>
                ))}
                {Object.keys(materialUsage.coveringsUsage).length === 0 && (
                  <p className="text-neutral-500 text-sm">Henüz covering eklenmemiş</p>
                )}
              </div>
            </div>
            
            {/* Finishes */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-indigo-900">Finishes</h3>
              <div className="space-y-2">
                {Object.values(materialUsage.finishesUsage).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 bg-indigo-50 rounded">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-neutral-700">{item.total.toFixed(2)} {item.unit}</span>
                  </div>
                ))}
                {Object.keys(materialUsage.finishesUsage).length === 0 && (
                  <p className="text-neutral-500 text-sm">Henüz finish eklenmemiş</p>
                )}
              </div>
            </div>
            
            {/* Hardware */}
            <div>
              <h3 className="font-semibold text-lg mb-3 text-orange-900">Donanımlar (Hardware)</h3>
              <div className="space-y-2">
                {Object.values(materialUsage.hardwareUsage).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 bg-orange-50 rounded">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-neutral-700">{item.total.toFixed(0)} {item.unit}</span>
                  </div>
                ))}
                {Object.keys(materialUsage.hardwareUsage).length === 0 && (
                  <p className="text-neutral-500 text-sm">Henüz donanım eklenmemiş</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Card */}
      <Card className="bg-amber-50 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-800">
            <Calculator size={24} />
            Proje Özeti
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-neutral-800">${totals.totalCost}</p>
              <p className="text-sm text-neutral-600">Malzeme Maliyeti</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-700">${totalLaborCost}</p>
              <p className="text-sm text-neutral-600">İşçilik Maliyeti</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-800">${grandTotalCost}</p>
              <p className="text-sm text-neutral-600">Toplam Maliyet</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-800">{totals.totalSqft}</p>
              <p className="text-sm text-neutral-600">Toplam Sqft</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-800">{totals.totalProductionHours}h</p>
              <p className="text-sm text-neutral-600">Üretim Süresi</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-800">{totals.totalAssemblyHours}h</p>
              <p className="text-sm text-neutral-600">Montaj Süresi</p>
            </div>
          </div>
          
          {/* Labor Cost Breakdown */}
          {(project.production_hourly_rate > 0 || project.assembly_hourly_rate > 0) && (
            <div className="mt-4 pt-4 border-t border-amber-300">
              <p className="text-sm font-semibold text-neutral-700 mb-2">İşçilik Detayı:</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p className="text-neutral-600">
                  Üretim: {totals.totalProductionHours}h × ${project.production_hourly_rate}/saat = ${productionLaborCost}
                </p>
                <p className="text-neutral-600">
                  Montaj: {totals.totalAssemblyHours}h × ${project.assembly_hourly_rate}/saat = ${assemblyLaborCost}
                </p>
              </div>
            </div>
          )}
          
          <div className="flex gap-2 mt-4">
            <Button onClick={exportPDF} variant="outline" size="sm" data-testid="export-pdf-btn">
              <Download size={14} className="mr-2" /> PDF İndir
            </Button>
            <Button onClick={exportExcel} variant="outline" size="sm" data-testid="export-excel-btn">
              <Download size={14} className="mr-2" /> Excel İndir
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Work Items */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-neutral-800">İş Kalemleri</h2>
          <Button onClick={addWorkItem} className="bg-amber-600 hover:bg-amber-700" data-testid="add-work-item-btn">
            <Plus size={16} className="mr-2" /> İş Kalemi Ekle
          </Button>
        </div>

        {project.work_items?.map((workItem) => (
          <Card key={workItem.id} data-testid={`work-item-card-${workItem.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Input
                    value={workItem.name}
                    onChange={(e) => updateWorkItem(workItem.id, { name: e.target.value })}
                    className="text-xl font-bold mb-2"
                    data-testid={`work-item-name-${workItem.id}`}
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <Label>Adet:</Label>
                    <Input
                      type="number"
                      value={workItem.quantity}
                      onChange={(e) => updateWorkItem(workItem.id, { quantity: parseInt(e.target.value) })}
                      className="w-20"
                      data-testid={`work-item-quantity-${workItem.id}`}
                    />
                  </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => deleteWorkItem(workItem.id)} data-testid={`delete-work-item-${workItem.id}`}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">Bileşenler</h3>
                  <div className="flex gap-2">
                    <AddFromLibraryButton workItemId={workItem.id} onAdd={(template) => {
                      const newComponent = {
                        id: `comp-${Date.now()}`,
                        name: template.name,
                        parts: template.parts,
                        hardware_list: template.hardware_list,
                        production_hours: template.production_hours,
                        assembly_hours: template.assembly_hours,
                        created_at: new Date().toISOString()
                      };
                      const updated = {
                        ...project,
                        work_items: project.work_items.map(wi => 
                          wi.id === workItem.id 
                            ? { ...wi, components: [...wi.components, newComponent] }
                            : wi
                        )
                      };
                      saveProject(updated);
                    }} />
                    <Button size="sm" onClick={() => addComponent(workItem.id)} data-testid={`add-component-${workItem.id}`}>
                      <Plus size={14} className="mr-1" /> Yeni Bileşen
                    </Button>
                  </div>
                </div>

                {workItem.components?.map((component) => (
                  <ComponentEditor
                    key={component.id}
                    component={component}
                    workItemId={workItem.id}
                    materials={materials}
                    hardware={hardware}
                    coverings={coverings}
                    finishes={finishes}
                    onUpdate={(updates) => updateComponent(workItem.id, component.id, updates)}
                    onDelete={() => deleteComponent(workItem.id, component.id)}
                    onCopy={() => copyComponent(workItem.id, component.id)}
                    onSaveAsTemplate={() => {
                      const templateData = {
                        name: component.name,
                        description: `${component.name} şablonu`,
                        parts: component.parts,
                        hardware_list: component.hardware_list,
                        production_hours: component.production_hours,
                        assembly_hours: component.assembly_hours
                      };
                      axios.post(`${API}/component-templates`, templateData)
                        .then(() => toast.success('Şablon olarak kaydedildi'))
                        .catch(() => toast.error('Şablon kaydedilemedi'));
                    }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Component Editor
const ComponentEditor = ({ component, workItemId, materials, hardware, coverings, finishes, onUpdate, onDelete, onCopy, onSaveAsTemplate, hideDelete, forceExpanded }) => {
  const [expanded, setExpanded] = useState(forceExpanded || false);
  const [partFormOpen, setPartFormOpen] = useState(false);
  const [editingPartIndex, setEditingPartIndex] = useState(null);
  const [hardwareFormOpen, setHardwareFormOpen] = useState(false);
  const [editingHardwareIndex, setEditingHardwareIndex] = useState(null);
  const [hardwareFormData, setHardwareFormData] = useState({
    hardware_id: '',
    hardware_name: '',
    quantity_per_unit: 1,
    multiplier_field: 'door'
  });
  const [partFormData, setPartFormData] = useState({
    part_category: 'box',
    dimensions: { height: 0, width: 0, depth: 0 },
    has_paint: false,
    paint_material_id: null,
    sub_parts: []
  });

  // Ensure parts and hardware_list are arrays
  const parts = component.parts || [];
  const hardwareList = component.hardware_list || [];

  const calculatePVCEdge = (category, dimensions) => {
    const { height, width, depth } = dimensions;
    let pvcLength = 0;

    if (category === 'box') {
      // Side panels: (H + D) × 2 sides × 2 edges = 4(H+D)
      // Back: (H + W) × 2 edges = 2(H+W)
      // Bottom: (W + D) × 2 edges = 2(W+D)
      pvcLength = (4 * (height + depth) + 2 * (height + width) + 2 * (width + depth)) / 12;
    } else if (category === 'door') {
      // Front face perimeter: 2W + 2H
      pvcLength = (2 * width + 2 * height) / 12;
    } else if (category === 'drawer') {
      // Front: 2W + 2H
      // Sides: 2(2H + 2D) = 4H + 4D
      // Back: 2W + 2H
      pvcLength = (4 * width + 6 * height + 4 * depth) / 12;
    } else if (category === 'shelf') {
      // Front edge only: W
      pvcLength = width / 12;
    }

    return pvcLength;
  };

  const calculateSubParts = (category, dimensions) => {
    const { height, width, depth } = dimensions;
    const subParts = [];

    if (category === 'box') {
      // Side Panels ×2
      subParts.push({
        name: 'Side Panel',
        quantity: 2,
        sqft: ((height * depth) / 144) * 2,
        material_id: '',
        material_name: ''
      });
      // Back Panel ×1
      subParts.push({
        name: 'Back Panel',
        quantity: 1,
        sqft: (height * width) / 144,
        material_id: '',
        material_name: ''
      });
      // Bottom Panel ×1
      subParts.push({
        name: 'Bottom Panel',
        quantity: 1,
        sqft: (width * depth) / 144,
        material_id: '',
        material_name: ''
      });
    } else if (category === 'door') {
      // Front Face ×1
      subParts.push({
        name: 'Front Face',
        quantity: 1,
        sqft: (height * width) / 144,
        material_id: '',
        material_name: ''
      });
    } else if (category === 'drawer') {
      // Front ×1
      subParts.push({
        name: 'Drawer Front',
        quantity: 1,
        sqft: (height * width) / 144,
        material_id: '',
        material_name: ''
      });
      // Side ×2
      subParts.push({
        name: 'Drawer Side',
        quantity: 2,
        sqft: ((height * depth) / 144) * 2,
        material_id: '',
        material_name: ''
      });
      // Bottom ×1
      subParts.push({
        name: 'Drawer Bottom',
        quantity: 1,
        sqft: (width * depth) / 144,
        material_id: '',
        material_name: ''
      });
      // Back ×1
      subParts.push({
        name: 'Drawer Back',
        quantity: 1,
        sqft: (height * width) / 144,
        material_id: '',
        material_name: ''
      });
    } else if (category === 'shelf') {
      // Shelf ×1
      subParts.push({
        name: 'Shelf',
        quantity: 1,
        sqft: (width * depth) / 144,
        material_id: '',
        material_name: ''
      });
    } else if (category === 'countertop') {
      // Top Surface ×1
      subParts.push({
        name: 'Top Surface',
        quantity: 1,
        sqft: (width * depth) / 144,
        material_id: '',
        material_name: ''
      });
    }

    return subParts;
  };

  // Auto-calculate production and installation time based on part dimensions
  const autoCalculateTime = async () => {
    if (!component.parts || component.parts.length === 0) {
      toast.error('Önce parça ekleyin');
      return;
    }

    try {
      let totalProductionTime = 0;
      let totalInstallationTime = 0;

      // Calculate time for each part
      for (const part of component.parts) {
        const response = await axios.post(`${API}/calculate-time`, {
          part_category: part.part_category,
          dimensions: part.dimensions,
          site_condition: 'normal'
        });
        
        totalProductionTime += response.data.production_time;
        totalInstallationTime += response.data.installation_time;
      }

      // Update component with calculated times
      onUpdate({
        production_hours: parseFloat(totalProductionTime.toFixed(2)),
        assembly_hours: parseFloat(totalInstallationTime.toFixed(2))
      });

      toast.success(`✅ Otomatik hesaplandı! Üretim: ${totalProductionTime.toFixed(2)}h, Montaj: ${totalInstallationTime.toFixed(2)}h`);
    } catch (error) {
      toast.error('Hesaplama hatası');
      console.error(error);
    }
  };

  const handleCalculatePart = () => {
    const subParts = calculateSubParts(partFormData.part_category, partFormData.dimensions);
    
    const newPart = {
      ...partFormData,
      sub_parts: subParts,
      paint_sqft: partFormData.has_paint && partFormData.part_category === 'door' 
        ? ((partFormData.dimensions.height * partFormData.dimensions.width) / 144) * 2 
        : 0
    };
    
    if (editingPartIndex !== null) {
      // Update existing part
      const newParts = [...parts];
      // Keep existing material, covering, finish selections from sub_parts
      newPart.sub_parts = newPart.sub_parts.map((sp, idx) => ({
        ...sp,
        material_id: parts[editingPartIndex].sub_parts[idx]?.material_id || sp.material_id,
        material_name: parts[editingPartIndex].sub_parts[idx]?.material_name || sp.material_name,
        covering_id: parts[editingPartIndex].sub_parts[idx]?.covering_id || null,
        covering_name: parts[editingPartIndex].sub_parts[idx]?.covering_name || null,
        covering_sqft: parts[editingPartIndex].sub_parts[idx]?.covering_sqft || 0,
        covering_edge_length_feet: parts[editingPartIndex].sub_parts[idx]?.covering_edge_length_feet || 0,
        finish_id: parts[editingPartIndex].sub_parts[idx]?.finish_id || null,
        finish_name: parts[editingPartIndex].sub_parts[idx]?.finish_name || null,
        finish_sqft: parts[editingPartIndex].sub_parts[idx]?.finish_sqft || 0
      }));
      newParts[editingPartIndex] = newPart;
      onUpdate({ parts: newParts });
      toast.success('Parça güncellendi');
    } else {
      // Add new part
      onUpdate({ parts: [...parts, newPart] });
      toast.success('Parça eklendi');
    }
    
    setPartFormOpen(false);
    setEditingPartIndex(null);
    setPartFormData({
      part_category: 'box',
      dimensions: { height: 0, width: 0, depth: 0 },
      has_paint: false,
      paint_material_id: null,
      sub_parts: []
    });
  };

  const handleEditPart = (partIdx) => {
    const part = parts[partIdx];
    setPartFormData({
      part_category: part.part_category,
      dimensions: part.dimensions,
      has_paint: part.has_paint || false,
      paint_material_id: part.paint_material_id,
      sub_parts: part.sub_parts
    });
    setEditingPartIndex(partIdx);
    setPartFormOpen(true);
  };

  const updateSubPartMaterial = (partIdx, subPartIdx, materialId, materialName) => {
    const newParts = [...parts];
    newParts[partIdx].sub_parts[subPartIdx] = {
      ...newParts[partIdx].sub_parts[subPartIdx],
      material_id: materialId,
      material_name: materialName
    };
    onUpdate({ parts: newParts });
  };

  const updateSubPartCovering = (partIdx, subPartIdx, coveringId, coveringName) => {
    const newParts = [...parts];
    const subPart = newParts[partIdx].sub_parts[subPartIdx];
    
    if (coveringId) {
      const covering = coverings.find(c => c.id === coveringId);
      subPart.covering_id = coveringId;
      subPart.covering_name = coveringName;
      subPart.covering_sqft = subPart.sqft * 2;  // Always × 2
      
      // If covering name contains PVC or Edge, calculate edge length
      if (coveringName && (coveringName.toLowerCase().includes('pvc') || coveringName.toLowerCase().includes('edge'))) {
        subPart.covering_edge_length_feet = calculatePVCEdge(newParts[partIdx].part_category, newParts[partIdx].dimensions) / newParts[partIdx].sub_parts.length;
      }
    } else {
      subPart.covering_id = null;
      subPart.covering_name = null;
      subPart.covering_sqft = 0;
      subPart.covering_edge_length_feet = 0;
    }
    
    onUpdate({ parts: newParts });
  };

  const updateSubPartFinish = (partIdx, subPartIdx, finishId, finishName) => {
    const newParts = [...parts];
    const subPart = newParts[partIdx].sub_parts[subPartIdx];
    
    if (finishId) {
      subPart.finish_id = finishId;
      subPart.finish_name = finishName;
      subPart.finish_sqft = subPart.sqft * 2;  // Always × 2
    } else {
      subPart.finish_id = null;
      subPart.finish_name = null;
      subPart.finish_sqft = 0;
    }
    
    onUpdate({ parts: newParts });
  };

  const updatePartPaint = (partIdx, field, value) => {
    const newParts = [...parts];
    newParts[partIdx] = { ...newParts[partIdx], [field]: value };
    if (field === 'has_paint') {
      newParts[partIdx].paint_sqft = value 
        ? ((newParts[partIdx].dimensions.height * newParts[partIdx].dimensions.width) / 144) * 2 
        : 0;
    }
    onUpdate({ parts: newParts });
  };

  const deletePart = (index) => {
    onUpdate({ parts: parts.filter((_, i) => i !== index) });
  };

  const copyPart = async (index) => {
    try {
      await axios.post(`${API}/components/${component.id}/parts/${index}/copy`, null, {
        params: { project_id: workItemId.split('-')[0], work_item_id: workItemId }
      });
      toast.success('Parça kopyalandı');
      // Reload will happen from parent
      window.location.reload();
    } catch (error) {
      // If API call fails, do local copy
      const partToCopy = parts[index];
      const copiedPart = JSON.parse(JSON.stringify(partToCopy)); // Deep copy
      onUpdate({ parts: [...parts, copiedPart] });
      toast.success('Parça kopyalandı');
    }
  };

  const addHardware = () => {
    setHardwareFormData({
      hardware_id: hardware[0]?.id || '',
      hardware_name: hardware[0]?.name || '',
      quantity_per_unit: 1,
      multiplier_field: 'door'
    });
    setEditingHardwareIndex(null);
    setHardwareFormOpen(true);
  };

  const handleSaveHardware = () => {
    if (editingHardwareIndex !== null) {
      // Update existing
      const newHw = [...hardwareList];
      newHw[editingHardwareIndex] = hardwareFormData;
      onUpdate({ hardware_list: newHw });
      toast.success('Donanım güncellendi');
    } else {
      // Add new
      onUpdate({ hardware_list: [...hardwareList, hardwareFormData] });
      toast.success('Donanım eklendi');
    }
    setHardwareFormOpen(false);
    setEditingHardwareIndex(null);
  };

  const handleEditHardware = (hwIdx) => {
    setHardwareFormData(hardwareList[hwIdx]);
    setEditingHardwareIndex(hwIdx);
    setHardwareFormOpen(true);
  };

  const updateHardware = (index, updates) => {
    const newHw = [...hardwareList];
    newHw[index] = { ...newHw[index], ...updates };
    onUpdate({ hardware_list: newHw });
  };

  const deleteHardware = (index) => {
    onUpdate({ hardware_list: hardwareList.filter((_, i) => i !== index) });
  };

  return (
    <Card className="bg-neutral-50" data-testid={`component-card-${component.id}`}>
      {!forceExpanded && (
        <CardHeader>
          <div className="flex justify-between items-center">
            <Input
              value={component.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              className="font-semibold"
              data-testid={`component-name-${component.id}`}
            />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setExpanded(!expanded)} data-testid={`toggle-component-${component.id}`}>
                {expanded ? 'Daralt' : 'Genişlet'}
              </Button>
              {onCopy && (
                <Button size="sm" variant="outline" onClick={onCopy} data-testid={`copy-component-${component.id}`}>
                  <Copy size={14} />
                </Button>
              )}
              {onSaveAsTemplate && (
                <Button size="sm" variant="outline" onClick={onSaveAsTemplate} data-testid={`save-template-${component.id}`}>
                  Şablon Olarak Kaydet
                </Button>
              )}
              {!hideDelete && (
                <Button size="sm" variant="destructive" onClick={onDelete} data-testid={`delete-component-${component.id}`}>
                  <Trash2 size={14} />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      )}
      {(expanded || forceExpanded) && (
        <CardContent className="space-y-4">
          <Tabs defaultValue="parts">
            <TabsList>
              <TabsTrigger value="parts">Parçalar</TabsTrigger>
              <TabsTrigger value="hardware">Donanım</TabsTrigger>
              <TabsTrigger value="time">Süre</TabsTrigger>
            </TabsList>

            <TabsContent value="parts" className="space-y-2">
              <Button size="sm" onClick={() => setPartFormOpen(true)} data-testid={`add-part-${component.id}`}>
                <Plus size={14} className="mr-1" /> Parça Ekle
              </Button>

              {/* Part Form Dialog */}
              <Dialog open={partFormOpen} onOpenChange={setPartFormOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Yeni Parça Ekle</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Parça Kategorisi</Label>
                      <Select value={partFormData.part_category} onValueChange={(val) => setPartFormData({...partFormData, part_category: val})}>
                        <SelectTrigger data-testid="part-category-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="box">Box (Yan, Arka, Alt)</SelectItem>
                          <SelectItem value="door">Door (Kapak)</SelectItem>
                          <SelectItem value="drawer">Drawer (Çekmece)</SelectItem>
                          <SelectItem value="shelf">Shelf (Raf)</SelectItem>
                          <SelectItem value="countertop">Countertop</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-xs">Yükseklik (in)</Label>
                        <Input 
                          type="number" 
                          step="0.1" 
                          value={partFormData.dimensions.height} 
                          onChange={(e) => setPartFormData({...partFormData, dimensions: {...partFormData.dimensions, height: parseFloat(e.target.value) || 0}})}
                          data-testid="part-height-input"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Genişlik (in)</Label>
                        <Input 
                          type="number" 
                          step="0.1" 
                          value={partFormData.dimensions.width} 
                          onChange={(e) => setPartFormData({...partFormData, dimensions: {...partFormData.dimensions, width: parseFloat(e.target.value) || 0}})}
                          data-testid="part-width-input"
                        />
                      </div>
                      {(partFormData.part_category === 'box' || partFormData.part_category === 'drawer' || partFormData.part_category === 'shelf' || partFormData.part_category === 'countertop') && (
                        <div>
                          <Label className="text-xs">Derinlik (in)</Label>
                          <Input 
                            type="number" 
                            step="0.1" 
                            value={partFormData.dimensions.depth} 
                            onChange={(e) => setPartFormData({...partFormData, dimensions: {...partFormData.dimensions, depth: parseFloat(e.target.value) || 0}})}
                            data-testid="part-depth-input"
                          />
                        </div>
                      )}
                    </div>

                    <Button onClick={handleCalculatePart} className="w-full bg-amber-600 hover:bg-amber-700" data-testid="calculate-part-btn">
                      <Calculator size={16} className="mr-2" /> {editingPartIndex !== null ? 'Güncelle' : 'Hesapla ve Ekle'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Display Parts */}
              {parts.map((part, partIdx) => (
                <Card key={partIdx} className="p-4" data-testid={`part-card-${partIdx}`}>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <p className="font-semibold text-sm">
                          {part.part_category === 'box' && '📦 Box'}
                          {part.part_category === 'door' && '🚪 Door'}
                          {part.part_category === 'drawer' && '🗄️ Drawer'}
                          {part.part_category === 'shelf' && '📚 Shelf'}
                          {part.part_category === 'countertop' && '🪵 Countertop'}
                        </p>
                        <p className="text-xs text-neutral-600">
                          H:{part.dimensions.height}" × W:{part.dimensions.width}" 
                          {part.dimensions.depth > 0 && ` × D:${part.dimensions.depth}"`}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditPart(partIdx)} data-testid={`edit-part-${partIdx}`}>
                          Düzenle
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => copyPart(partIdx)} data-testid={`copy-part-${partIdx}`}>
                          <Copy size={12} />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deletePart(partIdx)} data-testid={`delete-part-${partIdx}`}>
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    </div>

                    {/* Sub Parts with Material, Covering, Finish Selection */}
                    <div className="space-y-3 bg-neutral-50 p-3 rounded">
                      <p className="text-xs font-semibold text-neutral-700">Alt Parçalar:</p>
                      {part.sub_parts?.map((subPart, subIdx) => (
                        <div key={subIdx} className="space-y-2 p-2 bg-white rounded border" data-testid={`sub-part-${subIdx}`}>
                          <div className="flex justify-between items-center">
                            <div className="text-xs">
                              <p className="font-medium">{subPart.name}</p>
                              <p className="text-neutral-500">×{subPart.quantity} = {subPart.sqft.toFixed(2)} sqft</p>
                            </div>
                          </div>
                          
                          {/* Material Selection */}
                          <div>
                            <Label className="text-xs">Malzeme</Label>
                            <Select 
                              value={subPart.material_id} 
                              onValueChange={(val) => {
                                const mat = materials.find(m => m.id === val);
                                updateSubPartMaterial(partIdx, subIdx, val, mat?.name || '');
                              }}
                            >
                              <SelectTrigger className="h-8" data-testid={`sub-part-material-${subIdx}`}>
                                <SelectValue placeholder="Malzeme seçin" />
                              </SelectTrigger>
                              <SelectContent>
                                {materials.map(m => <SelectItem key={m.id} value={m.id}>{m.name} (${m.unit_price}/{m.unit_type})</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Covering Selection (Optional) */}
                          <div>
                            <Label className="text-xs">Covering (Opsiyonel - sqft × 2)</Label>
                            <Select 
                              value={subPart.covering_id || 'none'} 
                              onValueChange={(val) => {
                                const cov = coverings.find(c => c.id === val);
                                updateSubPartCovering(partIdx, subIdx, val === 'none' ? null : val, cov?.name || '');
                              }}
                            >
                              <SelectTrigger className="h-8" data-testid={`sub-part-covering-${subIdx}`}>
                                <SelectValue placeholder="Yok" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Yok</SelectItem>
                                {coverings.map(c => (
                                  <SelectItem key={c.id} value={c.id}>
                                    {c.name} (${c.unit_price}/{c.unit_type})
                                    {(c.name.toLowerCase().includes('pvc') || c.name.toLowerCase().includes('edge')) && ' 🔵'}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {subPart.covering_id && (
                              <p className="text-xs text-neutral-500 mt-1">
                                {subPart.covering_sqft.toFixed(2)} sqft
                                {subPart.covering_edge_length_feet > 0 && ` + ${subPart.covering_edge_length_feet.toFixed(2)} ft edge`}
                              </p>
                            )}
                          </div>

                          {/* Finish Selection (Optional) */}
                          <div>
                            <Label className="text-xs">Finish (Opsiyonel - sqft × 2)</Label>
                            <Select 
                              value={subPart.finish_id || 'none'} 
                              onValueChange={(val) => {
                                const fin = finishes.find(f => f.id === val);
                                updateSubPartFinish(partIdx, subIdx, val === 'none' ? null : val, fin?.name || '');
                              }}
                            >
                              <SelectTrigger className="h-8" data-testid={`sub-part-finish-${subIdx}`}>
                                <SelectValue placeholder="Yok" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Yok</SelectItem>
                                {finishes.map(f => (
                                  <SelectItem key={f.id} value={f.id}>
                                    {f.name} (${f.unit_price}/{f.unit_type})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {subPart.finish_id && (
                              <p className="text-xs text-neutral-500 mt-1">{subPart.finish_sqft.toFixed(2)} sqft</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Paint Option for Door */}
                    {part.part_category === 'door' && (
                      <div className="bg-blue-50 p-3 rounded space-y-2">
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            id={`paint-${partIdx}`}
                            checked={part.has_paint}
                            onChange={(e) => updatePartPaint(partIdx, 'has_paint', e.target.checked)}
                            className="w-4 h-4"
                            data-testid={`paint-checkbox-${partIdx}`}
                          />
                          <Label htmlFor={`paint-${partIdx}`} className="text-sm">Boya Ekle (İç + Dış = ×2)</Label>
                        </div>
                        {part.has_paint && (
                          <div className="space-y-2">
                            <p className="text-xs text-neutral-600">Boya Alanı: {part.paint_sqft?.toFixed(2)} sqft</p>
                            <Select 
                              value={part.paint_material_id || ''} 
                              onValueChange={(val) => {
                                const mat = materials.find(m => m.id === val);
                                updatePartPaint(partIdx, 'paint_material_id', val);
                                updatePartPaint(partIdx, 'paint_material_name', mat?.name || '');
                              }}
                            >
                              <SelectTrigger className="h-8" data-testid={`paint-material-${partIdx}`}>
                                <SelectValue placeholder="Boya malzemesi seçin" />
                              </SelectTrigger>
                              <SelectContent>
                                {materials.filter(m => m.name.toLowerCase().includes('boya') || m.name.toLowerCase().includes('paint')).map(m => 
                                  <SelectItem key={m.id} value={m.id}>{m.name} (${m.unit_price}/{m.unit_type})</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="hardware" className="space-y-2">
              <Button size="sm" onClick={addHardware} data-testid={`add-hardware-${component.id}`}>
                <Plus size={14} className="mr-1" /> Donanım Ekle
              </Button>

              {/* Hardware Dialog */}
              <Dialog open={hardwareFormOpen} onOpenChange={setHardwareFormOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingHardwareIndex !== null ? 'Donanım Düzenle' : 'Yeni Donanım Ekle'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Donanım</Label>
                      <Select value={hardwareFormData.hardware_id} onValueChange={(val) => {
                        const item = hardware.find(h => h.id === val);
                        setHardwareFormData({...hardwareFormData, hardware_id: val, hardware_name: item?.name || ''});
                      }}>
                        <SelectTrigger data-testid="hardware-dialog-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {hardware.map(h => <SelectItem key={h.id} value={h.id}>{h.name} (${h.unit_price}/{h.unit_type})</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Adet/Birim</Label>
                      <Input 
                        type="number" 
                        value={hardwareFormData.quantity_per_unit} 
                        onChange={(e) => setHardwareFormData({...hardwareFormData, quantity_per_unit: parseInt(e.target.value)})} 
                        data-testid="hardware-quantity-input"
                      />
                    </div>
                    <div>
                      <Label>Çarpan Alan</Label>
                      <Select value={hardwareFormData.multiplier_field} onValueChange={(val) => setHardwareFormData({...hardwareFormData, multiplier_field: val})}>
                        <SelectTrigger data-testid="hardware-multiplier-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="door">Kapak (Door)</SelectItem>
                          <SelectItem value="drawer">Çekmece (Drawer)</SelectItem>
                          <SelectItem value="box">Box</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleSaveHardware} className="w-full bg-amber-600 hover:bg-amber-700" data-testid="hardware-save-btn">
                      {editingHardwareIndex !== null ? 'Güncelle' : 'Ekle'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Display Hardware List */}
              {hardwareList.map((hw, idx) => (
                <Card key={idx} className="p-3" data-testid={`hardware-item-${idx}`}>
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{hw.hardware_name}</p>
                      <p className="text-xs text-neutral-600">
                        {hw.quantity_per_unit}× / {hw.multiplier_field} = {hw.quantity_per_unit} adet
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditHardware(idx)} data-testid={`edit-hardware-${idx}`}>
                        Düzenle
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteHardware(idx)} data-testid={`delete-hardware-item-${idx}`}>
                        <Trash2 size={12} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="time">
              <div className="space-y-4">
                {/* Auto Calculate Button */}
                <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-neutral-800">🤖 Otomatik Zaman Hesaplama</h3>
                      <p className="text-xs text-neutral-600 mt-1">
                        Parça ölçülerine göre üretim ve montaj süresini otomatik hesaplar
                      </p>
                    </div>
                    <Button 
                      onClick={autoCalculateTime}
                      className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
                      disabled={!parts || parts.length === 0}
                    >
                      <Calculator size={16} className="mr-2" />
                      Otomatik Hesapla
                    </Button>
                  </div>
                </div>

                {/* Manual Input */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Üretim Süresi (saat)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={component.production_hours}
                      onChange={(e) => onUpdate({ production_hours: parseFloat(e.target.value) })}
                      data-testid={`production-hours-${component.id}`}
                    />
                  </div>
                  <div>
                    <Label>Montaj Süresi (saat)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={component.assembly_hours}
                      onChange={(e) => onUpdate({ assembly_hours: parseFloat(e.target.value) })}
                      data-testid={`assembly-hours-${component.id}`}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      )}
    </Card>
  );
};

// Component Templates Library Page
const ComponentTemplatesPage = () => {
  const [templates, setTemplates] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [hardware, setHardware] = useState([]);
  const [coverings, setCoverings] = useState([]);
  const [finishes, setFinishes] = useState([]);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [quickFormData, setQuickFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    loadTemplates();
    loadMaterials();
    loadHardware();
    loadCoverings();
    loadFinishes();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await axios.get(`${API}/component-templates`);
      setTemplates(response.data);
    } catch (error) {
      toast.error('Şablonlar yüklenemedi');
    }
  };

  const loadMaterials = async () => {
    try {
      const response = await axios.get(`${API}/materials`);
      setMaterials(response.data);
    } catch (error) {
      console.error('Materials load error');
    }
  };

  const loadHardware = async () => {
    try {
      const response = await axios.get(`${API}/hardware`);
      setHardware(response.data);
    } catch (error) {
      console.error('Hardware load error');
    }
  };

  const loadCoverings = async () => {
    try {
      const response = await axios.get(`${API}/coverings`);
      setCoverings(response.data);
    } catch (error) {
      console.error('Coverings load error');
    }
  };

  const loadFinishes = async () => {
    try {
      const response = await axios.get(`${API}/finishes`);
      setFinishes(response.data);
    } catch (error) {
      console.error('Finishes load error');
    }
  };

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/component-templates`, {
        ...quickFormData,
        parts: [],
        hardware_list: [],
        production_hours: 0,
        assembly_hours: 0
      });
      toast.success('Şablon oluşturuldu - artık düzenleyebilirsiniz');
      setQuickCreateOpen(false);
      setQuickFormData({ name: '', description: '' });
      loadTemplates();
    } catch (error) {
      toast.error('Şablon oluşturulamadı');
    }
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    try {
      await axios.put(`${API}/component-templates/${editingTemplate.id}`, editingTemplate);
      toast.success('Şablon güncellendi');
      setEditDialogOpen(false);
      setEditingTemplate(null);
      loadTemplates();
    } catch (error) {
      toast.error('Şablon güncellenemedi');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/component-templates/${id}`);
      toast.success('Şablon silindi');
      loadTemplates();
    } catch (error) {
      toast.error('Şablon silinemedi');
    }
  };

  const handleCopyTemplate = async (id) => {
    try {
      await axios.post(`${API}/component-templates/${id}/copy`);
      toast.success('Şablon kopyalandı');
      loadTemplates();
    } catch (error) {
      toast.error('Şablon kopyalanamadı');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Bileşen Kütüphanesi</h1>
          <p className="text-neutral-600 mt-1">Yeniden kullanılabilir bileşen şablonlarını yönetin</p>
        </div>
        <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setQuickCreateOpen(true)} data-testid="create-template-btn">
          <Plus size={16} className="mr-2" />
          Yeni Şablon
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <Card key={template.id} className="hover:shadow-lg transition" data-testid={`template-card-${template.id}`}>
            <CardHeader>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <CardDescription>{template.description || template.category}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><span className="font-semibold">Parça sayısı:</span> {template.parts?.length || 0}</p>
                <p><span className="font-semibold">Donanım:</span> {template.hardware_list?.length || 0}</p>
                <p><span className="font-semibold">Üretim:</span> {template.production_hours}h</p>
                <p><span className="font-semibold">Montaj:</span> {template.assembly_hours}h</p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleEdit(template)} data-testid={`edit-template-${template.id}`}>
                  Düzenle
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleCopyTemplate(template.id)} data-testid={`copy-template-${template.id}`}>
                  <Copy size={14} />
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(template.id)} data-testid={`delete-template-${template.id}`}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Create Dialog - Simple form */}
      <Dialog open={quickCreateOpen} onOpenChange={setQuickCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Şablon Oluştur</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleQuickCreate} className="space-y-4">
            <div>
              <Label>Şablon Adı</Label>
              <Input 
                value={quickFormData.name} 
                onChange={(e) => setQuickFormData({...quickFormData, name: e.target.value})} 
                placeholder="örn: Lower Cabinet Box with Double Doors"
                required 
                data-testid="quick-template-name"
              />
            </div>
            <div>
              <Label>Açıklama (Opsiyonel)</Label>
              <Textarea 
                value={quickFormData.description} 
                onChange={(e) => setQuickFormData({...quickFormData, description: e.target.value})}
                placeholder="Kısa açıklama..."
                data-testid="quick-template-description"
              />
            </div>
            <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700" data-testid="quick-create-submit">
              Oluştur (Sonra Düzenle)
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Template Dialog - Full editor */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Şablon Düzenle: {editingTemplate?.name}</DialogTitle>
          </DialogHeader>
          {editingTemplate && (
            <TemplateEditorForm 
              template={editingTemplate}
              materials={materials}
              hardware={hardware}
              coverings={coverings}
              finishes={finishes}
              onUpdate={setEditingTemplate}
              onSave={handleSaveEdit}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Template Editor Form Component (reuses modular part system)
const TemplateEditorForm = ({ template, materials, hardware, coverings, finishes, onUpdate, onSave }) => {
  // This is essentially a simplified ComponentEditor for templates
  const updateTemplate = (updates) => {
    onUpdate({ ...template, ...updates });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Şablon Adı</Label>
          <Input 
            value={template.name} 
            onChange={(e) => updateTemplate({ name: e.target.value })} 
            data-testid="template-name-input"
          />
        </div>
      </div>
      
      <div>
        <Label>Açıklama</Label>
        <Textarea 
          value={template.description} 
          onChange={(e) => updateTemplate({ description: e.target.value })}
          data-testid="template-description-input"
        />
      </div>

      {/* Reuse ComponentEditor's part system */}
      <ComponentEditor
        component={template}
        materials={materials}
        hardware={hardware}
        coverings={coverings}
        finishes={finishes}
        onUpdate={updateTemplate}
        onDelete={() => {}}
        hideDelete={true}
        forceExpanded={true}
      />

      {/* Time inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Üretim Süresi (saat)</Label>
          <Input
            type="number"
            step="0.1"
            value={template.production_hours}
            onChange={(e) => updateTemplate({ production_hours: parseFloat(e.target.value) || 0 })}
            data-testid="template-production-hours"
          />
        </div>
        <div>
          <Label>Montaj Süresi (saat)</Label>
          <Input
            type="number"
            step="0.1"
            value={template.assembly_hours}
            onChange={(e) => updateTemplate({ assembly_hours: parseFloat(e.target.value) || 0 })}
            data-testid="template-assembly-hours"
          />
        </div>
      </div>

      <Button onClick={onSave} className="w-full bg-purple-600 hover:bg-purple-700" data-testid="template-save-btn">
        Kaydet
      </Button>
    </div>
  );
};

// Add From Library Button Component
const AddFromLibraryButton = ({ workItemId, onAdd }) => {
  const [open, setOpen] = useState(false);
  const [templates, setTemplates] = useState([]);

  const loadTemplates = async () => {
    try {
      const response = await axios.get(`${API}/component-templates`);
      setTemplates(response.data);
    } catch (error) {
      toast.error('Şablonlar yüklenemedi');
    }
  };

  useEffect(() => {
    if (open) {
      loadTemplates();
    }
  }, [open]);

  const handleSelect = (template) => {
    onAdd(template);
    setOpen(false);
    toast.success('Bileşen kütüphaneden eklendi');
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)} data-testid={`add-from-library-${workItemId}`}>
        <Boxes size={14} className="mr-1" /> Kütüphaneden Ekle
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Bileşen Kütüphanesi</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
            {templates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover:shadow-md transition" onClick={() => handleSelect(template)} data-testid={`select-template-${template.id}`}>
                <CardHeader>
                  <CardTitle className="text-sm">{template.name}</CardTitle>
                  <CardDescription className="text-xs">{template.description || template.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-xs space-y-1">
                    <p>{template.parts?.length || 0} parça, {template.hardware_list?.length || 0} donanım</p>
                    <p>Üretim: {template.production_hours}h, Montaj: {template.assembly_hours}h</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout><Dashboard /></Layout>} />
          <Route path="/bilesenler" element={<Layout><ComponentTemplatesPage /></Layout>} />
          <Route path="/malzemeler" element={<Layout><MaterialsPage /></Layout>} />
          <Route path="/coverings" element={<Layout><CoveringsPage /></Layout>} />
          <Route path="/finishes" element={<Layout><FinishesPage /></Layout>} />
          <Route path="/donanim" element={<Layout><HardwarePage /></Layout>} />
          <Route path="/tedarikciler" element={<Layout><SuppliersPage /></Layout>} />
          <Route path="/gc-listesi" element={<Layout><GCListPage /></Layout>} />
          <Route path="/projeler" element={<Layout><ProjectsPage /></Layout>} />
          <Route path="/projeler/:id" element={<Layout><ProjectDetailPage /></Layout>} />
          <Route path="/raporlar" element={<Layout><RaporlarPage /></Layout>} />
          <Route path="/ayarlar" element={<Layout><AyarlarPage /></Layout>} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
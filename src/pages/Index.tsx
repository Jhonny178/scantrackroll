import { useState, useEffect } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Login } from "./Login";
import { Dashboard } from "./Dashboard";
import { UserManagement } from "./admin/UserManagement";
import { UnitManagement } from "./admin/UnitManagement";
import { ClothingTypeManagement } from "./admin/ClothingTypeManagement";
import { PackageTypeManagement } from "./admin/PackageTypeManagement";
import { LocationManagement } from "./admin/LocationManagement";
import { SectorManagement } from "./admin/SectorManagement";
import { AutoROLManagement } from "./admin/AutoROLManagement";
import { RoleManagement } from "./admin/RoleManagement";
import { NewROL } from "./user/NewROL";
import { ROLList } from "./user/ROLList";
import { Downloads } from "./user/Downloads";
import { AreaSujaReception } from "./user/AreaSujaReception";
import { SupervisorDashboard } from "./supervisor/SupervisorDashboard";
import { MotoristaPanel } from "./motorista/MotoristaPanel";
import { ClientePanel } from "./cliente/ClientePanel";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";

const getDefaultTab = (role?: string) => {
  switch (role) {
    case 'supervisor': return 'supervisor-dashboard';
    case 'motorista': return 'motorista-panel';
    case 'cliente': return 'cliente-panel';
    default: return 'dashboard';
  }
};

const Index = () => {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState(() => getDefaultTab(user?.role));
  const [editingRolId, setEditingRolId] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      setActiveTab(getDefaultTab(user.role));
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated) return <Login />;

  const handleEditDraft = (id: string) => {
    setEditingRolId(id);
    setActiveTab('new-rol');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onEditDraft={handleEditDraft} />;
      case 'users': return <UserManagement />;
      case 'units': return <UnitManagement />;
      case 'clothing-types': return <ClothingTypeManagement />;
      case 'package-types': return <PackageTypeManagement />;
      case 'locations': return <LocationManagement />;
      case 'sectors': return <SectorManagement />;
      case 'auto-rol': return <AutoROLManagement />;
      case 'roles': return <RoleManagement />;
      case 'new-rol': return <NewROL editingRolId={editingRolId} onComplete={() => { setEditingRolId(null); setActiveTab('rol-list'); }} />;
      case 'rol-list': return <ROLList onEdit={(id) => { setEditingRolId(id); setActiveTab('new-rol'); }} />;
      case 'downloads': return <Downloads />;
      case 'area-suja-reception': return <AreaSujaReception />;
      case 'supervisor-dashboard': return <SupervisorDashboard />;
      case 'motorista-panel': return <MotoristaPanel />;
      case 'cliente-panel': return <ClientePanel />;
      default: return <Dashboard onEditDraft={handleEditDraft} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 p-6">{renderContent()}</main>
      </div>
    </div>
  );
};

export default Index;
